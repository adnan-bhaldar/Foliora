import { forwardRef, memo } from 'react';
import { Page } from 'react-pdf';
import BookCover from './BookCover.jsx';
import PageLoader from './PageLoader.jsx';

// react-pageflip requires every page to be a forwardRef component that renders one root element.
const BookPage = memo(
  forwardRef(function BookPage({ page, index, lastIndex, width }, ref) {
    const isFront = index === 0;
    const isBack = index === lastIndex;
    const isHard = isFront || isBack;
    // With a cover, even positions sit on the right of the spread and odd positions on the left.
    const side = index % 2 === 0 ? 'right' : 'left';

    return (
      <div ref={ref} className="book-page" data-density={isHard ? 'hard' : 'soft'}>
        <div className="book-page__sheet" data-side={side}>
          {page.type === 'pdf' ? (
            <Page
              pageNumber={page.pageNumber}
              width={width}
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
