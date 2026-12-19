import { Check, FileText, RefreshCw, Trash2 } from 'lucide-react';
import Button from '../ui/Button.jsx';
import IconButton from '../ui/IconButton.jsx';
import { describeDocumentSource } from '../../services/pdf/pdfDocumentService.js';
import { formatBytes, formatDate } from '../../utils/pdfUtils.js';

export default function FileCard({ source, doc, onReplace, onRemove }) {
  const info = describeDocumentSource(source);
  const loading = doc.status === 'loading';
  const percent = Math.round((doc.progress ?? 0) * 100);
  const heading = doc.title ?? info.name;

  return (
    <div className="paper-stack">
      <article className="file-card p-6 sm:p-8" aria-label={`Selected PDF ${info.name}`}>
        <div className="flex items-start gap-5">
          <span className="pdf-tile" aria-hidden="true">
            <FileText className="h-6 w-6" strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
              <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.4} />
              {loading ? 'Reading pages' : 'Ready to read'}
            </span>
            <h2 title={heading} className="serif-title mt-3 truncate text-[1.7rem] leading-tight text-ink">
              {heading}
            </h2>
            {doc.title && <p className="mt-1 truncate text-sm text-ink-3">{info.name}</p>}
            {doc.author && <p className="mt-0.5 truncate text-sm text-ink-2">By {doc.author}</p>}
          </div>
          <IconButton label="Remove PDF" icon={Trash2} onClick={onRemove} className="-mr-2 -mt-1" />
        </div>

        {loading && (
          <div className="mt-6">
            <div
              className="progress-bar"
              role="progressbar"
              aria-label="Reading your PDF"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <span style={{ width: `${Math.max(percent, 4)}%` }} />
            </div>
            <p className="mt-2 text-sm text-ink-2">Reading pages, {percent}%</p>
          </div>
        )}

        <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-ink-3">Pages</dt>
            <dd className="mt-0.5 font-medium text-ink">{doc.numPages ?? '...'}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Size</dt>
            <dd className="mt-0.5 font-medium text-ink">{formatBytes(info.sizeBytes)}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Last modified</dt>
            <dd className="mt-0.5 font-medium text-ink">{formatDate(info.lastModified)}</dd>
          </div>
        </dl>

        <div className="mt-7">
          <Button icon={RefreshCw} onClick={onReplace}>
            Replace PDF
          </Button>
        </div>
      </article>
    </div>
  );
}
