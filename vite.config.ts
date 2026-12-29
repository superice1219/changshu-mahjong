import { defineConfig, type Plugin } from 'vite';
import { createLanServer, type LanServerHandle } from './server/index.js';
import { getLocalLanIpv4List } from './server/net-utils.js';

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

/**
 * Automatically starts the LAN multiplayer & auth server alongside `npm run dev`
 * so opening the game port immediately enables LAN rooms and AppData persistence.
 */
function autoStartLanServer(): Plugin {
  let lanHandle: LanServerHandle | null = null;

  return {
    name: 'auto-start-lan-server',
    apply: 'serve',
    configureServer(viteServer) {
      void createLanServer({ port: 3000, host: '0.0.0.0' })
        .then((handle) => {
          lanHandle = handle;
          const cfg = handle.store.getConfig();
          const lanIps = getLocalLanIpv4List();
          const devPort = viteServer.config.server.port ?? 5173;
          console.log('\n🀄 [LAN 联机服务已随游戏端口自动启动]');
          for (const ip of lanIps) {
            console.log(`   局域网联机地址: http://${ip}:${devPort}  (或 http://${ip}:${handle.port})`);
          }
          console.log(`   访问码: ${cfg.accessCode} | AppData: ${handle.store.dataDir}\n`);
        })
        .catch((err: NodeJS.ErrnoException) => {
          if (err?.code === 'EADDRINUSE') {
            console.log('🀄 [LAN 联机服务已在 3000 端口运行，直接复用]');
          } else {
            console.error('⚠ 启动局域网联机服务失败:', err);
          }
        });

      viteServer.httpServer?.once('close', () => {
        if (lanHandle) {
          const toClose = lanHandle;
          lanHandle = null;
          void toClose.close();
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [stripOversizedOrtWasm(), autoStartLanServer()],
  optimizeDeps: {
    exclude: ['onnxruntime-web'],
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': 'http://127.0.0.1:3000',
      '/ws': {
        target: 'ws://127.0.0.1:3000',
        ws: true,
      },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
