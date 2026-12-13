import type { ReactNode } from 'react';

interface Props {
  tone?: 'outline' | 'muted';
  size?: 'md' | 'sm';
  children: ReactNode;
}

/** 높이를 고정해서 아이콘 유무와 상관없이 한 줄에 나란히 맞춰집니다. */
export function Badge({ tone = 'outline', size = 'md', children }: Props) {
  const toneClass = tone === 'muted' ? 'border-sand bg-sand text-ink' : 'border-stone-300 text-stone-700';
  const sizeClass = size === 'sm' ? 'h-5 px-1.5 text-[0.6875rem]' : 'h-6 px-2 text-xs';

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 whitespace-nowrap border font-sans leading-none ${sizeClass} ${toneClass}`}
    >
      {children}
    </span>
  );
}
