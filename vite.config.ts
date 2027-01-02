import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: {
    // 개발할 때 /api 요청을 백엔드로 넘긴다. 주소는 .env.development.local의 BACKEND_URL에 적는다.
    proxy: {
      '/api': {
        target: loadEnv(mode, process.cwd(), '').BACKEND_URL || 'http://localhost:8080',
        changeOrigin: true,
        // 개발 서버가 대신 부르는 것이라 브라우저 주소를 넘기지 않는다. 휴대폰으로 볼 때도 되게 한다.
        configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
      },
    },
  },
}))
