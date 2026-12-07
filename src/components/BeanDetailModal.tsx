import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { BeanWithRoastery } from '../types';
import { getFlavorTheme } from '../lib/flavorTheme';
import { formatKRW, formatWeight, pricePer100g } from '../lib/format';
import { FlavorTag } from './FlavorTag';
import { RoastScale } from './RoastScale';

interface Props {
  bean: BeanWithRoastery;
  onClose: () => void;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="border-b border-stone-400/60 pb-2 font-serif text-base font-semibold">{children}</h3>;
}

function SpecRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_1fr] gap-3 border-b border-stone-200 py-2.5 text-sm last:border-b-0">
      <dt className="text-stone-600">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** 모바일에서는 전체 화면, 데스크톱에서는 오른쪽 사이드 드로어로 표시됩니다. */
export function BeanDetailModal({ bean, onClose }: Props) {
  const { roastery } = bean;
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const theme = getFlavorTheme(bean.flavor_notes[0]);
  const per100 = pricePer100g(bean.price, bean.weight_g);
  const brewGuide = bean.brew_guide?.trim();
  const hasImage = Boolean(bean.image_url) && !imageFailed;
  const hasLogo = Boolean(roastery.logo_url) && !logoFailed;

  // 열릴 때: 스크롤 잠금 + 닫기 버튼에 포커스. 닫힐 때: 원래 포커스 복원.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  // ESC로 닫기 + Tab 포커스가 모달 밖으로 나가지 않게 가둠
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;

      const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />

      <div
        ref={panelRef}
        className="relative flex h-full w-full flex-col bg-sand shadow-xl sm:max-w-xl sm:border-l sm:border-stone-400/50"
      >
        <div className="h-1.5 shrink-0" style={{ backgroundColor: theme.bar }} />

        <div className="flex shrink-0 items-center justify-between border-b border-stone-400/40 px-5 py-3">
          <span className="text-sm text-stone-600">원두 상세</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="-mr-1.5 rounded p-1.5 text-stone-600 hover:bg-stone-300/70 hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {hasImage && (
            <img
              src={bean.image_url as string}
              alt={`${roastery.name} ${bean.name}`}
              onError={() => setImageFailed(true)}
              className="aspect-[4/3] w-full object-cover"
            />
          )}

          <div className="space-y-8 px-5 py-6">
            <div>
              <p className="flex items-center gap-2 text-sm text-stone-600">
                <span className="font-semibold text-stone-800">{roastery.name}</span>
                <span className="border-l border-stone-400 pl-2">{roastery.region}</span>
              </p>
              <h2 id={titleId} className="mt-2 font-serif text-2xl font-semibold leading-snug">
                {bean.name}
              </h2>
              <p
                className={`mt-3 inline-block rounded-sm border px-2 py-0.5 text-xs font-medium ${
                  bean.is_available
                    ? 'border-transparent bg-paper text-ink'
                    : 'border-stone-400/60 bg-stone-300/60 text-stone-700'
                }`}
              >
                {bean.is_available ? '판매 중' : '품절'}
              </p>
            </div>

            {bean.flavor_notes.length > 0 && (
              <section>
                <SectionTitle>테이스팅 노트</SectionTitle>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {bean.flavor_notes.map((note, i) => (
                    <li key={`${note}-${i}`}>
                      <FlavorTag note={note} size="md" />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <SectionTitle>스펙</SectionTitle>
              <dl className="mt-3 rounded bg-paper px-4">
                <SpecRow label="산지/농장">{bean.origin}</SpecRow>
                {bean.variety && <SpecRow label="품종">{bean.variety}</SpecRow>}
                <SpecRow label="가공 방식">{bean.process}</SpecRow>
                <SpecRow label="배전도">
                  <span className="inline-flex items-center gap-2">
                    {bean.roast_level}
                    <RoastScale level={bean.roast_level} />
                  </span>
                </SpecRow>
                <SpecRow label="용량">{formatWeight(bean.weight_g)}</SpecRow>
                <SpecRow label="가격">
                  <span className="font-semibold tabular-nums">{formatKRW(bean.price)}</span>
                  {per100 !== null && (
                    <span className="ml-2 text-stone-500 tabular-nums">(100g당 {formatKRW(per100)})</span>
                  )}
                </SpecRow>
              </dl>
            </section>

            {/* brew_guide 가 있을 때만 렌더링 */}
            {brewGuide && (
              <section>
                <SectionTitle>추천 추출 가이드</SectionTitle>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-700">{brewGuide}</p>
              </section>
            )}

            <section>
              <SectionTitle>로스터리 소개</SectionTitle>
              <div className="mt-3 flex gap-3 rounded bg-paper p-4">
                {hasLogo && (
                  <img
                    src={roastery.logo_url as string}
                    alt=""
                    onError={() => setLogoFailed(true)}
                    className="h-10 w-10 shrink-0 object-contain"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{roastery.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">{roastery.description}</p>
                  <a
                    href={roastery.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent-ink underline underline-offset-2 hover:text-ink"
                  >
                    공식몰 방문
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="shrink-0 border-t border-stone-400/50 bg-sand px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          <a
            href={bean.product_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded bg-accent px-4 py-3 text-sm font-semibold text-ink hover:bg-accent-light"
          >
            공식 로스터리에서 구매하기
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
