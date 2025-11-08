import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react-swc';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '', '');

  return {
    plugins: [react()],

    // Variables de entorno para el cliente
    define: {
      __APP_VERSION__: JSON.stringify(env.VITE_APP_VERSION || '1.0.0'),
    },

    // Servidor de desarrollo
    server: {
      port: 3000,
      host: true,
      strictPort: true,
      // Proxy para redirigir /api/* al backend Gateway
      proxy: {
        '/api': {
          target: env.VITE_GATEWAY_URL || 'http://localhost:8100',
          changeOrigin: true,
          secure: false,
          // Sin rewrite - mantener el path original /api/v1/translate
        },
      },
    },

    // Configuración de build simplificada
    build: {
      outDir: 'dist',
      sourcemap: mode === 'development',
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          // Separación básica de chunks
          manualChunks: {
            // Vendor libraries separadas
            'react-vendor': ['react', 'react-dom'],
            'mui-vendor': [
              '@mui/material',
              '@mui/icons-material',
              '@emotion/react',
              '@emotion/styled',
            ],
            'utils-vendor': ['axios', 'date-fns', 'zod', 'i18next', 'react-i18next'],
          },
        },
      },
      minify: 'terser',
    },

    // Alias simplificados
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('src', import.meta.url)),
        '@api': fileURLToPath(new URL('src/api', import.meta.url)),
        '@components': fileURLToPath(new URL('src/components', import.meta.url)),
        '@features': fileURLToPath(new URL('src/features', import.meta.url)),
        '@hooks': fileURLToPath(new URL('src/hooks', import.meta.url)),
        '@store': fileURLToPath(new URL('src/store', import.meta.url)),
        '@types': fileURLToPath(new URL('src/types', import.meta.url)),
        '@utils': fileURLToPath(new URL('src/utils', import.meta.url)),
      },
    },

    // Dependencias a optimizar
    optimizeDeps: {
      include: ['react', 'react-dom', '@mui/material', '@tanstack/react-query', 'axios', 'zustand'],
    },
  };
});
