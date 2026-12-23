import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { BookOpen, Layers, ShieldCheck } from 'lucide-react';
import DropZone from './DropZone.jsx';
import BookPreview from './BookPreview.jsx';
import { BookSkeleton } from '../reader/PageLoader.jsx';

// pdf.js and the page-flip engine are large, so they only download once a PDF has been accepted.
const BookReader = lazy(() => import('../reader/BookReader.jsx'));

const PROMISES = [
  { icon: ShieldCheck, text: 'Private by design. Your file never leaves this device.' },
  { icon: Layers, text: 'Real paper, a real spine, and the weight of a hardcover.' },
  { icon: BookOpen, text: 'Made for long reads, from short stories to textbooks.' },
];

// Shows the landing page until a PDF is accepted, then only the book.
export default function UploadScreen({ pdf }) {
  const inputRef = useRef(null);
  const { status, source, error, pendingName, doc, loadFile, fail, reset, onDocumentProgress, onDocumentLoaded, onDocumentError } = pdf;
  const showBook = status === 'ready' && source;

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

  const scrollToTop = useCallback(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, []);

  const handleFile = useCallback(
    async (file) => {
      const result = await loadFile(file);
      if (result.ok) scrollToTop();
      else if (!result.aborted) toast.error('Couldn’t open that file');
    },
    [loadFile, scrollToTop],
  );

  const handleDocumentLoaded = useCallback(
    async (sourceId, pdfProxy) => {
      const info = await onDocumentLoaded(sourceId, pdfProxy);
      if (info) toast.success('PDF ready', { description: `${info.numPages} ${info.numPages === 1 ? 'page' : 'pages'}` });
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
      scrollToTop();
      if (openChooser) openPicker();
    },
    [reset, scrollToTop, openPicker],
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
      {showBook ? (
        <section aria-label="Your book" className="mx-auto w-full max-w-7xl px-5 sm:px-8">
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
      ) : (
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
              <DropZone
                status={status}
                error={error}
                pendingName={pendingName}
                onFile={handleFile}
                onReject={handleReject}
                onBrowse={openPicker}
              />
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
        </section>
      )}

      {/* Always present, so Change PDF can open the file chooser from the book view too. */}
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleInputChange}
      />
    </>
  );
}
