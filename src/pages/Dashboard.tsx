import { ArrowUpLeft, AudioLines, Clock3, FolderOpen, Library, Plus, Sparkles, WandSparkles, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../state';
import { AudioPlayer } from '../components/audio/AudioPlayer';

export function Dashboard() {
  const { data, locale } = useApp();
  const ar = locale === 'ar';
  return <div className="page-stack">
    <section className="welcome-banner">
      <div className="welcome-content">
        <div className="eyebrow"><Sparkles size={14} /> {ar ? 'مساحة إبداعك الصوتي' : 'YOUR CREATIVE AUDIO SPACE'}</div>
        <h1>{ar ? <>حوّل أفكارك<br /><span>إلى صوت.</span></> : <>Turn ideas<br /><span>into voice.</span></>}</h1>
        <p>{ar ? 'جهّز ملفاتك، نظّم نماذجك، وأكمل المعالجة عبر محرك Applio في جلسة Google Colab الخاصة بك.' : 'Prepare your files, organize your models, and run processing in your own Applio on Google Colab.'}</p>
        <div className="welcome-actions"><Link to="/conversion" className="button button-primary"><WandSparkles size={17} />{ar ? 'ابدأ تحويل الصوت' : 'Start voice conversion'}<ArrowUpLeft size={16} /></Link><Link to="/colab" className="button button-glass">{ar ? 'إعداد Colab' : 'Set up Colab'}<ArrowLeft size={16} /></Link></div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-disc"><AudioLines size={70} strokeWidth={1.1} /></div><div className="wave-bars">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ height: `${18 + ((i * 17) % 43)}px` }} />)}</div><span className="hero-glow" /></div>
      <div className="banner-note"><ShieldCheck size={14} />{ar ? 'ملفاتك تبقى في هذا المتصفح حتى تنقلها بنفسك' : 'Files stay in this browser until you choose to transfer them'}</div>
    </section>

    <section className="stat-grid">
      <div className="stat-card"><div className="stat-icon purple"><Library size={19} /></div><span>{ar ? 'نماذج محفوظة' : 'Saved models'}</span><strong>{data.models.length.toString().padStart(2, '0')}</strong><small>{ar ? 'في مكتبتك المحلية' : 'In your local library'}</small></div>
      <div className="stat-card"><div className="stat-icon blue"><AudioLines size={19} /></div><span>{ar ? 'ملفات صوتية' : 'Audio files'}</span><strong>{data.audio.length.toString().padStart(2, '0')}</strong><small>{ar ? 'مخزنة على جهازك' : 'Stored on this device'}</small></div>
      <div className="stat-card"><div className="stat-icon mint"><FolderOpen size={19} /></div><span>{ar ? 'مشاريع' : 'Projects'}</span><strong>{data.projects.length.toString().padStart(2, '0')}</strong><small>{ar ? 'مساحات العمل الخاصة بك' : 'Your workspaces'}</small></div>
      <div className="stat-card"><div className="stat-icon amber"><Clock3 size={19} /></div><span>{ar ? 'إحالات إلى Applio' : 'Applio handoffs'}</span><strong>{data.history.length.toString().padStart(2, '0')}</strong><small>{ar ? 'ليست سجلاً لمهام المعالجة' : 'Not a processing job log'}</small></div>
    </section>

    <div className="section-heading"><div><span className="section-kicker">{ar ? 'ابدأ من هنا' : 'GET STARTED'}</span><h2>{ar ? 'ماذا تريد أن تنجز؟' : 'What would you like to do?'}</h2></div></div>
    <section className="quick-grid">
      <Link to="/conversion" className="quick-card quick-primary"><div className="quick-icon"><WandSparkles size={21} /></div><h3>{ar ? 'تحويل صوت' : 'Convert voice'}</h3><p>{ar ? 'جهّز تسجيلك واختر نموذجاً من مكتبتك.' : 'Prepare a recording and choose a model.'}</p><span className="quick-arrow"><ArrowUpLeft size={18} /></span></Link>
      <Link to="/training" className="quick-card"><div className="quick-icon"><AudioLines size={21} /></div><h3>{ar ? 'تدريب نموذج' : 'Train a model'}</h3><p>{ar ? 'افحص التسجيلات ورتّب بيانات التدريب.' : 'Review recordings and organize training data.'}</p><span className="quick-arrow"><ArrowUpLeft size={18} /></span></Link>
      <Link to="/models" className="quick-card"><div className="quick-icon"><Library size={21} /></div><h3>{ar ? 'إدارة النماذج' : 'Manage models'}</h3><p>{ar ? 'استورد ملفات النماذج المتوافقة واحتفظ بها محلياً.' : 'Import compatible model files and keep them locally.'}</p><span className="quick-arrow"><ArrowUpLeft size={18} /></span></Link>
    </section>

    <div className="content-grid two-columns">
      <section className="panel"><div className="panel-heading"><div><span className="section-kicker">{ar ? 'آخر الملفات' : 'RECENT FILES'}</span><h3>{ar ? 'ملفاتك الصوتية' : 'Your audio files'}</h3></div><Link to="/projects" className="text-link">{ar ? 'عرض الكل' : 'View all'} <ArrowLeft size={14} /></Link></div>
        {data.audio.length === 0 ? <div className="empty-state"><div className="empty-icon"><AudioLines size={23} /></div><strong>{ar ? 'لا توجد ملفات بعد' : 'No files yet'}</strong><p>{ar ? 'أضف تسجيلاً صوتياً ليظهر هنا.' : 'Add an audio recording to see it here.'}</p><Link to="/conversion" className="button button-soft"><Plus size={16} />{ar ? 'إضافة ملف' : 'Add a file'}</Link></div> : <div className="list-stack">{data.audio.slice(0, 3).map(file => <AudioPlayer key={file.id} file={file} compact />)}</div>}
      </section>
      <section className="panel"><div className="panel-heading"><div><span className="section-kicker">{ar ? 'النشاط' : 'ACTIVITY'}</span><h3>{ar ? 'آخر العمليات' : 'Recent activity'}</h3></div><Link to="/history" className="text-link">{ar ? 'السجل' : 'History'} <ArrowLeft size={14} /></Link></div>
        {data.history.length === 0 ? <div className="empty-state"><div className="empty-icon"><Clock3 size={23} /></div><strong>{ar ? 'مساحة جديدة تماماً' : 'A fresh workspace'}</strong><p>{ar ? 'ستظهر هنا إحالاتك إلى واجهة Applio. لا نسجّل مهاماً لم نتمكن من التحقق منها.' : 'Your Applio handoffs appear here. We never invent unverified jobs.'}</p></div> : <div className="activity-list">{data.history.slice(0, 4).map(item => <div className="activity-item" key={item.id}><div className="activity-dot" /><div><strong>{item.title}</strong><p>{item.detail}</p></div><span className="status-tag">{ar ? 'خارجي' : 'External'}</span></div>)}</div>}
      </section>
    </div>
    <div className="disclaimer-strip"><ShieldCheck size={17} /><p>{ar ? 'abbasapplio واجهة تنظيم وإدارة. المعالجة الفعلية والتدريب يتمان داخل Applio، ولا نعرض نجاحاً أو اتصالاً قبل التحقق منه.' : 'abbasapplio organizes your workflow. Actual conversion and training happen in Applio; we never claim a job succeeded without verification.'}</p></div>
  </div>;
}
