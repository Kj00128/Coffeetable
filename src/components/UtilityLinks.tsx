import { ShoppingBag, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useWishlist } from '../hooks/useWishlist';
import { CART_HREF, MY_HREF, type Route } from '../hooks/useRoute';

/** 오른쪽 위 아이콘: 마이페이지(찜 개수 표시), 장바구니 */
export function UtilityLinks({ route }: { route: Route }) {
  const { ids } = useWishlist();
  const { status } = useAuth();
  const signedIn = status === 'signedIn';

  const items = [
    { key: 'my', href: MY_HREF, label: signedIn ? '마이페이지' : '로그인', Icon: User, count: ids.length },
    { key: 'cart', href: CART_HREF, label: '장바구니', Icon: ShoppingBag, count: 0 },
  ] as const;

  return (
    <nav aria-label="내 메뉴" className="flex items-center gap-1">
      {items.map(({ key, href, label, Icon, count }) => {
        const active =
          route.name === key || (key === 'my' && ['login', 'signup', 'forgot', 'reset', 'recommend', 'account'].includes(route.name));
        return (
          <a
            key={key}
            href={href}
            aria-current={active ? 'page' : undefined}
            aria-label={count > 0 ? `${label} (찜 ${count}개)` : label}
            title={label}
            className={`relative p-2 transition-colors ${active ? 'text-accent-ink' : 'text-ink hover:text-accent-ink'}`}
          >
            <Icon size={22} strokeWidth={1.25} aria-hidden="true" />
            {count > 0 && (
              <span
                className="absolute right-0.5 top-0.5 min-w-[1rem] rounded-full bg-accent px-1 text-center font-mono text-[0.625rem] leading-4 text-ink"
                aria-hidden="true"
              >
                {count}
              </span>
            )}
          </a>
        );
      })}
    </nav>
  );
}
