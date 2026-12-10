import { ChevronDown } from 'lucide-react';
import { SORT_OPTIONS } from '../lib/options';
import type { SortKey } from '../types';

interface Props {
  value: SortKey;
  onChange: (value: SortKey) => void;
}

export function SortSelect({ value, onChange }: Props) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">정렬</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="appearance-none border-0 border-b border-stone-400 bg-transparent py-1.5 pl-0 pr-7 font-mono text-xs uppercase tracking-[0.14em] focus:border-ink focus:outline-none focus:ring-0"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-0 text-stone-500"
        aria-hidden="true"
      />
    </label>
  );
}
