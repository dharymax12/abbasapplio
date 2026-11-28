# Architecture

abbasapplio is a browser-first React + TypeScript PWA. The user interface organizes local audio/model assets and guides the user into the original Applio Colab runtime.

- src/App.tsx: responsive navigation and the application pages/workflows.
- src/db.ts: IndexedDB persistence for assets, projects, history and settings.
- src/colab.ts: official notebook URL, Gradio URL validation and external browser opening.
- src/styles.css: responsive dark UI and Arabic RTL visual system.
- vite.config.ts: Vite React app and PWA manifest/service worker.
- capacitor.config.ts: future Capacitor web-build target.

## Processing model

The browser never claims to run voice conversion or model training. File selection and storage are local organization steps. The user must upload the chosen files into the official Applio Gradio UI and start the actual task there. The app records an external handoff, not a verified processing job.

## Security

No OAuth credentials, Google passwords, cookies, Drive tokens or Colab session data are collected. The Gradio share URL is stored in IndexedDB and only opened externally. It is validated for HTTPS and an expected Gradio host suffix, but that is not a liveness or ownership check. Keep the URL private.

## Mobile

The layout supports small screens with touch-friendly controls and bottom navigation. The service worker caches the application shell only; Colab and Gradio still need internet access.