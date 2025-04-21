import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['.successlink.net'], // Cho phép wildcard subdomain hoặc cụ thể như 'successlink.stechvn.org'
    host: true, // Hoặc bạn có thể dùng host: '0.0.0.0' nếu chạy trong LAN
    port: 5173,
  },
  optimizeDeps: {
    exclude: ['moment']
  }
})