import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(() => {
  return {
    envPrefix: 'REACT_APP_',
    server: {
      port: 3000,
    },
    build: {
      outDir: 'build',
    },
    resolve: {
      alias: [
        { find: '@assets', replacement: '/src/assets' },
        { find: '@components', replacement: '/src/components' },
        { find: '@pages', replacement: '/src/pages' },
        { find: '@core', replacement: '/src/core' },
        { find: '@app', replacement: '/src/app' },
        { find: '@routes', replacement: '/src/routes' },
        { find: '@redux', replacement: '/src/redux' }
      ],
    },
    plugins: [react()]
  };
});