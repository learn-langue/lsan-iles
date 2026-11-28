import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'],
      manifest: {
        id: './',
        name: 'Lsan',
        short_name: 'Lsan',
        description: 'Apprendre la darija algérienne et le kabyle',
        lang: 'fr',
        theme_color: '#fffbf5',
        background_color: '#fffbf5',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
    }),
  ],
  // Adresse locale personnalisée : http://lsan.localhost:5173 (les navigateurs résolvent *.localhost tout seuls).
  server: { port: 5173, open: 'http://lsan.localhost:5173/' },
  preview: { port: 4173, open: 'http://lsan.localhost:4173/' },
  test: { environment: 'node' },
});
