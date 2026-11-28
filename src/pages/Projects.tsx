import { useState, type FormEvent } from 'react';
import { AudioLines, FolderKanban, Plus, Trash2, ArrowUpLeft } from 'lucide-react';
import { useApp } from '../state';
import { createId, deleteRecord, saveRecord } from '../services/storage/localStore';
import type { ProjectRecord } from '../types';
import { formatDate } from '../lib/format';
import { AudioPlayer } from '../components/audio/AudioPlayer';

export function Projects() {
  const { data, refresh, locale } = useApp();
  const ar = locale === 'ar';
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [activeProject, setActiveProject] = useState<string | null>(null);

  async function createProject(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const now = new Date().toISOString();
    const project: ProjectRecord = { id: createId(), name: name.trim(), description: description.trim(), createdAt: now, updatedAt: now, audioIds: selected };
    await saveRecord('projects', project); await refresh(); setName(''); setDescription(''); setSelected([]); setShowForm(false);
  }
  async function remove(id: string) { await deleteRecord('projects', id); await refresh(); if (activeProject === id) setActiveProject(null); }

  return <div className="page-stack">
    <div className="page-intro"><div><span className="section-kicker">ORGANIZE / 04</span><h1>{ar ? 'مشاريعك الصوتية' : 'Audio projects'}</h1><p>{ar ? 'قسّم التسجيلات إلى مشاريع صغيرة يسهل الرجوع إليها.' : 'Group recordings into focused projects you can revisit.'}</p></div><div className="intro-symbol"><FolderKanban size={25} /></div></div>
    <div className="section-heading"><div><span className="section-kicker">WORKSPACES</span><h2>{ar ? 'كل المشاريع' : 'All projects'}</h2></div><button className="button button-primary" onClick={() => setShowForm(value => !value)}><Plus size={16} />{ar ? 'مشروع جديد' : 'New project'}</button></div>
    {showForm && <form className="panel project-form" onSubmit={event => void createProject(event)}><div className="section-kicker">NEW WORKSPACE</div><h3>{ar ? 'أنشئ مشروعاً' : 'Create a project'}</h3><input value={name} onChange={event => setName(event.target.value)} placeholder={ar ? 'اسم المشروع' : 'Project name'} required maxLength={80} /><textarea value={description} onChange={event => setDescription(event.target.value)} placeholder={ar ? 'وصف قصير (اختياري)' : 'Short description (optional)'} rows={2} /><div className="form-label">{ar ? 'ربط ملفات صوتية (اختياري)' : 'Attach audio files (optional)'}</div><div className="checkbox-list">{data.audio.map(file => <label key={file.id}><input type="checkbox" checked={selected.includes(file.id)} onChange={event => setSelected(current => event.target.checked ? [...current, file.id] : current.filter(id => id !== file.id))} />{file.name}</label>)}</div><div className="form-actions"><button type="button" className="button button-ghost" onClick={() => setShowForm(false)}>{ar ? 'إلغاء' : 'Cancel'}</button><button className="button button-primary" type="submit"><Plus size={15} />{ar ? 'حفظ المشروع' : 'Save project'}</button></div></form>}
    {data.projects.length === 0 ? <section className="panel"><div className="empty-state"><div className="empty-icon"><FolderKanban size={24} /></div><strong>{ar ? 'لا توجد مشاريع حتى الآن' : 'No projects yet'}</strong><p>{ar ? 'أنشئ مشروعاً لتجميع ملفاتك الصوتية.' : 'Create a project to group your audio files.'}</p></div></section> : <div className="project-grid">{data.projects.map(project => <article className={`project-card ${activeProject === project.id ? 'expanded' : ''}`} key={project.id}><div className="project-card-header"><div className="project-symbol"><FolderKanban size={20} /></div><button className="icon-button" onClick={() => void remove(project.id)} aria-label={ar ? 'حذف' : 'Delete'}><Trash2 size={16} /></button></div><h3>{project.name}</h3><p>{project.description || (ar ? 'لا يوجد وصف لهذا المشروع.' : 'No description for this project.')}</p><div className="project-card-meta"><span><AudioLines size={14} />{project.audioIds.length} {ar ? 'ملف صوتي' : 'audio files'}</span><small>{formatDate(project.updatedAt, locale)}</small></div><button className="project-expand" onClick={() => setActiveProject(activeProject === project.id ? null : project.id)}>{activeProject === project.id ? (ar ? 'إخفاء الملفات' : 'Hide files') : (ar ? 'عرض الملفات' : 'View files')} <ArrowUpLeft size={15} /></button>{activeProject === project.id && <div className="project-audio-list">{project.audioIds.map(id => data.audio.find(file => file.id === id)).filter((file): file is NonNullable<typeof file> => Boolean(file)).map(file => <AudioPlayer file={file} compact key={file.id} />)}{project.audioIds.length === 0 && <small>{ar ? 'لم تربط ملفات بهذا المشروع.' : 'No files attached to this project.'}</small>}</div>}</article>)}</div>}
  </div>;
}
