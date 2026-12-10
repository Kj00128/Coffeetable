import { Heart } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist';

interface Props {
  beanId: string;
  beanName: string;
  /** icon: 카드용 하트 아이콘 / full: 상세 페이지용 글자 버튼 */
  variant?: 'icon' | 'full';
}

/** 찜하기 버튼. 카드 위에 겹쳐 있어도 눌리도록 z-10 으로 올려 둡니다. */
export function WishlistButton({ beanId, beanName, variant = 'icon' }: Props) {
  const { has, toggle } = useWishlist();
  const saved = has(beanId);
  const label = saved ? `${beanName} 찜 해제` : `${beanName} 찜하기`;

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={() => toggle(beanId)}
        aria-pressed={saved}
        aria-label={label}
        className={`flex w-full items-center justify-center gap-2 border px-4 py-3 font-mono text-xs uppercase tracking-[0.16em] transition-colors ${
          saved ? 'border-ink bg-ink text-paper' : 'border-ink text-ink hover:bg-ink hover:text-paper'
        }`}
      >
        <Heart size={14} strokeWidth={1.75} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        {saved ? '찜한 원두' : '찜하기'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(beanId)}
      aria-pressed={saved}
      aria-label={label}
      title={saved ? '찜 해제' : '찜하기'}
      className={`relative z-10 -m-2 p-2 transition-colors ${saved ? 'text-accent' : 'text-stone-500 hover:text-ink'}`}
    >
      <Heart size={18} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}
