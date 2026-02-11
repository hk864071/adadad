import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteStaticCopy } from 'vite-plugin-static-copy'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/@ricky0123/vad-web/dist/vad.worklet.bundle.min.js',
          dest: ''
        },
        {
          src: 'node_modules/@ricky0123/vad-web/dist/*.onnx',
          dest: ''
        },
        {
          src: 'node_modules/onnxruntime-web/dist/*.wasm',
          dest: ''
        }
      ]
    })
  ],
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    }
  },
  optimizeDeps: {
    exclude: ['@ricky0123/vad-web']
  },
  build: {
    commonjsOptions: {
      include: [/onnxruntime-web/, /node_modules/]
    }
  },
  resolve: {
    alias: {
      'onnxruntime-web': 'onnxruntime-web/dist/ort.mjs'
    }
  }
})
