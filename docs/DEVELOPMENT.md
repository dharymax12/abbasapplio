# Development

## Requirements

- Node.js 20+ (Node 22 recommended)
- npm 10+

## Run locally

```bash
cd abbasapplio
cp .env.example .env
npm install
npm run dev
```

Vite prints the local URL. User files and preferences are saved in IndexedDB for the browser origin.

## Validation

```bash
npm run check
npm test
npm run build
npm run preview
```

## PWA

The production build includes a service worker and web manifest. Installability requires HTTPS (or localhost). The service worker caches the application shell only; it does not make external Colab/Gradio sessions available offline.

## Future Android packaging

The project includes `capacitor.config.ts` and Capacitor dependencies. After a successful web build, a developer can run `npm run cap:android` and then `npm run cap:sync`. Android packaging and OAuth/native authentication are not part of this initial release.
