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
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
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
        className="w-full rounded border border-stone-300 bg-white py-3 pl-10 pr-10 text-[15px] placeholder:text-stone-400 focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="검색어 지우기"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-stone-500 hover:text-ink"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
