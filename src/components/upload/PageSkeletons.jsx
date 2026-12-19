export const PAGE_GRID = 'grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4';

export function PageSkeleton() {
  return <div className="pdf-skeleton" />;
}

export default function PageSkeletons({ count }) {
  return (
    <div className={PAGE_GRID} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="pdf-sheet">
          <PageSkeleton />
        </div>
      ))}
    </div>
  );
}
