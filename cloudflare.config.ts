import { defineConfig } from 'cf/config';

// Static assets only. `cf deploy ./dist` publishes gridzero.3box.win;
// `cf deploy --mode moved ./dist-moved` publishes the gridzero.win copy with the
// "moved" note until that domain lapses on September 3, 2027.
export default defineConfig(({ mode }) => ({
  accountId: '5d4686ac2f240572519af665b6dd340b',
  worker: {
    name: mode === 'moved' ? 'gridzero-moved' : 'gridzero',
    compatibilityDate: '2026-12-01',
    domains: [mode === 'moved' ? 'gridzero.win' : 'gridzero.3box.win'],
    assets: { htmlHandling: 'auto-trailing-slash', notFoundHandling: '404-page' },
  },
}));
