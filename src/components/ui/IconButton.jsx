import Tooltip from './Tooltip.jsx';

export default function IconButton({ label, icon: Icon, side, align, className = '', ...props }) {
  return (
    <Tooltip label={label} side={side} align={align}>
      <button
        type="button"
        aria-label={label}
        className={`inline-grid h-11 w-11 place-items-center rounded-full text-ink-2 transition duration-200 hover:bg-accent-soft hover:text-ink active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
        {...props}
      >
        <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
      </button>
    </Tooltip>
  );
}
