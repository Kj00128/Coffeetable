import type { ReactNode } from 'react';

interface Props {
  tone?: 'outline' | 'muted';
  children: ReactNode;
}

export function Badge({ tone = 'outline', children }: Props) {
  const toneClass =
    tone === 'muted'
      ? 'border-sand bg-sand text-ink'
      : 'border-stone-300 bg-white text-stone-700';

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium ${toneClass}`}
    >
      {children}
    </span>
  );
}
