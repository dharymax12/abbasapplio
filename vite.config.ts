import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'abbasapplio — AI Voice Studio',
        short_name: 'abbasapplio',
        description: 'Arabic-first Applio workflow studio',
        theme_color: '#090a12',
        background_color: '#090a12',
        display: 'standalone',
        start_url: './',
        dir: 'rtl',
        lang: 'ar',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
      },
      workbox: { navigateFallback: 'index.html', globPatterns: ['**/*.{js,css,html,svg,woff2}'] }
    })
  ],
  base: './'
});