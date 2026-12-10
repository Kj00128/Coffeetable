interface Props {
  message: string;
  onRetry: () => void;
  title?: string;
}

export function ErrorBox({ message, onRetry, title = '데이터를 불러오지 못했어요.' }: Props) {
  return (
    <div className="border border-stone-300 p-6">
      <p className="text-lg">{title}</p>
      <p className="mt-2 font-sans text-sm text-stone-600">
        Supabase 연결 정보와 테이블 읽기 권한(RLS 정책)을 확인한 뒤 다시 시도해 주세요.
      </p>
      <p className="mt-2 break-all font-mono text-xs text-stone-500">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 bg-ink px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-paper hover:bg-ink/85"
      >
        다시 시도
      </button>
    </div>
  );
}
