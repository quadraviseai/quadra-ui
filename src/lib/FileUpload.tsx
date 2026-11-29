import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import './file-upload.css';

export type FileUploadProps = {
  label: string;
  onFilesChange: (files: File[]) => void;
  name?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  required?: boolean;
  maxFileSize?: number;
  maxFiles?: number;
  hint?: string;
  labels?: Partial<{
    dropFile: string; dropFiles: string; chooseFromDevice: string; chooseFilesFromDevice: string;
    browseFile: string; browseFiles: string; clearSelection: string; cleared: string; selectedCount: (count: number) => string;
    chooseOne: string; chooseNoMoreThan: (count: number) => string; invalidType: (name: string) => string;
    fileTooLarge: (name: string, size: string) => string; dragUnavailable: string;
  }>;
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept: string): boolean {
  const allowed = accept.split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
  if (allowed.length === 0) return true;
  const type = file.type.toLowerCase();
  const filename = file.name.toLowerCase();
  return allowed.some(item => item.startsWith('.') ? filename.endsWith(item) : item.endsWith('/*') ? type.startsWith(item.slice(0, -1)) : type === item);
}

/** A native file input with optional drag and drop. onFilesChange receives the full current selection. */
export function FileUpload({ label, onFilesChange, name, accept, multiple = false, disabled = false, required = false, maxFileSize, maxFiles, hint, labels = {} }: FileUploadProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [message, setMessage] = useState('');
  const [hasError, setHasError] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);

  const update = (next: File[], source: 'input' | 'drop') => {
    const input = inputRef.current;
    if (!input || disabled) return;
    const invalidType = accept && next.find(file => !matchesAccept(file, accept));
    const tooLarge = maxFileSize !== undefined && next.find(file => file.size > maxFileSize);
    const max = Math.max(1, Math.floor(maxFiles ?? (multiple ? Infinity : 1)));
    const error = !multiple && next.length > 1 ? (labels.chooseOne ?? 'Choose one file.') : next.length > max ? (labels.chooseNoMoreThan?.(max) ?? `Choose no more than ${max} files.`) : invalidType ? (labels.invalidType?.(invalidType.name) ?? `${invalidType.name} is not an accepted file type.`) : tooLarge ? (labels.fileTooLarge?.(tooLarge.name, formatSize(maxFileSize!)) ?? `${tooLarge.name} exceeds the ${formatSize(maxFileSize!)} limit.`) : '';
    if (error) {
      if (source === 'input') { input.value = ''; setFiles([]); onFilesChange([]); }
      setMessage(error);
      setHasError(true);
      return;
    }
    if (source === 'drop') {
      try {
        const transfer = new DataTransfer();
        next.forEach(file => transfer.items.add(file));
        input.files = transfer.files;
      } catch {
        setMessage(labels.dragUnavailable ?? 'Drag and drop is unavailable in this browser. Choose files using the button.');
        setHasError(true);
        return;
      }
    }
    setFiles(next);
    setMessage(next.length ? (labels.selectedCount?.(next.length) ?? `${next.length} ${next.length === 1 ? 'file' : 'files'} selected.`) : '');
    setHasError(false);
    onFilesChange(next);
  };
  const onInput = (event: ChangeEvent<HTMLInputElement>) => update(Array.from(event.currentTarget.files ?? []), 'input');
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault(); dragDepth.current = 0; setDragging(false);
    if (!disabled && event.dataTransfer.files.length) update(Array.from(event.dataTransfer.files), 'drop');
  };
  const clear = () => { if (inputRef.current) inputRef.current.value = ''; setFiles([]); setMessage(labels.cleared ?? 'Selection cleared.'); setHasError(false); onFilesChange([]); };
  const error = hasError;
  return <div className={`q-upload${disabled ? ' q-upload--disabled' : ''}`}>
    <span className="q-upload__label">{label}{required && <span aria-hidden="true"> *</span>}</span>
    <div className={`q-upload__dropzone${dragging ? ' q-upload__dropzone--active' : ''}${error ? ' q-upload__dropzone--error' : ''}`}
      onDragEnter={event => { event.preventDefault(); if (!disabled) { dragDepth.current++; setDragging(true); } }}
      onDragOver={event => { event.preventDefault(); if (!disabled) event.dataTransfer.dropEffect = 'copy'; }}
      onDragLeave={event => { event.preventDefault(); dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragging(false); }}
      onDrop={onDrop}>
      <span className="q-upload__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 16V4m0 0L8 8m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
      <div className="q-upload__instructions"><strong>{multiple ? (labels.dropFiles ?? 'Drag and drop files here') : (labels.dropFile ?? 'Drag and drop a file here')}</strong><span>{multiple ? (labels.chooseFilesFromDevice ?? 'or choose files from your device') : (labels.chooseFromDevice ?? 'or choose a file from your device')}</span></div>
      <input ref={inputRef} className="q-upload__input" id={id} type="file" name={name} accept={accept} multiple={multiple} disabled={disabled} required={required} onChange={onInput} aria-label={label} aria-describedby={`${id}-hint ${id}-status`} aria-invalid={error || undefined}/>
      <label className="q-upload__browse" htmlFor={id}>{multiple ? (labels.browseFiles ?? 'Choose files') : (labels.browseFile ?? 'Choose file')}</label>
    </div>
    <span className="q-upload__hint" id={`${id}-hint`}>{hint ?? [accept ? `Accepted: ${accept}` : '', maxFileSize !== undefined ? `Up to ${formatSize(maxFileSize)} per file` : '', maxFiles !== undefined ? `Maximum ${maxFiles} files` : ''].filter(Boolean).join(' · ')}</span>
    <span className={`q-upload__status${error ? ' q-upload__status--error' : ''}`} id={`${id}-status`} role="status">{message}</span>
    {files.length > 0 && <div className="q-upload__selection"><ul aria-label="Selected files">{files.map((file, index) => <li key={`${file.name}-${file.lastModified}-${index}`}><span className="q-upload__file-icon" aria-hidden="true">▤</span><span className="q-upload__file-name">{file.name}</span><span className="q-upload__file-size">{formatSize(file.size)}</span></li>)}</ul><button type="button" onClick={clear} disabled={disabled}>{labels.clearSelection ?? 'Clear selection'}</button></div>}
  </div>;
}
