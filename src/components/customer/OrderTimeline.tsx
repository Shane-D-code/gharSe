import {
  Bike,
  ChefHat,
  Check,
  CheckCircle2,
  CookingPot,
  HandPlatter,
  PackageCheck,
} from 'lucide-react'
import { motion } from 'framer-motion'
import type { Order, OrderStatus } from '../../types'
import { cn } from '../../utils/cn'
import { orderFlowFor, orderStatusLabel } from '../../utils/orders'

const stepIcons = {
  confirmed: CheckCircle2,
  preparing: ChefHat,
  ready: HandPlatter,
  out_for_delivery: Bike,
  delivered: PackageCheck,
  cancelled: CookingPot,
}

const stepHints: Record<OrderStatus, string> = {
  confirmed: 'Your reservation is locked in with the home chef.',
  preparing: 'Your meal is being cooked fresh in the home kitchen.',
  ready: 'Packed and resting — almost at your doorstep.',
  out_for_delivery: 'A rider is carrying your meal to you.',
  delivered: 'Enjoy your meal. Your taste memory has been updated.',
  cancelled: 'This reservation was cancelled.',
}

export function OrderTimeline({
  order,
  compact = false,
}: {
  order: Order
  compact?: boolean
}) {
  const flow = orderFlowFor(order)
  const currentIndex = flow.indexOf(order.status)
  const cancelled = order.status === 'cancelled'

  return (
    <div className="relative">
      {flow.map((status, index) => {
        const Icon = stepIcons[status]
        const done = order.statusHistory.some((event) => event.status === status)
        const current = order.status === status
        const past = index < currentIndex
        const event = order.statusHistory.find((item) => item.status === status)
        const label = orderStatusLabel(status, order.fulfilment)
        return (
          <div key={status} className="relative flex gap-3 pb-5 last:pb-0">
            {index < flow.length - 1 ? (
              <span
                className={cn(
                  'absolute left-[13px] top-7 h-[calc(100%-1.25rem)] w-px',
                  past || done ? 'bg-sage-400' : 'bg-line',
                )}
              />
            ) : null}
            <span
              className={cn(
                'relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border',
                current
                  ? 'border-coral-300 bg-coral text-ink shadow-[0_0_0_4px_rgba(244,119,85,0.14)]'
                  : done || past
                    ? 'border-sage-200 bg-sage-100 text-sage-700'
                    : 'border-line bg-cream-100 text-ink-faint',
              )}
            >
              {current ? (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                >
                  <Icon className="size-3.5" />
                </motion.span>
              ) : done || past ? (
                <Check className="size-3.5" />
              ) : (
                <Icon className="size-3.5" />
              )}
            </span>
            <div className={cn('min-w-0 flex-1', compact ? 'pb-0' : 'pb-0.5')}>
              <div className="flex items-baseline justify-between gap-2">
                <p
                  className={cn(
                    'text-[12px] font-bold',
                    current ? 'text-ink' : done || past ? 'text-ink-soft' : 'text-ink-faint',
                  )}
                >
                  {label}
                </p>
                {event ? (
                  <span className="shrink-0 text-[9px] font-semibold text-ink-faint">{event.at}</span>
                ) : current ? (
                  <span className="shrink-0 rounded-full bg-coral-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-coral-700">
                    Now
                  </span>
                ) : null}
              </div>
              {!compact ? (
                <p
                  className={cn(
                    'mt-0.5 text-[10px] leading-relaxed',
                    current ? 'text-ink-muted' : done || past ? 'text-ink-muted/90' : 'text-ink-faint/80',
                  )}
                >
                  {stepHints[status]}
                </p>
              ) : null}
              {current && status === 'ready' ? (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-mango-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-mango-600">
                  ETA ~20 min
                </span>
              ) : null}
              {current && status === 'out_for_delivery' ? (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-sage-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-sage-700">
                  ETA ~10 min
                </span>
              ) : null}
            </div>
          </div>
        )
      })}
      {cancelled ? (
        <div className="mt-1 flex items-start gap-2.5 rounded-xl border border-berry-200 bg-berry-50 p-2.5">
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-berry-200 text-berry-600">
            <CookingPot className="size-3" />
          </span>
          <div>
            <p className="text-[11px] font-bold text-berry-600">Reservation cancelled</p>
            <p className="text-[9px] leading-relaxed text-berry-600/80">
              {order.statusHistory.find((event) => event.status === 'cancelled')?.at ??
                'Cancelled in this demo.'}{' '}
              No payment was processed.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
