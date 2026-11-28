export const APPLIO_COLAB_URL = 'https://colab.research.google.com/github/iahispano/applio/blob/main/assets/Applio.ipynb';
export const APPLIO_GITHUB_URL = 'https://github.com/IAHispano/Applio';

/** Accept only HTTPS Gradio share domains produced by the notebook's Gradio option. */
export function validateGradioShareUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    const allowed = host.endsWith('.gradio.live') || host.endsWith('.gradio.app');
    if (url.protocol !== 'https:' || !allowed || url.username || url.password || (url.port && url.port !== '443')) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer');
}
