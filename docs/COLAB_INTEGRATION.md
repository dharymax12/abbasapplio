# Applio / Google Colab integration

Official notebook:
https://colab.research.google.com/github/iahispano/applio/blob/main/assets/Applio.ipynb

## Guided flow

1. Open the notebook in Google Colab and sign in on Google's own website.
2. Run the notebook's Mount Drive cell when Drive storage is required. Google authorization is requested inside Colab, not by this PWA.
3. Run Setup runtime environment and wait for dependencies to finish.
4. Run Start server using the default Gradio sharing method.
5. Copy the HTTPS Gradio share URL from the notebook output and save it in the Colab page.
6. Open the URL in an external browser and upload audio/model assets manually in the Applio UI.

## Why the UI opens externally

The notebook exposes the Applio Gradio application. This release has no verified stable PWA API contract for uploading files, submitting jobs or monitoring processing status. It therefore does not proxy the session, embed the remote UI or automate Google sign-in. A stored URL is labelled unverified because the runtime may already have stopped.

## Limits and safety

Colab GPU availability and session lifetime depend on Google's policies and current capacity. A Gradio share URL is temporary and should be treated as private. Restart the notebook and save a new URL after a disconnect. Do not attempt to bypass Colab quotas or authentication. Use voices only with appropriate rights/consent, and ensure the intended task complies with current Google policies, Applio terms and local law.