import { Check, FileText, RefreshCw, Trash2 } from 'lucide-react';
import Button from '../ui/Button.jsx';
import IconButton from '../ui/IconButton.jsx';
import { describeDocumentSource } from '../../services/pdf/pdfDocumentService.js';
import { formatBytes, formatDate } from '../../utils/pdfUtils.js';

export default function FileCard({ source, onReplace, onRemove }) {
  const info = describeDocumentSource(source);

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
              Valid PDF
            </span>
            <h2 title={info.name} className="serif-title mt-3 truncate text-[1.7rem] leading-tight text-ink">
              {info.name}
            </h2>
          </div>
          <IconButton label="Remove PDF" icon={Trash2} onClick={onRemove} className="-mr-2 -mt-1" />
        </div>

        <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-ink-3">Size</dt>
            <dd className="mt-0.5 font-medium text-ink">{formatBytes(info.sizeBytes)}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Last modified</dt>
            <dd className="mt-0.5 font-medium text-ink">{formatDate(info.lastModified)}</dd>
          </div>
          <div>
            <dt className="text-ink-3">Source</dt>
            <dd className="mt-0.5 font-medium text-ink">This device</dd>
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
