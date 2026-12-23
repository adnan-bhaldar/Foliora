import ThemeButton from '../ui/ThemeButton.jsx';

function LogoMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-9 w-9" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <path
        d="M16 9.5c-2.2-1.4-5-1.8-8-1.2v13.2c3-.6 5.8-.2 8 1.2 2.2-1.4 5-1.8 8-1.2V8.3c-3-.6-5.8-.2-8 1.2Z"
        fill="none"
        stroke="var(--accent-ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M16 9.5v13.2" stroke="var(--accent-ink)" strokeWidth="1.6" />
    </svg>
  );
}

export default function Header({ theme }) {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 sm:py-7 [@media(max-height:520px)]:py-2">
      <a href="/" className="inline-flex items-center gap-3" aria-label="Foliora home">
        <LogoMark />
        <span className="serif-title text-[1.7rem] leading-none text-ink">Foliora</span>
      </a>
      <ThemeButton theme={theme.theme} onToggle={theme.toggle} />
    </header>
  );
}
