import { Coffee } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '../constants';

export function Header() {
  return (
    <header className="border-b border-stone-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Coffee size={20} strokeWidth={1.75} aria-hidden="true" />
          <span className="font-serif text-lg font-semibold tracking-tight">{APP_NAME}</span>
        </div>
        <span className="hidden text-xs text-stone-500 sm:block">{APP_TAGLINE}</span>
      </div>
    </header>
  );
}
