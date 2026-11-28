import { useEffect, useState } from 'react';
import { AudioLines, Play } from 'lucide-react';
import type { AudioRecord } from '../../types';
import { formatBytes, formatDuration } from '../../lib/format';

export function AudioPlayer({ file, compact = false }: { file: AudioRecord; compact?: boolean }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const next = URL.createObjectURL(file.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file.blob]);

  return (
    <div className={`audio-row ${compact ? 'audio-row-compact' : ''}`}>
      <div className="audio-file-icon"><AudioLines size={18} /></div>
      <div className="audio-meta">
        <strong title={file.name}>{file.name}</strong>
        <span>{formatDuration(file.duration)} · {formatBytes(file.fileSize)}</span>
        {url && <audio controls preload="metadata" src={url} aria-label={`تشغيل ${file.name}`} />}
      </div>
      {!url && <Play size={16} className="muted" />}
    </div>
  );
}
