import { defineConfig, type Connect, type Plugin } from 'vite'
import { createReadStream, statSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

function localStudyPack(): Plugin {
  const file = process.env.MEDICAL_LOCAL_PACK
  function mount(middlewares: Connect.Server) {
    if (!file) return
    middlewares.use('/local-study-pack.json', (request, response, next) => {
      if (request.url !== '/' && request.url !== '') return next()
      if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')) {
        response.writeHead(403).end()
        return
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') { response.writeHead(405).end(); return }
      try {
        const info = statSync(file)
        if (!info.isFile()) { response.writeHead(404).end(); return }
        response.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': info.size,
          'Cache-Control': 'no-store', 'X-Local-Medical-Pack': 'true' })
        if (request.method === 'HEAD') response.end()
        else createReadStream(file).on('error', () => response.destroy()).pipe(response)
      } catch { response.writeHead(404).end() }
    })
  }
  return { name: 'local-study-pack', configureServer: server => mount(server.middlewares),
    configurePreviewServer: server => mount(server.middlewares) }
}

export default defineConfig({
  base: process.env.VITE_BASE || '/',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react-runtime'
          if (/node_modules[\\/](dexie|yaml|papaparse)[\\/]/.test(id)) return 'local-data'
        },
      },
    },
  },
  plugins: [
    react(),
    localStudyPack(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        id: './', name: 'Medical English · 医学英语', short_name: '医学英语',
        description: '离线学习临床医学英语', lang: 'zh-CN', start_url: './', scope: './',
        display: 'standalone', background_color: '#f9f8f5', theme_color: '#f9f8f5',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,woff,woff2}'], navigateFallback: 'index.html' },
    }),
  ],
})
