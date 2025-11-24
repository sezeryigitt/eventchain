import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
  plugins: [
    react(),
    // Bundle analyzer (only in build)
    process.env.ANALYZE && visualizer({ open: true, gzipSize: true, brotliSize: true })
  ].filter(Boolean),
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    // Optimize chunk sizes
    chunkSizeWarningLimit: 800,
    // Enable minification
    minify: 'terser',
    target: 'es2015', // Better mobile browser support
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
        passes: 2, // More aggressive compression for mobile
        unsafe_arrows: true,
        unsafe_methods: true,
      },
      mangle: {
        safari10: true, // Better mobile Safari compatibility
      },
    },
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks: (id) => {
          // Vendor chunks
          if (id.includes('node_modules')) {
            // React core
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'react-vendor';
            }
            // Map libraries (heavy) - lazy load these
            if (id.includes('leaflet') || id.includes('react-leaflet')) {
              return 'map-vendor';
            }
            // Chart libraries
            if (id.includes('recharts') || id.includes('d3-')) {
              return 'chart-vendor';
            }
            // Toast notifications
            if (id.includes('react-hot-toast')) {
              return 'toast-vendor';
            }
            // Ethers (heavy crypto library)
            if (id.includes('ethers')) {
              return 'ethers-vendor';
            }
            // Other vendors
            return 'vendor';
          }
          // Feature-based splitting
          if (id.includes('/features/events/')) {
            return 'events';
          }
          if (id.includes('/features/tickets/')) {
            return 'tickets';
          }
          if (id.includes('/features/calendar/')) {
            return 'calendar';
          }
        },
        // Optimize asset file names
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          } else if (/woff2?|ttf|otf|eot/i.test(ext)) {
            return `assets/fonts/[name]-[hash][extname]`;
          } else if (/css/i.test(ext)) {
            return `assets/[name]-[hash][extname]`;
          }
          // Force .js extension for non-css, non-image, non-font assets
          return `assets/[name]-[hash].js`;
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: (chunkInfo) => {
          // Always output .js files, never .jsx
          return 'assets/js/[name]-[hash].js';
        },
      },
    },
    // CSS code splitting
    cssCodeSplit: true,
    // Optimize CSS
    cssMinify: true,
  },
  preview: {
    port: 5173,
    strictPort: false,
  },
  server: {
    host: true,
    port: 5173,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
    exclude: ['leaflet'], // Don't pre-bundle heavy deps, lazy load them instead
  },
  // Performance hints
  esbuild: {
    legalComments: 'none', // Remove comments for smaller builds
    treeShaking: true,
  },
})
