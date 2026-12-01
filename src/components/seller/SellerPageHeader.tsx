import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

export function SellerPageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow ? <p className="eyebrow mb-1.5 text-brown/60">{eyebrow}</p> : null}
        <h1 className="font-display text-[30px] leading-[1.02] tracking-[-0.025em] text-ink sm:text-[36px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 max-w-[68ch] text-[12px] leading-relaxed text-ink-muted">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function SellerSection({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('rounded-3xl border border-line bg-paper shadow-card', className)}>
      {title ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="font-display text-[20px] leading-tight text-ink">{title}</h2>
            {subtitle ? (
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{subtitle}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={cn('p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  )
}
