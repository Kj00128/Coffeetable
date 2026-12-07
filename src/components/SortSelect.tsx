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
        className="appearance-none rounded border border-stone-300 bg-white py-2 pl-3 pr-9 text-sm focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 text-stone-500"
        aria-hidden="true"
      />
    </label>
  );
}
