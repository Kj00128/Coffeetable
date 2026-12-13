import { getFlavorTheme } from '../lib/flavorTheme';

interface Props {
  note: string;
  size?: 'xs' | 'sm' | 'md';
}

export function FlavorTag({ note, size = 'sm' }: Props) {
  const theme = getFlavorTheme(note);
  const sizeClass =
    size === 'md' ? 'h-8 px-3.5 text-sm' : size === 'xs' ? 'h-5 px-2 text-[0.6875rem]' : 'h-6 px-2.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-stone-300 font-sans leading-none text-stone-700 ${sizeClass}`}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: theme.bar }} aria-hidden="true" />
      {note}
    </span>
  );
}
