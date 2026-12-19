import { cloneElement, useId } from 'react';

export default function Tooltip({ label, children, side = 'bottom' }) {
  const id = useId();
  const position = side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';

  return (
    <span className="group/tip relative inline-flex">
      {cloneElement(children, { 'aria-describedby': id })}
      <span
        role="tooltip"
        id={id}
        className={`pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium text-bg opacity-0 transition-opacity duration-150 group-focus-within/tip:opacity-100 group-hover/tip:opacity-100 ${position}`}
      >
        {label}
      </span>
    </span>
  );
}
