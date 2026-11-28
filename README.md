# abbasapplio — AI Voice Studio

Arabic-first RTL PWA for organizing a voice-conversion workflow around the official Applio project and Google Colab notebook.

## What this release does

- Responsive Arabic RTL studio with English toggle.
- Dashboard and pages for conversion preparation, training-data preparation, model library, projects, activity history, Colab connection, settings and help.
- Local IndexedDB storage for audio and model files, projects, settings and external handoff history.
- Import/export of common Applio model files (.pth, .index and .zip).
- Guided launch of the official Applio Colab notebook.
- HTTPS Gradio share-link validation and external-browser handoff.
- Installable PWA shell with offline access to cached static app assets.
- Capacitor configuration for future Android packaging.

## Important integration boundary

This app does not implement an RVC engine and does not replace Applio. The official notebook starts the Applio Gradio interface, but this PWA has no verified stable API contract for direct file submission, starting conversion/training jobs or reading job progress. Users must upload the selected source audio and model again in the Applio interface and start processing there. A saved Gradio URL is explicitly unverified and may expire when the Colab runtime stops.

Google sign-in and Google Drive authorization are separate from this app. Sign in and grant Drive access only through Google's own Colab interface. Never enter Google passwords or tokens into abbasapplio.

## Run locally

Requires Node.js 20+ and npm 10+.

    npm install
    npm run dev

Check and production build:

    npm run check
    npm test
    npm run build
    npm run preview

## Colab workflow

1. Open the official notebook: https://colab.research.google.com/github/iahispano/applio/blob/main/assets/Applio.ipynb
2. Sign in to Google in Colab.
3. Run Mount Drive (if needed) and Setup runtime environment; approve Google's own authorization prompts.
4. Run Start server using the notebook's default Gradio option.
5. Copy the HTTPS Gradio share URL from the cell output and save it on the Colab page in this app.
6. Open the saved URL and upload the needed audio/model files manually.

Colab resources, GPU allocation and runtime lifetime are controlled by Google and are not guaranteed. Share URLs are temporary; keep them private. Always follow current Colab policies, Applio terms and applicable law. Use only voice recordings and models you own or are explicitly authorized to use.

## Data and privacy

Files are kept in IndexedDB in the current browser profile. Clearing browser site data can delete them. Export important model files and retain source backups. No Google credentials, browser cookies, Drive tokens or server-side file storage are used by this release.

## Docs

- docs/ARCHITECTURE.md
- docs/COLAB_INTEGRATION.md
- docs/DEVELOPMENT.md