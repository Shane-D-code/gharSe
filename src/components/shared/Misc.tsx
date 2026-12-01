import type { ReactNode } from 'react'
import { Info, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '../../utils/cn'

export function Rating({
  value,
  count,
  className,
  size = 'sm',
}: {
  value: number
  count?: number
  className?: string
  size?: 'sm' | 'md'
}) {
  return (
    <span className={cn('inline-flex items-center gap-1 font-sans font-semibold text-ink', className)}>
      <Star className={cn('fill-mango-300 text-mango-400', size === 'sm' ? 'size-3' : 'size-3.5')} />
      <span className={size === 'sm' ? 'text-[11px]' : 'text-xs'}>{value.toFixed(1)}</span>
      {typeof count === 'number' ? (
        <span className={cn('font-normal text-ink-faint', size === 'sm' ? 'text-[10px]' : 'text-[11px]')}>
          ({count})
        </span>
      ) : null}
    </span>
  )
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'coral',
  className,
  height = 'h-2',
  segments,
}: {
  value: number
  max?: number
  tone?: 'coral' | 'sage' | 'mango' | 'berry' | 'ink'
  className?: string
  height?: string
  segments?: number
}) {
  const percent = Math.min(100, Math.max(0, (value / Math.max(1, max)) * 100))
  const tones = {
    coral: 'bg-coral',
    sage: 'bg-sage-500',
    mango: 'bg-mango-300',
    berry: 'bg-berry-300',
    ink: 'bg-ink',
  }
  return (
    <div
      className={cn('relative w-full overflow-hidden rounded-full bg-cream-300/80', height, className)}
      role="progressbar"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={cn('h-full rounded-full', tones[tone])}
      />
      {segments ? (
        <div className="pointer-events-none absolute inset-0 flex">
          {Array.from({ length: segments }).map((_, index) => (
            <span key={index} className="h-full flex-1 border-r border-paper/50 last:border-r-0" />
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function EstimateNote({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        'flex items-start gap-1.5 rounded-xl bg-mango-50/80 px-2.5 py-1.5 text-[10px] leading-relaxed text-mango-600',
        className,
      )}
    >
      <Info className="mt-0.5 size-3 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

export function DotDivider({ className }: { className?: string }) {
  return <div className={cn('dotted-rule w-full opacity-70', className)} />
}

export function DataChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-line bg-cream-50 px-2.5 py-1 text-[10px] font-semibold text-ink-muted',
        className,
      )}
    >
      {children}
    </span>
  )
}
