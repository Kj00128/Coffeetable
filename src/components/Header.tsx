import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '../constants';
import {
  BEANS_HREF,
  HOME_HREF,
  NOTES_HREF,
  RECIPES_HREF,
  ROASTERIES_HREF,
  sectionOf,
  type Route,
} from '../hooks/useRoute';
import { UtilityLinks } from './UtilityLinks';

/** 메뉴 묶음. 묶음 사이에는 한 칸 띄어서 보여줍니다. */
const NAV_GROUPS = [
  [
    { key: 'beans', label: '원두', href: BEANS_HREF },
    { key: 'roasteries', label: '로스터리', href: ROASTERIES_HREF },
    { key: 'recipes', label: '레시피', href: RECIPES_HREF, soon: true },
  ],
  [{ key: 'notes', label: '칼럼', href: NOTES_HREF }],
] as const;

function Wordmark() {
  return (
    <a href={HOME_HREF} className="group inline-block" aria-label={`${APP_NAME} 메인으로`}>
      <span className="display block text-xl leading-none group-hover:text-accent-ink">{APP_NAME}</span>
      <span className="eyebrow mt-2 block text-[0.625rem] tracking-[0.18em]">{APP_TAGLINE}</span>
    </a>
  );
}

function NavList({ route, sampleNotice }: { route: Route; sampleNotice: boolean }) {
  const section = sectionOf(route);

  return (
    <nav aria-label="주요 메뉴" className="space-y-9">
      {NAV_GROUPS.map((group, i) => (
        <div key={i}>
          <ul className="space-y-1.5">
            {group.map((item) => {
              const active = section === item.key;
              return (
                <li key={item.key}>
                  <a
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex items-baseline gap-2 py-1 text-[1.0625rem] transition-colors ${
                      active ? 'italic text-ink' : 'text-stone-600 hover:text-ink'
                    }`}
                  >
                    {item.label}
                    {'soon' in item && item.soon && (
                      <span className="font-mono text-[0.625rem] not-italic tracking-[0.15em] text-stone-500">준비 중</span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {sampleNotice && (
        <p className="border-t border-stone-300 pt-5 font-sans text-xs leading-relaxed text-stone-500">
          샘플 데이터를 보여주고 있어요. .env에 Supabase 정보를 입력하면 실제 데이터로 바뀝니다.
        </p>
      )}
    </nav>
  );
}

interface Props {
  route: Route;
  sampleNotice: boolean;
}

/**
 * 사이트 내비게이션
 * - 넓은 화면(lg 이상): 왼쪽에 고정된 세로 메뉴
 * - 좁은 화면: 상단 바 + 메뉴 버튼으로 펼치는 목록
 */
export function Header({ route, sampleNotice }: Props) {
  const [open, setOpen] = useState(false);

  // 페이지를 이동하면 모바일 메뉴를 닫습니다.
  useEffect(() => setOpen(false), [route]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      {/* 넓은 화면: 왼쪽 세로 메뉴 */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto px-8 pb-10 pt-10 lg:block">
        <Wordmark />
        <div className="mt-14">
          <NavList route={route} sampleNotice={sampleNotice} />
        </div>
      </aside>

      {/* 좁은 화면: 상단 바 */}
      <div className="sticky top-0 z-30 border-b border-stone-300 bg-paper lg:hidden">
        <div className="flex h-[4.5rem] items-center justify-between px-4 sm:px-8">
          <Wordmark />
          <div className="flex items-center gap-1">
          <UtilityLinks route={route} />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
            className="-mr-2 p-2 text-ink"
          >
            {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
          </div>
        </div>
        {open && (
          <div id="mobile-nav" className="max-h-[calc(100svh-4.5rem)] overflow-y-auto border-t border-stone-300 px-4 pb-8 pt-6 sm:px-8">
            <NavList route={route} sampleNotice={sampleNotice} />
          </div>
        )}
      </div>
    </>
  );
}
