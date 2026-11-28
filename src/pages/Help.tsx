import { useState } from 'react';
import { BookOpen, ChevronDown, CircleHelp, ExternalLink, LifeBuoy, ShieldCheck, WifiOff } from 'lucide-react';
import { APPLIO_COLAB_URL, APPLIO_GITHUB_URL, openExternal } from '../services/colab/colab';
import { useApp } from '../state';

const faqs = [
  { q: 'هل يحوّل abbasapplio الصوت بنفسه؟', a: 'لا. هذا الإصدار ينظّم الملفات ويفتح واجهة Applio الرسمية. لا توجد نقطة API موثقة في دفتر Colab الحالي تسمح للتطبيق بإرسال المهام مباشرة.' },
  { q: 'لماذا لا تظهر حالة اتصال حقيقية؟', a: 'الرابط الذي يخرجه Gradio رابط مشاركة مؤقت. التطبيق يحفظ الرابط ويفتحه، لكنه لا يملك آلية موثوقة للتحقق من أن runtime ما زال يعمل أو معرفة حالة المهام.' },
  { q: 'هل تسجيل الدخول إلى التطبيق يسجّلني في Colab؟', a: 'لا توجد مصادقة Google داخل هذا التطبيق. افتح Colab وسجّل الدخول من موقع Google الرسمي. تفويض Google Drive يتم من داخل دفتر Colab عند تشغيل خلية Mount Drive.' },
  { q: 'ماذا أفعل إذا انقطع رابط Gradio؟', a: 'ارجع إلى تبويب Colab. إذا توقفت الجلسة فأعد تشغيل خطوات الإعداد وخلية Start server، ثم انسخ الرابط الجديد واحفظه في صفحة اتصال Colab.' },
  { q: 'أين تُحفظ ملفات الصوت والنماذج؟', a: 'تُحفظ داخل IndexedDB في المتصفح على هذا الجهاز. مسح بيانات الموقع أو استخدام متصفح/جهاز آخر قد يؤدي إلى فقدانها؛ نزّل نسخاً احتياطية من مكتبتك.' },
  { q: 'هل أستطيع استخدام التطبيق دون إنترنت؟', a: 'يمكن فتح واجهة التطبيق وصفحاته بعد تحميلها مرة واحدة بفضل PWA. فتح Colab أو Gradio أو نقل ملفات إلى جلسة خارجية يتطلب اتصالاً بالإنترنت.' }
];

export function Help() {
  const { locale } = useApp(); const ar = locale === 'ar'; const [open, setOpen] = useState(0);
  const content = ar ? faqs : [
    { q: 'Does abbasapplio convert audio itself?', a: 'No. This release organizes files and opens the official Applio interface. The current Colab notebook does not expose a verified API for direct job submission from this app.' },
    { q: 'Why is there no live connection status?', a: 'Gradio creates a temporary share URL. This app saves and opens the URL, but cannot reliably verify that the runtime is alive or inspect job status.' },
    { q: 'Does signing in to this app sign me into Colab?', a: 'No Google authentication happens in this app. Open Colab and sign in on Google’s official site. Drive authorization happens inside the notebook when you run Mount Drive.' },
    { q: 'What if the Gradio link disconnects?', a: 'Return to Colab. Restart the setup cells and Start server, then copy the new link and save it on the Colab connection page.' },
    { q: 'Where are audio and model files stored?', a: 'They are stored in browser IndexedDB on this device. Clearing site data or using another browser/device may remove them; keep backups.' },
    { q: 'Can I use the app offline?', a: 'The app shell and pages can open after one initial load thanks to PWA support. Colab, Gradio and external file transfers still need internet access.' }
  ];
  return <div className="page-stack">
    <div className="page-intro"><div><span className="section-kicker">SUPPORT / 08</span><h1>{ar ? 'مركز المساعدة' : 'Help center'}</h1><p>{ar ? 'إجابات عملية للأسئلة الشائعة ومشكلات الاتصال.' : 'Practical answers to common questions and connection issues.'}</p></div><div className="intro-symbol"><CircleHelp size={25} /></div></div>
    <section className="help-banner"><div className="help-icon"><LifeBuoy size={25} /></div><div><h2>{ar ? 'نساعدك على البقاء في المسار الصحيح.' : 'Keep your workflow on track.'}</h2><p>{ar ? 'ابدأ دائماً بمراجعة حالة جلسة Colab ورابط واجهة Gradio.' : 'Start by checking your Colab runtime and the Gradio interface URL.'}</p><button className="inline-action" onClick={() => openExternal(APPLIO_COLAB_URL)}>{ar ? 'فتح دفتر Applio' : 'Open Applio notebook'} <ExternalLink size={14} /></button></div></section>
    <div className="section-heading"><div><span className="section-kicker">FAQ</span><h2>{ar ? 'الأسئلة المتكررة' : 'Frequently asked questions'}</h2></div></div>
    <section className="faq-list">{content.map((item, index) => <div className={`faq-item ${open === index ? 'expanded' : ''}`} key={item.q}><button onClick={() => setOpen(open === index ? -1 : index)}><strong>{item.q}</strong><ChevronDown size={18} /></button>{open === index && <p>{item.a}</p>}</div>)}</section>
    <div className="notice-grid"><div className="notice-card"><BookOpen size={18} /><div><strong>{ar ? 'وثائق Applio' : 'Applio documentation'}</strong><p>{ar ? 'راجع الدليل الرسمي لخيارات التحويل والتدريب.' : 'See official guides for conversion and training options.'}</p><a href="https://docs.applio.org" target="_blank" rel="noreferrer">docs.applio.org ↗</a></div></div><div className="notice-card"><WifiOff size={18} /><div><strong>{ar ? 'مشكلة في الجلسة' : 'Runtime issue'}</strong><p>{ar ? 'افحص مخرجات Colab قبل إعادة تشغيل الخلايا.' : 'Review the Colab output before rerunning cells.'}</p><a href={APPLIO_GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a></div></div></div>
    <div className="disclaimer-strip"><ShieldCheck size={17} /><p>{ar ? 'استخدم الأداة بما يحترم الخصوصية وحقوق الصوت، واحتفظ بنسخ احتياطية من ملفاتك.' : 'Respect privacy and voice rights, and keep backups of your files.'}</p></div>
  </div>;
}
