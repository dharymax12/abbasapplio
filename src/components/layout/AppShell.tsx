import { NavLink, useLocation } from 'react-router-dom';
import { AudioWaveform, CircleHelp, Clock3, FolderKanban, Headphones, LayoutDashboard, Library, Menu, Settings, Sparkles, WandSparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Locale } from '../../types';

const navigation = [
  { to: '/', key: 'dashboard', label: 'الرئيسية', en: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/conversion', key: 'conversion', label: 'تحويل الصوت', en: 'Voice studio', icon: WandSparkles },
  { to: '/training', key: 'training', label: 'تدريب نموذج', en: 'Train model', icon: AudioWaveform },
  { to: '/models', key: 'models', label: 'نماذج الصوت', en: 'Voice models', icon: Library },
  { to: '/projects', key: 'projects', label: 'المشاريع', en: 'Projects', icon: FolderKanban },
  { to: '/history', key: 'history', label: 'السجل', en: 'History', icon: Clock3 },
  { to: '/colab', key: 'colab', label: 'اتصال Colab', en: 'Colab link', icon: Headphones },
  { to: '/settings', key: 'settings', label: 'الإعدادات', en: 'Settings', icon: Settings },
  { to: '/help', key: 'help', label: 'المساعدة', en: 'Help', icon: CircleHelp }
];

const pageNames: Record<string, [string, string]> = {
  '/': ['مساحة العمل', 'Your workspace'], '/conversion': ['استوديو تحويل الصوت', 'Voice conversion studio'],
  '/training': ['تدريب نموذج صوتي', 'Voice model training'], '/models': ['مكتبة النماذج', 'Voice model library'],
  '/projects': ['مشاريعك الصوتية', 'Audio projects'], '/history': ['سجل النشاط', 'Activity history'],
  '/colab': ['مساحة Google Colab', 'Google Colab workspace'], '/settings': ['التفضيلات', 'Preferences'], '/help': ['مركز المساعدة', 'Help center']
};

export function AppShell({ locale, onLocaleChange, sessionSaved, children }: { locale: Locale; onLocaleChange: (locale: Locale) => void; sessionSaved: boolean; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const title = pageNames[location.pathname] ?? pageNames['/'];
  const isArabic = locale === 'ar';
  const visibleNav = navigation.slice(0, 5);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
  }, [locale, isArabic]);

  return (
    <div className="app-frame" dir={isArabic ? 'rtl' : 'ltr'}>
      <aside className={`sidebar ${drawerOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><AudioWaveform size={24} strokeWidth={2.2} /></div>
          <div><strong>abbasapplio</strong><span>AI VOICE STUDIO</span></div>
          <button className="icon-button drawer-close" onClick={() => setDrawerOpen(false)} aria-label="إغلاق القائمة"><X size={19} /></button>
        </div>
        <div className="sidebar-label">{isArabic ? 'مساحة العمل' : 'WORKSPACE'}</div>
        <nav className="side-nav">
          {navigation.map(({ to, key, label, en, icon: Icon, end }) => (
            <NavLink key={key} to={to} end={end} onClick={() => setDrawerOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.9} /><span>{isArabic ? label : en}</span>
              {key === 'colab' && <i className={`nav-status ${sessionSaved ? 'saved' : ''}`} />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="engine-card">
            <div className="engine-card-top"><span className="live-dot" />{isArabic ? 'محرك المعالجة' : 'PROCESSING ENGINE'}</div>
            <strong>Applio <span>↗</span></strong>
            <p>{isArabic ? 'يعمل داخل جلسة Colab الخاصة بك' : 'Runs in your own Colab session'}</p>
            <NavLink to="/colab">{isArabic ? 'إعداد الاتصال' : 'Set up connection'} <span>←</span></NavLink>
          </div>
          <div className="profile-mini"><div className="avatar">A</div><div><strong>abbasapplio</strong><span>{isArabic ? 'مساحة محلية خاصة' : 'Private local workspace'}</span></div><Sparkles size={16} className="muted" /></div>
        </div>
      </aside>
      {drawerOpen && <button className="drawer-backdrop" onClick={() => setDrawerOpen(false)} aria-label="إغلاق القائمة" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-leading">
            <button className="icon-button mobile-menu" onClick={() => setDrawerOpen(true)} aria-label="فتح القائمة"><Menu size={20} /></button>
            <div className="breadcrumb"><span>abbasapplio</span><b>/</b><strong>{title[isArabic ? 0 : 1]}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className={`connection-pill ${sessionSaved ? 'has-link' : ''}`}><span className="live-dot" />{sessionSaved ? (isArabic ? 'رابط محفوظ' : 'Link saved') : (isArabic ? 'غير متصل' : 'Not connected')}</div>
            <button className="language-switch" onClick={() => onLocaleChange(isArabic ? 'en' : 'ar')}>{isArabic ? 'EN' : 'عربي'}</button>
            <div className="avatar top-avatar">A</div>
          </div>
        </header>
        <div className="page-content">{children}</div>
        <footer className="page-footer"><span>abbasapplio <b>·</b> AI Voice Studio</span><span>{isArabic ? 'الصوت لك، والقرار لك.' : 'Your voice. Your control.'}</span></footer>
      </main>
      <nav className="mobile-nav" aria-label="التنقل الرئيسي">
        {visibleNav.map(({ to, key, label, en, icon: Icon, end }) => <NavLink key={key} to={to} end={end} className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}><Icon size={19} /><span>{isArabic ? label : en}</span></NavLink>)}
      </nav>
    </div>
  );
}
