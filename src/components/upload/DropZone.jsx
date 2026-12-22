import { useRef, useState } from 'react';
import { AlertCircle, FileUp } from 'lucide-react';
import { MAX_PDF_BYTES } from '../../services/pdf/sources/localPdfSource.js';
import { formatBytes } from '../../utils/pdfUtils.js';

const hasFiles = (event) => Array.from(event.dataTransfer?.types ?? []).includes('Files');

export default function DropZone({ status, error, pendingName, onFile, onReject, onBrowse }) {
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const busy = status === 'reading';

  const handleDragEnter = (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth.current += 1;
    if (!busy) setDragging(true);
  };

  const handleDragOver = (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = busy ? 'none' : 'copy';
  };

  const handleDragLeave = (event) => {
    if (!hasFiles(event)) return;
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setDragging(false);
  };

  const handleDrop = (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth.current = 0;
    setDragging(false);
    if (busy) return;
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 1) {
      onReject('Drop one PDF at a time. Foliora opens a single book per document.');
      return;
    }
    if (files[0]) onFile(files[0]);
  };

  let icon = <FileUp aria-hidden="true" className="h-7 w-7" strokeWidth={1.6} />;
  const limit = `PDF files up to ${formatBytes(MAX_PDF_BYTES)}`;
  // Nothing can be dragged onto a phone, so touch screens are asked to choose a file instead.
  let title = (
    <>
      <span className="[@media(pointer:coarse)]:hidden">Drop your PDF here</span>
      <span className="hidden [@media(pointer:coarse)]:inline">Choose your PDF</span>
    </>
  );
  let detail = (
    <>
      <span className="[@media(pointer:coarse)]:hidden">{limit}</span>
      <span className="hidden [@media(pointer:coarse)]:inline">Pick a file from your device. {limit}.</span>
    </>
  );
  let action = <span className="mt-4 inline-flex h-11 items-center rounded-full bg-accent px-6 text-sm font-medium text-accent-ink shadow-[0_10px_24px_-12px_var(--accent)]">Browse files</span>;

  if (dragging) {
    title = 'Release to open your book';
    detail = 'Let go anywhere inside this frame';
    action = null;
  } else if (busy) {
    icon = (
      <span
        aria-hidden="true"
        className="h-7 w-7 animate-spin rounded-full border-2 border-accent border-t-transparent"
      />
    );
    title = 'Checking your PDF';
    detail = pendingName;
    action = <span className="progress-track mt-5" aria-hidden="true" />;
  } else if (status === 'error') {
    icon = <AlertCircle aria-hidden="true" className="h-7 w-7 text-danger" strokeWidth={1.6} />;
    title = 'That file didn’t open';
    detail = error;
    action = <span className="mt-4 inline-flex h-11 items-center rounded-full border border-line-strong bg-surface-2 px-6 text-sm font-medium text-ink">Choose another PDF</span>;
  }

  return (
    <div className="paper-stack">
      <div
        className="dropzone"
        data-dragging={dragging}
        data-state={status}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <button type="button" className="dropzone-hit" onClick={onBrowse} disabled={busy} aria-busy={busy}>
          <span className="dz-icon">{icon}</span>
          <span className="serif-title text-[1.7rem] leading-tight text-ink">{title}</span>
          <span className="max-w-[22rem] break-words text-[0.95rem] leading-relaxed text-ink-2">{detail}</span>
          {action}
        </button>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {busy ? `Checking ${pendingName}` : status === 'error' ? error : ''}
      </p>
    </div>
  );
}
