import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Content Security Policy for the production build (served by "npm run preview" here, by your web server later).
// Scripts and styles only from our own site: an injected inline script is refused by the browser.
// 8000 = the API during the lab; replace http://localhost:8000 by your real API address in production.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: http://localhost:8000",
  "connect-src 'self' http://localhost:8000",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const securityHeaders = {
  'Content-Security-Policy': csp,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: { sourcemap: false }, // no source code for visitors in production
  preview: { headers: securityHeaders },
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
  },
})
