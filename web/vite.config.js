import { defineConfig } from 'vite'

export default defineConfig({
  // Use relative paths for assets so it works on GitHub Pages subdirectories
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Ensure the WASM files for ONNX are correctly handled during build
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
})
