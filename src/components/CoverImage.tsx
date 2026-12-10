import { useState, type ReactNode } from 'react';

interface Props {
  src: string | null;
  alt: string;
  className?: string;
  /** 사진이 없거나 로딩에 실패했을 때 대신 보여줄 것 (없으면 아무것도 그리지 않음) */
  fallback?: ReactNode;
  /** 에디토리얼 톤으로 살짝 채도를 낮출지 (칼럼 사진용). 상품 사진은 원래 색 그대로 */
  muted?: boolean;
}

/**
 * 크기를 제한한 사진. src 가 없거나 로딩에 실패하면 fallback 만 그려서
 * 빈 상자나 깨진 이미지가 보이지 않습니다.
 */
export function CoverImage({ src, alt, className = '', fallback = null, muted = true }: Props) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <>{fallback}</>;

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`w-full object-cover ${muted ? 'grayscale-[15%]' : ''} ${className}`}
    />
  );
}
