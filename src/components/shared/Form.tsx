import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '../../utils/cn'

export function Field({
  label,
  hint,
  error,
  required,
  children,
  className,
  htmlFor,
}: {
  label?: ReactNode
  hint?: ReactNode
  error?: string
  required?: boolean
  children: ReactNode
  className?: string
  htmlFor?: string
}) {
  return (
    <div className={cn('min-w-0', className)}>
      {label ? (
        <label htmlFor={htmlFor} className="field-label">
          {label}
          {required ? <span className="ml-0.5 text-coral">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? <p className="mt-1 text-[11px] font-medium text-coral-700">{error}</p> : null}
      {!error && hint ? <p className="mt-1 text-[11px] leading-relaxed text-ink-faint">{hint}</p> : null}
    </div>
  )
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function TextInput({ className, ...props }, ref) {
    return <input ref={ref} className={cn('input-base', className)} {...props} />
  },
)

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextArea({ className, ...props }, ref) {
    return <textarea ref={ref} className={cn('input-base resize-none leading-relaxed', className)} {...props} />
  },
)

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn('input-base appearance-none pr-9', className)}
          {...props}
        >
          {children}
        </select>
        <svg
          viewBox="0 0 12 8"
          className="pointer-events-none absolute right-3.5 top-1/2 size-2.5 -translate-y-1/2 text-ink-muted"
          fill="none"
        >
          <path d="m1 1.5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    )
  },
)

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label,
  suffix,
  size = 'md',
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label?: string
  suffix?: string
  size?: 'sm' | 'md'
}) {
  return (
    <div className="inline-flex items-center gap-2">
      {label ? <span className="text-xs font-medium text-ink-muted">{label}</span> : null}
      <div
        className={cn(
          'inline-flex items-center rounded-full border border-line bg-paper',
          size === 'sm' ? 'h-8' : 'h-10',
        )}
      >
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label="Decrease quantity"
          className={cn(
            'flex items-center justify-center rounded-full text-ink-muted transition hover:bg-cream-200 hover:text-ink disabled:opacity-35',
            size === 'sm' ? 'size-8' : 'size-10',
          )}
        >
          <Minus className={size === 'sm' ? 'size-3' : 'size-4'} />
        </button>
        <span
          className={cn(
            'min-w-7 text-center font-sans font-bold text-ink',
            size === 'sm' ? 'text-xs' : 'text-sm',
          )}
        >
          {value}
          {suffix ? <span className="ml-0.5 text-[10px] font-medium text-ink-muted">{suffix}</span> : null}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label="Increase quantity"
          className={cn(
            'flex items-center justify-center rounded-full text-ink-muted transition hover:bg-cream-200 hover:text-ink disabled:opacity-35',
            size === 'sm' ? 'size-8' : 'size-10',
          )}
        >
          <Plus className={size === 'sm' ? 'size-3' : 'size-4'} />
        </button>
      </div>
    </div>
  )
}

export function Chip({
  active = false,
  onClick,
  children,
  className,
  icon,
}: {
  active?: boolean
  onClick?: () => void
  children: ReactNode
  className?: string
  icon?: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition',
        active
          ? 'border-ink bg-ink text-cream-50'
          : 'border-line bg-paper/80 text-ink-muted hover:border-brown/30 hover:text-ink',
        className,
      )}
    >
      {icon}
      {children}
    </button>
  )
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: ReactNode
  description?: ReactNode
  disabled?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      {label || description ? (
        <div className="min-w-0">
          {label ? <p className="text-[13px] font-semibold text-ink">{label}</p> : null}
          {description ? <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{description}</p> : null}
        </div>
      ) : null}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={typeof label === 'string' ? label : 'Toggle'}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors',
          checked ? 'border-sage-600 bg-sage-500' : 'border-line-strong bg-cream-300',
          disabled && 'opacity-50',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-[18px] rounded-full bg-paper shadow-sm transition-all',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </button>
    </div>
  )
}
