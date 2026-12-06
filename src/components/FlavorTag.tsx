import { getFlavorTheme } from '../lib/flavorTheme';

interface Props {
  note: string;
  size?: 'sm' | 'md';
}

export function FlavorTag({ note, size = 'sm' }: Props) {
  const theme = getFlavorTheme(note);
  const sizeClass = size === 'md' ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 text-stone-700 ${sizeClass}`}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: theme.bar }}
        aria-hidden="true"
      />
      {note}
    </span>
  );
}
