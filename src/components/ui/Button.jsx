const VARIANTS = {
  primary: 'bg-accent text-accent-ink shadow-[0_10px_24px_-12px_var(--accent)] hover:brightness-110',
  secondary: 'border border-line-strong bg-surface-2 text-ink hover:bg-surface',
  ghost: 'text-ink-2 hover:bg-accent-soft hover:text-ink',
};

export default function Button({ variant = 'secondary', icon: Icon, className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium transition duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" className="h-4 w-4" />}
      {children}
    </button>
  );
}
