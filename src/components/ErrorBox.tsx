interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorBox({ message, onRetry }: Props) {
  return (
    <div className="rounded border border-stone-300 bg-white p-6">
      <p className="font-semibold">데이터를 불러오지 못했어요.</p>
      <p className="mt-1 text-sm text-stone-600">
        Supabase 연결 정보와 테이블 읽기 권한(RLS 정책)을 확인한 뒤 다시 시도해 주세요.
      </p>
      <p className="mt-2 break-all text-xs text-stone-500">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-ink/85"
      >
        다시 시도
      </button>
    </div>
  );
}
