import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '../../utils/cn'

type MetricTone = 'coral' | 'mango' | 'sage' | 'berry' | 'ink'

const tones: Record<MetricTone, { icon: string; accent: string }> = {
  coral: { icon: 'bg-coral-100 text-coral-700', accent: 'text-coral-700' },
  mango: { icon: 'bg-mango-100 text-mango-600', accent: 'text-mango-600' },
  sage: { icon: 'bg-sage-100 text-sage-700', accent: 'text-sage-700' },
  berry: { icon: 'bg-berry-100 text-berry-600', accent: 'text-berry-600' },
  ink: { icon: 'bg-ink text-cream-50', accent: 'text-ink' },
}

export function MetricCard({
  label,
  value,
  note,
  icon,
  tone = 'coral',
  trend,
  footer,
  className,
}: {
  label: string
  value: ReactNode
  note?: ReactNode
  icon: ReactNode
  tone?: MetricTone
  trend?: { value: string; direction: 'up' | 'down' }
  footer?: ReactNode
  className?: string
}) {
  const toneStyle = tones[tone]
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-3xl border border-line bg-paper p-4 shadow-card',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={cn('flex size-10 items-center justify-center rounded-2xl', toneStyle.icon)}>
          {icon}
        </span>
        {trend ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-bold',
              trend.direction === 'up'
                ? 'bg-sage-50 text-sage-700'
                : 'bg-coral-50 text-coral-700',
            )}
          >
            {trend.direction === 'up' ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {trend.value}
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-sans text-[30px] font-bold leading-none tracking-[-0.03em] text-ink">
        {value}
      </p>
      <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-faint">
        {label}
      </p>
      {note ? <p className="mt-1 text-[10.5px] leading-relaxed text-ink-muted">{note}</p> : null}
      {footer ? <div className="mt-3 border-t border-line-soft pt-2.5">{footer}</div> : null}
    </div>
  )
}
