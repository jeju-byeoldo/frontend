import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // 백엔드(Spring)를 내 컴퓨터에서 켰을 때 /api 요청을 그쪽으로 넘긴다.
    proxy: { '/api': 'http://localhost:8080' },
  },
})
