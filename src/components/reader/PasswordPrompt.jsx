import { useEffect, useId, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import Button from '../ui/Button.jsx';

// Shown in place of the book while a protected PDF waits for its password.
export default function PasswordPrompt({ name, incorrect, onSubmit, onCancel }) {
  const [password, setPassword] = useState('');
  const inputRef = useRef(null);
  const fieldId = useId();
  const errorId = useId();

  useEffect(() => {
    inputRef.current?.focus();
  }, [incorrect]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!password) return;
    onSubmit(password);
    setPassword('');
  };

  return (
    <div className="reader">
      <div className="paper-stack w-full max-w-md">
        <form className="file-card p-7" onSubmit={handleSubmit} aria-labelledby={`${fieldId}-title`}>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent">
            <Lock aria-hidden="true" className="h-5 w-5" strokeWidth={1.7} />
          </span>
          <h3 id={`${fieldId}-title`} className="serif-title mt-5 text-2xl text-ink">
            This PDF is protected
          </h3>
          <p className="mt-1.5 break-words text-sm text-ink-2">
            Enter the password to open {name}. It is used on this device only.
          </p>

          <label htmlFor={fieldId} className="mt-6 block text-sm font-medium text-ink">
            Password
          </label>
          <input
            ref={inputRef}
            id={fieldId}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="off"
            aria-invalid={incorrect}
            aria-describedby={incorrect ? errorId : undefined}
            className="mt-2 h-11 w-full rounded-xl border border-line-strong bg-surface-2 px-4 text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-[var(--accent-soft)]"
          />
          {incorrect && (
            <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
              That password didn’t work. Please try again.
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="submit" variant="primary" disabled={!password}>
              Open PDF
            </Button>
            <Button variant="ghost" onClick={onCancel}>
              Choose another PDF
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
