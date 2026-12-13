import { useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { FLAVOR_FAMILIES } from '../../lib/flavorTheme';
import { PROCESS_ORDER, ROAST_LEVELS } from '../../lib/options';
import { BREW_METHODS } from '../../lib/taste';
import { FormMessage, SecondaryButton } from '../FormControls';

const toggleIn = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((v) => b.includes(v));

function ChipGroup({
  legend,
  options,
  selected,
  onToggle,
  colors,
}: {
  legend: string;
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  colors?: Record<string, string>;
}) {
  return (
    <fieldset>
      <legend className="eyebrow mb-3">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(option)}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-sans text-[0.8125rem] transition-colors ${
                active ? 'border-ink bg-ink text-paper' : 'border-stone-300 bg-paper text-stone-700 hover:border-ink'
              }`}
            >
              {colors?.[option] && (
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors[option] }} aria-hidden="true" />
              )}
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** 커피 취향 고르기 */
export function TasteForm() {
  const { profile, updateProfile } = useAuth();
  const [roast, setRoast] = useState(profile?.preferred_roast_levels ?? []);
  const [process, setProcess] = useState(profile?.preferred_processes ?? []);
  const [flavors, setFlavors] = useState(profile?.preferred_flavors ?? []);
  const [methods, setMethods] = useState(profile?.brew_methods ?? []);
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const flavorColors = useMemo(() => Object.fromEntries(FLAVOR_FAMILIES.map((f) => [f.name, f.color])), []);

  if (!profile) return null;

  const dirty =
    !sameSet(roast, profile.preferred_roast_levels) ||
    !sameSet(process, profile.preferred_processes) ||
    !sameSet(flavors, profile.preferred_flavors) ||
    !sameSet(methods, profile.brew_methods);

  const change = (setter: (fn: (prev: string[]) => string[]) => void) => (v: string) => {
    setter((prev) => toggleIn(prev, v));
    setMessage(null);
  };

  const save = async () => {
    setBusy(true);
    const result = await updateProfile({
      preferred_roast_levels: roast,
      preferred_processes: process,
      preferred_flavors: flavors,
      brew_methods: methods,
    });
    setBusy(false);
    setMessage(result.error ? { tone: 'error', text: result.error } : { tone: 'success', text: '취향을 저장했어요.' });
  };

  return (
    <div>
      <div className="space-y-7">
        <ChipGroup legend="배전도" options={[...ROAST_LEVELS]} selected={roast} onToggle={change(setRoast)} />
        <ChipGroup legend="가공 방식" options={[...PROCESS_ORDER]} selected={process} onToggle={change(setProcess)} />
        <ChipGroup
          legend="좋아하는 향"
          options={FLAVOR_FAMILIES.map((f) => f.name)}
          selected={flavors}
          onToggle={change(setFlavors)}
          colors={flavorColors}
        />
        <ChipGroup legend="주로 쓰는 추출 도구" options={BREW_METHODS} selected={methods} onToggle={change(setMethods)} />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <SecondaryButton onClick={save} disabled={busy || !dirty}>
          {busy ? '저장 중' : '취향 저장'}
        </SecondaryButton>
        {message && <FormMessage tone={message.tone}>{message.text}</FormMessage>}
      </div>

    </div>
  );
}
