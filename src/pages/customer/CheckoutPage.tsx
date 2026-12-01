import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Bike,
  CheckCircle2,
  ChefHat,
  Clock3,
  Info,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react'
import type { Fulfilment } from '../../types'
import { CustomerAppBar } from '../../components/shared/CustomerAppBar'
import { ChefAvatar } from '../../components/shared/Avatar'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { EmptyState } from '../../components/shared/EmptyState'
import { Field, Stepper, TextArea } from '../../components/shared/Form'
import { Rating } from '../../components/shared/Misc'
import { EstimateNote } from '../../components/shared/Misc'
import { ScribbleUnderline } from '../../components/shared/Doodle'
import { BowlArt } from '../../components/shared/Illustrations'
import { chefById } from '../../data/mockChefs'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { cn, inr } from '../../utils/cn'

const nextSteps = [
  {
    icon: ChefHat,
    title: 'The chef confirms',
    body: 'Your portion is added to the kitchen batch. The chef accepts before cooking.',
  },
  {
    icon: Clock3,
    title: 'Cooked fresh',
    body: 'Everything is made on the day, in one small batch. No freezer shortcuts.',
  },
  {
    icon: PackageCheck,
    title: 'Tracked to you',
    body: 'Follow each step in Orders. Delivery tracking is simulated in this demo.',
  },
]

export function CheckoutPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const offerId = params.get('offer') ?? ''
  const offers = useGharSeStore((state) => state.offers)
  const circles = useGharSeStore((state) => state.circles)
  const customer = useGharSeStore((state) => state.customer)
  const placeOrder = useGharSeStore((state) => state.placeOrder)
  const offer = offers.find((item) => item.id === offerId)
  const chef = offer ? chefById(offer.chefId) : undefined
  const defaultAddress =
    customer.addresses.find((address) => address.isDefault) ?? customer.addresses[0]
  const [quantity, setQuantity] = useState(1)
  const [fulfilment, setFulfilment] = useState<Fulfilment>(
    offer?.fulfilment.includes('delivery') ? 'delivery' : 'pickup',
  )
  const [addressId, setAddressId] = useState(defaultAddress?.id ?? '')
  const [notes, setNotes] = useState('')
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState('')

  const circle = useMemo(
    () => circles.find((item) => item.id === offer?.circleId),
    [circles, offer?.circleId],
  )

  if (!offer) {
    return (
      <div>
        <CustomerAppBar title="Reserve a portion" backTo="/customer/chefs" />
        <div className="px-5 pt-6">
          <EmptyState
            title="That offer is no longer live"
            description="Batches sell out or close quickly. Browse the current chef offers to find another portion."
            illustration={<BowlArt />}
            action={
              <Button onClick={() => navigate('/customer/chefs')} icon={<ChefHat className="size-4" />}>
                Browse kitchens
              </Button>
            }
          />
        </div>
      </div>
    )
  }

  const soldOut = offer.portions === 0
  const maxQuantity = Math.max(1, Math.min(offer.portions, 12))
  const selectedAddress =
    customer.addresses.find((address) => address.id === addressId) ?? defaultAddress
  const itemTotal = offer.price * quantity
  const deliveryFee = 0
  const platformFee = 0
  const total = itemTotal + deliveryFee + platformFee

  const submit = () => {
    if (!selectedAddress) {
      setError('Add a delivery address before reserving.')
      return
    }
    if (soldOut) {
      setError('This batch has sold out.')
      return
    }
    setError('')
    setPlacing(true)
    try {
      const order = placeOrder({
        offerId: offer.id,
        quantity,
        fulfilment,
        address: selectedAddress.line,
        notes: notes.trim(),
      })
      toast.success('Portion reserved', {
        description: `${order.code} · ${quantity} × ${offer.dish}. No payment was charged.`,
      })
      navigate(`/customer/orders/${order.id}`)
    } catch {
      setError('We could not reserve that portion. Please try again.')
      setPlacing(false)
    }
  }

  return (
    <div className="pb-8">
      <CustomerAppBar
        title="Reserve a portion"
        subtitle="Step 5 of 6 · No payment charged"
        backTo={`/customer/chefs?dish=${encodeURIComponent(offer.dish)}`}
      />

      <div className="px-5 pt-4">
        <div className="flex items-center gap-2">
          <span className="stamp">
            <ShoppingBag className="size-3" /> Checkout
          </span>
          <span className="font-hand text-[15px] text-brown/60">a reservation, not a payment</span>
        </div>

        <h1 className="mt-3 font-display text-[30px] leading-[1.02] tracking-[-0.025em] text-ink">
          Reserve your <span className="relative inline-block italic">portion
            <ScribbleUnderline className="absolute -bottom-2 left-0 h-2.5 w-full text-coral/80" />
          </span>
        </h1>

        <div className="mt-4 overflow-hidden rounded-[26px] border border-line bg-paper shadow-card">
          <div className="relative h-36 overflow-hidden">
            <img src={offer.image} alt={offer.dish} className="size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent" />
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-paper/92 px-2.5 py-1 text-[9px] font-bold text-ink shadow-sm backdrop-blur">
                <Clock3 className="size-3 text-coral-600" /> {offer.day}, {offer.time}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-ink/70 px-2.5 py-1 text-[9px] font-semibold text-cream-50 backdrop-blur">
                <MapPin className="size-2.5" /> {offer.distanceKm} km
              </span>
            </div>
          </div>
          <div className="p-3.5">
            <div className="flex items-center gap-2.5">
              {chef ? (
                <ChefAvatar
                  variant={chef.avatarVariant}
                  tone={chef.avatarTone}
                  size={38}
                  name={chef.name}
                  showVerified={chef.verified}
                />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold text-ink">{offer.chefName}</p>
                <p className="text-[10px] text-ink-faint">{chef?.tagline}</p>
              </div>
              <Rating value={offer.rating} count={offer.reviewCount} />
            </div>
            <h2 className="mt-3 font-display text-[22px] leading-tight text-ink">{offer.dish}</h2>
            <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{offer.description}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone="coral">{offer.portions} portions left</Badge>
              <Badge tone="sage">{offer.cuisine}</Badge>
              {offer.kind === 'drop' ? <Badge tone="mango">Food drop</Badge> : null}
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-2xl border border-sage-200 bg-sage-50/70 p-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-sage-700" />
            <div>
              <p className="text-[11px] font-bold text-sage-700">No payment is processed</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-sage-700/80">
                Checkout is simulated. Reserving adds your portion to the chef&apos;s batch and
                unlocks tracking. You would normally confirm a small pre-payment here.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <section className="surface p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="eyebrow text-brown/60">Your portion</p>
                <p className="mt-1 text-[12px] font-semibold text-ink">
                  {inr(offer.price)} <span className="text-[10px] font-medium text-ink-faint">/ portion</span>
                </p>
              </div>
              <Stepper
                value={quantity}
                min={1}
                max={maxQuantity}
                onChange={(value) => setQuantity(value)}
              />
            </div>
            <div className="mt-3 border-t border-line-soft pt-3">
              <p className="field-label">
                {offer.fulfilment.includes('delivery') ? 'How would you like it?' : 'Pickup only'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'delivery' as Fulfilment, label: 'Home delivery', icon: Bike, note: 'GharSe rider' },
                    { id: 'pickup' as Fulfilment, label: 'Pickup', icon: Store, note: 'From the kitchen' },
                  ] as const
                ).map((option) => {
                  const Icon = option.icon
                  const disabled = !offer.fulfilment.includes(option.id)
                  const active = fulfilment === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setFulfilment(option.id)}
                      className={cn(
                        'rounded-2xl border p-2.5 text-left transition',
                        active
                          ? 'border-coral-300 bg-coral-50/70'
                          : 'border-line bg-cream-50/60 hover:border-brown/25',
                        disabled && 'cursor-not-allowed opacity-40',
                      )}
                    >
                      <Icon className={cn('size-4', active ? 'text-coral-700' : 'text-ink-muted')} />
                      <p className="mt-1.5 text-[11px] font-bold text-ink">{option.label}</p>
                      <p className="text-[9px] text-ink-faint">
                        {disabled ? 'Not offered' : option.note}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          <section className="surface p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="eyebrow flex items-center gap-1.5 text-brown/60">
                <MapPin className="size-3" /> {fulfilment === 'pickup' ? 'Pickup from' : 'Deliver to'}
              </p>
              <Link
                to="/customer/profile"
                className="text-[9px] font-bold uppercase tracking-[0.1em] text-coral-700"
              >
                Manage
              </Link>
            </div>
            {customer.addresses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line-strong p-3 text-center text-[11px] text-ink-muted">
                No saved address. Add one in your profile.
              </div>
            ) : (
              <div className="space-y-2">
                {customer.addresses.map((address) => {
                  const active = address.id === addressId
                  return (
                    <button
                      key={address.id}
                      type="button"
                      onClick={() => setAddressId(address.id)}
                      className={cn(
                        'flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition',
                        active
                          ? 'border-coral-300 bg-coral-50/60'
                          : 'border-line bg-cream-50/50 hover:border-brown/25',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
                          active ? 'border-coral bg-coral text-ink' : 'border-line-strong bg-paper',
                        )}
                      >
                        {active ? <CheckCircle2 className="size-3" /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-ink">{address.label}</span>
                          {address.isDefault ? <Badge tone="sage" className="px-1.5 py-0 text-[8px]">Default</Badge> : null}
                        </span>
                        <span className="mt-0.5 block text-[10px] leading-relaxed text-ink-muted">
                          {fulfilment === 'pickup'
                            ? `${offer.chefName} · ${chef?.area ?? selectedAddress?.area} home kitchen`
                            : address.line}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
            {circle ? (
              <Link
                to={`/customer/circles?circle=${circle.id}`}
                className="mt-2 flex items-center gap-1.5 rounded-xl bg-mango-50 px-2.5 py-1.5 text-[9.5px] font-semibold text-mango-600"
              >
                <Sparkles className="size-3" /> Part of the {circle.dish} circle ·{' '}
                {circle.estimatedRequests} cravings nearby
              </Link>
            ) : null}
          </section>

          <section className="surface p-4">
            <Field
              label="Note for the chef"
              hint="Spice level, allergies, extra achar — anything that helps."
              htmlFor="checkout-notes"
            >
              <TextArea
                id="checkout-notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="e.g. Less chilli, extra achar please."
                maxLength={180}
              />
            </Field>
          </section>

          <section className="surface p-4">
            <p className="eyebrow mb-3 text-brown/60">Bill estimate</p>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">
                  {quantity} × {offer.dish}
                </span>
                <span className="font-semibold text-ink">{inr(itemTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Home delivery</span>
                <span className="font-semibold text-sage-700">{deliveryFee === 0 ? 'Free' : inr(deliveryFee)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Platform fee</span>
                <span className="font-semibold text-sage-700">{platformFee === 0 ? 'Waived' : inr(platformFee)}</span>
              </div>
              <div className="mt-2 flex items-end justify-between border-t border-line-soft pt-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-faint">Total</p>
                  <p className="text-[9px] text-ink-faint">Not charged in this demo</p>
                </div>
                <p className="font-sans text-[26px] font-bold leading-none tracking-tight text-ink">
                  {inr(total)}
                </p>
              </div>
            </div>
          </section>
        </div>

        {error ? (
          <p className="mt-3 rounded-xl border border-coral-200 bg-coral-50 px-3 py-2 text-[11px] font-medium text-coral-700" role="alert">
            {error}
          </p>
        ) : null}

        <Button
          fullWidth
          size="lg"
          className="mt-4"
          loading={placing}
          disabled={soldOut}
          onClick={submit}
          icon={!placing ? <CheckCircle2 className="size-4" /> : undefined}
          iconRight={!placing ? <ArrowRight className="size-4" /> : undefined}
        >
          {soldOut ? 'Sold out' : placing ? 'Reserving…' : `Reserve for ${inr(total)}`}
        </Button>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[9px] leading-relaxed text-ink-faint">
          <Info className="size-3" /> Demo checkout · no money moves, no card is captured.
        </p>

        <div className="mt-6">
          <p className="eyebrow mb-2">What happens next</p>
          <div className="space-y-2">
            {nextSteps.map((step, index) => {
              const Icon = step.icon
              return (
                <div key={step.title} className="flex items-start gap-2.5 rounded-2xl border border-line bg-paper/70 p-3">
                  <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-cream-100 text-brown">
                    <Icon className="size-4" />
                    <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-ink text-[8px] font-bold text-cream-50">
                      {index + 1}
                    </span>
                  </span>
                  <div>
                    <p className="text-[11px] font-bold text-ink">{step.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-ink-muted">{step.body}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <EstimateNote className="mt-4">
          Portions are held from {offer.chefName}&apos;s live batch. If the chef cannot cook, no
          payment is taken and you will be notified in Orders.
        </EstimateNote>
      </div>
    </div>
  )
}
