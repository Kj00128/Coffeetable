import { getFlavorTheme } from '../lib/flavorTheme';

interface Props {
  notes: string[];
  size?: 'sm' | 'md' | 'lg';
  /** 사진 위에 얹을 때 true: 점 뒤의 사진만 살짝 흐리게 해서 점이 또렷하게 보이게 합니다 */
  onPhoto?: boolean;
}

/**
 * 플레이버 노트 색 점 (사진 칸 오른쪽 아래)
 * - 사진이 없으면 바탕 없이 점만
 * - 사진이 있으면 점 뒤 사진을 흐리게(유리처럼) 처리해 사진 색에 자연스럽게 섞이게
 * 마우스를 올리면 노트 이름이 보입니다.
 */
export function FlavorDots({ notes, size = 'md', onPhoto = false }: Props) {
  if (notes.length === 0) return null;

  const dot = size === 'sm' ? 'h-1.5 w-1.5' : size === 'lg' ? 'h-2.5 w-2.5' : 'h-2 w-2';
  const place = size === 'sm' ? 'bottom-1.5 right-1.5' : 'bottom-2.5 right-2.5';
  const pad = onPhoto ? (size === 'sm' ? 'gap-1 px-1.5 py-1' : 'gap-1.5 px-2 py-1.5') : size === 'sm' ? 'gap-1' : 'gap-1.5';
  const glass = onPhoto ? 'rounded-full bg-white/10 backdrop-blur-md' : '';

  return (
    <span
      className={`absolute flex items-center ${place} ${pad} ${glass}`}
      title={notes.join(', ')}
      aria-label={`플레이버 노트: ${notes.join(', ')}`}
      role="img"
    >
      {notes.slice(0, 4).map((note, i) => (
        <span
          key={`${note}-${i}`}
          className={`rounded-full ${dot} ${onPhoto ? 'ring-1 ring-white/60' : ''}`}
          style={{ backgroundColor: getFlavorTheme(note).bar }}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
