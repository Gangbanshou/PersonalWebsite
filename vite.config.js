import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    host: true,
    strictPort: true, // 如果端口被占用，不会自动尝试下一个端口
    open: false // 不自动打开浏览器
  },
  preview: {
    port: 4173,
    host: true,
    strictPort: true
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'terser'
  }
});