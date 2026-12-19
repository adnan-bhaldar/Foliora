import { useCallback, useMemo, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { Document } from 'react-pdf';
import { PDF_DOCUMENT_OPTIONS } from '../../services/pdf/pdfWorker.js';
import { useBookDimensions } from '../../hooks/useBookDimensions.js';
import { buildBookPages } from '../../utils/bookPages.js';
import { buildPaperStack } from '../../utils/bookStack.js';
import BookPage from './BookPage.jsx';
import { BookSkeleton } from './PageLoader.jsx';

function BookStage({ numPages, pageAspect }) {
  const stageRef = useRef(null);
  const [pageIndex, setPageIndex] = useState(0);
  const { pageWidth, pageHeight, isPortrait } = useBookDimensions(stageRef, pageAspect);

  const pages = useMemo(() => buildBookPages(numPages), [numPages]);
  const lastIndex = pages.length - 1;

  const handleFlip = useCallback((event) => {
    setPageIndex(event.data);
  }, []);

  const closedFront = !isPortrait && pageIndex === 0;
  const closedBack = !isPortrait && pageIndex === lastIndex;
  const isOpen = !isPortrait && !closedFront && !closedBack;

  const stack = useMemo(
    () => buildPaperStack({ numPages, pageIndex, lastIndex }),
    [numPages, pageIndex, lastIndex],
  );

  // A closed book rests under its cover, so the spread slides to keep the cover centred.
  const shift = closedFront ? -pageWidth / 2 : closedBack ? pageWidth / 2 : 0;
  const spreadWidth = isPortrait ? pageWidth : pageWidth * 2;
  const floorCenter = closedFront ? 75 : closedBack ? 25 : 50;
  const floorWidth = isOpen || isPortrait ? 96 : 52;

  return (
    <div
      ref={stageRef}
      className="reader"
      role="group"
      aria-label="Interactive book. Drag a page corner or click the edge of a page to turn it."
    >
      {pageWidth > 0 && (
        <div className="reader-enter">
          <div
            className={`reader-book${isPortrait ? ' reader-book--single' : ''}`}
            style={{ width: spreadWidth, height: pageHeight, transform: `translateX(${shift}px)` }}
          >
            <div className="reader-floor" style={{ left: `${floorCenter}%`, width: `${floorWidth}%` }} />
            <div className="board board--left" data-visible={!closedFront} />
            <div className="board board--right" data-visible={!closedBack} />
            <div className="stack stack--left" style={{ boxShadow: stack.left }} />
            <div className="stack stack--right" style={{ boxShadow: stack.right }} />

            <HTMLFlipBook
              key={`${pageWidth}x${pageHeight}-${isPortrait}`}
              className="reader-flip"
              style={{}}
              size="fixed"
              width={pageWidth}
              height={pageHeight}
              minWidth={pageWidth}
              maxWidth={pageWidth}
              minHeight={pageHeight}
              maxHeight={pageHeight}
              startPage={pageIndex}
              showCover
              usePortrait
              drawShadow
              maxShadowOpacity={0.45}
              flippingTime={900}
              showPageCorners
              useMouseEvents
              mobileScrollSupport
              clickEventForward={false}
              disableFlipByClick={false}
              swipeDistance={30}
              autoSize={false}
              startZIndex={0}
              onFlip={handleFlip}
            >
              {pages.map((page, index) => (
                <BookPage key={page.key} page={page} index={index} lastIndex={lastIndex} width={pageWidth} />
              ))}
            </HTMLFlipBook>

            <div className="reader-spine" data-visible={isOpen} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookReader({ source, doc, onProgress, onLoaded, onError }) {
  return (
    <Document
      key={source.id}
      file={source.fileUrl}
      options={PDF_DOCUMENT_OPTIONS}
      onLoadProgress={(progress) => onProgress(source.id, progress)}
      onLoadSuccess={(pdf) => onLoaded(source.id, pdf)}
      onLoadError={(error) => onError(source.id, error)}
      loading={<BookSkeleton />}
      error={null}
      noData={null}
    >
      {doc.numPages && doc.pageAspect ? (
        <BookStage numPages={doc.numPages} pageAspect={doc.pageAspect} />
      ) : (
        <BookSkeleton />
      )}
    </Document>
  );
}
