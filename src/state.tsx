import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppData, HistoryRecord, Locale, Preferences } from './types';
import { createId, getPreferences, listStore, savePreferences, saveRecord } from './services/storage/localStore';

interface AppContextValue {
  data: AppData;
  locale: Locale;
  sessionUrl?: string;
  refresh: () => Promise<void>;
  changeLocale: (locale: Locale) => Promise<void>;
  saveSessionUrl: (url?: string) => Promise<void>;
  addHandoff: (title: string, detail: string) => Promise<void>;
}

const emptyData: AppData = { models: [], audio: [], projects: [], history: [], preferences: { key: 'main', locale: 'ar' } };
const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const [models, audio, projects, history, preferences] = await Promise.all([
      listStore('models'), listStore('audio'), listStore('projects'), listStore('history'), getPreferences()
    ]);
    setData({ models, audio, projects, history: history.sort((a, b) => b.createdAt.localeCompare(a.createdAt)), preferences });
    setReady(true);
  }, []);

  useEffect(() => {
    void refresh().catch(error => {
      console.error('Local database could not be opened', error);
      setReady(true);
    });
  }, [refresh]);

  const changeLocale = useCallback(async (locale: Locale) => {
    const next: Preferences = { ...data.preferences, locale };
    await savePreferences(next);
    setData(current => ({ ...current, preferences: next }));
  }, [data.preferences]);

  const saveSessionUrl = useCallback(async (url?: string) => {
    const next: Preferences = { ...data.preferences, colabUrl: url };
    if (!url) delete next.colabUrl;
    await savePreferences(next);
    setData(current => ({ ...current, preferences: next }));
  }, [data.preferences]);

  const addHandoff = useCallback(async (title: string, detail: string) => {
    const record: HistoryRecord = { id: createId(), title, detail, createdAt: new Date().toISOString(), status: 'handoff' };
    await saveRecord('history', record);
    await refresh();
  }, [refresh]);

  const value = useMemo<AppContextValue>(() => ({
    data, locale: data.preferences.locale, sessionUrl: data.preferences.colabUrl,
    refresh, changeLocale, saveSessionUrl, addHandoff
  }), [data, refresh, changeLocale, saveSessionUrl, addHandoff]);

  if (!ready) return <div className="loading-screen"><div className="brand-mark"><span>≈</span></div><strong>abbasapplio</strong><small>جارٍ تجهيز مساحة العمل...</small></div>;
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}
