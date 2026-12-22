import {forwardRef, useState, type InputHTMLAttributes} from 'react';
import {Eye, EyeOff} from 'lucide-react';
import {cx} from './cx';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {invalid?: boolean};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({invalid, className, ...rest}, ref) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cx(
        'block h-11 w-full rounded-xl bg-fill/[0.1] px-3.5 text-[16px] tracking-[-0.01em] text-label placeholder:text-tertiary sm:text-body',
        'outline-none ring-1 ring-inset transition-[box-shadow,background-color] duration-150',
        'focus:bg-surface focus:ring-2',
        invalid ? 'ring-danger/70 focus:ring-danger' : 'ring-transparent focus:ring-tint',
        className,
      )}
      {...rest}
    />
  );
});

/** A labelled input with an optional hint and inline error. `announce` marks the one error a screen reader should read out after a failed submit. */
export function Field({id, label, error, hint, password, announce, ...rest}: InputProps & {id: string; label: string; error?: string; hint?: string; password?: boolean; announce?: boolean}) {
  const [shown, setShown] = useState(false);
  const describedBy = error ? id + '-error' : hint ? id + '-hint' : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-footnote font-medium text-secondary">{label}</label>
      <div className="relative">
        <Input id={id} invalid={!!error} aria-describedby={describedBy} type={password ? (shown ? 'text' : 'password') : rest.type} className={password ? 'pr-12' : undefined} {...rest} />
        {password ? (
          <button
            type="button"
            onClick={() => setShown(s => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            aria-pressed={shown}
            className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-tertiary transition-colors hover:text-label [&_svg]:size-[18px]"
          >
            {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={id + '-error'} role={announce ? 'alert' : undefined} className="mt-1.5 text-footnote text-danger">{error}</p>
      ) : hint ? (
        <p id={id + '-hint'} className="mt-1.5 text-footnote text-tertiary">{hint}</p>
      ) : null}
    </div>
  );
}
