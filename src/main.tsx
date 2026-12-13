import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { setupAnalytics } from './lib/analytics';

/**
 * 넓은 화면에서는 글자 기준 크기(html font-size)가 화면 폭에 비례해 커집니다 (index.css).
 * 아이콘은 픽셀 크기로 그려지므로, 같은 배율을 --ui-scale 로 알려 함께 키웁니다.
 */
function syncUiScale() {
  const root = document.documentElement;
  const base = parseFloat(getComputedStyle(root).fontSize) || 16;
  root.style.setProperty('--ui-scale', String(base / 16));
}
syncUiScale();
window.addEventListener('resize', syncUiScale);

// 방문 통계 (Vercel Web Analytics)
setupAnalytics();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
