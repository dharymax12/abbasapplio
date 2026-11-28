import { describe, expect, it } from 'vitest';
import { validateShareUrl } from './colab';

describe('validateShareUrl', () => {
  it('accepts secure Gradio links', () => {
    expect(validateShareUrl('https://demo.gradio.live')).toBe('https://demo.gradio.live/');
    expect(validateShareUrl('https://demo.gradio.app/path')).toBe('https://demo.gradio.app/path');
  });
  it('rejects insecure and unrelated links', () => {
    expect(validateShareUrl('http://demo.gradio.live')).toBeNull();
    expect(validateShareUrl('https://example.com')).toBeNull();
    expect(validateShareUrl('https://user:pass@demo.gradio.live')).toBeNull();
  });
});