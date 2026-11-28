import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './state';
import { AppShell } from './components/layout/AppShell';
import { Dashboard } from './pages/Dashboard';
import { Conversion } from './pages/Conversion';
import { Training } from './pages/Training';
import { Models } from './pages/Models';
import { Projects } from './pages/Projects';
import { History } from './pages/History';
import { Colab } from './pages/Colab';
import { Settings } from './pages/Settings';
import { Help } from './pages/Help';

function RoutedApp() {
  const { locale, changeLocale, sessionUrl } = useApp();
  return <AppShell locale={locale} onLocaleChange={next => void changeLocale(next)} sessionSaved={Boolean(sessionUrl)}>
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/conversion" element={<Conversion />} />
      <Route path="/training" element={<Training />} />
      <Route path="/models" element={<Models />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/history" element={<History />} />
      <Route path="/colab" element={<Colab />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/help" element={<Help />} />
      <Route path="*" element={<Dashboard />} />
    </Routes>
  </AppShell>;
}

export default function App() {
  return <AppProvider><HashRouter><RoutedApp /></HashRouter></AppProvider>;
}
