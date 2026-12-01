import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChefHat,
  CircleDollarSign,
  Clock3,
  ImagePlus,
  Info,
  Layers3,
  MapPin,
  PackageCheck,
  Sparkles,
  Truck,
  UsersRound,
  Utensils,
} from 'lucide-react'
import type { DayLabel, Fulfilment, Offer } from '../../types'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { Button } from '../../components/shared/Button'
import { Badge } from '../../components/shared/Badge'
import { Field, Select, Stepper, TextArea, TextInput } from '../../components/shared/Form'
import { ProgressBar } from '../../components/shared/Misc'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { foodImages } from '../../data/images'
import { cn, inr } from '../../utils/cn'

const imageOptions = [
  { key: 'rajmaChawal', label: 'Rajma Chawal', src: foodImages.rajmaChawal },
  { key: 'rajmaBowl', label: 'Rajma bowl', src: foodImages.rajmaBowl },
  { key: 'paneerParatha', label: 'Paneer paratha', src: foodImages.paneerParatha },
  { key: 'alooParatha', label: 'Aloo paratha', src: foodImages.alooParatha },
  { key: 'choleBhature', label: 'Chole bhature', src: foodImages.choleBhature },
  { key: 'kadhiChawal', label: 'Kadhi chawal', src: foodImages.kadhiChawal },
  { key: 'dalBhat', label: 'Dal chawal', src: foodImages.dalBhat },
  { key: 'paneerMasala', label: 'Paneer masala', src: foodImages.paneerMasala },
  { key: 'fishCurry', label: 'Fish curry', src: foodImages.fishCurry },
  { key: 'eggBiryani', label: 'Egg biryani', src: foodImages.eggBiryani },
  { key: 'andhraMeal', label: 'Andhra meal', src: foodImages.andhraMeal },
] as const

const cuisines = ['North Indian', 'Punjabi', 'Home-style', 'Bengali', 'Gujarati', 'Hyderabadi', 'South Indian']
const days: DayLabel[] = ['Today', 'Tomorrow', 'This weekend']
const timeWindows: Record<DayLabel, string[]> = {
  Today: ['12:00 – 2:00 PM', '7:30 – 9:00 PM', '8:00 – 10:00 AM'],
  Tomorrow: ['12:00 – 2:00 PM', '12:30 – 2:00 PM', '7:30 – 9:00 PM', '8:00 – 10:00 AM'],
  'This weekend': ['12:00 – 2:00 PM', '1:00 – 3:00 PM', '8:00 – 10:00 AM'],
}

interface OfferForm {
  dish: string
  cuisine: string
  description: string
  price: number
  portions: number
  day: DayLabel
  time: string
  fulfilment: Fulfilment[]
  ingredients: string
  allergens: string
  imageKey: string
}

const blankForm: OfferForm = {
  dish: '',
  cuisine: 'North Indian',
  description: '',
  price: 110,
  portions: 12,
  day: 'Tomorrow',
  time: '12:00 – 2:00 PM',
  fulfilment: ['delivery', 'pickup'],
  ingredients: '',
  allergens: '',
  imageKey: 'rajmaChawal',
}

export function NewOfferPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const circles = useGharSeStore((state) => state.circles)
  const seller = useGharSeStore((state) => state.seller)
  const addOffer = useGharSeStore((state) => state.addOffer)
  const linkedCircle = useMemo(
    () => circles.find((circle) => circle.id === searchParams.get('circle')),
    [circles, searchParams],
  )
  const linkedDish = searchParams.get('dish') ?? ''
  const [form, setForm] = useState<OfferForm>(() => {
    if (linkedCircle) {
      return {
        ...blankForm,
        dish: linkedCircle.dish,
        cuisine: linkedCircle.cuisine,
        day: linkedCircle.day,
        time: linkedCircle.time === 'Lunch' ? '12:00 – 2:00 PM' : linkedCircle.time === 'Breakfast' ? '8:00 – 10:00 AM' : '7:30 – 9:00 PM',
        description: `A fresh home-style ${linkedCircle.dish.toLowerCase()} batch for ${linkedCircle.area}, cooked to the reservations we receive.`,
        imageKey:
          imageOptions.find((option) => linkedCircle.dish.toLowerCase().includes(option.label.split(' ')[0].toLowerCase()))
            ?.key ?? 'rajmaChawal',
      }
    }
    if (linkedDish) {
      return {
        ...blankForm,
        dish: linkedDish,
        description: `A fresh home-style ${linkedDish.toLowerCase()} batch from my kitchen, cooked to the reservations we receive.`,
        imageKey:
          imageOptions.find((option) => linkedDish.toLowerCase().includes(option.label.split(' ')[0].toLowerCase()))
            ?.key ?? 'rajmaChawal',
      }
    }
    return blankForm
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [createdOffer, setCreatedOffer] = useState<Offer | null>(null)
  const [publishing, setPublishing] = useState(false)

  const image = imageOptions.find((option) => option.key === form.imageKey) ?? imageOptions[0]
  const estimatedRevenue = form.price * form.portions
  const platformFee = Math.round(estimatedRevenue * 0.05)
  const payout = estimatedRevenue - platformFee

  const update = <Key extends keyof OfferForm>(key: Key, value: OfferForm[Key]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const toggleFulfilment = (value: Fulfilment) =>
    setForm((current) => {
      const has = current.fulfilment.includes(value)
      const next = has
        ? current.fulfilment.filter((item) => item !== value)
        : [...current.fulfilment, value]
      return { ...current, fulfilment: next.length === 0 ? current.fulfilment : next }
    })

  const submit = () => {
    const nextErrors: Record<string, string> = {}
    if (form.dish.trim().length < 2) nextErrors.dish = 'Give the dish a name neighbours will recognise.'
    if (form.description.trim().length < 24)
      nextErrors.description = 'Write at least a sentence so customers know what is in the box.'
    if (form.price < 40) nextErrors.price = 'Keep the price at ₹40 or more.'
    if (form.portions < 1) nextErrors.portions = 'Add at least one portion.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error('A few details need attention', {
        description: 'Check the highlighted fields and try again.',
      })
      return
    }

    setPublishing(true)
    const offer = addOffer({
      dish: form.dish.trim(),
      description: form.description.trim(),
      cuisine: form.cuisine,
      price: form.price,
      portions: form.portions,
      day: form.day,
      time: form.time,
      fulfilment: form.fulfilment,
      ingredients: form.ingredients
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      allergens: form.allergens
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      circleId: linkedCircle?.id,
      image: image.src,
      kind: linkedCircle ? 'drop' : 'daily',
    })
    setCreatedOffer(offer)
    setPublishing(false)
    toast.success('Offer is live for neighbours', {
      description: `${offer.dish} · ${inr(offer.price)} · ${offer.portions} portions`,
    })
  }

  if (createdOffer) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <SellerPageHeader
          eyebrow="Offer published"
          title="Your offer is on the table"
          subtitle="Nearby customers can now reserve a portion. You can watch the demand build before confirming a batch — nothing is charged in this demo."
        />
        <div className="overflow-hidden rounded-3xl border border-sage-200 bg-sage-50/70">
          <div className="relative p-5">
            <span className="tape -top-2 left-10" />
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sage-200 text-sage-700">
                <BadgeCheck className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[26px] leading-tight text-ink">{createdOffer.dish}</p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  {createdOffer.cuisine} · {createdOffer.day}, {createdOffer.time} ·{' '}
                  {createdOffer.portions} portions · {inr(createdOffer.price)} each
                </p>
                {linkedCircle ? (
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-sage-700">
                    <Sparkles className="size-3" /> Linked to {linkedCircle.dish} circle ·{' '}
                    {linkedCircle.estimatedRequests} interested neighbours
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {[
                { label: 'Portions', value: createdOffer.portions, icon: Layers3 },
                { label: 'Price / portion', value: inr(createdOffer.price), icon: CircleDollarSign },
                { label: 'Est. payout', value: inr(createdOffer.price * createdOffer.portions), icon: UsersRound },
              ].map((stat) => {
                const Icon = stat.icon
                return (
                  <div key={stat.label} className="rounded-2xl border border-line bg-paper p-3">
                    <Icon className="size-4 text-sage-700" />
                    <p className="mt-2 text-[20px] font-bold leading-none text-ink">{stat.value}</p>
                    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                      {stat.label}
                    </p>
                  </div>
                )
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() => navigate(`/customer/checkout?offer=${createdOffer.id}`)}
                icon={<UsersRound className="size-4" />}
                iconRight={<ArrowRight className="size-4" />}
              >
                See it as a customer
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/seller/batches')}
                icon={<Layers3 className="size-4" />}
              >
                Plan the batch
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setCreatedOffer(null)
                  setForm(blankForm)
                }}
                icon={<PlusIcon />}
              >
                Send another offer
              </Button>
            </div>
            <p className="mt-3 text-[9px] leading-relaxed text-ink-faint">
              This offer exists in local demo state. A real build would sync it to the customer app
              through the offer service. No payment is processed.
            </p>
          </div>
        </div>

        <SellerSection title="What happens next" subtitle="The offer is live, but the batch is still yours to confirm.">
          <div className="grid gap-2.5 sm:grid-cols-3">
            {[
              {
                title: '1 · Neighbours reserve',
                body: 'Each reservation reduces the remaining portions and is counted in the circle.',
                icon: UsersRound,
              },
              {
                title: '2 · Plan the cook',
                body: 'Batch Planner suggests a quantity from actual reservations. You can edit it.',
                icon: Layers3,
              },
              {
                title: '3 · Cook & hand off',
                body: 'Update status from accepted to delivered. Customers see every step.',
                icon: PackageCheck,
              },
            ].map((step) => {
              const Icon = step.icon
              return (
                <div key={step.title} className="rounded-2xl border border-line bg-cream-50/70 p-3">
                  <Icon className="size-4 text-coral-600" />
                  <p className="mt-2 text-[11px] font-bold text-ink">{step.title}</p>
                  <p className="mt-0.5 text-[9.5px] leading-relaxed text-ink-muted">{step.body}</p>
                </div>
              )
            })}
          </div>
        </SellerSection>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow="New offer"
        title={linkedCircle ? `Answer the ${linkedCircle.dish} craving` : 'Send a home-cooked offer'}
        subtitle="Publish a small batch to nearby customers. Portions are limited, ingredients are honest, and you confirm the final cook quantity separately."
        actions={
          <Link
            to="/seller/cravings"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold text-ink transition hover:border-brown/30"
          >
            <ArrowLeft className="size-3.5" /> Back to cravings
          </Link>
        }
      />

      {linkedCircle ? (
        <div className="flex flex-col gap-2 rounded-2xl border border-mango-300/60 bg-mango-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-mango-100 text-mango-600">
              <Sparkles className="size-4" />
            </span>
            <div>
              <p className="text-[11.5px] font-bold text-ink">
                Prefilled from the {linkedCircle.dish} demand circle
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-ink-muted">
                {linkedCircle.estimatedRequests} neighbours interested · {linkedCircle.confirmedReservations}{' '}
                portions reserved · {linkedCircle.area}
              </p>
            </div>
          </div>
          <Badge tone="mango" className="shrink-0 self-start sm:self-center">
            Estimate, not an order
          </Badge>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-4">
          <SellerSection
            title="The dish"
            subtitle="Say it plainly. Customers respond to specifics, not adjectives."
            action={<span className="stamp">Step 1 of 3</span>}
          >
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Dish name" required htmlFor="offer-dish" error={errors.dish}>
                  <TextInput
                    id="offer-dish"
                    value={form.dish}
                    onChange={(event) => update('dish', event.target.value)}
                    placeholder="e.g. Homestyle Rajma Chawal"
                  />
                </Field>
                <Field label="Cuisine" htmlFor="offer-cuisine">
                  <Select
                    id="offer-cuisine"
                    value={form.cuisine}
                    onChange={(event) => update('cuisine', event.target.value)}
                  >
                    {cuisines.map((cuisine) => (
                      <option key={cuisine} value={cuisine}>
                        {cuisine}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field
                label="What is in the box?"
                required
                htmlFor="offer-description"
                error={errors.description}
                hint={`${form.description.trim().length}/24 characters minimum`}
              >
                <TextArea
                  id="offer-description"
                  rows={3}
                  value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  placeholder="Slow-cooked rajma, jeera rice, a spoon of ghee and homemade achar."
                />
              </Field>

              <div>
                <p className="field-label">Food photo</p>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {imageOptions.map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => update('imageKey', option.key)}
                      aria-label={`Use photo of ${option.label}`}
                      aria-pressed={form.imageKey === option.key}
                      className={cn(
                        'group relative aspect-square overflow-hidden rounded-xl border-2 transition',
                        form.imageKey === option.key
                          ? 'border-coral shadow-[0_0_0_3px_rgba(244,119,85,0.15)]'
                          : 'border-transparent hover:border-line-strong',
                      )}
                    >
                      <img src={option.src} alt={option.label} className="size-full object-cover" />
                      {form.imageKey === option.key ? (
                        <span className="absolute inset-0 flex items-center justify-center bg-ink/25">
                          <span className="flex size-5 items-center justify-center rounded-full bg-coral text-ink">
                            <Check className="size-3" />
                          </span>
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 flex items-center gap-1 text-[9px] text-ink-faint">
                  <ImagePlus className="size-3" /> Demo photo library. Uploads are mocked in this build.
                </p>
              </div>
            </div>
          </SellerSection>

          <SellerSection
            title="Batch, price & hand-off"
            subtitle="A small batch protects quality. You can change the final cook quantity later."
            action={<span className="stamp">Step 2 of 3</span>}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Price per portion" required htmlFor="offer-price" error={errors.price}>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-ink-muted">
                    ₹
                  </span>
                  <TextInput
                    id="offer-price"
                    type="number"
                    min={40}
                    max={900}
                    value={form.price}
                    onChange={(event) => update('price', Math.max(0, Number(event.target.value)))}
                    className="pl-8"
                  />
                </div>
              </Field>
              <Field label="Portions available" error={errors.portions} hint={`Capacity today: ${seller.capacity}`}>
                <Stepper
                  value={form.portions}
                  onChange={(value) => update('portions', value)}
                  min={1}
                  max={seller.capacity}
                  suffix="portions"
                />
              </Field>
              <Field label="When" htmlFor="offer-day">
                <Select
                  id="offer-day"
                  value={form.day}
                  onChange={(event) => {
                    const nextDay = event.target.value as DayLabel
                    update('day', nextDay)
                    update('time', timeWindows[nextDay][0])
                  }}
                >
                  {days.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Hand-off window" htmlFor="offer-time">
                <Select
                  id="offer-time"
                  value={form.time}
                  onChange={(event) => update('time', event.target.value)}
                >
                  {[...new Set([form.time, ...timeWindows[form.day]])].map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <div className="mt-3">
              <p className="field-label">Fulfilment</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {(
                  [
                    {
                      value: 'delivery' as Fulfilment,
                      title: 'Home delivery',
                      body: 'GharSe rider hand-off (simulated)',
                      icon: Truck,
                    },
                    {
                      value: 'pickup' as Fulfilment,
                      title: 'Kitchen pickup',
                      body: 'Neighbours collect at your door',
                      icon: MapPin,
                    },
                  ]
                ).map((option) => {
                  const Icon = option.icon
                  const active = form.fulfilment.includes(option.value)
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => toggleFulfilment(option.value)}
                      aria-pressed={active}
                      className={cn(
                        'flex items-start gap-2.5 rounded-2xl border p-3 text-left transition',
                        active
                          ? 'border-ink/30 bg-ink/[0.04]'
                          : 'border-line bg-cream-50/60 hover:border-brown/25',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
                          active ? 'bg-ink text-cream-50' : 'bg-cream-200 text-ink-muted',
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold text-ink">{option.title}</span>
                        <span className="block text-[9px] text-ink-muted">{option.body}</span>
                      </span>
                      <span
                        className={cn(
                          'mt-0.5 flex size-4 items-center justify-center rounded-full border',
                          active ? 'border-sage-600 bg-sage-500 text-paper' : 'border-line-strong',
                        )}
                      >
                        {active ? <Check className="size-2.5" /> : null}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </SellerSection>

          <SellerSection
            title="Ingredients & allergens"
            subtitle="This is what the customer sees before reserving. Be specific."
            action={<span className="stamp">Step 3 of 3</span>}
          >
            <div className="space-y-3">
              <Field
                label="Ingredients"
                htmlFor="offer-ingredients"
                hint="Comma separated. These also feed the batch prep checklist."
              >
                <TextInput
                  id="offer-ingredients"
                  value={form.ingredients}
                  onChange={(event) => update('ingredients', event.target.value)}
                  placeholder="Kidney beans, basmati rice, onion, tomato, ghee, achar"
                />
              </Field>
              <Field
                label="Allergens"
                htmlFor="offer-allergens"
                hint="Leave blank if none. We show this clearly to customers."
              >
                <TextInput
                  id="offer-allergens"
                  value={form.allergens}
                  onChange={(event) => update('allergens', event.target.value)}
                  placeholder="Milk, gluten, peanuts"
                />
              </Field>
              <div className="flex items-start gap-2 rounded-xl bg-cream-50 px-3 py-2">
                <Info className="mt-0.5 size-3.5 shrink-0 text-ink-faint" />
                <p className="text-[9.5px] leading-relaxed text-ink-muted">
                  Allergen labels are demo text. A production kitchen would need an FSSAI-aligned
                  declaration before publishing.
                </p>
              </div>
            </div>
          </SellerSection>
        </div>

        <div className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <SellerSection title="Customer preview" subtitle="Exactly how this will read in the app.">
            <div className="overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="relative">
                <img src={image.src} alt={image.label} className="h-36 w-full object-cover" />
                <span className="absolute left-2.5 top-2.5 rounded-full bg-paper/90 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-ink backdrop-blur">
                  {linkedCircle ? 'Demand drop' : 'Daily offer'}
                </span>
                <span className="absolute bottom-2.5 right-2.5 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold text-cream-50 backdrop-blur">
                  {inr(form.price)}
                </span>
              </div>
              <div className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[19px] leading-tight text-ink">
                      {form.dish || 'Your dish name'}
                    </p>
                    <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                      {seller.name} · {form.cuisine}
                    </p>
                  </div>
                  <Badge tone="sage" className="shrink-0 px-1.5 py-0.5 text-[8px]">
                    <BadgeCheck className="size-2.5" /> Verified
                  </Badge>
                </div>
                <p className="mt-1.5 line-clamp-3 text-[10px] leading-relaxed text-ink-muted">
                  {form.description || 'A short, honest description of what is in the box.'}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <span className="rounded-full bg-cream-100 px-2 py-0.5 text-[8px] font-bold text-ink-muted">
                    {form.day}
                  </span>
                  <span className="rounded-full bg-cream-100 px-2 py-0.5 text-[8px] font-bold text-ink-muted">
                    {form.time}
                  </span>
                  <span className="rounded-full bg-cream-100 px-2 py-0.5 text-[8px] font-bold text-ink-muted">
                    {form.portions} portions
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1 text-[9px] text-ink-muted">
                  <Utensils className="size-3 text-coral-600" />
                  <span className="truncate">
                    {form.ingredients.trim()
                      ? form.ingredients.split(',').slice(0, 3).join(', ')
                      : 'Ingredients will appear here'}
                  </span>
                </div>
                <div className="mt-2.5 rounded-xl bg-coral px-3 py-2 text-center text-[11px] font-bold text-ink">
                  Reserve a portion
                </div>
              </div>
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-[9px] leading-relaxed text-ink-faint">
              <Info className="mt-0.5 size-3 shrink-0" />
              This is a preview only. The live customer app reads from the shared demo store.
            </p>
          </SellerSection>

          <SellerSection title="Offer economics" subtitle="A rough guide, not a settlement.">
            <div className="space-y-2">
              {[
                { label: 'Gross at full batch', value: inr(estimatedRevenue) },
                { label: 'Demo platform fee · 5%', value: `− ${inr(platformFee)}` },
                { label: 'Est. kitchen payout', value: inr(payout), strong: true },
              ].map((row) => (
                <div
                  key={row.label}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-[10.5px]',
                    row.strong ? 'bg-sage-50 font-bold text-sage-700' : 'bg-cream-50 text-ink-muted',
                  )}
                >
                  <span>{row.label}</span>
                  <span className={cn('font-bold', row.strong ? 'text-sage-700' : 'text-ink')}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2.5">
              <div className="mb-1 flex items-center justify-between text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                <span>Batch fill target</span>
                <span>{form.portions} portions</span>
              </div>
              <ProgressBar value={form.portions} max={seller.capacity} tone="coral" height="h-2" />
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-ink-faint">
              Fees are illustrative and no money moves. Payouts are simulated in this prototype.
            </p>
          </SellerSection>

          <div className="rounded-3xl border border-ink/15 bg-ink p-4 text-cream-50">
            <div className="flex items-center gap-2">
              <ChefHat className="size-4 text-mango-300" />
              <p className="text-[11px] font-bold">Ready to publish?</p>
            </div>
            <p className="mt-1 text-[9.5px] leading-relaxed text-cream-50/65">
              Publishing adds the offer to the shared customer app immediately. You can still plan
              the batch, change quantity or take the offer down.
            </p>
            <Button
              fullWidth
              className="mt-3"
              variant="mango"
              loading={publishing}
              onClick={submit}
              icon={<Sparkles className="size-4" />}
              iconRight={<ArrowRight className="size-4" />}
            >
              Publish offer
            </Button>
            <div className="mt-2 flex items-center justify-center gap-2 text-[8px] font-bold uppercase tracking-[0.12em] text-cream-50/35">
              <Clock3 className="size-2.5" /> Takes about 2 minutes
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PlusIcon() {
  return (
    <span className="text-base leading-none" aria-hidden>
      +
    </span>
  )
}
