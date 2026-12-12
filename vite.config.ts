// vite.config.ts

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // server: {
  //   proxy: {
  //     '/gutendex': {
  //       target: 'https://gutendex.com',
  //       changeOrigin: true,
  //       secure: true,
  //       rewrite: (path) =>
  //         path.replace(/^\/gutendex/, ''),
  //     },
  //   },
  // },
});