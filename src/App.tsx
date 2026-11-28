import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Activity, AudioLines, BookOpen, Check, Clock3, ExternalLink, FileAudio, FolderKanban, Headphones, HelpCircle, Languages, Library, LockKeyhole, Menu, Plus, Settings, ShieldCheck, Sparkles, Trash2, Upload, WandSparkles, X } from 'lucide-react';
import { getAll, getOne, makeId, remove, save } from './db';
import { APPLIO_REPO_URL, NOTEBOOK_URL, openExternal, validateShareUrl } from './colab';

type Locale = 'ar' | 'en';
type Asset = { id: string; kind: 'audio' | 'model'; name: string; size: number; type: string; createdAt: string; blob: Blob };
type Project = { id: string; name: string; note: string; createdAt: string; assetIds: string[] };
type HistoryItem = { id: string; title: string; detail: string; createdAt: string };
type Prefs = { key: 'main'; locale: Locale; colabUrl?: string };
type Page = 'home' | 'convert' | 'train' | 'models' | 'projects' | 'history' | 'colab' | 'settings' | 'help';

const nav: { id: Page; ar: string; en: string; icon: typeof Activity }[] = [
  { id: 'home', ar: 'الرئيسية', en: 'Dashboard', icon: Activity },
  { id: 'convert', ar: 'تحويل الصوت', en: 'Voice studio', icon: WandSparkles },
  { id: 'train', ar: 'تدريب نموذج', en: 'Train model', icon: AudioLines },
  { id: 'models', ar: 'نماذج الصوت', en: 'Voice models', icon: Library },
  { id: 'projects', ar: 'المشاريع', en: 'Projects', icon: FolderKanban },
  { id: 'history', ar: 'السجل', en: 'History', icon: Clock3 },
  { id: 'colab', ar: 'اتصال Colab', en: 'Colab link', icon: Headphones },
  { id: 'settings', ar: 'الإعدادات', en: 'Settings', icon: Settings },
  { id: 'help', ar: 'المساعدة', en: 'Help', icon: HelpCircle }
];
const acceptedAudio = '.wav,.mp3,.flac,.m4a,.ogg,.aac,.opus';
const acceptedModel = '.pth,.index,.zip';
const text = (ar: boolean, a: string, e: string) => ar ? a : e;
const bytes = (n: number) => n < 1024 * 1024 ? (n / 1024).toFixed(0) + ' KB' : (n / 1024 / 1024).toFixed(1) + ' MB';
const date = (v: string, ar: boolean) => new Intl.DateTimeFormat(ar ? 'ar' : 'en', { dateStyle: 'medium' }).format(new Date(v));

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [locale, setLocale] = useState<Locale>('ar');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [prefs, setPrefs] = useState<Prefs>({ key: 'main', locale: 'ar' });
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectNote, setProjectNote] = useState('');
  const [selectedAudio, setSelectedAudio] = useState('');
  const [selectedModel, setSelectedModel] = useState('');

  const refresh = async () => {
    const [a, p, h, s] = await Promise.all([
      getAll<Asset>('assets'), getAll<Project>('projects'), getAll<HistoryItem>('history'), getOne<Prefs>('settings', 'main')
    ]);
    setAssets(a.sort((x, y) => y.createdAt.localeCompare(x.createdAt)));
    setProjects(p.sort((x, y) => y.createdAt.localeCompare(x.createdAt)));
    setHistory(h.sort((x, y) => y.createdAt.localeCompare(x.createdAt)));
    if (s) { setPrefs(s); setLocale(s.locale); setShareUrl(s.colabUrl ?? ''); }
  };

  useEffect(() => { void refresh().catch(() => setNotice('تعذر فتح التخزين المحلي. تأكد من دعم IndexedDB في المتصفح.')); }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const ar = locale === 'ar';
  const models = useMemo(() => assets.filter(a => a.kind === 'model'), [assets]);
  const audio = useMemo(() => assets.filter(a => a.kind === 'audio'), [assets]);
  const title = nav.find(item => item.id === page)?.[ar ? 'ar' : 'en'] ?? 'abbasapplio';

  async function storeFiles(event: ChangeEvent<HTMLInputElement>, kind: Asset['kind']) {
    const chosen = Array.from(event.target.files ?? []);
    if (!chosen.length) return;
    try {
      for (const file of chosen) {
        const ext = '.' + (file.name.split('.').pop() ?? '').toLowerCase();
        if (kind === 'model' && !['.pth', '.index', '.zip'].includes(ext)) continue;
        const item: Asset = { id: makeId(), kind, name: file.name, size: file.size, type: file.type || 'application/octet-stream', createdAt: new Date().toISOString(), blob: file };
        await save('assets', item);
        if (kind === 'audio' && !selectedAudio) setSelectedAudio(item.id);
        if (kind === 'model' && !selectedModel) setSelectedModel(item.id);
      }
      await refresh();
      setNotice(text(ar, 'تم حفظ الملفات في مكتبتك المحلية.', 'Files saved to your local library.'));
    } catch {
      setNotice(text(ar, 'تعذر الحفظ؛ قد تكون مساحة المتصفح ممتلئة.', 'Could not save files; browser storage may be full.'));
    } finally {
      event.target.value = '';
    }
  }

  async function handoff(titleText: string, detail: string, url?: string) {
    await save('history', { id: makeId(), title: titleText, detail, createdAt: new Date().toISOString() } satisfies HistoryItem);
    await refresh();
    if (url) openExternal(url);
  }

  async function updatePrefs(patch: Partial<Prefs>) {
    const next = { ...prefs, ...patch, key: 'main' as const };
    await save('settings', next);
    setPrefs(next);
    setLocale(next.locale);
    setShareUrl(next.colabUrl ?? '');
  }

  function removeAsset(id: string) {
    void remove('assets', id).then(refresh);
  }

  function downloadAsset(asset: Asset) {
    const objectUrl = URL.createObjectURL(asset.blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = asset.name;
    anchor.click();
    URL.revokeObjectURL(objectUrl);
  }

  function openApplio() {
    if (!selectedAudio || !selectedModel) {
      setNotice(text(ar, 'اختر ملفاً صوتياً ونموذجاً أولاً. يجب رفعهما يدوياً داخل Applio.', 'Select an audio file and a model first. You must upload them manually in Applio.'));
      return;
    }
    if (prefs.colabUrl) {
      void handoff(text(ar, 'إحالة إلى واجهة Applio', 'Applio interface handoff'), text(ar, 'يجب رفع ملف الصوت والنموذج يدوياً في الواجهة الخارجية. لم يبدأ التحويل من التطبيق.', 'Upload the audio and model manually in the external UI. This app did not start conversion.'), prefs.colabUrl);
    } else {
      openExternal(NOTEBOOK_URL);
      setNotice(text(ar, 'شغّل دفتر Applio ثم احفظ رابط Gradio في صفحة الاتصال.', 'Run the Applio notebook, then save its Gradio URL on the connection page.'));
    }
  }

  async function createProject() {
    if (!projectName.trim()) return;
    await save('projects', { id: makeId(), name: projectName.trim(), note: projectNote.trim(), createdAt: new Date().toISOString(), assetIds: [] } satisfies Project);
    setProjectName(''); setProjectNote(''); await refresh();
  }

  async function clearHistory() {
    for (const item of history) await remove('history', item.id);
    await refresh();
  }

  const navButton = (item: typeof nav[number], mobile = false) => {
    const Icon = item.icon;
    return <button key={item.id} className={(mobile ? 'mobile-link ' : 'nav-link ') + (page === item.id ? 'active' : '')} onClick={() => { setPage(item.id); setMenuOpen(false); setNotice(''); }}>
      <Icon size={18} /><span>{item[ar ? 'ar' : 'en']}</span>
    </button>;
  };

  const fileList = (kind: Asset['kind']) => {
    const list = assets.filter(item => item.kind === kind);
    return list.length ? <div className="asset-list">{list.map(item => <div className="asset-row" key={item.id}>
      <span className="asset-icon"><FileAudio size={18} /></span><div className="asset-info"><strong>{item.name}</strong><small>{bytes(item.size)} · {date(item.createdAt, ar)}</small></div>
      <button className="small-icon" title={text(ar, 'تنزيل', 'Download')} onClick={() => downloadAsset(item)}><ExternalLink size={15} /></button>
      <button className="small-icon danger" title={text(ar, 'حذف', 'Delete')} onClick={() => removeAsset(item.id)}><Trash2 size={15} /></button>
    </div>)}</div> : <div className="empty"><AudioLines size={25} /><strong>{text(ar, 'لا توجد ملفات بعد', 'No files yet')}</strong><span>{text(ar, 'أضف ملفات من جهازك لتظهر هنا.', 'Add files from your device to see them here.')}</span></div>;
  };

  const pageContent = () => {
    switch (page) {
      case 'home':
        return <><section className="hero"><div className="eyebrow"><Sparkles size={14} /> {text(ar, 'مساحة إبداعك الصوتي', 'YOUR CREATIVE AUDIO SPACE')}</div><h1>{text(ar, 'حوّل أفكارك إلى صوت.', 'Turn ideas into voice.')}</h1><p>{text(ar, 'جهّز ملفاتك ونظّم نماذجك وأكمل المعالجة داخل Applio في جلسة Colab الخاصة بك.', 'Prepare your files and models, then process them in Applio inside your own Colab session.')}</p><div className="actions"><button className="primary" onClick={() => setPage('convert')}><WandSparkles size={17} />{text(ar, 'ابدأ تحويل الصوت', 'Start conversion')}</button><button className="secondary" onClick={() => setPage('colab')}>{text(ar, 'إعداد Colab', 'Set up Colab')}</button></div><div className="hero-wave"><AudioLines size={76} /></div></section>
          <section className="stats"><div><Library /><span>{text(ar, 'نماذج محفوظة', 'Models')}</span><b>{models.length}</b></div><div><AudioLines /><span>{text(ar, 'ملفات صوتية', 'Audio files')}</span><b>{audio.length}</b></div><div><FolderKanban /><span>{text(ar, 'مشاريع', 'Projects')}</span><b>{projects.length}</b></div><div><Clock3 /><span>{text(ar, 'إحالات خارجية', 'Handoffs')}</span><b>{history.length}</b></div></section>
          <div className="section-title"><span>{text(ar, 'ابدأ من هنا', 'GET STARTED')}</span><h2>{text(ar, 'ماذا تريد أن تنجز؟', 'What would you like to do?')}</h2></div>
          <section className="quick"><button onClick={() => setPage('convert')}><WandSparkles /><b>{text(ar, 'تحويل صوت', 'Convert voice')}</b><small>{text(ar, 'اختر تسجيلك ونموذجك.', 'Choose audio and a model.')}</small></button><button onClick={() => setPage('train')}><AudioLines /><b>{text(ar, 'تجهيز بيانات التدريب', 'Prepare training data')}</b><small>{text(ar, 'أضف تسجيلاتك وافحصها.', 'Add and review your recordings.')}</small></button><button onClick={() => setPage('models')}><Library /><b>{text(ar, 'مكتبة النماذج', 'Model library')}</b><small>{text(ar, 'استورد ملفات النماذج.', 'Import model files.')}</small></button></section>
          <section className="panel"><div className="panel-head"><h3>{text(ar, 'آخر الملفات الصوتية', 'Recent audio files')}</h3><button className="link" onClick={() => setPage('projects')}>{text(ar, 'عرض الكل', 'View all')}</button></div>{fileList('audio')}</section>
        </>;
      case 'convert':
        return <><div className="intro"><span>VOICE WORKFLOW / 01</span><h1>{text(ar, 'استوديو تحويل الصوت', 'Voice conversion studio')}</h1><p>{text(ar, 'جهّز الملفات ثم أكمل عملية التحويل داخل واجهة Applio الرسمية.', 'Prepare files, then complete conversion in the official Applio UI.')}</p></div>
          <div className="panel"><h3>{text(ar, '١. اختر الملف الصوتي', '1. Choose source audio')}</h3><label className="upload"><Upload />{text(ar, 'اضغط لإضافة ملفات صوتية', 'Choose audio files')}<small>WAV · MP3 · FLAC · M4A · OGG</small><input type="file" accept={acceptedAudio} multiple onChange={e => void storeFiles(e, 'audio')} /></label>{fileList('audio')}
            <h3>{text(ar, '٢. اختر نموذج الصوت', '2. Choose voice model')}</h3><select value={selectedModel} onChange={e => setSelectedModel(e.target.value)}><option value="">{text(ar, 'حدد نموذجاً محفوظاً', 'Select a saved model')}</option>{models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
            <select value={selectedAudio} onChange={e => setSelectedAudio(e.target.value)}><option value="">{text(ar, 'حدد الملف الصوتي', 'Select audio')}</option>{audio.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
            <div className="note"><InfoIcon />{text(ar, 'الاختيارات للتنظيم فقط. أعد رفع الملف والنموذج في Applio؛ لا يرسل هذا التطبيق ملفات أو يبدأ مهمة.', 'Selections are organizational only. Upload the files again in Applio; this app does not submit files or start jobs.')}</div>
            <button className="primary" onClick={openApplio}><ExternalLink size={17} />{text(ar, 'متابعة في Applio', 'Continue in Applio')}</button>
          </div></>;
      case 'train':
        return <><div className="intro"><span>MODEL WORKFLOW / 02</span><h1>{text(ar, 'تجهيز بيانات التدريب', 'Prepare training data')}</h1><p>{text(ar, 'أضف عينات الصوت وافحصها محلياً قبل نقلها إلى Applio.', 'Add and inspect audio samples locally before taking them to Applio.')}</p></div>
          <div className="panel"><label className="upload"><Upload />{text(ar, 'إضافة تسجيلات للتدريب', 'Add training recordings')}<small>{acceptedAudio.toUpperCase()}</small><input type="file" accept={acceptedAudio} multiple onChange={e => void storeFiles(e, 'audio')} /></label>{fileList('audio')}
            <div className="note"><InfoIcon />{text(ar, 'فحص الملفات هنا لا يثبت صلاحيتها للتدريب. إعداد المعلمات وتشغيل التدريب ومراقبته يتم داخل Applio.', 'Local file review cannot certify training suitability. Parameters, training and monitoring happen inside Applio.')}</div>
            <button className="primary" onClick={() => { void handoff(text(ar, 'فتح دفتر التدريب', 'Opened training notebook'), text(ar, 'لم يبدأ التدريب تلقائياً؛ ارفع الملفات وأكمل الخطوات في Applio.', 'Training was not started; upload files and continue in Applio.'), NOTEBOOK_URL); }}><ExternalLink size={17} />{text(ar, 'فتح Applio للتدريب', 'Open Applio training')}</button>
          </div></>;
      case 'models':
        return <><div className="intro"><span>YOUR LIBRARY / 03</span><h1>{text(ar, 'مكتبة نماذج الصوت', 'Voice model library')}</h1><p>{text(ar, 'استورد ملفات النماذج المتوافقة واحتفظ بها على جهازك.', 'Import compatible voice models and keep them on this device.')}</p></div>
          <div className="panel"><label className="upload"><Upload />{text(ar, 'استيراد نموذج (.pth / .index / .zip)', 'Import model (.pth / .index / .zip')}<input type="file" accept={acceptedModel} multiple onChange={e => void storeFiles(e, 'model')} /></label>{fileList('model')}</div></>;
      case 'projects':
        return <><div className="intro"><span>ORGANIZE / 04</span><h1>{text(ar, 'المشاريع الصوتية', 'Audio projects')}</h1><p>{text(ar, 'أنشئ مساحات لتنظيم عملك الصوتي.', 'Create workspaces to organize your audio work.')}</p></div>
          <div className="panel form"><input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder={text(ar, 'اسم المشروع', 'Project name')} /><input value={projectNote} onChange={e => setProjectNote(e.target.value)} placeholder={text(ar, 'وصف قصير (اختياري)', 'Short note (optional)')} /><button className="primary" onClick={() => void createProject()}><Plus size={16} />{text(ar, 'إنشاء مشروع', 'Create project')}</button></div>
          {projects.map(project => <div className="panel project" key={project.id}><div><FolderKanban /><strong>{project.name}</strong></div><p>{project.note}</p><small>{date(project.createdAt, ar)}</small><button className="small-icon danger" onClick={() => void remove('projects', project.id).then(refresh)}><Trash2 size={15} /></button></div>)}
          {projects.length === 0 && <div className="empty">{text(ar, 'لا توجد مشاريع بعد.', 'No projects yet.')}</div>}</>;
      case 'history':
        return <><div className="intro"><span>LOCAL ACTIVITY / 05</span><h1>{text(ar, 'سجل النشاط', 'Activity history')}</h1><p>{text(ar, 'يسجل فتح واجهة Applio فقط، ولا يعرض حالة المهام الداخلية.', 'Records Applio handoffs only; it does not show internal job status.')}</p></div><div className="panel"><div className="panel-head"><h3>{text(ar, 'الإحالات الأخيرة', 'Recent handoffs')}</h3><button className="link" onClick={() => void clearHistory()}>{text(ar, 'مسح السجل', 'Clear history')}</button></div>{history.map(item => <div className="asset-row" key={item.id}><Clock3 /><div className="asset-info"><strong>{item.title}</strong><small>{item.detail} · {date(item.createdAt, ar)}</small></div></div>)}{history.length === 0 && <div className="empty">{text(ar, 'لا يوجد نشاط مسجل.', 'No activity recorded.')}</div>}</div><div className="note"><InfoIcon />{text(ar, 'لا يستطيع التطبيق معرفة ما إذا اكتمل التحويل داخل Colab؛ لا نسجل نتائج غير متحقق منها.', 'This app cannot know whether a Colab job completed; unverified results are never recorded.')}</div></>;
      case 'colab':
        return <><div className="intro"><span>REMOTE RUNTIME / 06</span><h1>{text(ar, 'الاتصال بـ Google Colab', 'Connect Google Colab')}</h1><p>{text(ar, 'استخدم دفتر Applio الرسمي ضمن جلسة Colab الخاصة بك.', 'Use the official Applio notebook in your own Colab session.')}</p></div>
          <div className="panel colab"><div className="eyebrow">GOOGLE COLAB + APPLIO</div><h2>{text(ar, 'قدرة المعالجة في جلستك، والتحكم في واجهتك.', 'Your compute session. Your creative control.')}</h2><p>{text(ar, 'تسجيل Google وتفويض Drive يتمان داخل Google Colab، وليس في هذا التطبيق.', 'Google sign-in and Drive authorization happen inside Google Colab, not in this app.')}</p><button className="primary" onClick={() => { void handoff(text(ar, 'فتح دفتر Applio في Colab', 'Opened Applio notebook in Colab'), text(ar, 'شغّل خلايا الإعداد بالترتيب.', 'Run the notebook setup cells in order.'), NOTEBOOK_URL); }}><ExternalLink size={16} />{text(ar, 'فتح دفتر Applio الرسمي', 'Open official Applio notebook')}</button>
            <ol><li>{text(ar, 'افتح الدفتر وسجّل الدخول إلى Google داخل Colab.', 'Open the notebook and sign in to Google in Colab.')}</li><li>{text(ar, 'شغّل Mount Drive وSetup runtime environment ووافق على الصلاحيات.', 'Run Mount Drive and Setup runtime environment; approve permissions.')}</li><li>{text(ar, 'شغّل Start server بطريقة gradio الافتراضية وانتظر الرابط.', 'Run Start server with the default gradio method and wait for the URL.')}</li><li>{text(ar, 'انسخ الرابط أدناه واحفظه لفتحه لاحقاً.', 'Copy the link below and save it for later.')}</li></ol>
            <div className="field"><input dir="ltr" value={shareUrl} onChange={e => setShareUrl(e.target.value)} placeholder="https://xxxx.gradio.live" /><button className="primary" onClick={() => { const valid = validateShareUrl(shareUrl); if (!valid) { setNotice(text(ar, 'أدخل رابط HTTPS صالحاً من gradio.live أو gradio.app.', 'Enter a valid HTTPS gradio.live or gradio.app URL.')); return; } void updatePrefs({ colabUrl: valid }); setNotice(text(ar, 'حُفظ الرابط محلياً فقط، ولم يتم التحقق من أن الجلسة تعمل.', 'URL saved locally only; runtime is not verified.')); }}> <Check size={15} />{text(ar, 'حفظ الرابط', 'Save URL')}</button></div>
            {prefs.colabUrl && <div className="actions"><button className="secondary" onClick={() => openExternal(prefs.colabUrl!)}><ExternalLink size={15} />{text(ar, 'فتح الواجهة الخارجية', 'Open external UI')}</button><button className="link" onClick={() => void updatePrefs({ colabUrl: undefined })}>{text(ar, 'إزالة الرابط', 'Remove URL')}</button></div>}
          </div>
          <div className="note warning"><InfoIcon />{text(ar, 'جلسات Colab وموارد GPU مؤقتة وتخضع لتوفر Google وشروطها. رابط Gradio مؤقت وقد يتمكن أي شخص يملكه من فتح الواجهة؛ تعامل معه بسرية.', 'Colab sessions and GPU resources are temporary and subject to Google availability and terms. Gradio links are temporary; anyone with the URL may access the UI, so keep it private.')}</div>
          <div className="note"><ShieldCheck size={17} />{text(ar, 'لا نحفظ كلمات مرور Google أو ملفات الارتباط أو رموز الجلسات. واجهة Gradio تفتح في المتصفح الخارجي ولا تُضمّن داخل التطبيق.', 'We do not store Google passwords, cookies or session tokens. Gradio opens in an external browser and is not embedded.')}</div>
          <a className="link" href={APPLIO_REPO_URL} target="_blank" rel="noreferrer">Applio GitHub ↗</a>
        </>;
      case 'settings':
        return <><div className="intro"><span>PREFERENCES / 07</span><h1>{text(ar, 'الإعدادات', 'Settings')}</h1><p>{text(ar, 'تحكم في لغة التطبيق وخصوصيتك.', 'Control app language and privacy.')}</p></div><div className="panel settings"><div><Languages /><span>{text(ar, 'لغة الواجهة', 'Interface language')}</span><button className={ar ? 'chosen' : ''} onClick={() => void updatePrefs({ locale: 'ar' })}>العربية</button><button className={!ar ? 'chosen' : ''} onClick={() => void updatePrefs({ locale: 'en' })}>English</button></div><div><LockKeyhole /><span>{text(ar, 'حفظ محلي باستخدام IndexedDB', 'Local storage with IndexedDB')}</span></div><div><ShieldCheck /><span>{text(ar, 'لا توجد مصادقة Google أو خادم ملفات في هذا الإصدار.', 'No Google authentication or file server in this release.')}</span></div></div></>;
      case 'help':
        return <><div className="intro"><span>SUPPORT / 08</span><h1>{text(ar, 'المساعدة والأسئلة الشائعة', 'Help & troubleshooting')}</h1><p>{text(ar, 'إجابات سريعة عن تكامل Applio وColab.', 'Quick answers about Applio and Colab integration.')}</p></div><div className="panel faq"><details open><summary>{text(ar, 'هل يحوّل التطبيق الصوت بنفسه؟', 'Does the app convert audio itself?')}</summary><p>{text(ar, 'لا. يجهز الملفات محلياً ويفتح واجهة Applio. التحويل والتدريب يتمان داخل Applio.', 'No. It prepares files locally and opens Applio. Conversion and training happen in Applio.')}</p></details><details><summary>{text(ar, 'هل تسجيل الدخول إلى التطبيق يربطني بـ Colab؟', 'Does app sign-in connect Colab?')}</summary><p>{text(ar, 'لا توجد مصادقة Google هنا. سجّل الدخول واسمح لـ Drive من داخل موقع Colab الرسمي.', 'No Google authentication is handled here. Sign in and authorize Drive inside official Colab.')}</p></details><details><summary>{text(ar, 'ماذا أفعل عند انقطاع الرابط؟', 'What if the link disconnects?')}</summary><p>{text(ar, 'أعد تشغيل خلية Start server في Colab ثم احفظ رابط Gradio الجديد.', 'Restart Start server in Colab, then save the new Gradio URL.')}</p></details><details><summary>{text(ar, 'أين تحفظ الملفات؟', 'Where are files stored?')}</summary><p>{text(ar, 'في IndexedDB على هذا المتصفح والجهاز. احتفظ بنسخ احتياطية قبل حذف بيانات الموقع.', 'In IndexedDB on this browser and device. Keep backups before clearing site data.')}</p></details><a className="link" href="https://docs.applio.org" target="_blank" rel="noreferrer">Applio documentation ↗</a></div></>;
    }
  };

  return <div className="app" dir={ar ? 'rtl' : 'ltr'}>
    <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><span className="brand-icon"><AudioLines size={23} /></span><div><b>abbasapplio</b><small>AI VOICE STUDIO</small></div><button className="close-menu" onClick={() => setMenuOpen(false)}><X /></button></div>
      <div className="nav-caption">{text(ar, 'مساحة العمل', 'WORKSPACE')}</div><nav>{nav.map(item => navButton(item))}</nav>
      <div className="engine"><small>● {text(ar, 'محرك المعالجة', 'PROCESSING ENGINE')}</small><b>Applio ↗</b><p>{text(ar, 'يعمل داخل جلسة Colab الخاصة بك', 'Runs in your own Colab session')}</p><button onClick={() => setPage('colab')}>{text(ar, 'إعداد الاتصال', 'Set up connection')} ←</button></div>
    </aside>
    {menuOpen && <button className="backdrop" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}
    <main className="main">
      <header><div className="head-left"><button className="menu-button" onClick={() => setMenuOpen(true)}><Menu size={20} /></button><div className="crumb">abbasapplio <b>/</b> {title}</div></div><div className="head-actions"><span className="connection"><i />{prefs.colabUrl ? text(ar, 'رابط محفوظ · غير متحقق', 'Saved · unverified') : text(ar, 'غير متصل', 'Not connected')}</span><button className="lang" onClick={() => void updatePrefs({ locale: ar ? 'en' : 'ar' })}>{ar ? 'EN' : 'عربي'}</button><span className="avatar">A</span></div></header>
      <div className="content">
        {pageContent()}
        {notice && <div className="toast" role="status"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15} /></button></div>}
      </div>
      <footer>abbasapplio · AI Voice Studio <span>{text(ar, 'الصوت لك، والقرار لك.', 'Your voice. Your control.')}</span></footer>
    </main>
    <nav className="bottom-nav">{nav.slice(0, 5).map(item => navButton(item, true))}</nav>
  </div>;
}
function InfoIcon() { return <span aria-hidden="true">ⓘ</span>; }