import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'favicon.svg', 'sounds/*', 'exercises/*'],
      manifest: {
        name: 'Solo Leveling Fitness',
        short_name: 'SL Fitness',
        description: 'Tu sistema RPG personal de gym',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        orientation: 'portrait',
        // SVG icon — sharp at any size. Supported in Chrome 95+, Safari 16+,
        // Firefox 110+. Older browsers fall back to default app icon at install time.
        icons: [
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,gif,mp3,woff2}'],
      },
    }),
  ],
});
