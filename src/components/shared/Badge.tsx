import type { ReactNode } from 'react'
import { BadgeCheck, Leaf } from 'lucide-react'
import { cn } from '../../utils/cn'
import type { OrderStatus } from '../../types'
import { orderStatusLabel, orderStatusTone } from '../../utils/orders'

type Tone = 'coral' | 'mango' | 'sage' | 'berry' | 'neutral' | 'ink' | 'peach' | 'outline'

const tones: Record<Tone, string> = {
  coral: 'border-coral-200 bg-coral-50 text-coral-700',
  mango: 'border-mango-300/70 bg-mango-50 text-mango-600',
  sage: 'border-sage-200 bg-sage-50 text-sage-700',
  berry: 'border-berry-200 bg-berry-50 text-berry-600',
  neutral: 'border-line bg-cream-100 text-ink-muted',
  ink: 'border-ink/15 bg-ink text-cream-50',
  peach: 'border-peach-300 bg-peach-100 text-brown',
  outline: 'border-line-strong bg-transparent text-ink-muted',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
  dot = false,
  icon,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
  dot?: boolean
  icon?: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]',
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current" /> : null}
      {icon}
      {children}
    </span>
  )
}

export function VerifiedBadge({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-sage-200 bg-sage-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-sage-700',
        className,
      )}
      title="Verified home kitchen"
    >
      <BadgeCheck className="size-3" />
      {compact ? 'Verified' : 'Verified home kitchen'}
    </span>
  )
}

export function StatusBadge({
  status,
  fulfilment = 'delivery',
  className,
}: {
  status: OrderStatus
  fulfilment?: 'delivery' | 'pickup'
  className?: string
}) {
  const tone = orderStatusTone(status) as Tone
  return (
    <Badge tone={status === 'out_for_delivery' ? 'sage' : tone} dot className={cn(className)}>
      {orderStatusLabel(status, fulfilment)}
    </Badge>
  )
}

export function VegBadge({ type = 'veg', className }: { type?: 'veg' | 'non-veg'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-4 items-center justify-center rounded-[3px] border',
        type === 'veg' ? 'border-sage-600' : 'border-coral-600',
        className,
      )}
      title={type === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}
    >
      <span
        className={cn(
          'size-1.5 rounded-full',
          type === 'veg' ? 'bg-sage-600' : 'bg-coral-600',
        )}
      />
    </span>
  )
}

export function FreshBadge({ children }: { children: ReactNode }) {
  return (
    <Badge tone="sage" icon={<Leaf className="size-3" />}>
      {children}
    </Badge>
  )
}
