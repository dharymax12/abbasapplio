import { Clock3, ExternalLink, Info, Trash2 } from 'lucide-react';
import { useApp } from '../state';
import { deleteRecord } from '../services/storage/localStore';
import { formatDate } from '../lib/format';

export function History() {
  const { data, refresh, locale } = useApp();
  const ar = locale === 'ar';
  async function clearHistory() { for (const item of data.history) await deleteRecord('history', item.id); await refresh(); }
  return <div className="page-stack">
    <div className="page-intro"><div><span className="section-kicker">LOCAL ACTIVITY / 05</span><h1>{ar ? 'سجل النشاط' : 'Activity history'}</h1><p>{ar ? 'سجل للإحالات التي بدأت منها فتح واجهة Applio، وليس سجلاً داخلياً لمهام التحويل.' : 'A record of handoffs that opened Applio, not an internal log of conversion jobs.'}</p></div><div className="intro-symbol"><Clock3 size={25} /></div></div>
    <div className="history-disclaimer"><Info size={17} /><p>{ar ? 'لا يستطيع التطبيق معرفة ما إذا اكتمل التحويل أو التدريب داخل Colab. أي حالة اكتمال يجب تأكيدها يدوياً ولا يتم استنتاجها تلقائياً.' : 'This app cannot see whether a conversion or training job completed inside Colab. Completion must be confirmed manually and is never inferred.'}</p></div>
    <section className="panel">{data.history.length === 0 ? <div className="empty-state"><div className="empty-icon"><Clock3 size={24} /></div><strong>{ar ? 'لا يوجد نشاط مسجل' : 'No activity recorded'}</strong><p>{ar ? 'سيظهر هنا عندما تفتح واجهة Applio من التطبيق.' : 'Your activity appears here when you open Applio from the app.'}</p></div> : <><div className="panel-heading"><div><span className="section-kicker">TIMELINE</span><h3>{ar ? 'الإحالات الأخيرة' : 'Recent handoffs'}</h3></div><button className="button button-ghost danger-text" onClick={() => void clearHistory()}><Trash2 size={15} />{ar ? 'مسح السجل' : 'Clear history'}</button></div><div className="activity-list history-list">{data.history.map(item => <div className="activity-item" key={item.id}><div className="activity-dot" /><div className="activity-main"><strong>{item.title}</strong><p>{item.detail}</p><small>{formatDate(item.createdAt, locale)} · {new Date(item.createdAt).toLocaleTimeString(locale === 'ar' ? 'ar' : 'en', { hour: '2-digit', minute: '2-digit' })}</small></div><span className="status-tag"><ExternalLink size={12} />{ar ? 'تم فتح رابط' : 'Link opened'}</span></div>)}</div></>}</section>
  </div>;
}
