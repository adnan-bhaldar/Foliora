import { memo } from 'react';
import { Document, Page } from 'react-pdf';
import { PDF_DOCUMENT_OPTIONS } from '../../services/pdf/pdfWorker.js';
import { PREVIEW_PAGE_COUNT } from '../../utils/pdfUtils.js';
import PageSkeletons, { PAGE_GRID, PageSkeleton } from './PageSkeletons.jsx';

const PageThumb = memo(function PageThumb({ pageNumber }) {
  return (
    <figure className="m-0">
      <div className="pdf-sheet">
        <Page
          pageNumber={pageNumber}
          width={360}
          canvasBackground="#fdfbf7"
          renderTextLayer={false}
          renderAnnotationLayer={false}
          loading={<PageSkeleton />}
          error={<p className="p-6 text-center text-sm text-ink-2">This page couldn’t be drawn.</p>}
        />
      </div>
      <figcaption className="mt-2.5 text-center text-sm text-ink-3">Page {pageNumber}</figcaption>
    </figure>
  );
});

// Phase 2 check: draws the first pages of the real PDF. Phase 3 turns these into book pages.
export default function PdfPagePreview({ source, numPages, onProgress, onLoaded, onError }) {
  const count = Math.min(numPages ?? 0, PREVIEW_PAGE_COUNT);

  return (
    <Document
      key={source.id}
      file={source.fileUrl}
      options={PDF_DOCUMENT_OPTIONS}
      onLoadProgress={(progress) => onProgress(source.id, progress)}
      onLoadSuccess={(pdf) => onLoaded(source.id, pdf)}
      onLoadError={(error) => onError(source.id, error)}
      loading={<PageSkeletons count={PREVIEW_PAGE_COUNT} />}
      error={null}
      noData={null}
    >
      <div className={PAGE_GRID}>
        {Array.from({ length: count }, (_, index) => (
          <PageThumb key={index + 1} pageNumber={index + 1} />
        ))}
      </div>
    </Document>
  );
}
