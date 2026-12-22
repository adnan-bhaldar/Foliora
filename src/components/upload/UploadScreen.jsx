import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { BookOpen, Layers, ShieldCheck } from 'lucide-react';
import DropZone from './DropZone.jsx';
import FileCard from './FileCard.jsx';
import BookPreview from './BookPreview.jsx';
import { BookSkeleton } from '../reader/PageLoader.jsx';

// pdf.js and the page-flip engine are large, so they only download once a PDF has been accepted.
const BookReader = lazy(() => import('../reader/BookReader.jsx'));

const PROMISES = [
  { icon: ShieldCheck, text: 'Private by design. Your file never leaves this device.' },
  { icon: Layers, text: 'Real paper, a real spine, and the weight of a hardcover.' },
  { icon: BookOpen, text: 'Made for long reads, from short stories to textbooks.' },
];

export default function UploadScreen({ pdf }) {
  const inputRef = useRef(null);
  const readerRef = useRef(null);
  const { status, source, error, pendingName, doc, loadFile, fail, reset, onDocumentProgress, onDocumentLoaded, onDocumentError } = pdf;

  // Stop the browser from navigating to a PDF that is dropped outside the drop zone.
  useEffect(() => {
    const block = (event) => {
      if (Array.from(event.dataTransfer?.types ?? []).includes('Files')) event.preventDefault();
    };
    window.addEventListener('dragover', block);
    window.addEventListener('drop', block);
    return () => {
      window.removeEventListener('dragover', block);
      window.removeEventListener('drop', block);
    };
  }, []);

  const openPicker = useCallback(() => inputRef.current?.click(), []);

  const handleFile = useCallback(
    async (file) => {
      const result = await loadFile(file);
      if (!result.ok && !result.aborted) toast.error('Couldn’t open that file');
    },
    [loadFile],
  );

  const handleDocumentLoaded = useCallback(
    async (sourceId, pdfProxy) => {
      const info = await onDocumentLoaded(sourceId, pdfProxy);
      if (!info) return;
      toast.success('PDF ready', { description: `${info.numPages} ${info.numPages === 1 ? 'page' : 'pages'}` });
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      requestAnimationFrame(() =>
        readerRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' }),
      );
    },
    [onDocumentLoaded],
  );

  const handleDocumentError = useCallback(
    (sourceId, loadError) => {
      if (onDocumentError(sourceId, loadError)) toast.error('Couldn’t open that PDF');
    },
    [onDocumentError],
  );

  // Back to the upload screen and straight into the file chooser.
  const handleChangePdf = useCallback(
    (openChooser = true) => {
      reset();
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (openChooser) openPicker();
    },
    [reset, openPicker],
  );

  const handleReject = useCallback(
    (message) => {
      fail(message);
      toast.error('Couldn’t open that file');
    },
    [fail],
  );

  const handleInputChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) handleFile(file);
  };

  return (
    <>
    <section className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-20 pt-4 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-8 lg:pt-8">
      <div>
        <h1 className="display text-[clamp(3rem,6.4vw,5.6rem)] text-ink">
          Read beyond
          <br />
          the page.
        </h1>
        <p className="mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-ink-2">
          Drop in any PDF and Foliora binds it into a hardcover book that opens, turns and rests like the real thing.
        </p>

        <div className="mt-11 max-w-[34rem]">
          {status === 'ready' && source ? (
            <FileCard source={source} doc={doc} onReplace={openPicker} onRemove={reset} />
          ) : (
            <DropZone
              status={status}
              error={error}
              pendingName={pendingName}
              onFile={handleFile}
              onReject={handleReject}
              onBrowse={openPicker}
            />
          )}
        </div>

        <ul className="mt-14 grid max-w-[34rem] gap-4">
          {PROMISES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-ink-2">
              <Icon aria-hidden="true" className="mt-0.5 h-[18px] w-[18px] flex-none text-accent" strokeWidth={1.6} />
              {text}
            </li>
          ))}
        </ul>
      </div>

      <div className="hidden lg:block">
        <BookPreview />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleInputChange}
      />
    </section>

    {status === 'ready' && source && (
      <section
        ref={readerRef}
        aria-labelledby="book-heading"
        className="mx-auto w-full max-w-7xl scroll-mt-4 px-5 pb-24 sm:px-8"
      >
        <div className="border-t border-line pt-10 text-center [@media(max-height:520px)]:hidden">
          <h2 id="book-heading" className="serif-title text-3xl text-ink">
            Your book
          </h2>
          <p className="mt-1.5 text-ink-2">
            <span className="[@media(pointer:coarse)]:hidden">Drag a page corner, click a page, or use the arrow keys to turn it.</span>
            <span className="hidden [@media(pointer:coarse)]:inline">Swipe the page or tap its edge to turn it.</span>
          </p>
        </div>
        <Suspense fallback={<BookSkeleton />}>
          <BookReader
            source={source}
            doc={doc}
            onProgress={onDocumentProgress}
            onLoaded={handleDocumentLoaded}
            onError={handleDocumentError}
            onChangePdf={handleChangePdf}
          />
        </Suspense>
      </section>
    )}
    </>
  );
}
