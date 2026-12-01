import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  ChefHat,
  Clock3,
  MapPin,
  PackageCheck,
  RefreshCw,
  Sparkles,
  Truck,
} from 'lucide-react'
import type { Order } from '../../types'
import { CustomerAppBar } from '../../components/shared/CustomerAppBar'
import { StatusBadge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { EmptyState } from '../../components/shared/EmptyState'
import { ProgressBar } from '../../components/shared/Misc'
import { Chip } from '../../components/shared/Form'
import { BowlArt } from '../../components/shared/Illustrations'
import { useShallow } from 'zustand/react/shallow'
import { useGharSeStore, selectCustomerOrders } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { cn, inr } from '../../utils/cn'
import { orderProgress } from '../../utils/orders'

type Filter = 'active' | 'past' | 'all'

const filters: { id: Filter; label: string }[] = [
  { id: 'active', label: 'In progress' },
  { id: 'past', label: 'Past orders' },
  { id: 'all', label: 'All' },
]

const isActive = (order: Order) =>
  order.status !== 'delivered' && order.status !== 'cancelled'

const isPast = (order: Order) =>
  order.status === 'delivered' || order.status === 'cancelled'

export function OrdersPage() {
  const navigate = useNavigate()
  const orders = useGharSeStore(useShallow(selectCustomerOrders))
  const offers = useGharSeStore((state) => state.offers)
  const lastOrderId = useGharSeStore((state) => state.lastOrderId)
  const [filter, setFilter] = useState<Filter>('active')

  const sorted = useMemo(
    () =>
      [...orders].sort((a, b) => {
        if (a.id === lastOrderId) return -1
        if (b.id === lastOrderId) return 1
        if (isActive(a) !== isActive(b)) return isActive(a) ? -1 : 1
        return b.createdAt.localeCompare(a.createdAt)
      }),
    [orders, lastOrderId],
  )

  const activeOrders = sorted.filter(isActive)
  const pastOrders = sorted.filter(isPast)
  const visible =
    filter === 'active' ? activeOrders : filter === 'past' ? pastOrders : sorted
  const latest = orders.find((order) => order.id === lastOrderId && isActive(order))

  const reorder = (order: Order) => {
    const offer =
      offers.find((item) => item.id === order.offerId) ??
      offers.find((item) =>
        item.dish.toLowerCase().includes(order.dish.toLowerCase().split(' ')[0]),
      )
    if (offer && offer.portions > 0) {
      navigate(`/customer/checkout?offer=${offer.id}`)
      return
    }
    toast.info('That batch has closed', {
      description: `We’ll look for ${order.dish} from nearby kitchens.`,
    })
    navigate(`/customer/chefs?dish=${encodeURIComponent(order.dish)}`)
  }

  return (
    <div className="pb-8">
      <CustomerAppBar title="Your orders" subtitle="Every batch, tracked" showBell />

      <div className="px-5 pt-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="eyebrow text-brown/60">From craving to cooking</p>
            <h1 className="mt-1 font-display text-[30px] leading-[1.02] tracking-[-0.025em] text-ink">
              Your <span className="italic text-brown">reservations</span>
            </h1>
          </div>
          <div className="rounded-2xl border border-line bg-paper/80 px-3 py-2 text-center shadow-soft">
            <p className="font-display text-[22px] leading-none text-ink">{activeOrders.length}</p>
            <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
              live now
            </p>
          </div>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">
          Follow the batch from the kitchen to your door — or revisit the meals you loved.
        </p>

        <div className="mt-4 flex gap-1.5">
          {filters.map((item) => {
            const count =
              item.id === 'active'
                ? activeOrders.length
                : item.id === 'past'
                  ? pastOrders.length
                  : orders.length
            return (
              <Chip key={item.id} active={filter === item.id} onClick={() => setFilter(item.id)}>
                {item.label} · {count}
              </Chip>
            )
          })}
        </div>

        {latest ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4"
          >
            <Link
              to={`/customer/orders/${latest.id}`}
              className="relative block overflow-hidden rounded-[24px] border border-coral-200 bg-coral-50/60 p-3.5 transition hover:border-coral-300"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-paper text-coral-700">
                  <Truck className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-ink">
                    Your latest reservation is {latest.status === 'confirmed' ? 'confirmed' : 'in progress'}
                  </p>
                  <p className="truncate text-[10px] text-ink-muted">
                    {latest.code} · {latest.dish} · {latest.time}
                  </p>
                </div>
                <StatusBadge status={latest.status} fulfilment={latest.fulfilment} />
              </div>
              <span className="absolute -bottom-5 -right-4 flex size-16 items-center justify-center rounded-full border border-dashed border-coral/25 text-[7px] font-bold uppercase tracking-[0.12em] text-coral-700/60">
                Live
                <br />
                batch
              </span>
            </Link>
          </motion.div>
        ) : null}

        <div className="mt-4 space-y-3">
          {visible.length === 0 ? (
            <EmptyState
              title={filter === 'active' ? 'No live batches right now' : 'No orders here yet'}
              description={
                filter === 'active'
                  ? 'Post a craving or browse today’s food drops to start your next batch.'
                  : 'Once you reserve a portion, it will appear here with its full timeline.'
              }
              illustration={<BowlArt />}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button size="sm" onClick={() => navigate('/customer/crave')} icon={<Sparkles className="size-3.5" />}>
                    Post a craving
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => navigate('/customer/chefs')}>
                    Browse chefs
                  </Button>
                </div>
              }
            />
          ) : (
            visible.map((order, index) => (
              <motion.article
                key={order.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.24) }}
                className="overflow-hidden rounded-[24px] border border-line bg-paper shadow-card"
              >
                <Link to={`/customer/orders/${order.id}`} className="block p-3.5">
                  <div className="flex items-start gap-3">
                    <img
                      src={order.image}
                      alt={order.dish}
                      className="size-[68px] shrink-0 rounded-2xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-display text-[18px] leading-tight text-ink">
                            {order.dish}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-ink-muted">
                            <ChefHat className="size-2.5 shrink-0" /> {order.chefName}
                          </p>
                        </div>
                        <StatusBadge status={order.status} fulfilment={order.fulfilment} />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] font-medium text-ink-faint">
                        <span className="font-bold text-ink-muted">{order.code}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="size-2.5" /> {order.day}, {order.time}
                        </span>
                        <span>·</span>
                        <span>{order.quantity} portion{order.quantity > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>

                  {isActive(order) ? (
                    <div className="mt-3 rounded-xl bg-cream-50 p-2.5">
                      <div className="mb-1.5 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.1em]">
                        <span className="text-ink-muted">Batch progress</span>
                        <span className="text-coral-700">{orderProgress(order)}%</span>
                      </div>
                      <ProgressBar value={orderProgress(order)} height="h-1.5" tone="coral" />
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[9.5px] text-ink-muted">
                          <MapPin className="size-2.5" /> {order.fulfilment === 'delivery' ? 'Delivery to saved address' : 'Pickup from kitchen'}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-coral-700">
                          Track <ArrowRight className="size-2.5" />
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center justify-between border-t border-line-soft pt-2.5">
                      <div className="flex items-center gap-1.5">
                        <PackageCheck className="size-3.5 text-sage-600" />
                        <span className="text-[10px] text-ink-muted">
                          {order.status === 'cancelled' ? 'Cancelled' : 'Delivered'} · {inr(order.total)}
                        </span>
                      </div>
                      <button
                        onClick={(event) => {
                          event.preventDefault()
                          reorder(order)
                        }}
                        className="press inline-flex items-center gap-1 rounded-full border border-line bg-cream-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-ink transition hover:border-coral/50"
                      >
                        <RefreshCw className="size-2.5" /> Order again
                      </button>
                    </div>
                  )}
                </Link>
                {isActive(order) ? (
                  <div className="flex items-center justify-between border-t border-line-soft bg-cream-50/60 px-3.5 py-2.5">
                    <span className="text-[10px] text-ink-muted">
                      Total <span className="font-bold text-ink">{inr(order.total)}</span> · not charged
                    </span>
                    <Link
                      to={`/customer/orders/${order.id}`}
                      className={cn(
                        'inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.1em]',
                        order.status === 'out_for_delivery' ? 'text-sage-700' : 'text-coral-700',
                      )}
                    >
                      View timeline <ArrowRight className="size-3" />
                    </Link>
                  </div>
                ) : null}
              </motion.article>
            ))
          )}
        </div>

        {visible.length > 0 ? (
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-dashed border-line-strong bg-paper/50 p-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mango-100 text-mango-600">
              <Sparkles className="size-4" />
            </span>
            <p className="text-[10px] leading-relaxed text-ink-muted">
              Tracking updates come from Seller Studio in this demo. Swiggy tracking is not
              connected — see the labelled simulation on each order.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
