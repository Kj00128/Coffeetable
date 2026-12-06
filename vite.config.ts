import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Codespaces 같은 클라우드 개발 환경의 미리보기 주소(*.app.github.dev)를 허용합니다.
  server: {
    host: true,
    allowedHosts: true,
  },
});
