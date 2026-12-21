import { memo } from 'react';
import { BookX, ChevronLeft, ChevronRight, Replace } from 'lucide-react';
import IconButton from '../ui/IconButton.jsx';

// Floating controls under the book. All state comes from the page-flip events in BookReader.
const BookToolbar = memo(function BookToolbar({
  label,
  total,
  canPrev,
  canNext,
  canClose,
  onPrev,
  onNext,
  onClose,
  onChangePdf,
}) {
  return (
    <div className="reader-toolbar" role="toolbar" aria-label="Book controls">
      <IconButton
        label="Previous page (Left arrow)"
        icon={ChevronLeft}
        side="top"
        disabled={!canPrev}
        onClick={onPrev}
      />
      <p className="reader-toolbar__label" aria-live="polite" aria-atomic="true">
        <span className="font-medium text-ink">{label}</span>
        <span className="text-ink-3"> of {total}</span>
      </p>
      <IconButton
        label="Next page (Right arrow)"
        icon={ChevronRight}
        side="top"
        disabled={!canNext}
        onClick={onNext}
      />
      <span className="reader-toolbar__divider" aria-hidden="true" />
      <IconButton label="Close book" icon={BookX} side="top" disabled={!canClose} onClick={onClose} />
      <IconButton label="Change PDF" icon={Replace} side="top" onClick={onChangePdf} />
    </div>
  );
});

export default BookToolbar;
