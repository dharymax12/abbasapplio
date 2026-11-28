import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'abbasapplio — استوديو الصوت بالذكاء الاصطناعي',
        short_name: 'abbasapplio',
        description: 'واجهة عربية لإدارة مشاريع تحويل الصوت والتدريب باستخدام Applio وGoogle Colab.',
        lang: 'ar',
        dir: 'rtl',
        theme_color: '#090a12',
        background_color: '#090a12',
        display: 'standalone',
        start_url: './',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
      },
      workbox: {
        navigateFallback: 'index.html',
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        cleanupOutdatedCaches: true
      }
    })
  ]
});
