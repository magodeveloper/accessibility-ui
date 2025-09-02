import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react-swc';
import { defineConfig, loadEnv } from 'vite';
import inspect from 'vite-plugin-inspect';

export default defineConfig(({ mode }) => {
  // Cargar variables de entorno
  const env = loadEnv(mode, '', '');

  return {
    plugins: [
      react(),
      inspect(), // Plugin para debugging
    ],

    // Variables de entorno disponibles en el cliente
    define: {
      __APP_VERSION__: JSON.stringify(env.VITE_APP_VERSION || '1.0.0'),
    },

    // Configuración del servidor de desarrollo
    server: {
      port: 3000,
      host: true,
      strictPort: true, // Forzar el puerto, no buscar alternativas
      // Headers de seguridad para desarrollo
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'X-XSS-Protection': '1; mode=block',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      },
      // Proxy para desarrollo - redirige /api/* al gateway
      proxy: {
        '/api': {
          target: env.VITE_GATEWAY_URL || 'http://localhost:8100',
          changeOrigin: true,
          secure: false,
          // Headers adicionales de seguridad
          headers: {
            'X-Forwarded-Proto': 'https',
            'X-Forwarded-Host': 'localhost:5173',
          },
          configure: proxy => {
            proxy.on('error', err => {
              console.log('proxy error', err);
            });
            proxy.on('proxyReq', (proxyReq, req) => {
              console.log('Sending Request to the Target:', req.method, req.url);
              // Agregar headers de seguridad
              proxyReq.setHeader('X-Real-IP', '127.0.0.1');
              proxyReq.setHeader('X-Forwarded-For', '127.0.0.1');
            });
            proxy.on('proxyRes', (proxyRes, req) => {
              console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
            });
          },
        },
      },
    },

    // Configuración de build
    build: {
      outDir: 'dist',
      sourcemap: mode === 'development',
      // Tamaño de chunk warning aumentado para evitar warnings innecesarios
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: id => {
            // React y React-DOM en chunk separado
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'react-vendor';
            }

            // Material-UI en chunk separado (es grande)
            if (
              id.includes('@mui/material') ||
              id.includes('@mui/system') ||
              id.includes('@emotion')
            ) {
              return 'mui-vendor';
            }

            // Iconos de Material-UI por separado
            if (id.includes('@mui/icons-material')) {
              return 'mui-icons';
            }

            // React Query y estado
            if (id.includes('@tanstack/react-query') || id.includes('zustand')) {
              return 'state-vendor';
            }

            // Librerías de formularios
            if (id.includes('react-hook-form') || id.includes('@hookform')) {
              return 'forms-vendor';
            }

            // Router
            if (id.includes('react-router')) {
              return 'router-vendor';
            }

            // Utilidades y axios
            if (id.includes('axios') || id.includes('lodash') || id.includes('date-fns')) {
              return 'utils-vendor';
            }

            // Librerías de exportación (ExcelJS, jsPDF)
            if (id.includes('exceljs') || id.includes('jspdf') || id.includes('file-saver')) {
              return 'export-vendor';
            }

            // Charts y visualizaciones
            if (
              id.includes('chart.js') ||
              id.includes('recharts') ||
              id.includes('react-chartjs')
            ) {
              return 'charts-vendor';
            }

            // Otras dependencias grandes de node_modules
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          },
          // Configuración de nombres de archivos para cache busting
          entryFileNames: `assets/[name].[hash].js`,
          chunkFileNames: `assets/[name].[hash].js`,
          assetFileNames: `assets/[name].[hash].[ext]`,
        },
      },
      // Minificación mejorada
      minify: 'terser',
    },

    // Alias de rutas
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('src', import.meta.url)),
        '@api': fileURLToPath(new URL('src/api', import.meta.url)),
        '@assets': fileURLToPath(new URL('src/assets', import.meta.url)),
        '@components': fileURLToPath(new URL('src/components', import.meta.url)),
        '@constants': fileURLToPath(new URL('src/constants', import.meta.url)),
        '@data': fileURLToPath(new URL('src/data', import.meta.url)),
        '@features': fileURLToPath(new URL('src/features', import.meta.url)),
        '@hooks': fileURLToPath(new URL('src/hooks', import.meta.url)),
        '@i18n': fileURLToPath(new URL('src/i18n', import.meta.url)),
        '@routes': fileURLToPath(new URL('src/routes', import.meta.url)),
        '@store': fileURLToPath(new URL('src/store', import.meta.url)),
        '@styles': fileURLToPath(new URL('src/styles', import.meta.url)),
        '@theme': fileURLToPath(new URL('src/theme', import.meta.url)),
        '@types': fileURLToPath(new URL('src/types', import.meta.url)),
        '@utils': fileURLToPath(new URL('src/utils', import.meta.url)),
        '@views': fileURLToPath(new URL('src/views', import.meta.url)),
      },
    },

    // Optimización de dependencias
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        '@mui/material',
        '@tanstack/react-query',
        'axios',
        'zustand',
        'exceljs', // Agregado para la nueva dependencia
        'react-hook-form',
        '@hookform/resolvers',
      ],
    },
  };
});
