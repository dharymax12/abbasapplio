import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpLeft, AudioLines, CheckCircle2, Info, LockKeyhole, Plus, ShieldCheck, Upload, WandSparkles } from 'lucide-react';
import { useApp } from '../state';
import { ACCEPTED_AUDIO_TYPES } from '../services/applio/applio';
import { AudioPlayer } from '../components/audio/AudioPlayer';
import { openExternal, APPLIO_COLAB_URL } from '../services/colab/colab';
import { createId, saveRecord } from '../services/storage/localStore';
import type { AudioRecord } from '../types';

export function Conversion() {
  const { data, refresh, locale, addHandoff, sessionUrl } = useApp();
  const ar = locale === 'ar';
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedAudio, setSelectedAudio] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setNotice('');
    try {
      let first = '';
      for (const file of Array.from(files)) {
        const record: AudioRecord = { id: createId(), name: file.name, fileSize: file.size, mimeType: file.type || 'audio/unknown', createdAt: new Date().toISOString(), blob: file };
        await saveRecord('audio', record);
        first ||= record.id;
      }
      await refresh(); setSelectedAudio(first);
      setNotice(ar ? 'تم حفظ الملف في مكتبتك المحلية.' : 'File saved to your local library.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : (ar ? 'تعذر حفظ الملف. قد تكون مساحة المتصفح ممتلئة.' : 'Could not save the file. Browser storage may be full.'));
    } finally { setBusy(false); }
  }

  function continueToApplio() {
    if (!selectedAudio) { setNotice(ar ? 'اختر ملفاً صوتياً أولاً.' : 'Choose an audio file first.'); return; }
    if (!selectedModel) { setNotice(ar ? 'اختر نموذجاً من مكتبتك أو استورده.' : 'Choose or import a model first.'); return; }
    if (!sessionUrl) { openExternal(APPLIO_COLAB_URL); setNotice(ar ? 'افتح Colab وشغّل دفتر Applio، ثم احفظ رابط Gradio في صفحة الاتصال.' : 'Open Colab and run Applio, then save the Gradio URL on the connection page.'); return; }
    void addHandoff(ar ? 'إحالة تحويل إلى Applio' : 'Voice conversion handoff', ar ? 'ستحتاج إلى رفع الملف والنموذج يدوياً في واجهة Applio المفتوحة.' : 'Upload the selected audio and model manually in the Applio interface.');
    openExternal(sessionUrl);
    setNotice(ar ? 'تم فتح رابط الواجهة الخارجية. لم يتم إرسال الملف أو بدء التحويل من هذا التطبيق.' : 'External UI opened. This app did not upload the file or start conversion.');
  }

  return <div className="page-stack">
    <div className="page-intro"><div><span className="section-kicker">VOICE WORKFLOW / 01</span><h1>{ar ? 'استوديو تحويل الصوت' : 'Voice conversion studio'}</h1><p>{ar ? 'جهّز مدخلاتك هنا، ثم أكمل عملية التحويل داخل واجهة Applio الرسمية.' : 'Prepare your inputs here, then finish conversion inside the official Applio interface.'}</p></div><div className="intro-symbol"><WandSparkles size={25} /></div></div>
    <div className="stepper"><div className="step active"><i>1</i><span>{ar ? 'الملف الصوتي' : 'Audio file'}</span></div><b /><div className="step"><i>2</i><span>{ar ? 'نموذج الصوت' : 'Voice model'}</span></div><b /><div className="step"><i>3</i><span>{ar ? 'المعالجة في Applio' : 'Process in Applio'}</span></div></div>
    <div className="content-grid conversion-layout">
      <section className="panel panel-large"><div className="panel-heading"><div><span className="section-kicker">01 — INPUT</span><h3>{ar ? 'اختر التسجيل الأصلي' : 'Choose source audio'}</h3><p>{ar ? 'يدعم المتصفح ملفات الصوت الشائعة. يبقى الملف على جهازك.' : 'Common audio formats are supported. Your file stays on this device.'}</p></div><div className="panel-index">01</div></div>
        <input ref={inputRef} type="file" accept={ACCEPTED_AUDIO_TYPES} multiple hidden onChange={event => void onFiles(event.target.files)} />
        <button className="upload-zone" onClick={() => inputRef.current?.click()} disabled={busy}><div className="upload-icon"><Upload size={24} /></div><strong>{busy ? (ar ? 'جارٍ الحفظ...' : 'Saving...') : (ar ? 'اضغط لاختيار ملف صوتي' : 'Choose an audio file')}</strong><span>WAV · MP3 · FLAC · M4A · OGG</span><small><Plus size={14} />{ar ? 'يمكنك إضافة أكثر من ملف' : 'You can add multiple files'}</small></button>
        {data.audio.length > 0 && <div className="select-block"><label>{ar ? 'ملف من مكتبتك' : 'From your library'}</label><select value={selectedAudio} onChange={event => setSelectedAudio(event.target.value)}><option value="">{ar ? 'اختر ملفاً محفوظاً' : 'Select a saved file'}</option>{data.audio.map(file => <option key={file.id} value={file.id}>{file.name}</option>)}</select></div>}
        {selectedAudio && data.audio.find(file => file.id === selectedAudio) && <AudioPlayer file={data.audio.find(file => file.id === selectedAudio)!} />}
        <div className="field-note"><LockKeyhole size={15} />{ar ? 'التخزين محلي داخل المتصفح باستخدام IndexedDB. لا نرفع الملف إلى خادمنا.' : 'Stored locally in IndexedDB. This app does not upload it to a server.'}</div>
      </section>
      <section className="panel panel-large"><div className="panel-heading"><div><span className="section-kicker">02 — MODEL</span><h3>{ar ? 'حدد نموذج الصوت' : 'Select a voice model'}</h3><p>{ar ? 'استخدم نموذجاً تملك حق استخدامه.' : 'Use a model you own or are authorized to use.'}</p></div><div className="panel-index">02</div></div>
        <div className="model-select-list">{data.models.length === 0 ? <div className="empty-state compact-empty"><div className="empty-icon"><AudioLines size={22} /></div><strong>{ar ? 'مكتبتك فارغة' : 'Your library is empty'}</strong><p>{ar ? 'استورد ملف نموذج متوافق للمتابعة.' : 'Import a compatible model file to continue.'}</p><Link className="button button-soft" to="/models"><Plus size={15} />{ar ? 'استيراد نموذج' : 'Import model'}</Link></div> : data.models.map(model => <label key={model.id} className={`model-choice ${selectedModel === model.id ? 'selected' : ''}`}><input type="radio" name="model" value={model.id} checked={selectedModel === model.id} onChange={() => setSelectedModel(model.id)} /><div className="model-avatar"><AudioLines size={19} /></div><div><strong>{model.name}</strong><span>{model.fileName}</span></div><CheckCircle2 size={18} className="model-check" /></label>)}</div>
        <div className="field-note"><Info size={15} />{ar ? 'اختيار النموذج هنا للتنظيم فقط؛ يجب رفعه مرة أخرى في واجهة Applio.' : 'Selection is for organization only; upload the model again in Applio.'}</div>
      </section>
    </div>
    <section className="panel handoff-panel"><div className="handoff-icon"><WandSparkles size={23} /></div><div className="handoff-copy"><span className="section-kicker">03 — EXTERNAL PROCESSING</span><h3>{ar ? 'جاهز للمتابعة داخل Applio؟' : 'Ready to continue in Applio?'}</h3><p>{ar ? 'لا يوجد حالياً API موثق يتيح لهذا التطبيق إرسال الملفات أو تشغيل التحويل مباشرة. سنفتح واجهة Applio لتكمل الخطوات بنفسك.' : 'There is no verified API for submitting files or running conversion from this app. We will open Applio so you can finish the workflow yourself.'}</p></div><button className="button button-primary" onClick={continueToApplio}><ArrowUpLeft size={17} />{ar ? 'فتح واجهة Applio' : 'Open Applio UI'}</button></section>
    {notice && <div className="inline-notice"><Info size={16} />{notice}</div>}
    <div className="disclaimer-strip"><ShieldCheck size={17} /><p>{ar ? 'استخدم أصواتاً تملكها أو لديك موافقة صريحة على استخدامها. لا تُستخدم الأداة لانتحال الهوية أو التضليل.' : 'Only use voices you own or have explicit permission to use. Do not impersonate or deceive.'}</p></div>
  </div>;
}
