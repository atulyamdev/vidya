import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import './ui.css';

/** Big rounded button; the default size is already a comfortable touch target. */
export function BigButton({
  variant = 'primary',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <button type="button" className={`kit-btn kit-btn--${variant} ${className}`} {...rest} />;
}

/** Round icon-only button (≥ 64 px). Always give it a `label` for screen readers. */
export function IconButton({
  label,
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={`kit-icon-btn ${className}`} {...rest}>
      {children}
    </button>
  );
}

/**
 * A button that only fires after being held down for `holdMs`.
 * Used for the parent gate: easy for an adult, unlikely by accident for a child.
 */
export function HoldButton({
  label,
  holdMs = 2000,
  onHold,
  children,
}: {
  label: string;
  holdMs?: number;
  onHold: () => void;
  children: ReactNode;
}) {
  const [progress, setProgress] = useState(0);
  const raf = useRef(0);
  const timer = useRef(0);

  const stop = () => {
    cancelAnimationFrame(raf.current);
    clearTimeout(timer.current);
    setProgress(0);
  };

  const start = () => {
    stop();
    // The timer decides when the hold completes; animation frames only draw the ring.
    timer.current = window.setTimeout(() => {
      stop();
      onHold();
    }, holdMs);
    const t0 = performance.now();
    const tick = (now: number) => {
      setProgress(Math.min(1, (now - t0) / holdMs));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(timer.current);
    },
    [],
  );

  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="kit-icon-btn kit-hold"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && start()}
      onKeyUp={stop}
    >
      <svg className="kit-hold__ring" viewBox="0 0 76 76" aria-hidden>
        <circle cx="38" cy="38" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - progress)} />
      </svg>
      {children}
    </button>
  );
}

/** On/off switch with a large hit area. */
export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`kit-toggle ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="kit-toggle__knob" />
    </button>
  );
}

/** Numeric keypad that collects `length` digits, then calls onComplete. */
export function PinPad({
  length = 4,
  onComplete,
  error,
}: {
  length?: number;
  onComplete: (digits: string) => void;
  /** Change this value (e.g. a counter) to shake the dots and clear the entry. */
  error?: number;
}) {
  const [digits, setDigits] = useState('');

  useEffect(() => {
    if (error) setDigits('');
  }, [error]);

  const press = (d: string) => {
    const next = (digits + d).slice(0, length);
    setDigits(next);
    if (next.length === length) {
      // Let the last dot fill before handing over.
      setTimeout(() => {
        setDigits('');
        onComplete(next);
      }, 120);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      if (e.key === 'Backspace') setDigits((d) => d.slice(0, -1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="kit-pin">
      <div className={`kit-pin__dots ${error && digits.length === 0 ? 'is-error' : ''}`} key={error} aria-live="polite">
        {Array.from({ length }, (_, i) => (
          <span key={i} className={i < digits.length ? 'is-filled' : ''} />
        ))}
      </div>
      <div className="kit-pin__keys">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button type="button" key={d} onClick={() => press(d)}>
            {d}
          </button>
        ))}
        <span />
        <button type="button" onClick={() => press('0')}>
          0
        </button>
        <button type="button" aria-label="Delete" onClick={() => setDigits((d) => d.slice(0, -1))}>
          ⌫
        </button>
      </div>
    </div>
  );
}
