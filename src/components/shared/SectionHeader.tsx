import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'
import { ScribbleUnderline } from './Doodle'

export function SectionHeader({
  title,
  subtitle,
  action,
  eyebrow,
  className,
  titleClassName,
  scribble = false,
}: {
  title: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  eyebrow?: string
  className?: string
  titleClassName?: string
  scribble?: boolean
}) {
  return (
    <div className={cn('flex items-end justify-between gap-3', className)}>
      <div className="min-w-0">
        {eyebrow ? <p className="eyebrow mb-1.5">{eyebrow}</p> : null}
        <h2
          className={cn(
            'font-display text-[23px] leading-tight tracking-[-0.02em] text-ink',
            titleClassName,
          )}
        >
          {title}
        </h2>
        {scribble ? <ScribbleUnderline className="mt-1.5 h-2 w-20 text-coral/80" /> : null}
        {subtitle ? (
          <p className="mt-1 max-w-[52ch] text-[12px] leading-relaxed text-ink-muted">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0 pb-0.5">{action}</div> : null}
    </div>
  )
}
