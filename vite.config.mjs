import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteStaticCopy } from 'vite-plugin-static-copy' ; 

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
        { find: '@redux', replacement: '/src/redux' },
        { find: '@customHooks', replacement: '/src/customHooks' }
      ],
    },
    plugins: [
      react({
        babel: {
          plugins: [
            [
              '@emotion/babel-plugin',
              {
                sourceMap: true,
                autoLabel: 'dev-only',
                labelFormat: '[local]',
              },
            ],
          ],
        },
      }),
      viteStaticCopy({
        targets: [
          {
            src: 'src/assets/icons/envSpecific/manifest',
            dest: 'assets'
          }
        ]
      })
    ],
  };
});