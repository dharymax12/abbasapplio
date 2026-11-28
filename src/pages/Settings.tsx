import { Globe2, HardDrive, Languages, ShieldCheck } from 'lucide-react';
import { useApp } from '../state';

export function Settings() {
  const { locale, changeLocale, data } = useApp();
  const ar = locale === 'ar';
  return <div className="page-stack">
    <div className="page-intro"><div><span className="section-kicker">PREFERENCES / 07</span><h1>{ar ? 'الإعدادات والتفضيلات' : 'Settings & preferences'}</h1><p>{ar ? 'تحكم في لغة الواجهة وطريقة حفظ بياناتك.' : 'Control the interface language and how your data is stored.'}</p></div><div className="intro-symbol"><Globe2 size={25} /></div></div>
    <section className="panel settings-list"><div className="setting-row"><div className="setting-icon"><Languages size={19} /></div><div className="setting-copy"><strong>{ar ? 'لغة التطبيق' : 'Application language'}</strong><small>{ar ? 'العربية هي اللغة الافتراضية مع دعم الواجهة الإنجليزية.' : 'Arabic is the default, with an English interface option.'}</small></div><div className="segmented-control"><button className={ar ? 'selected' : ''} onClick={() => void changeLocale('ar')}>العربية</button><button className={!ar ? 'selected' : ''} onClick={() => void changeLocale('en')}>English</button></div></div>
      <div className="setting-row"><div className="setting-icon"><HardDrive size={19} /></div><div className="setting-copy"><strong>{ar ? 'التخزين المحلي' : 'Local storage'}</strong><small>{ar ? `تستخدم المكتبة ${data.models.length} نموذجاً و${data.audio.length} ملفاً صوتياً و${data.projects.length} مشروعاً.` : `${data.models.length} models, ${data.audio.length} audio files and ${data.projects.length} projects stored locally.`}</small></div><span className="storage-chip">IndexedDB</span></div>
      <div className="setting-row"><div className="setting-icon"><ShieldCheck size={19} /></div><div className="setting-copy"><strong>{ar ? 'الخصوصية والأمان' : 'Privacy & security'}</strong><small>{ar ? 'لا توجد مصادقة Google داخل التطبيق ولا تُرسل ملفاتك إلى خادم abbasapplio.' : 'No Google authentication is handled here and files are not sent to an abbasapplio server.'}</small></div><span className="verified-label">{ar ? 'محلي' : 'Local'}</span></div>
    </section>
    <section className="panel"><div className="panel-heading"><div><span className="section-kicker">APP DETAILS</span><h3>{ar ? 'حول abbasapplio' : 'About abbasapplio'}</h3></div><div className="version-chip">v0.1.0</div></div><p className="body-copy">{ar ? 'واجهة ويب تقدم مساراً منظماً للعمل مع Applio. محرك تحويل الصوت والتدريب لا يزال هو Applio الأصلي، بينما يحتفظ التطبيق بملفاتك وإعداداتك محلياً.' : 'A web interface for organizing an Applio workflow. The original Applio engine performs conversion and training while this app keeps your files and preferences locally.'}</p></section>
  </div>;
}
