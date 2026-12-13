import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { SORT_OPTIONS } from '../lib/options';
import type { SortKey } from '../types';

interface Props {
  value: SortKey;
  onChange: (value: SortKey) => void;
}

/**
 * 정렬 선택. 기기 기본 선택창(안드로이드/아이폰 팝업)은 사이트 디자인과 따로 놀아서,
 * 사이트 스타일에 맞춘 펼침 목록을 직접 그립니다.
 * 키보드: ↑↓로 이동, Enter/Space로 선택, Esc로 닫기.
 */
export function SortSelect({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const selectedIndex = Math.max(
    0,
    SORT_OPTIONS.findIndex((o) => o.value === value),
  );
  const selected = SORT_OPTIONS[selectedIndex];

  const openList = () => {
    setActive(selectedIndex);
    setOpen(true);
  };

  const close = (focusButton = true) => {
    setOpen(false);
    if (focusButton) buttonRef.current?.focus();
  };

  const choose = (index: number) => {
    onChange(SORT_OPTIONS[index].value);
    close();
  };

  // 바깥을 누르면 닫기
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // 열리면 목록에 키보드 초점
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  const onButtonKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openList();
    }
  };

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const last = SORT_OPTIONS.length - 1;
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((i) => (i >= last ? 0 : i + 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((i) => (i <= 0 ? last : i - 1));
        break;
      case 'Home':
        e.preventDefault();
        setActive(0);
        break;
      case 'End':
        e.preventDefault();
        setActive(last);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(active);
        break;
      case 'Escape':
        e.preventDefault();
        close();
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`정렬: ${selected.label}`}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onButtonKeyDown}
        className={`inline-flex items-center gap-2 border-b py-1.5 font-mono text-xs tracking-[0.14em] transition-colors ${
          open ? 'border-ink text-ink' : 'border-stone-400 hover:border-ink'
        }`}
      >
        {selected.label}
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className={`text-stone-500 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label="정렬"
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={onListKeyDown}
          className="absolute right-0 top-full z-40 mt-2 min-w-[11rem] border border-ink bg-paper py-1 shadow-[0.25rem_0.25rem_0_0_rgba(30,30,32,0.08)] focus:outline-none"
        >
          {SORT_OPTIONS.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => choose(index)}
                onPointerEnter={() => setActive(index)}
                className={`flex cursor-pointer items-center justify-between gap-4 px-4 py-2.5 font-mono text-xs tracking-[0.14em] ${
                  index === active ? 'bg-sand/60' : ''
                } ${isSelected ? 'text-ink' : 'text-stone-600'}`}
              >
                {option.label}
                {isSelected && <Check size={14} strokeWidth={1.75} className="text-accent" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
