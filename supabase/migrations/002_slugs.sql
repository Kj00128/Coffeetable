-- ============================================================
-- 주소용 이름(slug) 추가
--   roundpour.com/beans/20000000-...  →  roundpour.com/beans/monochrome-kenya-kiambu-aa
--
-- 이미 사이트를 쓰고 있는 Supabase 프로젝트에서 SQL Editor 에 붙여 넣고 Run 하세요.
-- 여러 번 실행해도 안전합니다.
--
-- 규칙
--   - 영어 소문자, 숫자, '-' 만 씁니다. (대문자, 공백, 한글 등은 자동으로 정리됩니다)
--   - 같은 표 안에서 겹치면 자동으로 뒤에 -2, -3 … 을 붙입니다.
--   - 비워 두고 저장하면 고유 번호 앞 8자리로 임시 주소를 만듭니다. 나중에 바꿔도 됩니다.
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

-- 4) 샘플 데이터의 주소 이름 (이미 정해져 있으면 건드리지 않습니다)
update public.roasteries r set slug = v.slug
from (values
  ('10000000-0000-4000-8000-000000000001'::uuid, 'monochrome-roasters'),
  ('10000000-0000-4000-8000-000000000002'::uuid, 'neoul-coffee-works'),
  ('10000000-0000-4000-8000-000000000003'::uuid, 'paranmun-roasters'),
  ('10000000-0000-4000-8000-000000000004'::uuid, 'doldam-roastery')
) as v(id, slug)
where r.id = v.id and r.slug is null;

update public.beans b set slug = v.slug
from (values
  ('20000000-0000-4000-8000-000000000001'::uuid, 'monochrome-ethiopia-yirgacheffe-kochere'),
  ('20000000-0000-4000-8000-000000000002'::uuid, 'monochrome-kenya-kiambu-aa'),
  ('20000000-0000-4000-8000-000000000003'::uuid, 'monochrome-panama-boquete-geisha'),
  ('20000000-0000-4000-8000-000000000004'::uuid, 'neoul-ethiopia-guji-natural'),
  ('20000000-0000-4000-8000-000000000005'::uuid, 'neoul-colombia-huila-pink-bourbon-honey'),
  ('20000000-0000-4000-8000-000000000006'::uuid, 'neoul-costa-rica-tarrazu-red-honey'),
  ('20000000-0000-4000-8000-000000000007'::uuid, 'paranmun-guatemala-antigua'),
  ('20000000-0000-4000-8000-000000000008'::uuid, 'paranmun-brazil-cerrado-natural'),
  ('20000000-0000-4000-8000-000000000009'::uuid, 'paranmun-rwanda-kivu-washed'),
  ('20000000-0000-4000-8000-000000000010'::uuid, 'doldam-brazil-mogiana-dark'),
  ('20000000-0000-4000-8000-000000000011'::uuid, 'doldam-colombia-narino-deep-roast'),
  ('20000000-0000-4000-8000-000000000012'::uuid, 'doldam-el-salvador-pacamara-anaerobic')
) as v(id, slug)
where b.id = v.id and b.slug is null;

update public.articles a set slug = v.slug
from (values
  ('30000000-0000-4000-8000-000000000001'::uuid, 'anaerobic-fermentation'),
  ('30000000-0000-4000-8000-000000000002'::uuid, 'washed-natural-honey'),
  ('30000000-0000-4000-8000-000000000003'::uuid, 'grind-size-hand-drip'),
  ('30000000-0000-4000-8000-000000000004'::uuid, 'when-to-brew-fresh-beans'),
  ('30000000-0000-4000-8000-000000000005'::uuid, 'yirgacheffe-vs-guji')
) as v(id, slug)
where a.id = v.id and a.slug is null;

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
