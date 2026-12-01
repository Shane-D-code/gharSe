import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Bike,
  ChefHat,
  Clock3,
  HelpCircle,
  Info,
  MapPin,
  MessageSquareText,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  XCircle,
} from 'lucide-react'
import { CustomerAppBar } from '../../components/shared/CustomerAppBar'
import { ChefAvatar } from '../../components/shared/Avatar'
import { Badge, StatusBadge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { EmptyState } from '../../components/shared/EmptyState'
import { Modal } from '../../components/shared/Modal'
import { Rating } from '../../components/shared/Misc'
import { OrderTimeline } from '../../components/customer/OrderTimeline'
import { ChefProfileModal } from '../../components/customer/ChefProfileModal'
import { BowlArt } from '../../components/shared/Illustrations'
import { chefById } from '../../data/mockChefs'
import { useShallow } from 'zustand/react/shallow'
import { useGharSeStore, selectCustomerOrders } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import {
  integrations,
  simulatedTrackingNote,
} from '../../services/integrations'
import { cn, inr } from '../../utils/cn'
import { nextOrderStatus, orderStatusLabel } from '../../utils/orders'

const statusCopy: Record<
  string,
  { headline: string; body: string; eta?: string; icon: typeof ChefHat }
> = {
  confirmed: {
    headline: 'The kitchen has your request',
    body: 'Your portion is reserved. The chef will accept the batch and start cooking at the scheduled time.',
    icon: ShoppingBag,
  },
  preparing: {
    headline: 'Cooked fresh, right now',
    body: 'The batch is on the stove in the home kitchen. Your meal is being made after your reservation.',
    eta: '~35 min',
    icon: ChefHat,
  },
  ready: {
    headline: 'Packed and resting',
    body: 'Your meal is portioned, sealed and waiting for the rider or your pickup.',
    eta: '~20 min',
    icon: PackageCheck,
  },
  out_for_delivery: {
    headline: 'On the way to you',
    body: 'A GharSe rider has picked up your meal. This rider feed is simulated in the demo.',
    eta: '~10 min',
    icon: Bike,
  },
  delivered: {
    headline: 'Delivered. Enjoy your meal.',
    body: 'Your portion reached you. Your taste memory has been gently updated.',
    icon: PackageCheck,
  },
  cancelled: {
    headline: 'Reservation cancelled',
    body: 'No payment was processed and the portion was returned to the batch.',
    icon: XCircle,
  },
}

export function OrderDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const orders = useGharSeStore(useShallow(selectCustomerOrders))
  const offers = useGharSeStore((state) => state.offers)
  const circles = useGharSeStore((state) => state.circles)
  const updateOrderStatus = useGharSeStore((state) => state.updateOrderStatus)
  const cancelOrder = useGharSeStore((state) => state.cancelOrder)
  const [trackingOpen, setTrackingOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [chefOpen, setChefOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)

  const order = orders.find((item) => item.id === id || item.code === id)

  if (!order) {
    return (
      <div>
        <CustomerAppBar title="Order not found" backTo="/customer/orders" />
        <div className="px-5 pt-6">
          <EmptyState
            title="We could not find that order"
            description="It may have been cleared when the demo was reset. Your other reservations are safe."
            illustration={<BowlArt />}
            action={
              <Button onClick={() => navigate('/customer/orders')} icon={<ShoppingBag className="size-4" />}>
                Back to orders
              </Button>
            }
          />
        </div>
      </div>
    )
  }

  const chef = chefById(order.chefId)
  const circle = circles.find((item) => item.id === order.circleId)
  const meta = statusCopy[order.status] ?? statusCopy.confirmed
  const MetaIcon = meta.icon
  const next = nextOrderStatus(order)
  const canCancel = order.status === 'confirmed' || order.status === 'preparing'
  const canTrack = order.status !== 'cancelled' && order.status !== 'delivered'
  const offer = offers.find((item) => item.id === order.offerId)

  const demoLabel =
    next === 'preparing'
      ? 'Demo: chef starts cooking'
      : next === 'ready'
        ? 'Demo: mark almost ready'
        : next === 'out_for_delivery'
          ? 'Demo: send for delivery'
          : next === 'delivered'
            ? order.fulfilment === 'pickup'
              ? 'Demo: mark collected'
              : 'Demo: mark delivered'
            : null

  const advance = () => {
    if (!next) return
    updateOrderStatus(order.id, next)
    toast.success(`Demo status updated · ${orderStatusLabel(next, order.fulfilment)}`, {
      description: 'In production this would come from the kitchen or delivery partner.',
    })
  }

  const confirmCancel = () => {
    cancelOrder(order.id, 'Cancelled by the customer in this demo.')
    setCancelOpen(false)
    toast.info('Reservation cancelled', {
      description: 'No payment was processed. The portion is back in the batch.',
    })
  }

  const reorder = () => {
    const matching =
      offers.find((item) => item.id === order.offerId && item.portions > 0) ??
      offers.find((item) => item.dish.toLowerCase().includes(order.dish.toLowerCase().split(' ')[0]) && item.portions > 0)
    if (matching) {
      navigate(`/customer/checkout?offer=${matching.id}`)
      return
    }
    toast.info('No live batch for that dish', {
      description: 'We’ll show you nearby kitchens cooking something similar.',
    })
    navigate(`/customer/chefs?dish=${encodeURIComponent(order.dish)}`)
  }

  const trackingAdapter = integrations.find((item) => item.id === 'gharse-delivery')
  const statusAdapter = integrations.find((item) => item.id === 'gharse-order-status')
  const swiggy = integrations.find((item) => item.id === 'swiggy-mcp')

  return (
    <div className="pb-8">
      <CustomerAppBar
        title={order.code}
        subtitle={canTrack ? 'Live batch · simulated updates' : 'Order details'}
        backTo="/customer/orders"
        showBell
      />

      <div className="px-5 pt-4">
        <div className="relative overflow-hidden rounded-[28px] border border-line bg-ink shadow-card">
          <img src={order.image} alt={order.dish} className="absolute inset-0 size-full object-cover opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/10" />
          <div className="relative p-4 pb-4 text-cream-50">
            <div className="flex items-start justify-between gap-2">
              <StatusBadge status={order.status} fulfilment={order.fulfilment} className="border-paper/20 bg-paper/95" />
              {meta.eta ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-paper/20 bg-ink/40 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-cream-50 backdrop-blur">
                  <Clock3 className="size-3" /> {meta.eta}
                </span>
              ) : null}
            </div>
            <div className="mt-6 flex items-end gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-paper/25 bg-ink/50 backdrop-blur">
                <MetaIcon className="size-5" />
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-[26px] leading-tight text-cream-50">
                  {meta.headline}
                </h1>
                <p className="mt-1 text-[10.5px] leading-relaxed text-cream-50/75">{meta.body}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-paper/15 pt-3">
              <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-cream-50/85">
                <ChefHat className="size-3" /> {order.chefName}
              </span>
              <span className="text-cream-50/35">·</span>
              <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-cream-50/85">
                <Clock3 className="size-3" /> {order.day}, {order.time}
              </span>
              <span className="text-cream-50/35">·</span>
              <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-cream-50/85">
                <MapPin className="size-3" /> {order.fulfilment === 'delivery' ? 'Home delivery' : 'Pickup'}
              </span>
            </div>
          </div>
        </div>

        {canTrack ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="md"
              onClick={() => setTrackingOpen(true)}
              icon={<Truck className="size-4" />}
            >
              Track delivery
            </Button>
            <Button
              variant="ghost"
              size="md"
              className="border border-line bg-paper"
              onClick={() => setChatOpen(true)}
              icon={<MessageSquareText className="size-4" />}
            >
              Message chef
            </Button>
          </div>
        ) : null}

        <section className="mt-4 surface p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="eyebrow text-brown/60">The journey</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-mango-50 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-mango-600">
              <Info className="size-2.5" /> Simulated updates
            </span>
          </div>
          <OrderTimeline order={order} />
          {canTrack ? (
            <div className="mt-2 flex items-start gap-2 rounded-xl bg-cream-50 p-2.5">
              <Info className="mt-0.5 size-3.5 shrink-0 text-ink-faint" />
              <div className="min-w-0 flex-1">
                <p className="text-[9.5px] leading-relaxed text-ink-muted">{simulatedTrackingNote}</p>
                {demoLabel && next ? (
                  <button
                    onClick={advance}
                    className="press mt-2 inline-flex items-center gap-1 rounded-full border border-dashed border-brown/35 bg-paper px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-brown transition hover:border-coral/60 hover:text-coral-700"
                  >
                    <Sparkles className="size-2.5" /> {demoLabel}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </section>

        <section className="mt-3 surface p-4">
          <p className="eyebrow mb-3 text-brown/60">Your batch</p>
          <div className="flex items-start gap-3">
            <img src={order.image} alt={order.dish} className="size-16 shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-[19px] leading-tight text-ink">{order.dish}</p>
              <p className="mt-0.5 text-[10px] text-ink-muted">
                {order.quantity} portion{order.quantity > 1 ? 's' : ''} · {inr(order.unitPrice)} each
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                <Badge tone="neutral">{order.code}</Badge>
                {circle ? <Badge tone="mango">{circle.dish} circle</Badge> : null}
              </div>
            </div>
            <p className="shrink-0 font-sans text-[18px] font-bold text-ink">{inr(order.total)}</p>
          </div>

          <div className="mt-3 space-y-1.5 border-t border-line-soft pt-3 text-[10.5px]">
            <div className="flex items-start justify-between gap-4">
              <span className="text-ink-muted">Placed</span>
              <span className="text-right font-semibold text-ink">{order.createdAt}</span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-ink-muted">{order.fulfilment === 'delivery' ? 'Deliver to' : 'Pickup from'}</span>
              <span className="max-w-[62%] text-right font-semibold leading-relaxed text-ink">
                {order.fulfilment === 'delivery'
                  ? order.address
                  : `${order.chefName} · ${chef?.area ?? 'Indiranagar'}`}
              </span>
            </div>
            {order.notes ? (
              <div className="flex items-start justify-between gap-4">
                <span className="text-ink-muted">Note to chef</span>
                <span className="max-w-[62%] text-right font-semibold italic leading-relaxed text-brown">
                  “{order.notes}”
                </span>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-4 border-t border-line-soft pt-2">
              <span className="text-ink-muted">Payment</span>
              <span className="inline-flex items-center gap-1 font-semibold text-sage-700">
                <ShieldCheck className="size-3" /> Not charged · demo
              </span>
            </div>
          </div>

          {order.status === 'delivered' ? (
            <div className="mt-3 rounded-xl border border-sage-200 bg-sage-50/70 p-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="size-3.5 text-sage-700" />
                <p className="text-[10px] font-semibold text-sage-700">
                  Taste memory updated: {order.dish} liked by you
                </p>
              </div>
            </div>
          ) : null}
        </section>

        <section className="mt-3 surface p-4">
          <div className="flex items-center gap-3">
            {chef ? (
              <ChefAvatar
                variant={chef.avatarVariant}
                tone={chef.avatarTone}
                size={44}
                name={chef.name}
                showVerified={chef.verified}
              />
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-bold text-ink">{order.chefName}</p>
              <p className="truncate text-[10px] text-ink-muted">{chef?.tagline}</p>
              {chef ? <Rating value={chef.rating} count={chef.reviewCount} className="mt-0.5" /> : null}
            </div>
            <Button variant="outline" size="sm" onClick={() => setChefOpen(true)} className="px-3">
              Kitchen
            </Button>
          </div>
          {circle ? (
            <Link
              to={`/customer/circles?circle=${circle.id}`}
              className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-mango-50 px-2.5 py-1.5 text-[9.5px] font-semibold text-mango-600"
            >
              <Sparkles className="size-3" /> {circle.estimatedRequests} neighbours wanted this ·{' '}
              {circle.confirmedReservations} confirmed
            </Link>
          ) : null}
        </section>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="md"
            onClick={reorder}
            icon={<RefreshCw className="size-4" />}
          >
            Order again
          </Button>
          <Button
            variant="ghost"
            size="md"
            className="border border-line bg-paper"
            onClick={() => setHelpOpen(true)}
            icon={<HelpCircle className="size-4" />}
          >
            Need help?
          </Button>
        </div>

        {canCancel ? (
          <button
            onClick={() => setCancelOpen(true)}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-berry-200 bg-berry-50 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-berry-600 transition hover:bg-berry-100"
          >
            <XCircle className="size-3.5" /> Cancel this reservation
          </button>
        ) : null}

        <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-dashed border-line-strong bg-paper/50 p-3">
          <ShieldCheck className="size-5 shrink-0 text-sage-600" />
          <p className="text-[10px] leading-relaxed text-ink-muted">
            {order.partner
              ? `${order.partner} is handling this delivery in the demo.`
              : 'Pickup orders are handed over directly by the home chef.'}{' '}
            No payment is processed anywhere in this journey.
          </p>
        </div>
      </div>

      <Modal
        open={trackingOpen}
        onClose={() => setTrackingOpen(false)}
        title="Delivery tracking"
        description="A clearly labelled simulation, not a live courier feed."
        footer={
          <Button onClick={() => setTrackingOpen(false)} icon={<ShieldCheck className="size-4" />}>
            Got it
          </Button>
        }
      >
        <div className="space-y-3 pb-1">
          <div className="rounded-2xl border border-line bg-cream-50 p-3.5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-ink text-cream-50">
                <Bike className="size-5" />
              </span>
              <div>
                <p className="text-[12px] font-bold text-ink">
                  {order.status === 'out_for_delivery' ? 'Rider on the way' : 'Rider assigned at dispatch'}
                </p>
                <p className="text-[10px] text-ink-muted">
                  {order.partner ?? 'GharSe rider (simulated)'}
                </p>
              </div>
              <span className="ml-auto rounded-full bg-mango-50 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.1em] text-mango-600">
                Simulated
              </span>
            </div>
            <div className="mt-3 space-y-1.5 text-[10.5px]">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Current status</span>
                <span className="font-semibold text-ink">
                  {orderStatusLabel(order.status, order.fulfilment)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">ETA</span>
                <span className="font-semibold text-ink">{meta.eta ?? 'After chef accepts'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Destination</span>
                <span className="max-w-[56%] text-right font-semibold text-ink">
                  {order.fulfilment === 'delivery' ? order.address : 'Pickup at kitchen'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-paper p-3.5">
            <p className="eyebrow mb-2">Connected services</p>
            <div className="space-y-2">
              {[trackingAdapter, statusAdapter, swiggy].filter(Boolean).map((adapter) => (
                <div key={adapter!.id} className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      'mt-1 size-2 shrink-0 rounded-full',
                      adapter!.status === 'simulated' ? 'bg-mango-400' : 'bg-ink-faint/50',
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-ink">{adapter!.label}</p>
                    <p className="text-[9.5px] leading-relaxed text-ink-muted">{adapter!.note}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-cream-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                    {adapter!.status === 'simulated' ? 'Simulated' : 'Not connected'}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[9.5px] leading-relaxed text-ink-faint">{simulatedTrackingNote}</p>
        </div>
      </Modal>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this reservation?"
        description="This is a demo — cancelling returns the portion to the batch and no money moves."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>
              Keep reservation
            </Button>
            <Button
              variant="sage"
              onClick={confirmCancel}
              icon={<XCircle className="size-4" />}
            >
              Yes, cancel
            </Button>
          </>
        }
      >
        <div className="rounded-2xl border border-berry-200 bg-berry-50 p-3.5 text-[11px] leading-relaxed text-berry-600">
          {order.chefName} may already have bought ingredients for this batch. In a real product,
          late-cancellation rules would apply here. This demo applies none.
        </div>
      </Modal>

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Need a hand?"
        description="Support is simulated in this prototype, but every option below works."
        footer={
          <Button variant="outline" onClick={() => setHelpOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-2 pb-1">
          {[
            {
              title: 'Reservation or timing',
              body: 'Check the live timeline first. Kitchen updates appear there in this demo.',
            },
            {
              title: 'Allergies or spice level',
              body: 'Use “Message chef” to open the demo chat and leave a note with your order.',
            },
            {
              title: 'Refunds',
              body: 'No payment is processed, so there is nothing to refund in this build.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-cream-50 p-3">
              <p className="text-[11px] font-bold text-ink">{item.title}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-ink-muted">{item.body}</p>
            </div>
          ))}
          <Link
            to="/customer/profile"
            className="flex items-center justify-between rounded-2xl border border-line bg-paper p-3 text-[11px] font-semibold text-ink transition hover:border-brown/25"
          >
            Open profile & help <ArrowRight className="size-3.5 text-ink-faint" />
          </Link>
        </div>
      </Modal>

      <Modal
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        title={`Message ${order.chefName}`}
        description="Demo chat. Messages stay on this device and no chef is actually notified."
        footer={
          <Button variant="outline" onClick={() => setChatOpen(false)}>
            Close chat
          </Button>
        }
      >
        <div className="space-y-2 pb-1">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-coral px-3 py-2 text-[11px] text-ink">
            {order.notes || 'Hi! Looking forward to the meal.'}
            <span className="mt-1 block text-right text-[8px] text-ink/50">You · now</span>
          </div>
          <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-cream-50 px-3 py-2 text-[11px] text-ink-soft">
            Namaste! I have noted this for your batch. I&apos;ll update the timeline as I cook.
            <span className="mt-1 block text-[8px] text-ink-faint">Automatic demo reply</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-mango-50 px-2.5 py-1.5 text-[9.5px] text-mango-600">
            <Info className="size-3" /> Chat is a simulation — no external messaging is connected.
          </div>
        </div>
      </Modal>

      {chef ? (
        <ChefProfileModal
          open={chefOpen}
          onClose={() => setChefOpen(false)}
          chefId={chef.id}
          offerId={offer?.id}
        />
      ) : null}
    </div>
  )
}
