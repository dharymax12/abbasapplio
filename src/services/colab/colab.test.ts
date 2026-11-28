import { describe, expect, it } from 'vitest';
import { validateGradioShareUrl } from './colab';

describe('validateGradioShareUrl', () => {
  it('accepts secure Gradio share links', () => {
    expect(validateGradioShareUrl('https://sample.gradio.live')).toBe('https://sample.gradio.live/');
    expect(validateGradioShareUrl('https://sample.gradio.app/path')).toBe('https://sample.gradio.app/path');
  });
  it('rejects unrelated domains, insecure URLs and credentials', () => {
    expect(validateGradioShareUrl('http://sample.gradio.live')).toBeNull();
    expect(validateGradioShareUrl('https://example.com')).toBeNull();
    expect(validateGradioShareUrl('https://user:pass@sample.gradio.live')).toBeNull();
    expect(validateGradioShareUrl('not a url')).toBeNull();
  });
});
