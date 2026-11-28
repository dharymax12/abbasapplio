export type Locale = 'ar' | 'en';

export interface ModelRecord {
  id: string;
  name: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  createdAt: string;
  blob: Blob;
}

export interface AudioRecord {
  id: string;
  name: string;
  fileSize: number;
  mimeType: string;
  duration?: number;
  createdAt: string;
  blob: Blob;
}

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  audioIds: string[];
}

export interface HistoryRecord {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  status: 'handoff' | 'user-completed' | 'user-failed';
}

export interface Preferences {
  key: 'main';
  locale: Locale;
  colabUrl?: string;
}

export interface AppData {
  models: ModelRecord[];
  audio: AudioRecord[];
  projects: ProjectRecord[];
  history: HistoryRecord[];
  preferences: Preferences;
}
