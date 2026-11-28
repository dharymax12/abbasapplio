import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { AudioRecord, HistoryRecord, ModelRecord, Preferences, ProjectRecord } from '../../types';

interface AbbasApplioDB extends DBSchema {
  models: { key: string; value: ModelRecord };
  audio: { key: string; value: AudioRecord };
  projects: { key: string; value: ProjectRecord };
  history: { key: string; value: HistoryRecord };
  preferences: { key: string; value: Preferences };
}

let database: Promise<IDBPDatabase<AbbasApplioDB>> | undefined;

function getDatabase() {
  database ??= openDB<AbbasApplioDB>('abbasapplio-local', 1, {
    upgrade(db) {
      db.createObjectStore('models', { keyPath: 'id' });
      db.createObjectStore('audio', { keyPath: 'id' });
      db.createObjectStore('projects', { keyPath: 'id' });
      db.createObjectStore('history', { keyPath: 'id' });
      db.createObjectStore('preferences', { keyPath: 'key' });
    }
  });
  return database;
}

export async function listStore<T extends 'models' | 'audio' | 'projects' | 'history'>(store: T) {
  return (await getDatabase()).getAll(store);
}

export async function saveRecord<T extends 'models' | 'audio' | 'projects' | 'history'>(store: T, value: AbbasApplioDB[T]['value']) {
  await (await getDatabase()).put(store, value as never);
}

export async function deleteRecord<T extends 'models' | 'audio' | 'projects' | 'history'>(store: T, id: string) {
  await (await getDatabase()).delete(store, id);
}

export async function getPreferences(): Promise<Preferences> {
  const saved = await (await getDatabase()).get('preferences', 'main');
  return saved ?? { key: 'main', locale: 'ar' };
}

export async function savePreferences(value: Preferences) {
  await (await getDatabase()).put('preferences', value);
}

export function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
