import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Load env from root directory (where .env.local is)
  loadEnv(mode, path.resolve(__dirname, '../..'), '');

  return {
    root: '.',
    // Tell Vite where to look for .env files
    envDir: path.resolve(__dirname, '../..'),
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@ziroeda/shared': path.resolve(__dirname, '../shared/src'),
        '@ziroeda/components': path.resolve(__dirname, '../components/src'),
      }
    }
  };
});
