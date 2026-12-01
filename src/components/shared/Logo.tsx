import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

interface LogoProps {
  to?: string
  size?: 'sm' | 'md' | 'lg'
  subtitle?: string
  className?: string
  onClick?: () => void
}

const sizes = {
  sm: 'text-[22px]',
  md: 'text-[28px]',
  lg: 'text-[40px]',
}

export function Logo({ to = '/', size = 'md', subtitle, className, onClick }: LogoProps) {
  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="GharSe — home"
      className={cn('group inline-flex flex-col leading-none', className)}
    >
      <span className={cn('relative inline-flex items-baseline font-display tracking-[-0.035em] text-ink', sizes[size])}>
        Ghar<span className="text-coral">Se</span>
        <svg
          viewBox="0 0 22 14"
          aria-hidden="true"
          className="absolute -right-4 -top-1.5 h-3 w-4 text-coral/80"
          fill="none"
        >
          <path
            d="M2 11c2.2-3 3.6-6 3.9-9M8 10c2-2.7 3.2-5.2 3.5-7.5M13.5 9c1.8-2 2.9-3.7 3.2-5.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          'mt-1 font-sans text-[7.5px] font-bold uppercase tracking-[0.28em] text-brown/65',
          subtitle ? 'opacity-100' : 'opacity-0',
        )}
      >
        {subtitle ?? 'From Craving to Cooking'}
      </span>
    </Link>
  )
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative flex size-10 shrink-0 items-center justify-center rounded-full bg-coral text-paper shadow-soft',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="size-6" fill="none">
        <path
          d="M6 14h20c0 6.4-4.5 10-10 10S6 20.4 6 14Z"
          fill="currentColor"
          stroke="#263C35"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M11 25h10M16 11c-2.3-1.8 2.3-3.5 0-5.5M21 11c-1.6-1.4 1.6-2.7 0-4.2"
          stroke="#263C35"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}
