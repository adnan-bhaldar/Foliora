import { forwardRef, memo, useSyncExternalStore } from 'react';
import { Page } from 'react-pdf';
import BookCover from './BookCover.jsx';
import PageLoader from './PageLoader.jsx';

// Sharp on retina screens, but capped so a 3x phone does not allocate 9x the memory.
const PIXEL_RATIO = Math.min(window.devicePixelRatio || 1, 2);

// react-pageflip requires every page to be a forwardRef component that renders one root element.
const BookPage = memo(
  forwardRef(function BookPage({ page, index, lastIndex, width, renderWindow }, ref) {
    // Re-renders this page alone, and only when it gains or loses its place in the render window.
    const renderContent = useSyncExternalStore(renderWindow.subscribe, () => renderWindow.isRendered(index));
    const isFront = index === 0;
    const isBack = index === lastIndex;
    const isHard = isFront || isBack;
    // With a cover, even positions sit on the right of the spread and odd positions on the left.
    const side = index % 2 === 0 ? 'right' : 'left';

    return (
      <div ref={ref} className="book-page" data-density={isHard ? 'hard' : 'soft'}>
        <div className="book-page__sheet" data-side={side}>
          {/* Pages far from the reader stay as blank paper, so only a few canvases exist at once. */}
          {renderContent && page.type === 'pdf' ? (
            <Page
              pageNumber={page.pageNumber}
              width={width}
              devicePixelRatio={PIXEL_RATIO}
              canvasBackground="#fdfbf7"
              renderTextLayer={false}
              renderAnnotationLayer={false}
              loading={<PageLoader />}
              error={<p className="p-6 text-center text-sm text-neutral-600">This page couldn’t be drawn.</p>}
            />
          ) : null}
          <span className="book-page__gutter" aria-hidden="true" />
          {isHard && <BookCover side={isFront ? 'front' : 'back'} />}
        </div>
      </div>
    );
  }),
);

export default BookPage;
