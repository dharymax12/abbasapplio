/**
 * The current official Colab notebook exposes Applio through its own Gradio UI.
 * No supported stable browser API was found for submitting jobs from this PWA.
 * Keep this adapter intentionally explicit instead of inventing endpoints.
 */
export const APPLIO_INTEGRATION = {
  mode: 'external-browser' as const,
  conversionApiAvailable: false,
  trainingApiAvailable: false,
  sessionVerificationAvailable: false,
  note: 'Processing remains inside the official Applio runtime. The user uploads source files and starts jobs in the Applio interface.'
};

export const ACCEPTED_MODEL_EXTENSIONS = ['.pth', '.index', '.zip'];
export const ACCEPTED_AUDIO_TYPES = 'audio/*,.wav,.mp3,.flac,.m4a,.ogg';
