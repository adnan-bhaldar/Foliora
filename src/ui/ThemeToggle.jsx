import { Monitor, Moon, Sun } from 'lucide-react';
import Tooltip from './Tooltip.jsx';

const OPTIONS = [
  { value: 'system', label: 'Match system', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

export default function ThemeToggle({ preference, onChange }) {
  const activeIndex = OPTIONS.findIndex((option) => option.value === preference);

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className="relative inline-grid grid-cols-3 rounded-full border border-line bg-surface p-1"
    >
      <span
        aria-hidden="true"
        className="absolute bottom-1 left-1 top-1 rounded-full bg-surface-2 shadow-[0_1px_3px_rgb(0_0_0/0.22)] ring-1 ring-line transition-transform duration-300 ease-out"
        style={{ width: 'calc((100% - 0.5rem) / 3)', transform: `translateX(${activeIndex * 100}%)` }}
      />
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <Tooltip key={value} label={label}>
          <button
            type="button"
            role="radio"
            aria-checked={preference === value}
            aria-label={label}
            onClick={() => onChange(value)}
            className={`relative grid h-9 w-10 place-items-center rounded-full transition-colors duration-200 ${
              preference === value ? 'text-accent' : 'text-ink-3 hover:text-ink'
            }`}
          >
            <Icon aria-hidden="true" className="h-4 w-4" />
          </button>
        </Tooltip>
      ))}
    </div>
  );
}
