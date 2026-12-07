# GridZero

Free, open-source Sudoku for the web. No accounts, ads, or tracking.

`/` is the game lobby. Choose difficulty, mode, and source, then Play.
`/play/` is the board and resumes a saved game. `/about/` contains project,
installation, and offline information.

## Development

Node 24 or newer:

```sh
npm ci
npm run dev
```

Astro listens on the local network and prints a QR code for the lobby.
Connect phones to the same Wi-Fi for live updates. If Astro starts in background
mode, `npx astro dev logs` shows the QR; `npx astro dev stop` stops it.
HTTPS is required for physical-device offline/PWA testing.

## Checks

```sh
npm test
npm run build
python3 tools/check_site.py
npx playwright install chromium webkit
npm run test:ui
```

Deploy with the `cf` CLI (never Wrangler) as an assets-only Worker, configured in
`cloudflare.config.ts`:

```sh
npm run deploy        # gridzero.3box.win
npm run deploy:moved  # gridzero.win
```

Both build, then run `npm run test:fit` and stop before deploying if any screen
is wider or taller than a phone, tablet or landscape viewport
(`tests/browser/fit.spec.ts`).

`dist-moved/` is the same app with a lobby note that
GridZero has moved. It is served at the old domain, gridzero.win, which will not
be renewed after September 3, 2027.

## Project

- [Product specification](docs/SPEC.md)
- [Gameplay and state-machine diagrams](GAMEPLAY.md)
- [Browser verification and handoff](docs/web-verification.md)
- [Release checks](docs/GO-LIVE.md)
- [Puzzle provenance](docs/puzzle-data.md)

The 8,000-puzzle collection lives in `src/data/` and is imported at build
time. Code and original artwork are MIT licensed; puzzle data is public domain.

The retired iOS and Android implementations are preserved on the
[`walled-garden`](https://github.com/threeboxlabs/gridzero/tree/walled-garden) branch.
