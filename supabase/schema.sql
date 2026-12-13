-- Supabase SQL Editor에서 실행하세요.

create table if not exists public.roasteries (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  region       text not null,
  website_url  text not null,
  description  text not null default '',
  logo_url     text,
  address      text,
  latitude     double precision check (latitude between -90 and 90),
  longitude    double precision check (longitude between -180 and 180),
  is_partner   boolean not null default false
);

create table if not exists public.beans (
  id            uuid primary key default gen_random_uuid(),
  roastery_id   uuid not null references public.roasteries (id) on delete cascade,
  name          text not null,
  origin        text not null,
  variety       text not null default '',
  process       text not null,
  roast_level   text not null,
  flavor_notes  text[] not null default '{}',
  price         integer not null check (price >= 0),
  weight_g      integer not null check (weight_g > 0),
  product_url   text not null,
  is_available  boolean not null default true,
  image_url     text,
  brew_guide    text
);

create index if not exists beans_roastery_id_idx on public.beans (roastery_id);

-- 읽기 전용 공개 접근 (anon key로 조회만 가능)
alter table public.roasteries enable row level security;
alter table public.beans enable row level security;

drop policy if exists "Public read roasteries" on public.roasteries;
create policy "Public read roasteries"
  on public.roasteries for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read beans" on public.beans;
create policy "Public read beans"
  on public.beans for select
  to anon, authenticated
  using (true);

-- 이미 roasteries 테이블을 만든 뒤라면(주소/좌표 컬럼이 없다면), 아래 세 줄만 따로 실행하세요.
alter table public.roasteries add column if not exists address text;
alter table public.roasteries add column if not exists latitude double precision;
alter table public.roasteries add column if not exists longitude double precision;

-- 칼럼 / 커피 노트
-- body: 빈 줄로 문단을 나누고, '## '로 시작하는 줄은 소제목이 됩니다.
-- is_featured: 홈의 '이번 달의 칼럼'에 올릴 글 (여러 개면 가장 최신 글)
create table if not exists public.articles (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  excerpt          text not null default '',
  category         text not null default '칼럼',
  body             text not null default '',
  cover_image_url  text,
  author           text,
  published_at     date not null default current_date,
  is_featured      boolean not null default false,
  is_published     boolean not null default true
);

create index if not exists articles_published_at_idx on public.articles (published_at desc);

alter table public.articles enable row level security;

-- 공개된 글만 읽기 가능
drop policy if exists "Public read published articles" on public.articles;
create policy "Public read published articles"
  on public.articles for select
  to anon, authenticated
  using (is_published);

-- =====================================================================
-- 회원 (Supabase Auth)
-- 회원 계정 자체(이메일, 비밀번호)는 Supabase 가 auth.users 에서 관리합니다.
-- 아래 profiles 는 사이트에서 쓰는 추가 정보입니다. 회원 1명당 1행.
-- =====================================================================

create table if not exists public.profiles (
  id                      uuid primary key references auth.users (id) on delete cascade,
  nickname                text check (char_length(nickname) <= 20),
  marketing_opt_in        boolean not null default false,
  preferred_roast_levels  text[] not null default '{}',
  preferred_processes     text[] not null default '{}',
  preferred_flavors       text[] not null default '{}',
  brew_methods            text[] not null default '{}',
  terms_agreed_at         timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 본인 프로필만 읽고, 만들고, 고칠 수 있습니다.
drop policy if exists "Own profile read" on public.profiles;
create policy "Own profile read" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "Own profile insert" on public.profiles;
create policy "Own profile insert" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "Own profile update" on public.profiles;
create policy "Own profile update" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- 가입하면 profiles 행을 자동으로 만듭니다. (가입 화면에서 보낸 닉네임, 마케팅 동의, 약관 동의 반영)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nickname, marketing_opt_in, terms_agreed_at)
  values (
    new.id,
    nullif(left(coalesce(new.raw_user_meta_data ->> 'nickname', ''), 20), ''),
    coalesce((new.raw_user_meta_data ->> 'marketing_opt_in')::boolean, false),
    case when (new.raw_user_meta_data ->> 'terms_agreed')::boolean then now() else null end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 찜한 원두
create table if not exists public.wishlists (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  bean_id     uuid not null references public.beans (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, bean_id)
);

alter table public.wishlists enable row level security;

drop policy if exists "Own wishlist read" on public.wishlists;
create policy "Own wishlist read" on public.wishlists
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Own wishlist insert" on public.wishlists;
create policy "Own wishlist insert" on public.wishlists
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Own wishlist delete" on public.wishlists;
create policy "Own wishlist delete" on public.wishlists
  for delete to authenticated using ((select auth.uid()) = user_id);

-- =====================================================================
-- Data API 접근 권한 (grant)
-- 2026년부터 새로 만든 표는 사이트(Data API)에서 자동으로 보이지 않습니다.
-- 아래처럼 필요한 권한만 명시적으로 열어 줍니다. 실제로 누가 어떤 행을
-- 볼 수 있는지는 위의 RLS 정책이 한 번 더 걸러 냅니다.
-- =====================================================================

-- 원두, 로스터리, 칼럼: 누구나 읽기만
grant select on public.roasteries, public.beans, public.articles to anon, authenticated;

-- 회원 프로필: 로그인한 회원이 본인 것만 읽기·만들기·수정 (RLS로 본인 행만)
grant select, insert, update on public.profiles to authenticated;

-- 찜: 로그인한 회원이 본인 것만 읽기·추가·삭제 (RLS로 본인 행만)
grant select, insert, delete on public.wishlists to authenticated;

-- ============================================================
-- 주소용 이름(slug): roundpour.com/beans/<slug>
-- (supabase/migrations/002_slugs.sql 과 같은 내용. 여러 번 실행해도 안전)
-- ============================================================
-- 1) 칸 추가
alter table public.roasteries add column if not exists slug text;
alter table public.beans      add column if not exists slug text;
alter table public.articles   add column if not exists slug text;

-- 2) 자동 정리 + 겹침 방지 함수
create or replace function public.set_unique_slug()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base      text;
  candidate text;
  n         int := 1;
  taken     boolean;
begin
  -- 영어 소문자/숫자 외의 글자는 '-' 로 바꾸고, 앞뒤의 '-' 는 지웁니다.
  base := lower(coalesce(new.slug, ''));
  base := regexp_replace(base, '[^a-z0-9]+', '-', 'g');
  base := left(trim(both '-' from base), 80);
  base := trim(both '-' from base);
  if base = '' then
    base := left(replace(new.id::text, '-', ''), 8);
  end if;

  candidate := base;
  loop
    execute format(
      'select exists (select 1 from %I.%I where slug = $1 and id <> $2)',
      tg_table_schema, tg_table_name
    ) into taken using candidate, new.id;
    exit when not taken;
    n := n + 1;
    candidate := base || '-' || n;
  end loop;

  new.slug := candidate;
  return new;
end;
$$;

-- 3) 저장할 때마다 위 함수가 돌도록 연결
drop trigger if exists roasteries_set_slug on public.roasteries;
create trigger roasteries_set_slug before insert or update of slug on public.roasteries
  for each row execute function public.set_unique_slug();

drop trigger if exists beans_set_slug on public.beans;
create trigger beans_set_slug before insert or update of slug on public.beans
  for each row execute function public.set_unique_slug();

drop trigger if exists articles_set_slug on public.articles;
create trigger articles_set_slug before insert or update of slug on public.articles
  for each row execute function public.set_unique_slug();

-- 직접 추가한 데이터처럼 아직 이름이 없는 줄은 임시 이름(번호 앞 8자리)을 붙입니다.
update public.roasteries set slug = '' where slug is null;
update public.beans      set slug = '' where slug is null;
update public.articles   set slug = '' where slug is null;

-- 5) 앞으로는 반드시 있고, 겹치지 않게
alter table public.roasteries alter column slug set not null;
alter table public.beans      alter column slug set not null;
alter table public.articles   alter column slug set not null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'roasteries_slug_key') then
    alter table public.roasteries add constraint roasteries_slug_key unique (slug);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'beans_slug_key') then
    alter table public.beans add constraint beans_slug_key unique (slug);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'articles_slug_key') then
    alter table public.articles add constraint articles_slug_key unique (slug);
  end if;
end;
$$;
