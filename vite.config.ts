import { defineConfig, type Plugin } from 'vite';

/**
 * Removes the 29.5 MB `ort-wasm-*.wasm` binary from production `dist/assets/`
 * so the bundle stays well under EdgeOne / Cloudflare Pages' 25 MiB single-file limit.
 * Production loads matching WASM files from a fast CDN via `ort.env.wasm.wasmPaths`.
 */
function stripOversizedOrtWasm(): Plugin {
  return {
    name: 'strip-oversized-ort-wasm',
    apply: 'build',
    generateBundle(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        if (fileName.includes('ort-wasm') && fileName.endsWith('.wasm')) {
          delete bundle[fileName];
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [stripOversizedOrtWasm()],
  optimizeDeps: {
    exclude: ['onnxruntime-web'],
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
