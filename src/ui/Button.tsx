import {forwardRef, type ButtonHTMLAttributes} from 'react';
import {Loader2} from 'lucide-react';
import {cx} from './cx';

type Variant = 'primary' | 'secondary' | 'plain' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-tint text-tint-ink hover:brightness-110 active:brightness-95',
  secondary: 'bg-fill/[0.12] text-label hover:bg-fill/[0.18] active:bg-fill/[0.24]',
  plain: 'text-tint hover:bg-tint/10',
  destructive: 'bg-danger text-white hover:brightness-110 active:brightness-95',
};
const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-footnote font-semibold gap-1.5 [&_svg]:size-[15px]',
  md: 'h-9 px-4 text-subhead font-semibold gap-2 [&_svg]:size-4',
  lg: 'h-11 px-5 text-callout font-semibold gap-2 [&_svg]:size-[18px]',
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {variant?: Variant; size?: Size; loading?: boolean};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {variant = 'primary', size = 'md', loading, disabled, className, children, type = 'button', ...rest}, ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-full font-semibold',
        'transition-[filter,background-color,opacity,transform] duration-150 active:scale-[0.98]',
        'disabled:pointer-events-none disabled:opacity-45',
        variants[variant], sizes[size], className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
});

/** A round, icon-only button. Always give it a `label`: it becomes the accessible name and tooltip. */
export function IconButton({label, className, tone = 'neutral', children, ...rest}: ButtonHTMLAttributes<HTMLButtonElement> & {label: string; tone?: 'neutral' | 'danger'}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-150 disabled:opacity-40 [&_svg]:size-[18px]',
        tone === 'danger' ? 'text-secondary hover:bg-danger/10 hover:text-danger' : 'text-secondary hover:bg-fill/[0.14] hover:text-label',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
