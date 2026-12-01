import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'soft' | 'sage' | 'mango'
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
  fullWidth?: boolean
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-coral text-ink border border-coral-600/20 shadow-[0_4px_0_0_#A83C24] hover:bg-coral-300 hover:-translate-y-px active:translate-y-0 active:shadow-[0_1px_0_0_#A83C24]',
  secondary:
    'bg-ink text-cream-50 border border-ink shadow-[0_4px_0_0_#13241f] hover:bg-ink-soft hover:-translate-y-px active:translate-y-0 active:shadow-[0_1px_0_0_#13241f]',
  outline:
    'border border-line-strong bg-paper text-ink hover:border-brown/40 hover:bg-cream-100',
  ghost: 'border border-transparent bg-transparent text-ink hover:bg-cream-200/80',
  soft: 'border border-peach-300 bg-peach-200 text-ink hover:bg-peach-300',
  sage: 'border border-sage-500/30 bg-sage-200 text-sage-700 hover:bg-sage-300',
  mango: 'border border-mango-400/40 bg-mango-100 text-mango-600 hover:bg-mango-200',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 rounded-full px-4 text-xs',
  md: 'h-11 rounded-full px-5 text-[13px]',
  lg: 'h-[52px] rounded-full px-7 text-sm',
  icon: 'size-10 rounded-full p-0',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    icon,
    iconRight,
    fullWidth = false,
    className,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-bold tracking-[-0.01em] transition-all duration-150',
        'disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
      {iconRight}
    </button>
  )
})
