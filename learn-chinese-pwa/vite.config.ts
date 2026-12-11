import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['panda.svg'],
      manifest: {
        name: 'Learn Chinese',
        short_name: 'Learn Chinese',
        description: 'A friendly, interactive Mandarin learning school.',
        theme_color: '#16865b',
        background_color: '#f7fbf8',
        display: 'standalone',
        orientation: 'portrait',
        scope: './',
        start_url: './',
        icons: [
          { src: 'panda.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,json,woff2}'],
        navigateFallback: 'index.html'
      },
      devOptions: { enabled: true }
    })
  ]
})
