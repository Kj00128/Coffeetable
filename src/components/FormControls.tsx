import type { ReactNode } from 'react';

/** 입력칸 공통 스타일: 아래 선만 있는 에디토리얼 입력칸 */
export const inputClass =
  'w-full border-0 border-b border-stone-400 bg-transparent px-0 py-2.5 font-sans text-[16px] placeholder:text-stone-400 focus:border-ink focus:outline-none focus:ring-0 disabled:text-stone-500';

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="eyebrow block">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {hint && <p className="mt-2 font-sans text-xs text-stone-500">{hint}</p>}
    </div>
  );
}

export function PrimaryButton({
  children,
  disabled,
  type = 'submit',
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  type?: 'submit' | 'button';
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="w-full bg-ink px-5 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-paper hover:bg-ink/85 disabled:cursor-not-allowed disabled:bg-stone-400"
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  disabled,
  type = 'button',
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  type?: 'submit' | 'button';
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="border border-ink px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:border-stone-300 disabled:text-stone-400 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

/** 오류(빨강 계열 대신 포인트 컬러의 진한 톤)와 안내 메시지 */
export function FormMessage({ tone, children }: { tone: 'error' | 'success'; children: ReactNode }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`border-l-2 py-1 pl-3 font-sans text-sm ${
        tone === 'error' ? 'border-accent text-accent-ink' : 'border-ink text-ink'
      }`}
    >
      {children}
    </p>
  );
}

/** 샘플 로그인 안내 */
export function DemoNotice() {
  return (
    <p className="border border-dashed border-stone-400 px-4 py-3 font-sans text-sm leading-relaxed text-stone-600">
      Supabase 연결 전이라 <strong className="font-semibold text-ink">샘플 로그인</strong>으로 동작해요. 아무 이메일로나
      로그인되고, 정보는 이 브라우저에만 저장돼요. 실제 계정이 만들어지지 않습니다.
    </p>
  );
}

export function Checkbox({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 font-sans text-sm leading-relaxed text-stone-700">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded-none border-stone-400 accent-ink"
      />
      <span>{children}</span>
    </label>
  );
}
