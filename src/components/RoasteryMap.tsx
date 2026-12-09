import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface MapPoint {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

interface Props {
  /** useMemo 로 감싸서 넘겨주세요. 값이 바뀔 때마다 지도 범위가 다시 맞춰집니다. */
  points: MapPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** 이미지 파일 없이 HTML 로 그리는 핀 (포인트 컬러) */
function pinIcon(selected: boolean) {
  return L.divIcon({
    className: '',
    html: selected
      ? '<span class="flex h-8 w-8 items-center justify-center rounded-full bg-accent/40"><span class="block h-5 w-5 rounded-full border-[3px] border-ink bg-accent"></span></span>'
      : '<span class="flex h-8 w-8 items-center justify-center"><span class="block h-4 w-4 rounded-full border-2 border-ink bg-accent"></span></span>',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
}

/**
 * Leaflet + OpenStreetMap 지도 (API 키 불필요)
 * 나중에 카카오맵, 네이버 지도 등으로 바꾸려면 이 컴포넌트만 교체하면 됩니다.
 */
export function RoasteryMap({ points, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef(new Map<string, L.Marker>());
  const selectedIdRef = useRef(selectedId);
  const onSelectRef = useRef(onSelect);
  selectedIdRef.current = selectedId;
  onSelectRef.current = onSelect;

  // 1) 지도 생성 (처음 한 번)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 페이지 스크롤과 겹치지 않도록 마우스 휠 확대는 끕니다. (+/- 버튼, 더블 클릭은 사용 가능)
    const map = L.map(container, { scrollWheelZoom: false }).setView([36.3, 127.8], 7);

    const tileOptions: L.TileLayerOptions & { referrerPolicy?: string } = {
      maxZoom: 19,
      // OpenStreetMap 라이선스상 출처 표기가 필요합니다.
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      // OSM 타일 서버는 Referer 헤더를 요구합니다.
      referrerPolicy: 'origin',
    };
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', tileOptions).addTo(map);

    mapRef.current = map;
    const markers = markersRef.current;
    return () => {
      map.remove();
      mapRef.current = null;
      markers.clear();
    };
  }, []);

  // 2) 핀 만들기 + 모든 핀이 보이도록 범위 맞추기
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const markers = markersRef.current;
    markers.forEach((marker) => marker.remove());
    markers.clear();

    points.forEach((p) => {
      const marker = L.marker([p.latitude, p.longitude], {
        icon: pinIcon(p.id === selectedIdRef.current),
        title: p.name,
        alt: p.name,
      })
        .on('click', () => onSelectRef.current(p.id))
        .addTo(map);
      markers.set(p.id, marker);
    });

    if (points.length > 0) {
      const bounds = L.latLngBounds(points.map((p) => [p.latitude, p.longitude] as L.LatLngTuple));
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
    }
  }, [points]);

  // 3) 선택된 핀 강조 + 그 위치로 이동
  useEffect(() => {
    const map = mapRef.current;
    markersRef.current.forEach((marker, id) => {
      const selected = id === selectedId;
      marker.setIcon(pinIcon(selected));
      marker.setZIndexOffset(selected ? 1000 : 0);
    });

    if (map && selectedId) {
      const marker = markersRef.current.get(selectedId);
      if (marker) map.setView(marker.getLatLng(), Math.max(map.getZoom(), 12));
    }
  }, [selectedId]);

  return <div ref={containerRef} className="h-full w-full" role="region" aria-label="로스터리 지도" />;
}
