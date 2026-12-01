import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChefHat,
  ClipboardList,
  Clock3,
  Download,
  Layers3,
  PackageCheck,
  ShoppingBasket,
  Sparkles,
  ThermometerSun,
  UsersRound,
} from 'lucide-react'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { MetricCard } from '../../components/seller/MetricCard'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { ProgressBar, EstimateNote } from '../../components/shared/Misc'
import { EmptyState } from '../../components/shared/EmptyState'
import { Stepper } from '../../components/shared/Form'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { getBatchRecommendation } from '../../services/forecast/batchPlanner'
import { cn, downloadCsv, inr, plural } from '../../utils/cn'

export function BatchesPage() {
  const navigate = useNavigate()
  const batches = useGharSeStore((state) => state.batches)
  const seller = useGharSeStore((state) => state.seller)
  const confirmBatch = useGharSeStore((state) => state.confirmBatch)

  const firstOpen = batches.find((batch) => batch.status === 'suggested') ?? batches[0]
  const [selectedId, setSelectedId] = useState<string | null>(firstOpen?.id ?? null)
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(batches.map((batch) => [batch.id, batch.suggestedQty])),
  )
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  const selected = batches.find((batch) => batch.id === selectedId) ?? firstOpen
  const recommendation = useMemo(
    () => (selected ? getBatchRecommendation(selected) : null),
    [selected],
  )
  const selectedQty = selected ? (quantities[selected.id] ?? selected.suggestedQty) : 0

  const suggested = batches.filter((batch) => batch.status === 'suggested')
  const confirmed = batches.filter((batch) => batch.status === 'confirmed')
  const reservedPortions = batches.reduce((sum, batch) => sum + batch.confirmedPortions, 0)
  const suggestedPortions = batches.reduce(
    (sum, batch) => sum + (quantities[batch.id] ?? batch.suggestedQty),
    0,
  )
  const cookLoad = Math.round((suggestedPortions / Math.max(1, seller.capacity)) * 100)

  const toggleCheck = (id: string) =>
    setChecked((current) => ({ ...current, [id]: !current[id] }))

  const confirm = () => {
    if (!selected) return
    confirmBatch(selected.id, selectedQty)
    toast.success(`${selected.dish} batch confirmed`, {
      description: `${selectedQty} portions planned for ${selected.day.toLowerCase()} ${selected.time.toLowerCase()}.`,
    })
  }

  const exportShoppingList = () => {
    if (!selected || !recommendation) return
    downloadCsv(`gharse-shopping-${selected.dish.toLowerCase().replaceAll(' ', '-')}.csv`, [
      ['Item', 'Quantity', 'Prep note'],
      ...recommendation.ingredients.map((item) => [item.name, item.quantity, item.note]),
    ])
    toast.success('Shopping list downloaded', { description: `${selected.dish} · ${selectedQty} portions` })
  }

  const copyChecklist = async () => {
    if (!selected || !recommendation) return
    const text = [
      `${selected.dish} — ${selectedQty} portions (${selected.day} ${selected.time})`,
      '',
      'Shopping',
      ...recommendation.ingredients.map((item) => `• ${item.name} — ${item.quantity} (${item.note})`),
      '',
      'Prep',
      ...recommendation.prepChecklist.map((item) => `☐ ${item.label}`),
      '',
      'Packing',
      ...recommendation.packagingChecklist.map((item) => `☐ ${item.label}`),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Checklist copied', { description: 'Paste it into your notes or a message.' })
    } catch {
      toast.info('Copy is unavailable here', { description: 'Use the CSV download instead.' })
    }
  }

  if (!selected || !recommendation) {
    return (
      <div className="space-y-5">
        <SellerPageHeader
          eyebrow="Batch planner"
          title="Plan the cook"
          subtitle="Suggestions appear when reservations build up."
        />
        <EmptyState
          title="No batches to plan yet"
          description="Send an offer or post a food drop. Once neighbours reserve portions, a batch suggestion appears here."
          action={
            <Button onClick={() => navigate('/seller/offers/new')} icon={<Sparkles className="size-4" />}>
              Send an offer
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow="Batch planner · rule-based suggestion"
        title="Cook to reservations, not guesses"
        subtitle="Each suggestion starts from actual reserved portions, adds a small freshness buffer and leaves the final call to you. Nothing is cooked until you confirm."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/seller/orders')}
              icon={<ClipboardList className="size-3.5" />}
            >
              Open orders
            </Button>
            <Button
              size="sm"
              onClick={() => navigate('/seller/food-drops')}
              icon={<PackageCheck className="size-3.5" />}
              iconRight={<ArrowRight className="size-3.5" />}
            >
              Post a drop
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Needs planning"
          value={suggested.length}
          icon={<Layers3 className="size-[18px]" />}
          tone="coral"
          note={`${confirmed.length} batch${confirmed.length === 1 ? '' : 'es'} already confirmed`}
        />
        <MetricCard
          label="Reserved portions"
          value={reservedPortions}
          icon={<UsersRound className="size-[18px]" />}
          tone="sage"
          note="Actual reservations across open batches"
        />
        <MetricCard
          label="Suggested cook"
          value={suggestedPortions}
          icon={<ChefHat className="size-[18px]" />}
          tone="mango"
          note={`${Math.max(0, suggestedPortions - reservedPortions)} buffer portions`}
        />
        <MetricCard
          label="Kitchen load"
          value={`${Math.min(100, cookLoad)}%`}
          icon={<ThermometerSun className="size-[18px]" />}
          tone="berry"
          note={`${seller.capacity} portion capacity · ${seller.leadTime.toLowerCase()}`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[330px_minmax(0,1fr)]">
        <SellerSection
          title="Batch queue"
          subtitle="Pick a batch to plan."
          action={<span className="stamp">{batches.length} total</span>}
          bodyClassName="p-2.5"
        >
          <div className="space-y-2">
            {batches.map((batch) => {
              const batchQty = quantities[batch.id] ?? batch.suggestedQty
              const active = batch.id === selected.id
              return (
                <button
                  key={batch.id}
                  onClick={() => setSelectedId(batch.id)}
                  aria-pressed={active}
                  className={cn(
                    'w-full rounded-2xl border p-2.5 text-left transition',
                    active
                      ? 'border-coral/50 bg-coral-50/50 shadow-soft'
                      : 'border-line bg-cream-50/50 hover:border-brown/25 hover:bg-paper',
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <img src={batch.image} alt={batch.dish} className="size-12 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-1">
                        <p className="truncate text-[12px] font-bold text-ink">{batch.dish}</p>
                        <span
                          className={cn(
                            'shrink-0 rounded-full px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.08em]',
                            batch.status === 'confirmed'
                              ? 'bg-sage-100 text-sage-700'
                              : 'bg-mango-100 text-mango-600',
                          )}
                        >
                          {batch.status === 'confirmed' ? 'Confirmed' : 'Suggested'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[9px] text-ink-muted">
                        {batch.day} · {batch.time}
                      </p>
                      <div className="mt-1.5">
                        <ProgressBar
                          value={batch.status === 'confirmed' ? (batch.finalQty ?? batch.suggestedQty) : batchQty}
                          max={Math.max(batch.confirmedPortions, batchQty, 1)}
                          tone={batch.status === 'confirmed' ? 'sage' : 'coral'}
                          height="h-1.5"
                        />
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[8.5px] text-ink-faint">
                        <span>{batch.confirmedPortions} reserved</span>
                        <span className="font-bold text-ink">
                          {batch.status === 'confirmed' ? (batch.finalQty ?? batch.suggestedQty) : batchQty} planned
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-2.5 rounded-xl bg-mango-50/70 px-2.5 py-2">
            <p className="flex items-start gap-1.5 text-[8.5px] leading-relaxed text-mango-600">
              <Sparkles className="mt-0.5 size-2.5 shrink-0" />
              Suggestions do not create orders. They only help you decide how much to cook.
            </p>
          </div>
        </SellerSection>

        <div className="space-y-4">
          <SellerSection
            title={selected.dish}
            subtitle={`${selected.day} · ${selected.time} · ${plural(selected.confirmedPortions, 'portion')} reserved`}
            action={
              <Badge tone={selected.status === 'confirmed' ? 'sage' : 'mango'} dot>
                {selected.status === 'confirmed' ? 'Batch confirmed' : recommendation.riskLabel}
              </Badge>
            }
          >
            <div className="grid gap-3 sm:grid-cols-[150px_minmax(0,1fr)]">
              <img
                src={selected.image}
                alt={selected.dish}
                className="h-32 w-full rounded-2xl object-cover sm:h-full"
              />
              <div className="flex flex-col justify-between gap-2">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Reserved', value: recommendation.confirmedPortions, tone: 'text-ink' },
                    { label: 'Buffer', value: `+${recommendation.buffer}`, tone: 'text-mango-600' },
                    { label: 'Suggested', value: recommendation.suggestedQty, tone: 'text-coral-700' },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-2xl border border-line bg-cream-50/70 p-2.5 text-center">
                      <p className={cn('text-[24px] font-bold leading-none', stat.tone)}>{stat.value}</p>
                      <p className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.1em]">
                    <span className="text-ink-faint">Batch fill</span>
                    <span className="text-sage-700">{recommendation.fillRate}%</span>
                  </div>
                  <ProgressBar value={recommendation.fillRate} tone="sage" height="h-2" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream-50/70 px-2.5 py-2">
                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                      Final cook quantity
                    </p>
                    <p className="mt-0.5 text-[9.5px] text-ink-muted">
                      Editable · suggested range {recommendation.suggestedMin}–{recommendation.suggestedMax}
                    </p>
                  </div>
                  <Stepper
                    value={selectedQty}
                    onChange={(value) =>
                      setQuantities((current) => ({ ...current, [selected.id]: value }))
                    }
                    min={1}
                    max={seller.capacity}
                    size="sm"
                  />
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                onClick={confirm}
                disabled={selected.status === 'confirmed' && selected.finalQty === selectedQty}
                icon={<Check className="size-3.5" />}
              >
                {selected.status === 'confirmed' ? 'Update confirmed batch' : 'Confirm batch'} · {selectedQty} portions
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={exportShoppingList}
                icon={<Download className="size-3.5" />}
              >
                Shopping CSV
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={copyChecklist}
                icon={<ClipboardList className="size-3.5" />}
              >
                Copy checklist
              </Button>
              {selected.status === 'confirmed' ? (
                <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.08em] text-sage-700">
                  <PackageCheck className="size-3" /> Confirmed at {selected.finalQty} portions
                </span>
              ) : null}
            </div>
            <div className="mt-2">
              <EstimateNote>{recommendation.explanation}</EstimateNote>
            </div>
          </SellerSection>

          <div className="grid gap-4 lg:grid-cols-2">
            <SellerSection
              title="Shopping & prep"
              subtitle={`Scaled for ${selectedQty} portions.`}
              action={<ShoppingBasket className="size-4 text-coral-600" />}
            >
              <div className="space-y-1.5">
                {recommendation.ingredients.map((ingredient) => (
                  <div
                    key={ingredient.name}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line-soft bg-cream-50/60 px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[10.5px] font-semibold text-ink">{ingredient.name}</p>
                      <p className="text-[8.5px] text-ink-faint">{ingredient.note}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-paper px-2 py-0.5 text-[9px] font-bold text-ink">
                      {ingredient.quantity}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 border-t border-line-soft pt-2.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-semibold text-ink-muted">Estimated ingredient spend</span>
                  <span className="font-bold text-ink">{inr(Math.round(selectedQty * 38))}</span>
                </div>
                <p className="mt-0.5 text-[8.5px] text-ink-faint">
                  Demo estimate only · actual market prices vary.
                </p>
              </div>
            </SellerSection>

            <SellerSection
              title="Prep & packing"
              subtitle="Tick things off as you go. This checklist is local to this demo session."
              action={
                <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                  {Object.values(checked).filter(Boolean).length}/
                  {recommendation.prepChecklist.length + recommendation.packagingChecklist.length}
                </span>
              }
            >
              <div className="space-y-1.5">
                {[...recommendation.prepChecklist, ...recommendation.packagingChecklist].map((item) => {
                  const done = Boolean(checked[item.id])
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCheck(item.id)}
                      aria-pressed={done}
                      className={cn(
                        'flex w-full items-start gap-2 rounded-xl border px-2.5 py-2 text-left transition',
                        done
                          ? 'border-sage-200 bg-sage-50/70'
                          : 'border-line-soft bg-cream-50/60 hover:border-brown/25',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
                          done ? 'border-sage-600 bg-sage-500 text-paper' : 'border-line-strong bg-paper',
                        )}
                      >
                        {done ? <Check className="size-2.5" /> : null}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] leading-relaxed',
                          done ? 'text-sage-700 line-through decoration-sage-400' : 'text-ink-muted',
                        )}
                      >
                        {item.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </SellerSection>
          </div>

          <SellerSection
            title="Cook schedule"
            subtitle={`A suggested timeline for ${selected.day.toLowerCase()} ${selected.time.toLowerCase()}.`}
            action={
              <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                <CalendarDays className="size-3" /> {selected.day}
              </span>
            }
          >
            <div className="relative">
              <span className="absolute bottom-3 left-[46px] top-3 w-px bg-line" />
              <div className="space-y-2">
                {recommendation.schedule.map((step, index) => (
                  <div key={`${step.time}-${index}`} className="flex items-start gap-3">
                    <span className="w-[88px] shrink-0 pt-1 text-right text-[9px] font-bold uppercase tracking-[0.06em] text-ink-faint">
                      {step.time}
                    </span>
                    <span className="relative z-10 mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-coral-200 bg-coral-50">
                      <span className="size-1.5 rounded-full bg-coral" />
                    </span>
                    <span className="rounded-xl border border-line-soft bg-cream-50/60 px-2.5 py-1.5 text-[10px] font-semibold text-ink">
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sage-50/70 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold text-sage-700">
                <Clock3 className="size-3" /> Cut-off for tomorrow&apos;s lunch is 10:00 PM
              </span>
              <Link
                to="/seller/orders?status=confirmed"
                className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.1em] text-sage-700"
              >
                See orders <ArrowRight className="size-2.5" />
              </Link>
            </div>
          </SellerSection>
        </div>
      </div>
    </div>
  )
}
