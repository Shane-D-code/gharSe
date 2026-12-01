import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  MapPin,
  Plus,
  Sparkles,
  UsersRound,
} from 'lucide-react'
import { CustomerRootHeader } from '../../components/customer/CustomerRootHeader'
import { DemandCircleCard, CircleMiniCard } from '../../components/customer/DemandCircleCard'
import { Button } from '../../components/shared/Button'
import { Badge } from '../../components/shared/Badge'
import { SectionHeader } from '../../components/shared/SectionHeader'
import { EstimateNote } from '../../components/shared/Misc'
import { HandArrow } from '../../components/shared/Doodle'
import { useGharSeStore } from '../../store/useGharSeStore'
import { cn, inr } from '../../utils/cn'

const steps = [
  {
    icon: Sparkles,
    title: 'Crave out loud',
    body: 'One person says “rajma chawal tomorrow”. No menu scrolling.',
    tone: 'bg-coral-100 text-coral-700',
  },
  {
    icon: UsersRound,
    title: 'Neighbours gather',
    body: 'Nearby cravings are grouped into one circle — interest, not orders.',
    tone: 'bg-mango-100 text-mango-600',
  },
  {
    icon: ChefHat,
    title: 'A chef says yes',
    body: 'Only when the batch makes sense does a kitchen open reservations.',
    tone: 'bg-sage-100 text-sage-700',
  },
]

export function CirclesPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const circles = useGharSeStore((state) => state.circles)
  const activeCircleId = useGharSeStore((state) => state.activeCircleId)
  const activeCravingId = useGharSeStore((state) => state.activeCravingId)
  const cravings = useGharSeStore((state) => state.cravings)
  const offers = useGharSeStore((state) => state.offers)
  const customer = useGharSeStore((state) => state.customer)

  const selectedId = params.get('circle') ?? activeCircleId ?? circles[0]?.id
  const selected = circles.find((circle) => circle.id === selectedId) ?? circles[0]
  const others = circles.filter((circle) => circle.id !== selected?.id)
  const myCraving = cravings.find((craving) => craving.id === activeCravingId)

  const totals = useMemo(
    () =>
      circles.reduce(
        (sum, circle) => ({
          requests: sum.requests + circle.estimatedRequests,
          confirmed: sum.confirmed + circle.confirmedReservations,
          portions: sum.portions + circle.targetPortions,
        }),
        { requests: 0, confirmed: 0, portions: 0 },
      ),
    [circles],
  )

  const offersForSelected = selected
    ? offers.filter(
        (offer) =>
          offer.dish.toLowerCase().includes(selected.dish.toLowerCase().split(' ')[0]) ||
          selected.dish.toLowerCase().includes(offer.dish.toLowerCase().split(' ')[0]),
      )
    : []

  const select = (id: string) => {
    const next = new URLSearchParams(params)
    next.set('circle', id)
    setParams(next, { replace: true })
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (!selected) {
    return (
      <div>
        <CustomerRootHeader eyebrow="Nearby demand" title="Craving circles" />
        <div className="px-5 pt-6">
          <div className="rounded-3xl border border-dashed border-line-strong bg-paper/60 p-8 text-center">
            <p className="font-display text-xl text-ink">No circles yet</p>
            <p className="mt-1 text-xs text-ink-muted">Post the first craving in {customer.area}.</p>
            <Button className="mt-4" onClick={() => navigate('/customer/crave')} icon={<Plus className="size-4" />}>
              Post a craving
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-6">
      <CustomerRootHeader
        eyebrow="Nearby demand"
        title={
          <>
            Craving <span className="italic text-brown">circles</span>
          </>
        }
        subtitle="See what your neighbourhood wants to eat. Add your voice — a circle only becomes a batch when enough people are in."
        right={
          <Link
            to="/customer/crave"
            className="press inline-flex items-center gap-1 rounded-full border border-line bg-paper/80 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ink transition hover:border-coral/50"
          >
            <Plus className="size-3 text-coral-600" /> New
          </Link>
        }
      />

      <div className="mt-4 px-5">
        <div className="grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-paper/80 p-1 shadow-soft">
          {[
            { label: 'Circles', value: circles.length, suffix: 'nearby' },
            { label: 'Cravings', value: totals.requests, suffix: 'expressed' },
            { label: 'Reserved', value: totals.confirmed, suffix: 'portions' },
          ].map((stat) => (
            <div key={stat.label} className="px-2 py-2 text-center">
              <p className="font-display text-[22px] leading-none text-ink">{stat.value}</p>
              <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                {stat.label}
              </p>
              <p className="text-[8px] text-ink-faint/80">{stat.suffix}</p>
            </div>
          ))}
        </div>
      </div>

      {myCraving ? (
        <div className="mt-3 px-5">
          <div className="flex items-center gap-2.5 rounded-2xl border border-coral-200 bg-coral-50/70 px-3 py-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-paper text-coral-700">
              <CheckCircle2 className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-ink">Your craving is in a circle</p>
              <p className="truncate text-[10px] text-ink-muted">
                “{myCraving.rawInput}” · {myCraving.day} {myCraving.time}
              </p>
            </div>
            <Link
              to="/customer/crave"
              className="shrink-0 text-[9px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              Edit
            </Link>
          </div>
        </div>
      ) : null}

      <section className="mt-4 px-5">
        <DemandCircleCard circle={selected} />
        <div className="mt-2 flex items-center gap-2">
          <MapPin className="size-3 text-ink-faint" />
          <p className="text-[9.5px] text-ink-faint">
            Showing demand for {selected.area} · {selected.radiusKm} km radius · {selected.createdAt}
          </p>
        </div>
      </section>

      {offersForSelected.length > 0 ? (
        <section className="mt-4 px-5">
          <div className="relative overflow-hidden rounded-2xl border border-sage-200 bg-sage-50/80 p-3.5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper text-sage-700">
                <ChefHat className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-bold text-ink">
                  {offersForSelected.length} chef{offersForSelected.length > 1 ? 's' : ''} already
                  cooking {selected.dish}
                </p>
                <p className="mt-0.5 text-[10px] text-ink-muted">
                  Offers start at {inr(Math.min(...offersForSelected.map((offer) => offer.price)))} per
                  portion.
                </p>
              </div>
              <Link
                to={`/customer/chefs?dish=${encodeURIComponent(selected.dish)}`}
                className="press inline-flex shrink-0 items-center gap-1 rounded-full bg-ink px-3 py-2 text-[10px] font-bold text-cream-50"
              >
                View <ArrowRight className="size-3" />
              </Link>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {offersForSelected.slice(0, 4).map((offer) => (
                <Badge key={offer.id} tone="sage">
                  {offer.chefName} · {inr(offer.price)}
                </Badge>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className="mt-6 px-5">
          <SectionHeader
            eyebrow="Keep exploring"
            title="Other circles nearby"
            subtitle="Tap a circle to see its demand, timing and chef offers."
          />
          <div className="mt-3 space-y-2">
            {others.map((circle) => (
              <CircleMiniCard
                key={circle.id}
                circle={circle}
                active={circle.id === selected.id}
                onSelect={() => select(circle.id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-6 px-5">
        <SectionHeader eyebrow="The idea" title="How a circle becomes a batch" />
        <div className="mt-3 space-y-2">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div
                key={step.title}
                className="relative flex items-center gap-3 rounded-2xl border border-line bg-paper/80 p-3"
              >
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-2xl', step.tone)}>
                  <Icon className="size-[18px]" strokeWidth={1.7} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold text-ink">
                    <span className="mr-1 font-display text-mango-500">0{index + 1}</span>
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-ink-muted">{step.body}</p>
                </div>
                {index < steps.length - 1 ? (
                  <span className="absolute -bottom-2 left-[30px] z-10 h-2 w-px bg-line-strong" />
                ) : null}
              </div>
            )
          })}
        </div>
        <EstimateNote className="mt-3">
          <strong>Estimated cravings are not orders.</strong> They show interest from neighbours.
          Only confirmed reservations become a chef&apos;s cooking plan — and nothing is charged in
          this demo.
        </EstimateNote>
      </section>

      <section className="mt-6 px-5">
        <div className="relative overflow-hidden rounded-[26px] border border-mango-300/70 bg-mango-100 p-4">
          <span className="tape -top-2.5 left-7" />
          <p className="eyebrow text-brown/60">Missing your dish?</p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <div>
              <h3 className="font-display text-[23px] leading-tight text-ink">
                Start a circle of your own.
              </h3>
              <p className="mt-1 max-w-[28ch] text-[10.5px] leading-relaxed text-brown/80">
                It takes one sentence. We&apos;ll find the neighbours, you decide if the offer is
                worth it.
              </p>
              <Button
                className="mt-3"
                size="sm"
                onClick={() => navigate('/customer/crave')}
                icon={<Sparkles className="size-3.5" />}
                iconRight={<ArrowRight className="size-3.5" />}
              >
                Post a craving
              </Button>
            </div>
            <HandArrow className="mb-2 h-10 w-10 shrink-0 rotate-[35deg] text-brown/25" />
          </div>
        </div>
      </section>
    </div>
  )
}
