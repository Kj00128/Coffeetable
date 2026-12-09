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
