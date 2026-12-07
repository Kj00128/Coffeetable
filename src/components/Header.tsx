import { Coffee } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '../constants';
import { LIST_HREF } from '../hooks/useRoute';

export function Header() {
  return (
    <header className="bg-ink text-paper">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <a href={LIST_HREF} className="flex items-center gap-2.5" aria-label={`${APP_NAME} 목록으로`}>
          <Coffee size={20} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
          <span className="font-serif text-lg font-semibold tracking-tight">{APP_NAME}</span>
        </a>
        <span className="hidden text-xs text-paper/70 sm:block">{APP_TAGLINE}</span>
      </div>
    </header>
  );
}
