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
export function BookSkeleton() {
  return (
    <div className="reader" aria-hidden="true">
      <div className="book-skeleton">
        <PageLoader />
      </div>
    </div>
  );
}
