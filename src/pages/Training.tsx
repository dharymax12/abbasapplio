import { useRef, useState } from 'react';
import { AudioLines, CheckCircle2, FileAudio, Info, ShieldCheck, Sparkles, Upload, WandSparkles } from 'lucide-react';
import { useApp } from '../state';
import { ACCEPTED_AUDIO_TYPES } from '../services/applio/applio';
import { createId, saveRecord } from '../services/storage/localStore';
import type { AudioRecord } from '../types';
import { formatBytes, formatDuration } from '../lib/format';
import { openExternal, APPLIO_COLAB_URL } from '../services/colab/colab';

type Quality = { duration: number; peak: number; rms: number; clipped: number };

async function inspectAudio(file: File): Promise<Quality | null> {
  const AudioContextClass = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  const context = new AudioContextClass();
  try {
    const buffer = await context.decodeAudioData(await file.arrayBuffer());
    let peak = 0, sumSquares = 0, clipped = 0, count = 0;
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < samples.length; i += 8) {
        const value = Math.abs(samples[i]);
        peak = Math.max(peak, value); sumSquares += value * value;
        if (value >= 0.999) clipped++;
        count++;
      }
    }
    return { duration: buffer.duration, peak, rms: Math.sqrt(sumSquares / Math.max(count, 1)), clipped: clipped / Math.max(count, 1) };
  } catch { return null; }
  finally { await context.close(); }
}

export function Training() {
  const { refresh, locale, addHandoff, sessionUrl } = useApp();
  const ar = locale === 'ar';
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<AudioRecord[]>([]);
  const [quality, setQuality] = useState<Record<string, Quality | null>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  async function onFiles(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true); setNotice('');
    try {
      const added: AudioRecord[] = [];
      for (const file of Array.from(list)) {
        const result = await inspectAudio(file);
        const record: AudioRecord = { id: createId(), name: file.name, fileSize: file.size, mimeType: file.type || 'audio/unknown', duration: result?.duration, createdAt: new Date().toISOString(), blob: file };
        await saveRecord('audio', record); added.push(record); setQuality(current => ({ ...current, [record.id]: result }));
      }
      setFiles(current => [...current, ...added]); await refresh();
    } catch (error) { setNotice(error instanceof Error ? error.message : (ar ? 'تعذرت إضافة الملفات.' : 'Could not add files.')); }
    finally { setBusy(false); }
  }

  function openTraining() {
    void addHandoff(ar ? 'إحالة تدريب إلى Applio' : 'Training handoff to Applio', ar ? `عدد الملفات المختارة: ${files.length}. يجب رفعها وإعداد التدريب يدوياً في Applio.` : `${files.length} selected files. Upload them and configure training manually in Applio.`);
    openExternal(sessionUrl || APPLIO_COLAB_URL);
    setNotice(ar ? 'فُتحت صفحة Applio/Colab. لم يبدأ تدريب ولم تُرسل الملفات تلقائياً.' : 'Applio/Colab opened. No training was started and no files were sent automatically.');
  }

  return <div className="page-stack">
    <div className="page-intro"><div><span className="section-kicker">MODEL WORKFLOW / 02</span><h1>{ar ? 'تدريب نموذج صوتي' : 'Voice model training'}</h1><p>{ar ? 'افحص جودة تسجيلاتك ونظّم بياناتك قبل نقلها إلى Applio.' : 'Review recording quality and organize your dataset before using Applio.'}</p></div><div className="intro-symbol"><AudioLines size={25} /></div></div>
    <section className="training-steps"><div className="training-step"><span>01</span><strong>{ar ? 'جمع التسجيلات' : 'Collect recordings'}</strong><small>{ar ? 'صوت واضح وبموافقة صاحبه' : 'Clear, authorized voice samples'}</small></div><div className="training-step"><span>02</span><strong>{ar ? 'فحص أولي' : 'Quality check'}</strong><small>{ar ? 'مدة ومستوى الإشارة والقص' : 'Duration, level and clipping'}</small></div><div className="training-step"><span>03</span><strong>{ar ? 'التدريب في Applio' : 'Train in Applio'}</strong><small>{ar ? 'إعداد المعلمات ومراقبة المهمة' : 'Configure and monitor the job'}</small></div></section>
    <section className="panel"><div className="panel-heading"><div><span className="section-kicker">DATASET</span><h3>{ar ? 'ملفات بيانات التدريب' : 'Training dataset'}</h3><p>{ar ? 'أضف تسجيلات الشخص الذي تملك إذناً صريحاً باستخدام صوته.' : 'Add recordings from a speaker whose voice you are authorized to use.'}</p></div><div className="panel-index">{files.length.toString().padStart(2, '0')}</div></div>
      <input ref={inputRef} type="file" accept={ACCEPTED_AUDIO_TYPES} multiple hidden onChange={event => void onFiles(event.target.files)} />
      <button className="upload-zone upload-zone-horizontal" onClick={() => inputRef.current?.click()} disabled={busy}><div className="upload-icon"><Upload size={22} /></div><div><strong>{busy ? (ar ? 'جارٍ فحص الملفات...' : 'Inspecting files...') : (ar ? 'إضافة تسجيلات صوتية' : 'Add audio recordings')}</strong><span>{ar ? 'يمكنك اختيار عدة ملفات دفعة واحدة' : 'Select multiple files at once'}</span></div></button>
      {files.length > 0 ? <div className="dataset-list">{files.map(file => { const q = quality[file.id]; return <div className="dataset-item" key={file.id}><div className="dataset-file"><div className="audio-file-icon"><FileAudio size={18} /></div><div><strong>{file.name}</strong><small>{formatBytes(file.fileSize)} · {formatDuration(q?.duration ?? file.duration)}</small></div></div><div className="quality-result">{q === null ? <span className="quality-neutral">{ar ? 'تعذر التحليل' : 'Not analyzed'}</span> : q ? <><span className="quality-good"><CheckCircle2 size={13} />{ar ? 'تم الفحص' : 'Analyzed'}</span><small>{ar ? 'ذروة' : 'Peak'} {(q.peak * 100).toFixed(0)}% · {ar ? 'قص' : 'clip'} {(q.clipped * 100).toFixed(2)}%</small></> : <span className="quality-neutral">{ar ? 'بانتظار الفحص' : 'Pending'}</span>}</div></div>; })}</div> : <div className="empty-state"><div className="empty-icon"><AudioLines size={23} /></div><strong>{ar ? 'لم تضف أي تسجيلات' : 'No recordings added'}</strong><p>{ar ? 'أضف عينات صوتية لتظهر نتائج الفحص هنا.' : 'Add samples to see local quality checks here.'}</p></div>}
    </section>
    <section className="panel parameter-panel"><div className="panel-heading"><div><span className="section-kicker">TRAINING PARAMETERS</span><h3>{ar ? 'إعدادات التدريب' : 'Training parameters'}</h3><p>{ar ? 'اختر المعلمات النهائية من واجهة Applio؛ تختلف الخيارات حسب إصدار الدفتر والنموذج.' : 'Choose final parameters in Applio; options vary by notebook and model version.'}</p></div><div className="parameter-icon"><Sparkles size={20} /></div></div><div className="parameter-info"><Info size={17} /><p>{ar ? 'لم ننشئ محرك تدريب بديلاً أو حقولاً قد توحي بأنها مرتبطة فعلياً بالمحرك. بعد فتح Applio، ستجد قسم التدريب الأصلي ومعلماته كما يوفرها المشروع.' : 'We did not create a replacement training engine or fake controls. Open Applio to use its native training section and supported parameters.'}</p></div></section>
    <div className="handoff-panel"><div className="handoff-icon"><WandSparkles size={23} /></div><div className="handoff-copy"><span className="section-kicker">NEXT STEP</span><h3>{ar ? 'متابعة التدريب على Applio' : 'Continue training in Applio'}</h3><p>{ar ? 'ارفع التسجيلات من جديد داخل الجلسة، ثم نفّذ خطوات تجهيز البيانات والتدريب وفق الدفتر الرسمي.' : 'Upload the recordings in your session, then follow the official notebook workflow to prepare and train.'}</p></div><button className="button button-primary" onClick={openTraining}><Upload size={16} />{ar ? 'فتح Applio' : 'Open Applio'}</button></div>
    {notice && <div className="inline-notice"><Info size={16} />{notice}</div>}
    <div className="disclaimer-strip"><ShieldCheck size={17} /><p>{ar ? 'فحص الصوت هنا محلي وتقريبي، ولا يثبت صلاحية العينة للتدريب. راجع التسجيلات يدوياً قبل استخدامها.' : 'The browser-side audio check is approximate and cannot certify training suitability. Review recordings before use.'}</p></div>
  </div>;
}
