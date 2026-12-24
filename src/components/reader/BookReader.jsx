import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { Document } from 'react-pdf';
import { PDF_DOCUMENT_OPTIONS } from '../../services/pdf/pdfWorker.js';
import { useBookDimensions } from '../../hooks/useBookDimensions.js';
import { usePageSound } from '../../hooks/usePageSound.js';
import { buildBookPages, describePages, getFlipTarget, getVisibleRange, normalizeIndex } from '../../utils/bookPages.js';
import { buildPaperStack } from '../../utils/bookStack.js';
import { createRenderWindow } from '../../utils/renderWindow.js';
import BookPage from './BookPage.jsx';
import BookToolbar from './BookToolbar.jsx';
import PasswordPrompt from './PasswordPrompt.jsx';
import { BookSkeleton } from './PageLoader.jsx';

// One page turn takes this long. The book's slide and shadows are timed to match.
const FLIP_MS = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 1000;
// Pages kept ready on each side of what is on screen, and how long to wait before preparing them
// (so the pages being looked at always get the renderer first).
const PRELOAD_PAGES = 2;
const PRELOAD_DELAY_MS = 350;
// Fingers are less precise than a mouse, so a touch drag must travel a little further to turn a page.
const SWIPE_DISTANCE = window.matchMedia('(pointer: coarse)').matches ? 30 : 20;

function BookStage({ numPages, pageAspect, onChangePdf }) {
  const stageRef = useRef(null);
  const flipRef = useRef(null);
  const pageSound = usePageSound();
  const stackTimer = useRef(0);
  // Set when the toolbar jumps somewhere the turn logic can't infer (Close Book).
  const forcedTarget = useRef(null);
  // settled: the page the book is resting on. target: where it is heading while a page is turning.
  const [settledRaw, setSettledRaw] = useState(0);
  const [targetIndex, setTargetIndex] = useState(null);
  const [stackIndex, setStackIndex] = useState(0);
  const [warmRange, setWarmRange] = useState(null);
  const renderWindow = useMemo(() => createRenderWindow(), []);
  const { pageWidth, pageHeight, isPortrait } = useBookDimensions(stageRef, pageAspect);

  const pages = useMemo(() => buildBookPages(numPages), [numPages]);
  const lastIndex = pages.length - 1;
  // After a rotation the layout changes, so the resting position is re-aligned to the new layout.
  const settledIndex = normalizeIndex(settledRaw, isPortrait, lastIndex);

  const handleFlip = useCallback((event) => {
    clearTimeout(stackTimer.current);
    setSettledRaw(event.data);
    setStackIndex(event.data);
  }, []);

  // Starts the book sliding and re-balancing its paper while a page is still in the air.
  const playTurn = pageSound.play;
  const beginTurn = useCallback(
    (target, from) => {
      // Anything that involves the front or back cover is a board, so it sounds heavier.
      const heavy = [target, from].some((index) => index === 0 || index === lastIndex);
      playTurn({ heavy, duration: FLIP_MS / 1000 });
      setTargetIndex(target);
      clearTimeout(stackTimer.current);
      stackTimer.current = setTimeout(() => setStackIndex(target), FLIP_MS * 0.5);
    },
    [playTurn, lastIndex],
  );

  const handleChangeState = useCallback(
    (event) => {
      const flip = flipRef.current?.pageFlip();
      if (!flip) return;

      if (event.data === 'flipping') {
        // A click or a Previous/Next button started the turn.
        const forward = flip.getRender().getDirection() === 0;
        const from = flip.getCurrentPageIndex();
        beginTurn(forcedTarget.current ?? getFlipTarget(from, forward, lastIndex, isPortrait), from);
      } else if (event.data === 'read') {
        forcedTarget.current = null;
        // Back at rest. If a drag was let go without turning, this undoes the early move.
        clearTimeout(stackTimer.current);
        const resting = flip.getCurrentPageIndex();
        setTargetIndex(null);
        setSettledRaw(resting);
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
      const from = flip.getCurrentPageIndex();
      beginTurn(getFlipTarget(from, forward, lastIndex, isPortrait), from);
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

  // Toolbar state: the book is the single source of truth, the buttons only ask it to turn.
  const canPrev = pageIndex > 0;
  const canNext = pageIndex < lastIndex;
  const pageText = describePages(pages, pageIndex, isPortrait);

  const goNext = useCallback(() => flipRef.current?.pageFlip()?.flipNext(), []);
  const goPrev = useCallback(() => flipRef.current?.pageFlip()?.flipPrev(), []);
  // Turns back to the front cover with one closing motion.
  const closeBook = useCallback(() => {
    const flip = flipRef.current?.pageFlip();
    if (!flip) return;
    forcedTarget.current = 0;
    beginTurn(0, pageIndex);
    flip.flip(0);
    // If the engine declined (for example, it was busy), undo the early move.
    if (flip.getState() !== 'flipping') {
      forcedTarget.current = null;
      setTargetIndex(null);
    }
  }, [beginTurn, pageIndex]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  const closedFront = !isPortrait && pageIndex === 0;
  const closedBack = !isPortrait && pageIndex === lastIndex;
  const isOpen = !isPortrait && !closedFront && !closedBack;

  const stack = useMemo(
    () => buildPaperStack({ numPages, pageIndex: stackIndex, lastIndex }),
    [numPages, stackIndex, lastIndex],
  );

  // Which pages need real content: what is on screen now, plus where a turn is heading.
  const settledRange = getVisibleRange(settledIndex, lastIndex, isPortrait);
  const targetRange = targetIndex === null ? settledRange : getVisibleRange(targetIndex, lastIndex, isPortrait);
  const needStart = Math.min(settledRange[0], targetRange[0]);
  let needEnd = Math.max(settledRange[1], targetRange[1]);
  // Closing the book jumps the engine to the first spread before it closes the cover.
  if (targetIndex === 0) needEnd = Math.max(needEnd, isPortrait ? 1 : 2);
  const keepStart = Math.max(0, needStart - PRELOAD_PAGES);
  const keepEnd = Math.min(lastIndex, needEnd + PRELOAD_PAGES);

  // Neighbouring pages are prepared a moment later, once the visible ones have been drawn.
  useEffect(() => {
    const timer = setTimeout(() => setWarmRange([keepStart, keepEnd]), PRELOAD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [keepStart, keepEnd]);

  const warmStart = warmRange ? Math.max(warmRange[0], keepStart) : 1;
  const warmEnd = warmRange ? Math.min(warmRange[1], keepEnd) : 0;

  // Pages listen to this store and draw (or free) their own canvas.
  useEffect(() => {
    renderWindow.set({ needStart, needEnd, warmStart, warmEnd });
  }, [renderWindow, needStart, needEnd, warmStart, warmEnd]);

  // The page elements never change after they are built, so the flip engine is never asked to reload.
  const pageElements = useMemo(
    () =>
      pages.map((page, index) => (
        <BookPage
          key={page.key}
          page={page}
          index={index}
          lastIndex={lastIndex}
          width={pageWidth}
          renderWindow={renderWindow}
        />
      )),
    [pages, lastIndex, pageWidth, renderWindow],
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
      aria-label="Interactive book. Drag a page corner, click a page, or use the arrow keys to turn it."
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
              swipeDistance={SWIPE_DISTANCE}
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

      {pageWidth > 0 && (
        <BookToolbar
          label={pageText.label}
          shortLabel={pageText.short}
          total={numPages}
          canPrev={canPrev}
          canNext={canNext}
          canClose={canPrev}
          onPrev={goPrev}
          onNext={goNext}
          onClose={closeBook}
          onChangePdf={onChangePdf}
          soundOn={pageSound.enabled}
          onToggleSound={pageSound.toggle}
        />
      )}
    </div>
  );
}

export default function BookReader({ source, doc, onProgress, onLoaded, onError, onChangePdf }) {
  const sourceId = source.id;
  const [passwordRequest, setPasswordRequest] = useState(null);
  const handleProgress = useCallback((progress) => onProgress(sourceId, progress), [onProgress, sourceId]);
  const handleLoaded = useCallback(
    (pdf) => {
      setPasswordRequest(null);
      return onLoaded(sourceId, pdf);
    },
    [onLoaded, sourceId],
  );
  // pdf.js asks for the password here (reason 2 means the last attempt was wrong).
  const handlePassword = useCallback((submit, reason) => setPasswordRequest({ submit, incorrect: reason === 2 }), []);
  const handleCancelPassword = useCallback(() => onChangePdf(false), [onChangePdf]);
  const handleError = useCallback((error) => onError(sourceId, error), [onError, sourceId]);

  return (
    <Document
      key={sourceId}
      file={source.fileUrl}
      options={PDF_DOCUMENT_OPTIONS}
      onLoadProgress={handleProgress}
      onLoadSuccess={handleLoaded}
      onLoadError={handleError}
      onPassword={handlePassword}
      // Suspense mode would swap the whole reader for the page-level placeholder while loading,
      // which would hide the password screen.
      suspense={false}
      loading={
        passwordRequest ? (
          <PasswordPrompt
            key={passwordRequest.incorrect ? 'retry' : 'first'}
            name={source.name}
            incorrect={passwordRequest.incorrect}
            onSubmit={(password) => {
              passwordRequest.submit(password);
              setPasswordRequest(null);
            }}
            onCancel={handleCancelPassword}
          />
        ) : (
          <BookSkeleton progress={doc.progress ?? 0} />
        )
      }
      error={null}
      noData={null}
    >
      {doc.numPages && doc.pageAspect ? (
        <BookStage numPages={doc.numPages} pageAspect={doc.pageAspect} onChangePdf={onChangePdf} />
      ) : (
        <BookSkeleton progress={doc.progress ?? 0} />
      )}
    </Document>
  );
}
