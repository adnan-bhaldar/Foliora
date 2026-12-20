import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { Document } from 'react-pdf';
import { PDF_DOCUMENT_OPTIONS } from '../../services/pdf/pdfWorker.js';
import { useBookDimensions } from '../../hooks/useBookDimensions.js';
import { buildBookPages, getFlipTarget } from '../../utils/bookPages.js';
import { buildPaperStack } from '../../utils/bookStack.js';
import BookPage from './BookPage.jsx';
import { BookSkeleton } from './PageLoader.jsx';

// One page turn takes this long. The book's slide and shadows are timed to match.
const FLIP_MS = 1000;

function BookStage({ numPages, pageAspect }) {
  const stageRef = useRef(null);
  const flipRef = useRef(null);
  const stackTimer = useRef(0);
  // settled: the page the book is resting on. target: where it is heading while a page is turning.
  const [settledIndex, setSettledIndex] = useState(0);
  const [targetIndex, setTargetIndex] = useState(null);
  const [stackIndex, setStackIndex] = useState(0);
  const { pageWidth, pageHeight, isPortrait } = useBookDimensions(stageRef, pageAspect);

  const pages = useMemo(() => buildBookPages(numPages), [numPages]);
  const lastIndex = pages.length - 1;

  const handleFlip = useCallback((event) => {
    clearTimeout(stackTimer.current);
    setSettledIndex(event.data);
    setStackIndex(event.data);
  }, []);

  // Starts the book sliding and re-balancing its paper while a page is still in the air.
  const beginTurn = useCallback((target) => {
    setTargetIndex(target);
    clearTimeout(stackTimer.current);
    stackTimer.current = setTimeout(() => setStackIndex(target), FLIP_MS * 0.5);
  }, []);

  const handleChangeState = useCallback(
    (event) => {
      const flip = flipRef.current?.pageFlip();
      if (!flip) return;

      if (event.data === 'flipping') {
        // A click or a Previous/Next button started the turn.
        const forward = flip.getRender().getDirection() === 0;
        beginTurn(getFlipTarget(flip.getCurrentPageIndex(), forward, lastIndex, isPortrait));
      } else if (event.data === 'read') {
        // Back at rest. If a drag was let go without turning, this undoes the early move.
        clearTimeout(stackTimer.current);
        const resting = flip.getCurrentPageIndex();
        setTargetIndex(null);
        setSettledIndex(resting);
        setStackIndex(resting);
      }
    },
    [beginTurn, lastIndex, isPortrait],
  );

  // A released drag never reports 'flipping', so the decision is read at the moment of release:
  // the engine turns the page when it was dragged past the spine (its position is then <= 0).
  // This relies on an internal of the library, so if it is missing the book simply starts
  // sliding after the page lands instead.
  useEffect(() => {
    const onRelease = () => {
      const flip = flipRef.current?.pageFlip();
      if (!flip || flip.getState() !== 'user_fold') return;
      const position = flip.getFlipController().calc?.getPosition?.();
      if (!position || position.x > 0) return;
      const forward = flip.getRender().getDirection() === 0;
      beginTurn(getFlipTarget(flip.getCurrentPageIndex(), forward, lastIndex, isPortrait));
    };
    window.addEventListener('mouseup', onRelease, true);
    window.addEventListener('touchend', onRelease, true);
    return () => {
      window.removeEventListener('mouseup', onRelease, true);
      window.removeEventListener('touchend', onRelease, true);
    };
  }, [beginTurn, lastIndex, isPortrait]);

  useEffect(() => () => clearTimeout(stackTimer.current), []);

  const pageIndex = targetIndex ?? settledIndex;

  const closedFront = !isPortrait && pageIndex === 0;
  const closedBack = !isPortrait && pageIndex === lastIndex;
  const isOpen = !isPortrait && !closedFront && !closedBack;

  const stack = useMemo(
    () => buildPaperStack({ numPages, pageIndex: stackIndex, lastIndex }),
    [numPages, stackIndex, lastIndex],
  );

  // Created once per size so the flip engine is not asked to reload every page after each turn.
  const pageElements = useMemo(
    () =>
      pages.map((page, index) => (
        <BookPage key={page.key} page={page} index={index} lastIndex={lastIndex} width={pageWidth} />
      )),
    [pages, lastIndex, pageWidth],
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
      aria-label="Interactive book. Drag a page corner or click a page to turn it."
    >
      {pageWidth > 0 && (
        <div className="reader-enter">
          <div
            className={`reader-book${isPortrait ? ' reader-book--single' : ''}`}
            style={{
              width: spreadWidth,
              height: pageHeight,
              transform: `translateX(${shift}px)`,
              '--flip-ms': `${FLIP_MS}ms`,
            }}
          >
            <div className="reader-floor" style={{ left: `${floorCenter}%`, width: `${floorWidth}%` }} />
            <div className="board board--left" data-visible={!closedFront} />
            <div className="board board--right" data-visible={!closedBack} />
            <div className="stack stack--left" style={{ boxShadow: stack.left }} />
            <div className="stack stack--right" style={{ boxShadow: stack.right }} />

            <HTMLFlipBook
              key={`${pageWidth}x${pageHeight}-${isPortrait}`}
              ref={flipRef}
              className="reader-flip"
              style={{}}
              size="fixed"
              width={pageWidth}
              height={pageHeight}
              minWidth={pageWidth}
              maxWidth={pageWidth}
              minHeight={pageHeight}
              maxHeight={pageHeight}
              startPage={settledIndex}
              showCover
              usePortrait
              drawShadow
              maxShadowOpacity={0.55}
              flippingTime={FLIP_MS}
              showPageCorners
              useMouseEvents
              mobileScrollSupport
              clickEventForward={false}
              disableFlipByClick={false}
              swipeDistance={20}
              autoSize={false}
              startZIndex={0}
              renderOnlyPageLengthChange
              onFlip={handleFlip}
              onChangeState={handleChangeState}
            >
              {pageElements}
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
