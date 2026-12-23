export default function Footer() {
  return (
    <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-2 text-sm text-ink-3 sm:px-8 [@media(max-height:520px)]:hidden">
      <span>Foliora</span>
      <span>Your PDFs open on this device and are never uploaded.</span>
    </footer>
  );
}
