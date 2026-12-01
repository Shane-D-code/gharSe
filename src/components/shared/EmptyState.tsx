import type { ReactNode } from 'react'
import { BowlArt } from './Illustrations'
import { cn } from '../../utils/cn'

export function EmptyState({
  title,
  description,
  action,
  illustration,
  className,
  compact = false,
}: {
  title: string
  description?: string
  action?: ReactNode
  illustration?: ReactNode
  className?: string
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-line-strong bg-paper/60 px-6 text-center',
        compact ? 'py-8' : 'py-12',
        className,
      )}
    >
      <div className={cn('mb-3 text-brown/80', compact ? 'w-20' : 'w-32')}>
        {illustration ?? <BowlArt />}
      </div>
      <h3 className="font-display text-xl text-ink">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-[36ch] text-xs leading-relaxed text-ink-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
