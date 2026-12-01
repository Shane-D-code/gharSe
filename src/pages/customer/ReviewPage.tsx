import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Check,
  Clock3,
  MapPin,
  Pencil,
  RotateCcw,
  Sparkles,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react'
import type {
  CustomerArea,
  DayLabel,
  ExtractedCraving,
  MealTime,
} from '../../types'
import { CustomerAppBar } from '../../components/shared/CustomerAppBar'
import { Button } from '../../components/shared/Button'
import { Badge } from '../../components/shared/Badge'
import { EmptyState } from '../../components/shared/EmptyState'
import { Chip, Field, Select, Stepper, TextInput } from '../../components/shared/Form'
import { EstimateNote } from '../../components/shared/Misc'
import { HandArrow, Sparkle } from '../../components/shared/Doodle'
import { BowlArt } from '../../components/shared/Illustrations'
import { dishCatalog } from '../../data/dishes'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { matchesExistingCircle } from '../../services/craving/matching'
import { cn, inr } from '../../utils/cn'

const days: DayLabel[] = ['Today', 'Tomorrow', 'This weekend']
const mealTimes: MealTime[] = ['Breakfast', 'Lunch', 'Dinner']
const styles = ['Homemade', 'Home chef', 'Comfort food', 'Light & simple', 'Celebration']
const areas: CustomerArea[] = ['Indiranagar', 'Koramangala', 'HSR Layout', 'Jayanagar']
const budgets = [90, 120, 150, 200]

const fieldMotion = (index: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay: 0.04 * index, ease: 'easeOut' as const },
})

export function ReviewPage() {
  const navigate = useNavigate()
  const extraction = useGharSeStore((state) => state.activeExtraction)
  const setActiveExtraction = useGharSeStore((state) => state.setActiveExtraction)
  const commitCraving = useGharSeStore((state) => state.commitCraving)
  const circles = useGharSeStore((state) => state.circles)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<ExtractedCraving | null>(() =>
    extraction ? { ...extraction.extracted } : null,
  )

  const existingCircle = useMemo(() => {
    if (!form) return undefined
    return matchesExistingCircle(circles, form.dish, form.area, form.day, form.time)
  }, [circles, form])

  const cuisines = useMemo(
    () => Array.from(new Set(dishCatalog.map((dish) => dish.cuisine))),
    [],
  )

  if (!extraction || !form) {
    return (
      <div>
        <CustomerAppBar title="Review your craving" subtitle="Step 3 of 6" backTo="/customer/crave" />
        <div className="px-5 pt-6">
          <EmptyState
            title="Nothing to review yet"
            description="Post a craving first and we’ll turn it into an editable brief."
            illustration={<BowlArt />}
            action={
              <Button onClick={() => navigate('/customer/crave')} icon={<Sparkles className="size-4" />}>
                Post a craving
              </Button>
            }
          />
        </div>
      </div>
    )
  }

  const update = <K extends keyof ExtractedCraving>(key: K, value: ExtractedCraving[K]) =>
    setForm((current) => (current ? { ...current, [key]: value } : current))

  const startOver = () => {
    setActiveExtraction(null)
    navigate('/customer/crave')
  }

  const submit = () => {
    if (!form.dish.trim()) {
      toast.error('Please name the dish you are craving')
      return
    }
    setSubmitting(true)
    const { circle } = commitCraving(form)
    toast.success('Craving added to a demand circle', {
      description: `${circle.estimatedRequests} neighbours in ${circle.area} are looking for ${circle.dish}.`,
    })
    navigate(`/customer/circles?circle=${circle.id}`)
  }

  const confidence = Math.round(form.confidence * 100)

  return (
    <div>
      <CustomerAppBar title="Review your craving" subtitle="Step 3 of 6 · AI draft" backTo="/customer/crave" />

      <div className="px-5 pt-4">
        <div className="flex items-center gap-2">
          <span className="stamp">
            <Sparkles className="size-3" /> Understood
          </span>
          <span className="font-hand text-[15px] text-brown/60">every field is editable</span>
        </div>

        <h1 className="mt-3 font-display text-[31px] leading-[1.02] tracking-[-0.025em] text-ink">
          Here is what we <span className="italic text-brown">heard.</span>
        </h1>
        <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">
          Our AI turned “{extraction.input}” into a craving brief. Tweak anything that feels off
          before we match it with a circle.
        </p>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-sage-200 bg-sage-50/70 p-3">
          <span className="relative mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-paper text-sage-700">
            <Sparkle className="size-4" />
            <span className="absolute inset-0 animate-soft-pulse rounded-full bg-sage-300/40" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-sage-700">AI extraction · rule-based demo</p>
              <span className="shrink-0 rounded-full bg-paper px-2 py-0.5 text-[9px] font-bold text-sage-700">
                {confidence}% confident
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sage-200">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${confidence}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-sage-500"
              />
            </div>
            <p className="mt-1 text-[9.5px] leading-relaxed text-sage-700/75">
              Simulated locally in this prototype. Nothing is sent to an external AI service.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <motion.section {...fieldMotion(0)} className="surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow flex items-center gap-1.5 text-brown/60">
                <UtensilsCrossed className="size-3" /> The dish
              </p>
              <Pencil className="size-3 text-ink-faint" />
            </div>
            <div className="grid gap-3">
              <Field label="What should be cooked?" htmlFor="review-dish">
                <TextInput
                  id="review-dish"
                  value={form.dish}
                  onChange={(event) => update('dish', event.target.value)}
                  placeholder="e.g. Rajma Chawal"
                />
              </Field>
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="Cuisine" htmlFor="review-cuisine">
                  <Select
                    id="review-cuisine"
                    value={form.cuisine}
                    onChange={(event) => update('cuisine', event.target.value)}
                  >
                    {[...new Set([form.cuisine, ...cuisines, 'Home-style'])].map((cuisine) => (
                      <option key={cuisine} value={cuisine}>
                        {cuisine}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Cooking style" htmlFor="review-style">
                  <Select
                    id="review-style"
                    value={form.style}
                    onChange={(event) => update('style', event.target.value)}
                  >
                    {[...new Set([form.style, ...styles])].map((style) => (
                      <option key={style} value={style}>
                        {style}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
            </div>
          </motion.section>

          <motion.section {...fieldMotion(1)} className="surface p-4">
            <p className="eyebrow mb-3 flex items-center gap-1.5 text-brown/60">
              <Clock3 className="size-3" /> When do you want it?
            </p>
            <div className="space-y-3">
              <div>
                <p className="field-label">Day</p>
                <div className="flex flex-wrap gap-1.5">
                  {days.map((day) => (
                    <Chip key={day} active={form.day === day} onClick={() => update('day', day)}>
                      {day}
                    </Chip>
                  ))}
                </div>
              </div>
              <div>
                <p className="field-label">Meal</p>
                <div className="flex flex-wrap gap-1.5">
                  {mealTimes.map((time) => (
                    <Chip key={time} active={form.time === time} onClick={() => update('time', time)}>
                      {time}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section {...fieldMotion(2)} className="surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow flex items-center gap-1.5 text-brown/60">
                <Wallet className="size-3" /> Budget & portions
              </p>
              <span className="rounded-full bg-mango-50 px-2 py-1 text-[9px] font-bold text-mango-600">
                per portion
              </span>
            </div>
            <div className="grid gap-3">
              <Field label="Your budget per portion" htmlFor="review-budget">
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-ink-muted">
                    ₹
                  </span>
                  <TextInput
                    id="review-budget"
                    type="number"
                    min={50}
                    max={1000}
                    value={form.budget}
                    onChange={(event) =>
                      update('budget', Math.max(1, Number(event.target.value) || 0))
                    }
                    className="pl-8"
                  />
                </div>
              </Field>
              <div className="flex flex-wrap gap-1.5">
                {budgets.map((budget) => (
                  <Chip key={budget} active={form.budget === budget} onClick={() => update('budget', budget)}>
                    {inr(budget)}
                  </Chip>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-line bg-cream-50 px-3 py-2.5">
                <div>
                  <p className="text-[12px] font-semibold text-ink">Portions</p>
                  <p className="text-[10px] text-ink-muted">How many people are eating?</p>
                </div>
                <Stepper
                  value={form.quantity}
                  min={1}
                  max={12}
                  onChange={(value) => update('quantity', value)}
                />
              </div>
            </div>
          </motion.section>

          <motion.section {...fieldMotion(3)} className="surface p-4">
            <p className="eyebrow mb-3 flex items-center gap-1.5 text-brown/60">
              <MapPin className="size-3" /> Where should we look?
            </p>
            <div className="grid gap-3">
              <Field label="Neighbourhood" htmlFor="review-area">
                <Select
                  id="review-area"
                  value={form.area}
                  onChange={(event) => update('area', event.target.value as CustomerArea)}
                >
                  {areas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </Select>
              </Field>
              <EstimateNote>
                We look for neighbours within a 2.5 km radius. Demand counts are estimates of
                interest — not confirmed orders.
              </EstimateNote>
            </div>
          </motion.section>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="relative mt-4 overflow-hidden rounded-[26px] border border-mango-300/70 bg-mango-100 p-4"
        >
          <span className="tape -top-2.5 left-8" />
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper/80 text-mango-600">
              <Users className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              {existingCircle ? (
                <>
                  <p className="eyebrow text-brown/60">Good news</p>
                  <p className="mt-0.5 font-display text-[20px] leading-tight text-ink">
                    {existingCircle.estimatedRequests} neighbours already want this
                  </p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-brown/80">
                    Your craving will join the {existingCircle.dish} circle in{' '}
                    {existingCircle.area} for {existingCircle.day.toLowerCase()}{' '}
                    {existingCircle.time.toLowerCase()}. {existingCircle.confirmedReservations}{' '}
                    portions are confirmed so far.
                  </p>
                </>
              ) : (
                <>
                  <p className="eyebrow text-brown/60">Fresh demand circle</p>
                  <p className="mt-0.5 font-display text-[20px] leading-tight text-ink">
                    You could be the first craving
                  </p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-brown/80">
                    We&apos;ll open a new circle near {form.area} and nudge home chefs who cook{' '}
                    {form.cuisine} food. Early requests help them decide whether to cook.
                  </p>
                </>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="peach">{form.day}</Badge>
                <Badge tone="coral">{form.time}</Badge>
                <Badge tone="sage">{inr(form.budget)} budget</Badge>
                <Badge tone="neutral">{form.quantity} portion{form.quantity > 1 ? 's' : ''}</Badge>
              </div>
            </div>
          </div>
          <HandArrow className="absolute -bottom-1 right-3 h-9 w-9 rotate-[24deg] text-brown/25" />
        </motion.div>

        <Button
          fullWidth
          size="lg"
          className="mt-4"
          loading={submitting}
          onClick={submit}
          icon={!submitting ? <Sparkles className="size-4" /> : undefined}
          iconRight={!submitting ? <ArrowRight className="size-4" /> : undefined}
        >
          {submitting ? 'Finding your circle…' : 'Find my demand circle'}
        </Button>
        <div className="mt-2 flex items-center justify-center gap-3">
          <button
            onClick={startOver}
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-faint transition hover:text-coral-700"
          >
            <RotateCcw className="size-3" /> Start over
          </button>
          <span className="text-ink-faint">·</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-ink-faint">
            <Check className="size-3" /> No order placed yet
          </span>
        </div>
        <p className="mt-2 text-center text-[9px] leading-relaxed text-ink-faint">
          You can leave the circle or reserve a chef&apos;s portion at any point.
        </p>

        <div className="mt-6 flex items-center gap-4 rounded-3xl border border-dashed border-line-strong bg-paper/50 p-3">
          <div className={cn('w-20 shrink-0 -rotate-3 text-brown/80')}>
            <BowlArt />
          </div>
          <div>
            <p className="font-display text-[17px] leading-tight text-ink">
              A craving is a request, not an order.
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink-muted">
              Chefs see aggregate demand, then choose what to cook and at what price. You only
              reserve once an offer feels right.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
