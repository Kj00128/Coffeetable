import { RotateCcw } from 'lucide-react';

interface Option {
  value: string;
  label: string;
}

interface GroupProps {
  legend: string;
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
}

function FilterGroup({ legend, options, selected, onToggle }: GroupProps) {
  return (
    <fieldset>
      <legend className="eyebrow mb-3 font-semibold text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(option.value)}
              className={`border px-3 py-1.5 font-sans text-[0.8125rem] transition-colors ${
                active ? 'border-ink bg-ink text-paper' : 'border-stone-300 bg-paper text-stone-700 hover:border-ink'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

interface Props {
  roasteries: { id: string; name: string }[];
  processes: string[];
  roastLevels: string[];
  selectedRoasteryIds: string[];
  selectedProcesses: string[];
  selectedRoastLevels: string[];
  onToggleRoastery: (id: string) => void;
  onToggleProcess: (value: string) => void;
  onToggleRoastLevel: (value: string) => void;
  onReset: () => void;
  activeCount: number;
}

export function FilterPanel(props: Props) {
  return (
    <div className="space-y-7 border border-stone-300 bg-sand/40 p-5">
      <div className="flex items-center justify-between border-b border-stone-300 pb-4">
        <h2 className="text-lg">필터</h2>
        <button
          type="button"
          onClick={props.onReset}
          disabled={props.activeCount === 0}
          className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-stone-700 hover:text-ink disabled:cursor-not-allowed disabled:text-stone-400"
        >
          <RotateCcw size={12} aria-hidden="true" />
          초기화
        </button>
      </div>

      <FilterGroup
        legend="로스터리"
        options={props.roasteries.map((r) => ({ value: r.id, label: r.name }))}
        selected={props.selectedRoasteryIds}
        onToggle={props.onToggleRoastery}
      />
      <FilterGroup
        legend="가공 방식"
        options={props.processes.map((p) => ({ value: p, label: p }))}
        selected={props.selectedProcesses}
        onToggle={props.onToggleProcess}
      />
      <FilterGroup
        legend="배전도"
        options={props.roastLevels.map((l) => ({ value: l, label: l }))}
        selected={props.selectedRoastLevels}
        onToggle={props.onToggleRoastLevel}
      />
    </div>
  );
}
