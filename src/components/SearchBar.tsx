import { Search, X } from 'lucide-react';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <div className="relative">
      <Search
        size={18}
        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-stone-500"
        aria-hidden="true"
      />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="원두명, 산지, 플레이버 노트 검색"
        aria-label="원두 검색"
        className="w-full border-0 border-b border-ink bg-transparent py-3 pl-8 pr-10 text-[1.0625rem] placeholder:text-stone-400 focus:border-accent focus:outline-none focus:ring-0"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="검색어 지우기"
          className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-stone-500 hover:text-ink"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
