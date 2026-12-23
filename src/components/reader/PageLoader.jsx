// Soft placeholder lines shown on a page while its PDF content is drawn.
export default function PageLoader() {
  return (
    <div className="page-loader" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

// Placeholder for the whole book while the PDF is still being read.
export function BookSkeleton({ progress = null }) {
  const percent = Math.round((progress ?? 0) * 100);
  return (
    <div className="reader">
      <div className="book-skeleton" aria-hidden="true">
        <PageLoader />
      </div>
      {progress !== null && (
        <div className="w-56 text-center" role="status">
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
    </div>
  );
}
