# Architecture

`abbasapplio` is a browser-first React + TypeScript PWA that wraps the user's workflow around the official Applio Google Colab notebook. It is intentionally not an audio inference or training engine.

## Layers

- `src/pages`: dashboard, conversion preparation, dataset review, models, projects, history, Colab setup, settings and help.
- `src/components`: responsive shell and reusable audio UI.
- `src/services/storage`: IndexedDB persistence for audio blobs, model files, projects, history and preferences.
- `src/services/colab`: official notebook URL, safe Gradio URL validation and external browser handoff.
- `src/services/applio`: explicit capability boundary. It contains no fabricated HTTP endpoints.

## Data flow

Files selected by the user are saved as `Blob` records in IndexedDB on the current browser/device. Selecting an audio file or model in this UI is organizational only. Because the official notebook exposes the full Applio Gradio UI rather than a supported PWA job-submission API, the user must upload the required files again in that UI and start conversion/training there.

## Privacy and security

- No Google OAuth client, passwords, cookies, Drive tokens or browser-session data are collected.
- Drive authorization remains inside Google's Colab notebook flow.
- The Gradio URL is saved only in local IndexedDB, validated to HTTPS `*.gradio.live` / `*.gradio.app`, and opened in a separate browser tab. It is not sent to analytics or a backend.
- A stored URL is labeled unverified; the app does not claim the remote runtime is alive.
- Local data can be lost if browser site data is cleared. Export important model files and keep source backups.

## Mobile and PWA

The UI is RTL-first and responsive from 320px upward, with a bottom navigation on phones and a sidebar on wider screens. Vite PWA caches the built application shell and static assets; user blobs stay in IndexedDB and remote Colab/Gradio functionality still requires internet access. `capacitor.config.ts` establishes a future Capacitor web build target.
