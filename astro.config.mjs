import { defineConfig } from 'astro/config';
import { networkInterfaces } from 'node:os';
import qrcode from 'qrcode-terminal';

// GRIDZERO_MOVED=1 builds the copy served at the old gridzero.win domain.
const moved = process.env.GRIDZERO_MOVED === '1';

export default defineConfig({
  site: 'https://gridzero.3box.win',
  output: 'static',
  outDir: moved ? './dist-moved' : './dist',
  server: { host: true },
  devToolbar: { enabled: false },
  vite: { define: {
    __GRIDZERO_BUILD__: JSON.stringify(`gridzero-play-${Date.now()}`),
    __GRIDZERO_MOVED__: JSON.stringify(moved),
  } },
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  integrations: [{
    name: 'lan-qr',
    hooks: {
      'astro:server:start': ({ address }) => {
        const hosts = new Set(Object.entries(networkInterfaces())
          .filter(([name]) => !/^utun\d+$/.test(name))
          .flatMap(([, addresses]) => (addresses ?? [])
            .filter(info => info.family === 'IPv4' && !info.internal)
            .map(info => info.address)));
        for (const host of hosts) {
          const url = `http://${host}:${address.port}/`;
          console.log(`\nScan on the same Wi-Fi: ${url}`);
          qrcode.generate(url, { small: true });
        }
      },
    },
  }],
});
