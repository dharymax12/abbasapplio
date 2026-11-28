export const NOTEBOOK_URL = 'https://colab.research.google.com/github/iahispano/applio/blob/main/assets/Applio.ipynb';
export const APPLIO_REPO_URL = 'https://github.com/IAHispano/Applio';

export function validateShareUrl(input: string): string | null {
  try {
    const url = new URL(input.trim());
    const host = url.hostname.toLowerCase();
    const allowed = host === 'gradio.live' || host.endsWith('.gradio.live') || host === 'gradio.app' || host.endsWith('.gradio.app');
    if (url.protocol !== 'https:' || !allowed || url.username || url.password || (url.port && url.port !== '443')) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function openExternal(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer');
}