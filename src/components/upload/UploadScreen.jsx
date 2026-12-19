import { useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { BookOpen, Layers, ShieldCheck } from 'lucide-react';
import DropZone from './DropZone.jsx';
import FileCard from './FileCard.jsx';
import BookPreview from './BookPreview.jsx';

const PROMISES = [
  { icon: ShieldCheck, text: 'Private by design. Your file never leaves this device.' },
  { icon: Layers, text: 'Real paper, a real spine, and the weight of a hardcover.' },
  { icon: BookOpen, text: 'Made for long reads, from short stories to textbooks.' },
];

export default function UploadScreen({ pdf }) {
  const inputRef = useRef(null);
  const { status, source, error, pendingName, loadFile, fail, reset } = pdf;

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
      const wasReplacing = status === 'ready';
      const result = await loadFile(file);
      if (result.aborted) return;
      if (result.ok) toast.success(wasReplacing ? 'PDF replaced' : 'PDF ready', { description: result.source.name });
      else toast.error('Couldn’t open that file');
    },
    [loadFile, status],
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
            <FileCard source={source} onReplace={openPicker} onRemove={reset} />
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
  );
}
