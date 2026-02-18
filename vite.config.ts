import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  // Web-first base path for deployment to standard static hosts.
  base: '/',

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],

  build: {
    // Raise warning threshold (960KB is expected for a full app)
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          // Core React runtime — loaded first, cached forever
          'vendor-react': ['react', 'react-dom', 'react-router'],
          // Animation — large, but only needed after initial paint
          'vendor-motion': ['motion'],
          // Radix UI primitives — split from app code
          'vendor-radix': [
            '@radix-ui/react-dialog',
            '@radix-ui/react-select',
            '@radix-ui/react-tabs',
            '@radix-ui/react-tooltip',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-popover',
            '@radix-ui/react-scroll-area',
            '@radix-ui/react-accordion',
            '@radix-ui/react-switch',
          ],
          // MUI — only used in a few spots, isolate it
          'vendor-mui': ['@mui/material', '@emotion/react', '@emotion/styled'],
          // Director data — large static data files, load separately
          'data-directors': [
            './src/app/components/DirectorStyles',
            './src/app/components/DirectorFilmography',
          ],
        },
      },
    },
  },
})
