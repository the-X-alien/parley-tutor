import { useId, useRef, useState, type DragEvent } from 'react';
import { FileText, Image as ImageIcon, Trash2, UploadCloud, X } from 'lucide-react';
import type { StudyDoc } from '../../lib/types';
import { formatBytes, pluralize, truncate } from '../../lib/utils';

export interface UploadTask {
  id: string;
  name: string;
  kind: 'pdf' | 'image';
  status: 'working' | 'error';
  detail: string;
}

interface MaterialsPanelProps {
  docs: StudyDoc[];
  tasks: UploadTask[];
  error: string | null;
  disabled?: boolean;
  onUpload: (files: FileList | File[]) => void;
  onRemoveDoc: (docId: string) => void;
  onDismissTask: (taskId: string) => void;
  onDismissError: () => void;
}

export function MaterialsPanel({
  docs,
  tasks,
  error,
  disabled = false,
  onUpload,
  onRemoveDoc,
  onDismissTask,
  onDismissError,
}: MaterialsPanelProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    if (disabled) return;
    if (event.dataTransfer?.files?.length) onUpload(event.dataTransfer.files);
  };

  return (
    <div className="materials-panel">
      <div
        className={`dropzone ${dragOver ? 'is-dragover' : ''} ${disabled ? 'is-disabled' : ''}`.trim()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <span className="dropzone-icon" aria-hidden="true"><UploadCloud size={26} /></span>
        <div className="dropzone-copy">
          <strong>Add a PDF or an image</strong>
          <span>Bring a chapter, a worksheet photo, or your notes. Up to 80 MB per PDF.</span>
        </div>
        <label htmlFor={inputId} className={`btn btn-secondary btn-sm ${disabled ? 'is-disabled' : ''}`.trim()} aria-disabled={disabled}>
          Choose file
        </label>
        <input
          ref={inputRef}
          id={inputId}
          data-testid="materials-file-input"
          className="sr-only"
          type="file"
          multiple
          accept=".pdf,application/pdf,image/png,image/jpeg,image/webp,image/gif"
          disabled={disabled}
          onChange={(event) => {
            if (event.target.files?.length) onUpload(event.target.files);
            event.target.value = '';
          }}
        />
      </div>

      <div className="material-notes">
        <p><strong>PDFs</strong> are read inside this browser. Only the passages that match your question are sent to the AI provider.</p>
        <p><strong>Images</strong> are sent to the AI provider for vision. Scanned PDFs with no selectable text should be uploaded as page photos.</p>
      </div>

      {error && (
        <div className="inline-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={onDismissError} aria-label="Dismiss upload error"><X size={16} aria-hidden="true" /></button>
        </div>
      )}

      {tasks.length > 0 && (
        <div className="upload-task-list" aria-live="polite">
          {tasks.map((task) => (
            <div key={task.id} className={`upload-task ${task.status === 'error' ? 'is-error' : ''}`.trim()}>
              {task.status === 'working' ? <span className="spinner spinner--sm" aria-hidden="true" /> : <FileText size={17} aria-hidden="true" />}
              <div>
                <strong>{truncate(task.name, 38)}</strong>
                <span>{task.detail}</span>
              </div>
              {task.status === 'error' && (
                <button type="button" onClick={() => onDismissTask(task.id)} aria-label={`Dismiss error for ${task.name}`}>
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {docs.length === 0 && tasks.length === 0 ? (
        <div className="materials-empty">
          <span className="materials-empty-icon" aria-hidden="true"><FileText size={24} /></span>
          <h3 className="h4">No files in this session yet.</h3>
          <p>Start without one if you have a question in front of you. Add a file whenever you want Parley to look at what you are reading.</p>
        </div>
      ) : (
        <ul className="doc-list">
          {docs.map((doc) => {
            const expanded = expandedId === doc.id;
            const firstChunk = doc.chunks?.[0];
            return (
              <li key={doc.id} className="doc-item">
                <div className="doc-row">
                  <div className="doc-thumb" aria-hidden="true">
                    {doc.kind === 'image' && doc.dataUrl ? (
                      <img src={doc.dataUrl} alt="" />
                    ) : (
                      <FileText size={21} />
                    )}
                  </div>
                  <div className="doc-info">
                    <strong title={doc.name}>{truncate(doc.name, 40)}</strong>
                    <span>
                      {doc.kind === 'pdf'
                        ? `PDF · ${pluralize(doc.pageCount ?? 0, 'page')} · ${pluralize(doc.chunkCount ?? doc.chunks?.length ?? 0, 'passage')}`
                        : `Image · ${formatBytes(doc.size)} · ${doc.mime.replace('image/', '').toUpperCase()}`}
                    </span>
                  </div>
                  <div className="doc-actions">
                    {doc.kind === 'pdf' && firstChunk && (
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => setExpandedId(expanded ? null : doc.id)}
                        aria-expanded={expanded}
                      >
                        {expanded ? 'Hide' : 'Preview'}
                      </button>
                    )}
                    {doc.kind === 'image' && doc.dataUrl && (
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => setExpandedId(expanded ? null : doc.id)}
                        aria-expanded={expanded}
                      >
                        {expanded ? 'Hide' : 'View'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => onRemoveDoc(doc.id)}
                      aria-label={`Remove ${doc.name} from this session`}
                      title="Remove from this session"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                {doc.kind === 'image' && expanded && doc.dataUrl && (
                  <div className="doc-image-preview">
                    <img src={doc.dataUrl} alt={`Preview of uploaded image ${doc.name}`} />
                  </div>
                )}
                {doc.kind === 'pdf' && expanded && firstChunk && (
                  <div className="doc-text-preview">
                    <span>First extracted passage · page {firstChunk.page}</span>
                    <p>{truncate(firstChunk.text, 700)}</p>
                  </div>
                )}
                {doc.kind === 'pdf' && (doc.blankPages?.length ?? 0) > 0 && (
                  <p className="doc-warning">
                    <ImageIcon size={14} aria-hidden="true" /> {pluralize(doc.blankPages?.length ?? 0, 'page')} had no selectable text (probably scanned images). Upload photos of those pages to use vision.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
