import { useRef, useState } from 'react';
import { AudioLines, Download, FileArchive, FileUp, Info, Library, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../state';
import { ACCEPTED_MODEL_EXTENSIONS } from '../services/applio/applio';
import { createId, deleteRecord, saveRecord } from '../services/storage/localStore';
import type { ModelRecord } from '../types';
import { formatBytes, formatDate } from '../lib/format';

export function Models() {
  const { data, refresh, locale } = useApp();
  const ar = locale === 'ar';
  const inputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function importFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setNotice('');
    try {
      for (const file of Array.from(files)) {
        const ext = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
        if (!ACCEPTED_MODEL_EXTENSIONS.includes(ext)) continue;
        const record: ModelRecord = { id: createId(), name: name.trim() || file.name.replace(/\.[^.]+$/, ''), fileName: file.name, fileSize: file.size, fileType: ext, createdAt: new Date().toISOString(), blob: file };
        await saveRecord('models', record);
      }
      await refresh(); setName(''); setNotice(ar ? 'تم استيراد الملفات المقبولة إلى التخزين المحلي.' : 'Supported files were imported into local storage.');
    } catch (error) { setNotice(error instanceof Error ? error.message : (ar ? 'تعذر استيراد الملف.' : 'Could not import file.')); }
    finally { setBusy(false); }
  }

  async function remove(id: string) { await deleteRecord('models', id); await refresh(); }
  function download(model: ModelRecord) { const url = URL.createObjectURL(model.blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = model.fileName; anchor.click(); URL.revokeObjectURL(url); }

  return <div className="page-stack">
    <div className="page-intro"><div><span className="section-kicker">YOUR LIBRARY / 03</span><h1>{ar ? 'مكتبة نماذج الصوت' : 'Voice model library'}</h1><p>{ar ? 'اجمع ملفات النماذج المتوافقة في مكان واحد على جهازك.' : 'Keep compatible voice model files organized on this device.'}</p></div><div className="intro-symbol"><Library size={25} /></div></div>
    <section className="panel import-panel"><div className="import-panel-copy"><div className="section-kicker">IMPORT MODEL</div><h3>{ar ? 'أضف نموذجاً إلى مكتبتك' : 'Add a model to your library'}</h3><p>{ar ? 'استورد ملفات .pth أو .index أو حزمة .zip متوافقة مع Applio.' : 'Import .pth, .index or .zip packages compatible with Applio.'}</p><div className="import-form"><input value={name} onChange={event => setName(event.target.value)} placeholder={ar ? 'اسم النموذج (اختياري)' : 'Model name (optional)'} /><button className="button button-primary" disabled={busy} onClick={() => inputRef.current?.click()}><FileUp size={16} />{busy ? (ar ? 'جارٍ الاستيراد' : 'Importing') : (ar ? 'اختيار ملفات' : 'Choose files')}</button></div><input ref={inputRef} type="file" hidden multiple accept=".pth,.index,.zip" onChange={event => void importFiles(event.target.files)} /></div><div className="import-art"><div className="import-orbit" /><FileArchive size={53} strokeWidth={1.2} /></div></section>
    {notice && <div className="inline-notice"><Info size={16} />{notice}</div>}
    <div className="section-heading"><div><span className="section-kicker">SAVED ASSETS</span><h2>{ar ? 'نماذجك المحفوظة' : 'Saved models'}</h2></div><span className="count-chip">{data.models.length} {ar ? 'ملف' : 'files'}</span></div>
    {data.models.length === 0 ? <section className="panel"><div className="empty-state"><div className="empty-icon"><Library size={24} /></div><strong>{ar ? 'لم تستورد نماذج بعد' : 'No models imported yet'}</strong><p>{ar ? 'ستظهر النماذج بعد اختيار ملفات متوافقة من جهازك.' : 'Your models will appear here after importing compatible files.'}</p><button className="button button-soft" onClick={() => inputRef.current?.click()}><Plus size={15} />{ar ? 'استيراد أول نموذج' : 'Import your first model'}</button></div></section> : <div className="model-grid">{data.models.map(model => <article className="model-card" key={model.id}><div className="model-card-top"><div className="model-avatar large"><AudioLines size={22} /></div><button className="icon-button" onClick={() => void remove(model.id)} aria-label={ar ? 'حذف النموذج' : 'Delete model'}><Trash2 size={16} /></button></div><h3>{model.name}</h3><p className="model-filename">{model.fileName}</p><div className="model-meta"><span>{model.fileType.toUpperCase()}</span><span>{formatBytes(model.fileSize)}</span></div><div className="model-card-footer"><small>{ar ? 'أضيف في' : 'Added'} {formatDate(model.createdAt, locale)}</small><button className="button button-ghost" onClick={() => download(model)}><Download size={15} />{ar ? 'تنزيل' : 'Export'}</button></div></article>)}</div>}
    <div className="disclaimer-strip"><ShieldCheck size={17} /><p>{ar ? 'تخزن الملفات في IndexedDB محلياً. انتبه إلى مساحة التخزين في المتصفح، واحتفظ بنسخة احتياطية من ملفاتك.' : 'Files are stored locally in IndexedDB. Watch browser storage limits and keep your own backups.'}</p></div>
  </div>;
}
