import { Moon, Sun } from 'lucide-react';
import Tooltip from './Tooltip.jsx';

// One button that switches theme. Both icons stay mounted so they can turn into each other.
export default function ThemeButton({ theme, onToggle }) {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <Tooltip label={label} align="end">
      <button
        type="button"
        aria-label={label}
        onClick={onToggle}
        className="group relative grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-line bg-surface text-ink-2 transition duration-200 hover:border-line-strong hover:bg-surface-2 hover:text-ink active:scale-95"
      >
        <Sun
          aria-hidden="true"
          className={`absolute h-[18px] w-[18px] transition duration-500 ease-[cubic-bezier(0.6,0.02,0.2,1)] ${
            isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
          }`}
        />
        <Moon
          aria-hidden="true"
          className={`absolute h-[18px] w-[18px] transition duration-500 ease-[cubic-bezier(0.6,0.02,0.2,1)] ${
            isDark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
          }`}
        />
      </button>
    </Tooltip>
  );
}
