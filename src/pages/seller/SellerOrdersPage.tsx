import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Bike,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Download,
  IndianRupee,
  MapPin,
  Phone,
  Search,
  ShoppingBag,
  Timer,
  Truck,
  UserRound,
  XCircle,
} from 'lucide-react'
import type { Order, OrderStatus } from '../../types'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { MetricCard } from '../../components/seller/MetricCard'
import { Badge, StatusBadge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { Modal } from '../../components/shared/Modal'
import { EmptyState } from '../../components/shared/EmptyState'
import { PersonAvatar } from '../../components/shared/Avatar'
import { OrderTimeline } from '../../components/customer/OrderTimeline'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { nextOrderStatus, orderStatusLabel, sellerActionLabel } from '../../utils/orders'
import { cn, downloadCsv, inr, plural } from '../../utils/cn'

type Filter = 'all' | OrderStatus

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'confirmed', label: 'New' },
  { id: 'preparing', label: 'Cooking' },
  { id: 'ready', label: 'Ready' },
  { id: 'out_for_delivery', label: 'On the way' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
]

const isOpen = (order: Order) =>
  order.status !== 'delivered' && order.status !== 'cancelled'

export function SellerOrdersPage() {
  const [searchParams] = useSearchParams()
  const orders = useGharSeStore((state) => state.orders)
  const updateOrderStatus = useGharSeStore((state) => state.updateOrderStatus)
  const cancelOrder = useGharSeStore((state) => state.cancelOrder)
  const initialFilter = searchParams.get('status')
  const [filter, setFilter] = useState<Filter>(
    filters.some((item) => item.id === initialFilter) ? (initialFilter as Filter) : 'all',
  )
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const sellerOrders = useMemo(
    () => orders.filter((order) => order.chefId === 'maa'),
    [orders],
  )

  const counts = useMemo(() => {
    const base = Object.fromEntries(filters.map((item) => [item.id, 0])) as Record<Filter, number>
    base.all = sellerOrders.length
    for (const order of sellerOrders) {
      base[order.status] += 1
    }
    return base
  }, [sellerOrders])

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return sellerOrders
      .filter((order) => (filter === 'all' ? true : order.status === filter))
      .filter((order) =>
        term
          ? `${order.code} ${order.customerName} ${order.dish} ${order.address}`
              .toLowerCase()
              .includes(term)
          : true,
      )
      .sort((a, b) => {
        if (isOpen(a) !== isOpen(b)) return isOpen(a) ? -1 : 1
        return b.createdAt.localeCompare(a.createdAt)
      })
  }, [sellerOrders, filter, query])

  const activeOrders = sellerOrders.filter(isOpen)
  const deliveredToday = sellerOrders.filter(
    (order) => order.status === 'delivered' && order.createdAt.startsWith('Today'),
  )
  const openRevenue = activeOrders.reduce((sum, order) => sum + order.total, 0)
  const deliveredRevenue = deliveredToday.reduce((sum, order) => sum + order.total, 0)
  const selected = sellerOrders.find((order) => order.id === selectedId) ?? null

  const advance = (order: Order) => {
    const next = nextOrderStatus(order)
    if (!next) return
    updateOrderStatus(order.id, next)
    toast.success(`${order.code} · ${orderStatusLabel(next, order.fulfilment).toLowerCase()}`, {
      description: `${order.customerName} sees this update instantly.`,
    })
  }

  const cancel = (order: Order) => {
    cancelOrder(order.id, 'Cancelled by the kitchen in this demo.')
    setConfirmCancel(false)
    toast.info(`${order.code} cancelled`, {
      description: order.source === 'live' ? 'The portion was returned to the offer.' : 'Seed order cancelled in demo state.',
    })
  }

  const exportOrders = () => {
    downloadCsv('gharse-kitchen-orders.csv', [
      ['Code', 'Customer', 'Dish', 'Quantity', 'Total', 'Status', 'Fulfilment', 'Day', 'Window', 'Source'],
      ...visible.map((order) => [
        order.code,
        order.customerName,
        order.dish,
        order.quantity,
        order.total,
        orderStatusLabel(order.status, order.fulfilment),
        order.fulfilment,
        order.day,
        order.time,
        order.source,
      ]),
    ])
    toast.success('Orders exported', { description: `${visible.length} rows in the current view.` })
  }

  const openOrder = (order: Order) => {
    setSelectedId(order.id)
    setConfirmCancel(false)
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow="Kitchen orders"
        title="Every reservation, one queue"
        subtitle="Advance a reservation and the customer timeline updates in the same breath. Cancel honestly when something goes wrong — portions return to the offer in this demo."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={exportOrders}
              icon={<Download className="size-3.5" />}
            >
              Export CSV
            </Button>
            <Button
              size="sm"
              onClick={() => setFilter('confirmed')}
              icon={<ClipboardList className="size-3.5" />}
              iconRight={<ArrowRight className="size-3.5" />}
            >
              New queue
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Open orders"
          value={activeOrders.length}
          icon={<ShoppingBag className="size-[18px]" />}
          tone="coral"
          note={`${activeOrders.filter((order) => order.status === 'confirmed').length} awaiting acceptance`}
        />
        <MetricCard
          label="Delivered today"
          value={deliveredToday.length}
          icon={<CheckCircle2 className="size-[18px]" />}
          tone="sage"
          note={`${inr(deliveredRevenue)} from today's hand-offs`}
        />
        <MetricCard
          label="Open order value"
          value={inr(openRevenue)}
          icon={<IndianRupee className="size-[18px]" />}
          tone="mango"
          note={`${plural(activeOrders.reduce((sum, order) => sum + order.quantity, 0), 'portion')} in the kitchen`}
        />
        <MetricCard
          label="Cancelled"
          value={counts.cancelled}
          icon={<XCircle className="size-[18px]" />}
          tone="berry"
          note="No payment was taken on any cancelled demo order"
        />
      </div>

      <SellerSection bodyClassName="p-0 sm:p-0">
        <div className="border-b border-line-soft p-3 sm:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search order code, customer, dish or address"
                aria-label="Search orders"
                className="input-base h-10 py-2 pl-9 text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-ink-faint sm:inline-flex">
                <Timer className="size-3" /> Live queue
              </span>
              <button
                onClick={exportOrders}
                className="press inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-paper px-3 text-[10px] font-bold text-ink transition hover:border-brown/30"
              >
                <Download className="size-3" /> CSV
              </button>
            </div>
          </div>

          <div className="hide-scrollbar mt-2.5 flex items-center gap-1 overflow-x-auto">
            {filters.map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
                className={cn(
                  'press inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold transition',
                  filter === item.id
                    ? 'bg-ink text-cream-50'
                    : 'border border-line bg-paper text-ink-muted hover:border-brown/30 hover:text-ink',
                )}
              >
                {item.label}
                <span
                  className={cn(
                    'rounded-full px-1.5 text-[8px]',
                    filter === item.id ? 'bg-cream-50/20 text-cream-50' : 'bg-cream-100 text-ink-faint',
                  )}
                >
                  {counts[item.id]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="p-4">
            <EmptyState
              compact
              title="No orders in this view"
              description="Try another status, clear the search, or wait for the next reservation."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilter('all')
                    setQuery('')
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line-soft bg-cream-50/70 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                    <th className="px-4 py-2.5">Order</th>
                    <th className="px-2 py-2.5">Customer</th>
                    <th className="px-2 py-2.5">Meal</th>
                    <th className="px-2 py-2.5">Window</th>
                    <th className="px-2 py-2.5">Value</th>
                    <th className="px-2 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {visible.map((order) => {
                    const action = sellerActionLabel(order)
                    return (
                      <tr
                        key={order.id}
                        onClick={() => openOrder(order)}
                        className="cursor-pointer transition hover:bg-cream-50/70"
                      >
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={order.image}
                              alt={order.dish}
                              className="size-9 rounded-xl object-cover"
                            />
                            <div className="min-w-0">
                              <p className="text-[10.5px] font-bold text-ink">{order.code}</p>
                              <p className="flex items-center gap-1 text-[8.5px] text-ink-faint">
                                {order.source === 'live' ? (
                                  <span className="rounded-full bg-coral-100 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.06em] text-coral-700">
                                    New
                                  </span>
                                ) : null}
                                {order.createdAt}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-2 py-2.5">
                          <div className="flex items-center gap-2">
                            <PersonAvatar name={order.customerName} tone="sage" size="xs" />
                            <span className="text-[10.5px] font-semibold text-ink">{order.customerName}</span>
                          </div>
                        </td>
                        <td className="px-2 py-2.5">
                          <p className="text-[10.5px] font-semibold text-ink">{order.dish}</p>
                          <p className="text-[8.5px] text-ink-faint">{order.quantity} portion{order.quantity > 1 ? 's' : ''}</p>
                        </td>
                        <td className="px-2 py-2.5">
                          <p className="text-[10px] font-semibold text-ink">{order.day}</p>
                          <p className="text-[8.5px] text-ink-faint">{order.time}</p>
                        </td>
                        <td className="px-2 py-2.5 text-[10.5px] font-bold text-ink">{inr(order.total)}</td>
                        <td className="px-2 py-2.5">
                          <StatusBadge status={order.status} fulfilment={order.fulfilment} />
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          {action ? (
                            <button
                              onClick={(event) => {
                                event.stopPropagation()
                                advance(order)
                              }}
                              className="press rounded-full border border-line bg-paper px-2.5 py-1.5 text-[8.5px] font-bold uppercase tracking-[0.06em] text-ink transition hover:border-coral/50 hover:bg-coral-50"
                            >
                              {action}
                            </button>
                          ) : (
                            <span className="text-[8.5px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                              View
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-line-soft md:hidden">
              {visible.map((order) => {
                const action = sellerActionLabel(order)
                return (
                  <div key={order.id} className="p-3">
                    <button onClick={() => openOrder(order)} className="flex w-full items-start gap-2.5 text-left">
                      <img src={order.image} alt={order.dish} className="size-11 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-[11px] font-bold text-ink">{order.code}</p>
                          <span className="text-[9px] text-ink-faint">· {order.customerName}</span>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-ink-muted">
                          {order.quantity} × {order.dish} · {inr(order.total)}
                        </p>
                        <p className="text-[9px] text-ink-faint">
                          {order.day} · {order.time}
                        </p>
                        <div className="mt-1">
                          <StatusBadge status={order.status} fulfilment={order.fulfilment} />
                        </div>
                      </div>
                    </button>
                    {action ? (
                      <button
                        onClick={() => advance(order)}
                        className="press mt-2 w-full rounded-full border border-line bg-paper py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-ink transition hover:border-coral/50"
                      >
                        {action}
                      </button>
                    ) : null}
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft bg-cream-50/60 px-4 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-[9px] text-ink-muted">
                <Clock3 className="size-3" /> Showing {visible.length} of {sellerOrders.length} kitchen orders
              </span>
              <span className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                Updates sync to customer tracking
              </span>
            </div>
          </>
        )}
      </SellerSection>

      <Modal
        open={selected !== null}
        onClose={() => {
          setSelectedId(null)
          setConfirmCancel(false)
        }}
        title={selected ? `${selected.code} · ${selected.dish}` : 'Order'}
        description={
          selected
            ? `${selected.customerName} · ${selected.quantity} portion${selected.quantity > 1 ? 's' : ''} · ${inr(selected.total)}`
            : undefined
        }
        size="lg"
        footer={
          selected ? (
            <>
              {!confirmCancel ? (
                <Button
                  variant="ghost"
                  onClick={() => setConfirmCancel(true)}
                  className="text-berry-600 hover:bg-berry-50"
                  icon={<XCircle className="size-4" />}
                >
                  Cancel order
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => cancel(selected)}
                  className="border-berry-200 bg-berry-50 text-berry-600 hover:bg-berry-100"
                  icon={<XCircle className="size-4" />}
                >
                  Confirm cancel
                </Button>
              )}
              {nextOrderStatus(selected) ? (
                <Button
                  onClick={() => advance(selected)}
                  icon={<ArrowRight className="size-4" />}
                >
                  {sellerActionLabel(selected)}
                </Button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                  <CheckCircle2 className="size-3.5" /> Order complete
                </span>
              )}
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-3 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selected.status} fulfilment={selected.fulfilment} />
              <Badge tone={selected.fulfilment === 'pickup' ? 'peach' : 'sage'}>
                {selected.fulfilment === 'pickup' ? 'Kitchen pickup' : 'Home delivery'}
              </Badge>
              {selected.source === 'live' ? <Badge tone="coral">New demo reservation</Badge> : null}
              {selected.partner ? (
                <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-ink-faint">
                  <Bike className="size-3" /> {selected.partner}
                </span>
              ) : null}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-cream-50/70 p-3">
                <p className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                  <UserRound className="size-3" /> Customer
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <PersonAvatar name={selected.customerName} tone="sage" size="sm" />
                  <div>
                    <p className="text-[11px] font-bold text-ink">{selected.customerName}</p>
                    <p className="text-[9px] text-ink-muted">Demo customer · local profile</p>
                  </div>
                </div>
                <p className="mt-2 flex items-start gap-1 text-[9px] leading-relaxed text-ink-muted">
                  <MapPin className="mt-0.5 size-3 shrink-0 text-ink-faint" />
                  {selected.fulfilment === 'pickup' ? `${selected.chefName} · ${selected.chefName === "Maa's Rasoi" ? 'Indiranagar kitchen' : 'home kitchen'}` : selected.address}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[9px] text-ink-faint">
                  <Phone className="size-3" /> Phone hidden in the demo
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-cream-50/70 p-3">
                <p className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                  <Truck className="size-3" /> Hand-off
                </p>
                <p className="mt-1.5 text-[11px] font-bold text-ink">
                  {selected.day} · {selected.time}
                </p>
                <p className="text-[9px] text-ink-muted">
                  {selected.quantity} × {selected.dish} at {inr(selected.unitPrice)}
                </p>
                <div className="mt-2 flex items-center justify-between border-t border-line-soft pt-2">
                  <span className="text-[9px] font-semibold text-ink-muted">Order total</span>
                  <span className="text-[14px] font-bold text-ink">{inr(selected.total)}</span>
                </div>
                <p className="mt-1 text-[8.5px] text-ink-faint">No payment processed in this demo.</p>
              </div>
            </div>

            {selected.notes ? (
              <div className="rounded-2xl border border-mango-300/60 bg-mango-50/70 p-3">
                <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-mango-600">Customer note</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-brown">“{selected.notes}”</p>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-paper p-3">
                <p className="field-label">Update timeline</p>
                <OrderTimeline order={selected} compact />
              </div>
              <div className="space-y-2">
                <div className="rounded-2xl border border-line bg-paper p-3">
                  <p className="field-label">Status history</p>
                  <div className="space-y-1.5">
                    {selected.statusHistory.map((event, index) => (
                      <div
                        key={`${event.status}-${index}`}
                        className="flex items-center justify-between gap-2 rounded-xl bg-cream-50/70 px-2.5 py-1.5"
                      >
                        <span className="text-[9.5px] font-semibold text-ink">
                          {orderStatusLabel(event.status, selected.fulfilment)}
                        </span>
                        <span className="text-[8.5px] text-ink-faint">{event.at}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {confirmCancel ? (
                  <div className="rounded-2xl border border-berry-200 bg-berry-50 p-3">
                    <p className="text-[10.5px] font-bold text-berry-600">Cancel this reservation?</p>
                    <p className="mt-0.5 text-[9px] leading-relaxed text-berry-600/80">
                      The customer will see a cancelled status. For new demo orders, the portion is
                      returned to the offer and the batch suggestion adjusts.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
