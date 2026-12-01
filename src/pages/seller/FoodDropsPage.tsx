import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  Check,
  ChefHat,
  Clock3,
  Eye,
  Flame,
  ImagePlus,
  PackageOpen,
  Pause,
  Play,
  Plus,
  Sparkles,
  Truck,
  UsersRound,
} from 'lucide-react'
import type { Fulfilment, FoodDrop } from '../../types'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { MetricCard } from '../../components/seller/MetricCard'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { Field, Select, Stepper, TextArea, TextInput } from '../../components/shared/Form'
import { Modal } from '../../components/shared/Modal'
import { ProgressBar } from '../../components/shared/Misc'
import { EmptyState } from '../../components/shared/EmptyState'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { foodImages } from '../../data/images'
import { cn, inr, plural } from '../../utils/cn'

const dropImages = [
  { key: 'rajmaChawal', label: 'Rajma Chawal', src: foodImages.rajmaChawal },
  { key: 'choleBhature', label: 'Chole Bhature', src: foodImages.choleBhature },
  { key: 'paneerParatha', label: 'Paneer Paratha', src: foodImages.paneerParatha },
  { key: 'alooParatha', label: 'Aloo Paratha', src: foodImages.alooParatha },
  { key: 'kadhiChawal', label: 'Kadhi Chawal', src: foodImages.kadhiChawal },
  { key: 'paneerMasala', label: 'Paneer Masala', src: foodImages.paneerMasala },
] as const

type Tab = 'live' | 'paused' | 'all'

const tabs: { id: Tab; label: string }[] = [
  { id: 'live', label: 'Live drops' },
  { id: 'paused', label: 'Paused & sold out' },
  { id: 'all', label: 'All drops' },
]

const blankForm = {
  dish: '',
  cuisine: 'North Indian',
  description: '',
  price: 110,
  totalPortions: 16,
  preorderBy: 'Tonight, 10:00 PM',
  prepWindow: 'Tomorrow, 12:00 – 2:00 PM',
  fulfilment: ['delivery', 'pickup'] as Fulfilment[],
  imageKey: 'rajmaChawal',
}

export function FoodDropsPage() {
  const navigate = useNavigate()
  const drops = useGharSeStore((state) => state.foodDrops)
  const createFoodDrop = useGharSeStore((state) => state.createFoodDrop)
  const toggleFoodDrop = useGharSeStore((state) => state.toggleFoodDrop)
  const seller = useGharSeStore((state) => state.seller)
  const [tab, setTab] = useState<Tab>('live')
  const [createOpen, setCreateOpen] = useState(false)
  const [detailDrop, setDetailDrop] = useState<FoodDrop | null>(null)
  const [form, setForm] = useState(blankForm)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const myDrops = useMemo(() => drops.filter((drop) => drop.chefId === 'maa'), [drops])
  const visible = myDrops.filter((drop) =>
    tab === 'all' ? true : tab === 'live' ? drop.active : !drop.active,
  )
  const live = myDrops.filter((drop) => drop.active)
  const claimed = myDrops.reduce((sum, drop) => sum + drop.claimed, 0)
  const remaining = myDrops.reduce((sum, drop) => sum + Math.max(0, drop.totalPortions - drop.claimed), 0)
  const gross = myDrops.reduce((sum, drop) => sum + drop.price * drop.claimed, 0)
  const image = dropImages.find((item) => item.key === form.imageKey) ?? dropImages[0]

  const update = <Key extends keyof typeof blankForm>(key: Key, value: (typeof blankForm)[Key]) =>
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
    if (form.dish.trim().length < 2) nextErrors.dish = 'Name the drop.'
    if (form.description.trim().length < 20) nextErrors.description = 'Add a short, honest description.'
    if (form.price < 40) nextErrors.price = 'Minimum price is ₹40.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Check the drop details', { description: 'Highlighted fields need a little more.' })
      return
    }
    const drop = createFoodDrop({
      dish: form.dish.trim(),
      description: form.description.trim(),
      cuisine: form.cuisine,
      price: form.price,
      totalPortions: form.totalPortions,
      preorderBy: form.preorderBy,
      prepWindow: form.prepWindow,
      fulfilment: form.fulfilment,
      image: image.src,
    })
    toast.success('Food drop is live', {
      description: `${drop.dish} · ${drop.totalPortions} portions · ${inr(drop.price)} each`,
    })
    setCreateOpen(false)
    setForm(blankForm)
    setTab('live')
  }

  const toggleDrop = (drop: FoodDrop) => {
    toggleFoodDrop(drop.id)
    toast.info(drop.active ? `${drop.dish} paused` : `${drop.dish} is live again`, {
      description: drop.active
        ? 'Neighbours can no longer pre-order this drop in the demo.'
        : 'The drop is visible to nearby customers again.',
    })
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow={`Food drops · ${seller.area}`}
        title="Limited batches, chosen before you cook"
        subtitle="A drop is a small, time-boxed batch customers pre-order. Publish one, watch portions claim, and cook only what is spoken for."
        actions={
          <>
            <Link
              to="/customer/chefs?section=drops"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold text-ink transition hover:border-brown/30"
            >
              <Eye className="size-3.5" /> Customer view
            </Link>
            <Button size="sm" onClick={() => setCreateOpen(true)} icon={<Plus className="size-3.5" />}>
              New food drop
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Live drops"
          value={live.length}
          icon={<PackageOpen className="size-[18px]" />}
          tone="coral"
          note={`${myDrops.length} total drops in this kitchen`}
        />
        <MetricCard
          label="Portions claimed"
          value={claimed}
          icon={<UsersRound className="size-[18px]" />}
          tone="sage"
          note={`${remaining} portions still available`}
        />
        <MetricCard
          label="At full drop value"
          value={inr(gross)}
          icon={<Sparkles className="size-[18px]" />}
          tone="mango"
          note="Demo value of claimed portions, before fees"
        />
        <MetricCard
          label="Pre-order cut-off"
          value="10 PM"
          icon={<Clock3 className="size-[18px]" />}
          tone="berry"
          note={seller.leadTime}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <SellerSection
          title="Your drops"
          subtitle="Pre-orders only. Sold-out drops close automatically."
          action={<span className="stamp">{live.length} live</span>}
          bodyClassName="p-3 sm:p-4"
        >
          <div className="hide-scrollbar mb-3 flex items-center gap-1 overflow-x-auto">
            {tabs.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={cn(
                  'press shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold transition',
                  tab === item.id
                    ? 'bg-ink text-cream-50'
                    : 'border border-line bg-paper text-ink-muted hover:border-brown/30 hover:text-ink',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <EmptyState
              compact
              title={tab === 'live' ? 'No live drops right now' : 'Nothing here yet'}
              description="Create a new drop for tomorrow, or reactivate a paused one. Customers only see active drops."
              action={
                <Button size="sm" onClick={() => setCreateOpen(true)} icon={<Plus className="size-3.5" />}>
                  Create a drop
                </Button>
              }
            />
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {visible.map((drop) => {
                const dropRemaining = Math.max(0, drop.totalPortions - drop.claimed)
                const soldOut = dropRemaining === 0
                return (
                  <article
                    key={drop.id}
                    className="overflow-hidden rounded-2xl border border-line bg-paper shadow-soft transition hover:border-brown/25"
                  >
                    <div className="relative">
                      <img src={drop.image} alt={drop.dish} className="h-32 w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/0 to-ink/0" />
                      <span
                        className={cn(
                          'absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em]',
                          drop.active
                            ? soldOut
                              ? 'bg-berry-500 text-paper'
                              : 'bg-sage-500 text-paper'
                            : 'bg-cream-100 text-ink-muted',
                        )}
                      >
                        {drop.active ? (soldOut ? 'Sold out' : 'Live') : 'Paused'}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 rounded-full bg-paper/95 px-2.5 py-1 text-[11px] font-bold text-ink backdrop-blur">
                        {inr(drop.price)}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="font-display text-[19px] leading-tight text-ink">{drop.dish}</p>
                      <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
                        {drop.cuisine} · {drop.prepWindow}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-[9.5px] leading-relaxed text-ink-muted">
                        {drop.description}
                      </p>

                      <div className="mt-2.5">
                        <div className="mb-1 flex items-center justify-between text-[8.5px] font-bold">
                          <span className="text-ink-faint">
                            {drop.claimed}/{drop.totalPortions} claimed
                          </span>
                          <span className={soldOut ? 'text-berry-600' : 'text-sage-700'}>
                            {soldOut ? 'Full' : `${dropRemaining} left`}
                          </span>
                        </div>
                        <ProgressBar
                          value={drop.claimed}
                          max={drop.totalPortions}
                          tone={soldOut ? 'berry' : 'sage'}
                          height="h-2"
                        />
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[8.5px] text-ink-muted">
                        <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-1.5 py-0.5">
                          <Clock3 className="size-2.5" /> Pre-order by {drop.preorderBy}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-1.5 py-0.5">
                          {drop.fulfilment.includes('delivery') ? (
                            <Truck className="size-2.5" />
                          ) : (
                            <ChefHat className="size-2.5" />
                          )}
                          {drop.fulfilment.join(' + ')}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5 border-t border-line-soft pt-2.5">
                        <button
                          onClick={() => setDetailDrop(drop)}
                          className="press rounded-full border border-line bg-paper px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-ink-muted transition hover:border-brown/30 hover:text-ink"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => toggleDrop(drop)}
                          className={cn(
                            'press inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] transition',
                            drop.active
                              ? 'border-line bg-paper text-ink hover:border-mango-400 hover:bg-mango-50'
                              : 'border-sage-200 bg-sage-50 text-sage-700 hover:bg-sage-100',
                          )}
                        >
                          {drop.active ? <Pause className="size-2.5" /> : <Play className="size-2.5" />}
                          {drop.active ? 'Pause' : 'Go live'}
                        </button>
                        <Link
                          to="/customer/chefs?section=drops"
                          aria-label={`Preview ${drop.dish} in the customer app`}
                          className="press ml-auto flex size-7 items-center justify-center rounded-full border border-line bg-paper text-ink-muted transition hover:border-coral/50 hover:text-coral-700"
                        >
                          <Eye className="size-3" />
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          <div className="mt-3 flex items-start gap-2 rounded-xl bg-mango-50/80 px-3 py-2">
            <Sparkles className="mt-0.5 size-3.5 shrink-0 text-mango-600" />
            <p className="text-[9.5px] leading-relaxed text-mango-600">
              Drop numbers are demo data. Claiming a portion does not charge a customer and no
              delivery partner is booked in this build.
            </p>
          </div>
        </SellerSection>

        <div className="space-y-4">
          <SellerSection title="Drop playbook" subtitle="What tends to work nearby.">
            <div className="space-y-2.5">
              {[
                {
                  title: 'One dish, one handi',
                  body: 'A tight menu keeps quality high and prep predictable. Rajma and chole are your strongest signals.',
                  icon: ChefHat,
                },
                {
                  title: 'Close pre-orders the night before',
                  body: 'A 10 PM cut-off gives you time to shop fresh and avoids surprise portions.',
                  icon: CalendarClock,
                },
                {
                  title: 'Keep 2 portions as buffer',
                  body: 'Regulars ask late. A tiny buffer protects goodwill without leaving stock unsold.',
                  icon: Flame,
                },
              ].map((tip) => {
                const Icon = tip.icon
                return (
                  <div key={tip.title} className="flex gap-2.5">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-cream-100 text-coral-700">
                      <Icon className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-[10.5px] font-bold text-ink">{tip.title}</p>
                      <p className="mt-0.5 text-[9px] leading-relaxed text-ink-muted">{tip.body}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </SellerSection>

          <SellerSection title="This week's drops" subtitle="All portions, including paused.">
            <div className="space-y-2">
              {myDrops.slice(0, 4).map((drop) => (
                <div key={drop.id} className="flex items-center gap-2">
                  <img src={drop.image} alt={drop.dish} className="size-9 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-semibold text-ink">{drop.dish}</p>
                    <p className="text-[8.5px] text-ink-faint">
                      {drop.claimed}/{drop.totalPortions} claimed
                    </p>
                  </div>
                  <span className="text-[10px] font-bold text-ink">{inr(drop.claimed * drop.price)}</span>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-line-soft pt-2 text-[10px]">
              <span className="text-ink-muted">Claimed value</span>
              <span className="font-bold text-ink">{inr(gross)}</span>
            </div>
          </SellerSection>

          <div className="rounded-3xl border border-ink/15 bg-ink p-4 text-cream-50">
            <p className="eyebrow text-cream-50/45">Customer preview</p>
            <p className="mt-1 font-display text-[20px] leading-tight">
              See how a drop feels in the app.
            </p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-cream-50/65">
              Active drops appear on the customer home, in Food Drops and on your kitchen page.
            </p>
            <Button
              variant="mango"
              size="sm"
              className="mt-2.5"
              onClick={() => navigate('/customer/chefs?section=drops')}
              icon={<Eye className="size-3.5" />}
              iconRight={<ArrowRight className="size-3.5" />}
            >
              Open customer app
            </Button>
          </div>
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create a food drop"
        description="A small batch customers can pre-order before a cut-off. You cook only after it closes."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} icon={<Plus className="size-4" />}>
              Publish drop
            </Button>
          </>
        }
      >
        <div className="space-y-3 pb-1">
          <div className="flex gap-3 rounded-2xl border border-line bg-cream-50/70 p-3">
            <img src={image.src} alt={image.label} className="size-20 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-faint">Preview</p>
              <p className="mt-1 font-display text-[20px] leading-tight text-ink">
                {form.dish || 'Your drop'}
              </p>
              <p className="text-[10px] text-ink-muted">
                {form.totalPortions} portions · {inr(form.price)} · {form.prepWindow}
              </p>
              <p className="mt-1 text-[9px] text-ink-faint">Cut-off: {form.preorderBy}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Dish" required htmlFor="drop-dish" error={errors.dish}>
              <TextInput
                id="drop-dish"
                value={form.dish}
                onChange={(event) => update('dish', event.target.value)}
                placeholder="e.g. Sunday Chole Bhature Drop"
              />
            </Field>
            <Field label="Cuisine" htmlFor="drop-cuisine">
              <Select
                id="drop-cuisine"
                value={form.cuisine}
                onChange={(event) => update('cuisine', event.target.value)}
              >
                {['North Indian', 'Punjabi', 'Home-style', 'Bengali', 'Gujarati', 'South Indian'].map(
                  (cuisine) => (
                    <option key={cuisine} value={cuisine}>
                      {cuisine}
                    </option>
                  ),
                )}
              </Select>
            </Field>
          </div>

          <Field label="Description" required htmlFor="drop-description" error={errors.description}>
            <TextArea
              id="drop-description"
              rows={2}
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              placeholder="One handi, cooked tomorrow morning. Limited so everything goes out hot."
            />
          </Field>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Price per portion" required htmlFor="drop-price" error={errors.price}>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-ink-muted">
                  ₹
                </span>
                <TextInput
                  id="drop-price"
                  type="number"
                  min={40}
                  max={900}
                  value={form.price}
                  onChange={(event) => update('price', Math.max(0, Number(event.target.value)))}
                  className="pl-8"
                />
              </div>
            </Field>
            <Field label="Portions" hint="Keep it small enough to cook well.">
              <Stepper
                value={form.totalPortions}
                onChange={(value) => update('totalPortions', value)}
                min={2}
                max={40}
                suffix="portions"
              />
            </Field>
            <Field label="Pre-order cut-off" htmlFor="drop-cutoff">
              <TextInput
                id="drop-cutoff"
                value={form.preorderBy}
                onChange={(event) => update('preorderBy', event.target.value)}
              />
            </Field>
            <Field label="Prep window" htmlFor="drop-window">
              <TextInput
                id="drop-window"
                value={form.prepWindow}
                onChange={(event) => update('prepWindow', event.target.value)}
              />
            </Field>
          </div>

          <div>
            <p className="field-label">Photo</p>
            <div className="grid grid-cols-6 gap-2">
              {dropImages.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => update('imageKey', option.key)}
                  aria-label={`Use photo of ${option.label}`}
                  aria-pressed={form.imageKey === option.key}
                  className={cn(
                    'relative aspect-square overflow-hidden rounded-xl border-2 transition',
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
              <ImagePlus className="size-3" /> Demo photo library · uploads are mocked.
            </p>
          </div>

          <div>
            <p className="field-label">Fulfilment</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  { value: 'delivery' as Fulfilment, label: 'Home delivery', icon: Truck },
                  { value: 'pickup' as Fulfilment, label: 'Kitchen pickup', icon: ChefHat },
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
                      'flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition',
                      active ? 'border-ink/30 bg-ink/[0.04]' : 'border-line bg-cream-50/60',
                    )}
                  >
                    <Icon className="size-3.5 text-coral-700" />
                    <span className="flex-1 text-[10.5px] font-semibold text-ink">{option.label}</span>
                    <span
                      className={cn(
                        'flex size-4 items-center justify-center rounded-full border',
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
        </div>
      </Modal>

      <Modal
        open={detailDrop !== null}
        onClose={() => setDetailDrop(null)}
        title={detailDrop?.dish ?? 'Food drop'}
        description={detailDrop ? `${detailDrop.cuisine} · ${detailDrop.prepWindow}` : undefined}
        size="md"
        footer={
          detailDrop ? (
            <>
              <Button variant="outline" onClick={() => setDetailDrop(null)}>
                Close
              </Button>
              <Button
                variant={detailDrop.active ? 'mango' : 'sage'}
                onClick={() => {
                  toggleDrop(detailDrop)
                  setDetailDrop({ ...detailDrop, active: !detailDrop.active })
                }}
                icon={detailDrop.active ? <Pause className="size-4" /> : <Play className="size-4" />}
              >
                {detailDrop.active ? 'Pause drop' : 'Go live'}
              </Button>
            </>
          ) : null
        }
      >
        {detailDrop ? (
          <div className="space-y-3 pb-1">
            <img
              src={detailDrop.image}
              alt={detailDrop.dish}
              className="h-44 w-full rounded-2xl object-cover"
            />
            <div className="flex flex-wrap gap-1.5">
              <Badge tone={detailDrop.active ? 'sage' : 'neutral'} dot>
                {detailDrop.active ? 'Live' : 'Paused'}
              </Badge>
              <Badge tone="coral">{inr(detailDrop.price)} / portion</Badge>
              <Badge tone="neutral">
                {detailDrop.claimed}/{detailDrop.totalPortions} claimed
              </Badge>
            </div>
            <p className="text-[11px] leading-relaxed text-ink-muted">{detailDrop.description}</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Pre-order by', value: detailDrop.preorderBy },
                { label: 'Prep window', value: detailDrop.prepWindow },
                { label: 'Fulfilment', value: detailDrop.fulfilment.join(' + ') },
                {
                  label: 'Revenue so far',
                  value: inr(detailDrop.price * detailDrop.claimed),
                },
              ].map((row) => (
                <div key={row.label} className="rounded-xl border border-line bg-cream-50/70 p-2.5">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                    {row.label}
                  </p>
                  <p className="mt-1 text-[10.5px] font-semibold text-ink">{row.value}</p>
                </div>
              ))}
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.1em]">
                <span className="text-ink-faint">Claimed</span>
                <span className="text-sage-700">
                  {plural(Math.max(0, detailDrop.totalPortions - detailDrop.claimed), 'portion')} left
                </span>
              </div>
              <ProgressBar
                value={detailDrop.claimed}
                max={detailDrop.totalPortions}
                tone="sage"
                height="h-2.5"
              />
            </div>
            <p className="text-[9px] leading-relaxed text-ink-faint">
              Created {detailDrop.createdAt}. Pausing a drop hides it from customers but keeps its
              history. No payments are processed in this demo.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
