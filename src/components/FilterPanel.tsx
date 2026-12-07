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
      <legend className="mb-2 text-sm font-semibold text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(option.value)}
              className={`rounded-full border px-3 py-1 text-[13px] transition-colors ${
                active
                  ? 'border-ink bg-ink text-paper'
                  : 'border-stone-400/50 bg-paper text-stone-700 hover:border-ink'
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
    <div className="space-y-6 rounded bg-sand p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-base font-semibold">필터</h2>
        <button
          type="button"
          onClick={props.onReset}
          disabled={props.activeCount === 0}
          className="inline-flex items-center gap-1 text-xs text-stone-700 underline-offset-2 hover:underline disabled:cursor-not-allowed disabled:text-stone-500 disabled:no-underline"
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
