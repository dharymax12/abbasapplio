# Applio / Google Colab integration

## Verified notebook workflow

Primary entry point: <https://colab.research.google.com/github/iahispano/applio/blob/main/assets/Applio.ipynb>

The current official notebook contains these important stages:

1. `Mount Drive`: imports `google.colab.drive` and runs `drive.mount('/content/drive')`. Google authorization occurs inside Colab.
2. `Setup runtime environment`: clones the Applio repository, creates a Python 3.12 virtual environment and installs the notebook requirements (including CUDA-enabled PyTorch dependencies).
3. `Sync with Google Drive`: optional model/log synchronization after Drive has been mounted.
4. `Start server`: the default sharing method is `gradio`; the notebook runs `app.py --listen --share --client`. Alternatives in the notebook are `localtunnel` and `ngrok` (ngrok requires its own token).

After the server cell prints the share URL, copy the HTTPS `gradio.live` / `gradio.app` URL into the Colab connection page. The PWA stores the URL locally and opens it externally. It does not embed it or proxy traffic.

## Why external handoff is used

The notebook starts the Applio Gradio UI as a remote web app; it does not expose a stable, documented API contract for this PWA to upload audio, select a model or monitor jobs. Embedding and private Colab session automation are deliberately not attempted. A share URL alone is not a trustworthy liveness check, and the UI may stop when the Colab runtime disconnects.

## Important limitations

- A Google account session in the browser does not mean this app has Colab or Drive authorization.
- Colab resources, GPU allocation, idle limits and session availability are controlled by Google and may change.
- Gradio share URLs are temporary and may be accessible to anyone who has the URL. Treat them as private session links.
- On reconnection, rerun the notebook as needed and save the newly generated URL.
- Do not use Colab to host an unrelated persistent web service, bypass quotas, or impersonate a person. Follow the current Google Colab terms and Applio terms.

## Policy caution for voice conversion

Google's current Colab FAQ lists creating deepfakes among activities disallowed on managed runtimes. Voice conversion can be interpreted differently depending on the content and intended use. This app does not authorize or bypass that restriction; verify the specific task is permitted by Google, Applio terms, and applicable law before starting a runtime. Use only voices with explicit rights/consent and never impersonate or mislead.
