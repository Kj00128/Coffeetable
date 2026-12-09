import { Coffee } from 'lucide-react';
import { APP_NAME } from '../constants';
import {
  BEANS_HREF,
  HOME_HREF,
  RECIPES_HREF,
  ROASTERIES_HREF,
  type Route,
} from '../hooks/useRoute';

const NAV = [
  { key: 'beans', label: '원두', href: BEANS_HREF },
  { key: 'roasteries', label: '로스터리', href: ROASTERIES_HREF },
  { key: 'recipes', label: '레시피', href: RECIPES_HREF },
] as const;

export function Header({ route }: { route: Route }) {
  // 상세 페이지에서는 소속 메뉴(원두, 로스터리)를 활성 상태로 표시
  const section =
    route.name === 'bean' ? 'beans' : route.name === 'roastery' ? 'roasteries' : route.name;

  return (
    <header className="bg-ink text-paper">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 pt-3 sm:px-6 sm:py-3">
        <a href={HOME_HREF} className="flex items-center gap-2.5 py-1.5" aria-label={`${APP_NAME} 메인으로`}>
          <Coffee size={20} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
          <span className="font-serif text-lg font-semibold tracking-tight">{APP_NAME}</span>
        </a>

        <nav aria-label="주요 메뉴" className="-mx-2 order-last flex w-full gap-1 sm:order-none sm:mx-0 sm:w-auto">
          {NAV.map((item) => {
            const active = section === item.key;
            return (
              <a
                key={item.key}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`border-b-2 px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? 'border-accent font-semibold text-paper'
                    : 'border-transparent text-paper/70 hover:text-paper'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
