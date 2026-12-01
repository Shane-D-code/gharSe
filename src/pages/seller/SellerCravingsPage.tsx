import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  ChefHat,
  Clock3,
  Flame,
  MapPin,
  PackageOpen,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  UsersRound,
} from 'lucide-react'
import type { DemandCircle, DayLabel, MealTime } from '../../types'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { MetricCard } from '../../components/seller/MetricCard'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { AvatarStack } from '../../components/shared/Avatar'
import { Chip, TextInput } from '../../components/shared/Form'
import { Modal } from '../../components/shared/Modal'
import { ProgressBar, EstimateNote } from '../../components/shared/Misc'
import { EmptyState } from '../../components/shared/EmptyState'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { cn, plural } from '../../utils/cn'

const days: (DayLabel | 'All')[] = ['All', 'Today', 'Tomorrow', 'This weekend']
const meals: (MealTime | 'All')[] = ['All', 'Breakfast', 'Lunch', 'Dinner']

type SortKey = 'requests' | 'closing' | 'area'

const requestedCook = (circle: DemandCircle) => {
  const buffer = circle.confirmedReservations === 0 ? 0 : Math.max(1, Math.ceil(circle.confirmedReservations * 0.1))
  return Math.min(circle.targetPortions, circle.confirmedReservations + buffer)
}

export function SellerCravingsPage() {
  const navigate = useNavigate()
  const circles = useGharSeStore((state) => state.circles)
  const seller = useGharSeStore((state) => state.seller)
  const [day, setDay] = useState<DayLabel | 'All'>('All')
  const [meal, setMeal] = useState<MealTime | 'All'>('All')
  const [sort, setSort] = useState<SortKey>('requests')
  const [query, setQuery] = useState('')
  const [activeCircle, setActiveCircle] = useState<DemandCircle | null>(null)

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return [...circles]
      .filter((circle) => (day === 'All' ? true : circle.day === day))
      .filter((circle) => (meal === 'All' ? true : circle.time === meal))
      .filter((circle) =>
        term
          ? `${circle.dish} ${circle.cuisine} ${circle.area}`.toLowerCase().includes(term)
          : true,
      )
      .sort((a, b) => {
        if (sort === 'closing') return b.confirmedReservations - a.confirmedReservations
        if (sort === 'area') return a.area.localeCompare(b.area)
        return b.estimatedRequests - a.estimatedRequests
      })
  }, [circles, day, meal, query, sort])

  const totalRequests = circles.reduce((sum, circle) => sum + circle.estimatedRequests, 0)
  const totalReserved = circles.reduce((sum, circle) => sum + circle.confirmedReservations, 0)
  const readyCircles = circles.filter((circle) => circle.estimatedRequests >= circle.targetPortions * 0.6)
  const bestMatch = [...circles].sort((a, b) => b.estimatedRequests - a.estimatedRequests)[0]

  const notify = (circle: DemandCircle) => {
    toast.success(`Neighbours nudged for ${circle.dish}`, {
      description: `${circle.estimatedRequests} people nearby will see a note that ${seller.name} is considering this batch.`,
    })
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow={`Demand · ${seller.area} · ${seller.deliveryRadiusKm} km radius`}
        title="What the neighbourhood is craving"
        subtitle="Unmet demand circles near your kitchen. These are expressions of interest, not confirmed orders — send an offer and let neighbours reserve a portion."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/seller/food-drops')}
              icon={<PackageOpen className="size-3.5" />}
            >
              Post a food drop
            </Button>
            <Button
              size="sm"
              onClick={() =>
                bestMatch ? navigate(`/seller/offers/new?circle=${bestMatch.id}`) : navigate('/seller/offers/new')
              }
              icon={<Sparkles className="size-3.5" />}
              iconRight={<ArrowRight className="size-3.5" />}
            >
              Send an offer
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Expressed cravings"
          value={totalRequests}
          icon={<Flame className="size-[18px]" />}
          tone="mango"
          note={`${circles.length} open circles within ${seller.deliveryRadiusKm} km`}
        />
        <MetricCard
          label="Portions reserved"
          value={totalReserved}
          icon={<UsersRound className="size-[18px]" />}
          tone="sage"
          note="Real reservations currently in the system"
        />
        <MetricCard
          label="Ready to match"
          value={readyCircles.length}
          icon={<Target className="size-[18px]" />}
          tone="coral"
          note="Circles already past 60% of target interest"
        />
        <MetricCard
          label="Strongest signal"
          value={bestMatch ? bestMatch.estimatedRequests : 0}
          icon={<TrendingUp className="size-[18px]" />}
          tone="berry"
          note={bestMatch ? `${bestMatch.dish} · ${bestMatch.day.toLowerCase()} ${bestMatch.time.toLowerCase()}` : 'Waiting for demand'}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <SellerSection
          title="Open demand circles"
          subtitle="Grouped by dish, area and mealtime. Sorted by the freshest signal."
          action={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mango-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-mango-600">
              <Sparkles className="size-3" /> Simulated demand
            </span>
          }
          bodyClassName="p-3 sm:p-4"
        >
          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" />
                <TextInput
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search dish, cuisine or area"
                  aria-label="Search demand circles"
                  className="h-10 py-2 pl-9 text-xs"
                />
              </div>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                aria-label="Sort demand"
                className="input-base h-10 w-full py-2 text-xs sm:w-[170px]"
              >
                <option value="requests">Most requests</option>
                <option value="closing">Closest to target</option>
                <option value="area">Neighbourhood</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {days.map((item) => (
                <Chip key={item} active={day === item} onClick={() => setDay(item)}>
                  {item}
                </Chip>
              ))}
              <span className="mx-1 h-4 w-px bg-line" />
              {meals.map((item) => (
                <Chip key={item} active={meal === item} onClick={() => setMeal(item)}>
                  {item}
                </Chip>
              ))}
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                compact
                title="No circle matches that yet"
                description="Try another mealtime or search term. New cravings appear here as neighbours post them."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setDay('All')
                      setMeal('All')
                      setQuery('')
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-2.5 md:grid-cols-2">
                {filtered.map((circle) => {
                  const demandPercent = Math.round(
                    Math.min(100, (circle.estimatedRequests / circle.targetPortions) * 100),
                  )
                  return (
                    <article
                      key={circle.id}
                      className="group relative overflow-hidden rounded-2xl border border-line bg-cream-50/60 p-3 transition hover:border-brown/25 hover:bg-paper hover:shadow-soft"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={circle.image}
                          alt={circle.dish}
                          className="size-16 shrink-0 rounded-2xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-display text-[19px] leading-tight text-ink">
                                {circle.dish}
                              </p>
                              <p className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                                {circle.cuisine} · {circle.area}
                              </p>
                            </div>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mango-100 px-2 py-0.5 text-[8.5px] font-bold text-mango-600">
                              <Flame className="size-2.5" /> {circle.estimatedRequests}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9.5px] text-ink-muted">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="size-3 text-ink-faint" /> {circle.day}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock3 className="size-3 text-ink-faint" /> {circle.time}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="size-3 text-ink-faint" /> {circle.radiusKm} km
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-ink-muted">
                        {circle.note}
                      </p>

                      <div className="mt-2.5">
                        <div className="mb-1 flex items-center justify-between gap-2 text-[8.5px] font-bold uppercase tracking-[0.08em]">
                          <span className="text-ink-faint">
                            {circle.estimatedRequests} interested · {circle.targetPortions} target
                          </span>
                          <span className="text-mango-600">{demandPercent}%</span>
                        </div>
                        <ProgressBar
                          value={circle.estimatedRequests}
                          max={circle.targetPortions}
                          height="h-1.5"
                          tone="mango"
                        />
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <AvatarStack members={circle.members} total={circle.estimatedRequests} size="xs" />
                          <span className="shrink-0 text-[9px] font-bold text-sage-700">
                            {plural(circle.confirmedReservations, 'portion')} reserved
                          </span>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5 border-t border-line-soft pt-2.5">
                        <button
                          onClick={() => setActiveCircle(circle)}
                          className="press rounded-full border border-line bg-paper px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-ink-muted transition hover:border-brown/30 hover:text-ink"
                        >
                          View signal
                        </button>
                        <button
                          onClick={() => notify(circle)}
                          aria-label={`Notify neighbours about ${circle.dish}`}
                          className="press flex size-7 items-center justify-center rounded-full border border-line bg-paper text-ink-muted transition hover:border-coral/50 hover:text-coral-700"
                        >
                          <BellRing className="size-3" />
                        </button>
                        <Link
                          to={`/seller/offers/new?circle=${circle.id}`}
                          className="press ml-auto inline-flex items-center gap-1 rounded-full bg-coral px-2.5 py-1.5 text-[9px] font-bold text-ink shadow-[0_2px_0_0_#A83C24] transition hover:bg-coral-300"
                        >
                          Send offer <ArrowRight className="size-2.5" />
                        </Link>
                      </div>

                      <span className="pointer-events-none absolute -right-3 -top-3 size-12 rounded-full border border-dashed border-brown/10" />
                    </article>
                  )
                })}
              </div>
            )}

            <EstimateNote>
              Demand numbers are simulated interest from nearby customers. They are never treated as
              confirmed orders. Only the portions in “reserved” count toward your batch.
            </EstimateNote>
          </div>
        </SellerSection>

        <div className="space-y-4">
          <SellerSection title="Best match today" subtitle="Highest intent within your radius.">
            {bestMatch ? (
              <div>
                <div className="relative overflow-hidden rounded-2xl border border-mango-300/60 bg-mango-50/70 p-3">
                  <span className="tape -top-2 left-6 h-5 w-14" />
                  <div className="flex items-center gap-2.5">
                    <img
                      src={bestMatch.image}
                      alt={bestMatch.dish}
                      className="size-12 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-[18px] leading-tight text-ink">
                        {bestMatch.dish}
                      </p>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-brown/60">
                        {bestMatch.estimatedRequests} neighbours asking
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-line bg-paper p-2">
                      <p className="text-[7.5px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                        Suggested cook
                      </p>
                      <p className="mt-0.5 text-[20px] font-bold leading-none text-ink">
                        {requestedCook(bestMatch)}
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-paper p-2">
                      <p className="text-[7.5px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                        Reserved
                      </p>
                      <p className="mt-0.5 text-[20px] font-bold leading-none text-sage-700">
                        {bestMatch.confirmedReservations}
                      </p>
                    </div>
                  </div>
                  <Button
                    fullWidth
                    size="sm"
                    className="mt-2.5"
                    onClick={() => navigate(`/seller/offers/new?circle=${bestMatch.id}`)}
                    icon={<ChefHat className="size-3.5" />}
                    iconRight={<ArrowRight className="size-3.5" />}
                  >
                    Draft an offer
                  </Button>
                </div>
                <p className="mt-2 text-[9px] leading-relaxed text-ink-faint">
                  Suggested cook uses reserved portions plus a small freshness buffer. You set the
                  final quantity in the batch planner.
                </p>
              </div>
            ) : null}
          </SellerSection>

          <SellerSection title="How demand works" subtitle="Three honest rules.">
            <ol className="space-y-2.5">
              {[
                {
                  title: 'A craving is not an order',
                  body: 'Neighbours post what they want. We group matching requests into a circle by dish, area and mealtime.',
                },
                {
                  title: 'Offers turn interest into reservations',
                  body: 'When you send an offer, neighbours reserve a portion. Only reservations are counted in your batch.',
                },
                {
                  title: 'You stay in control',
                  body: 'Accept, pause or close a circle anytime. No batch is cooked until you confirm it.',
                },
              ].map((rule, index) => (
                <li key={rule.title} className="flex gap-2.5">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-ink font-sans text-[10px] font-bold text-cream-50">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[11px] font-bold text-ink">{rule.title}</p>
                    <p className="mt-0.5 text-[9.5px] leading-relaxed text-ink-muted">{rule.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </SellerSection>

          <div className="rounded-3xl border border-sage-200 bg-sage-50/80 p-4">
            <p className="eyebrow text-sage-700/70">Kitchen capacity</p>
            <p className="mt-1 font-display text-[20px] leading-tight text-ink">
              {seller.capacity} portions per day
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink-muted">
              You are matching {Math.min(seller.capacity, totalReserved)} of {seller.capacity} portion
              slots. Leave room for repeat customers and same-day requests.
            </p>
            <div className="mt-2">
              <ProgressBar value={totalReserved} max={seller.capacity} tone="sage" height="h-2" />
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={activeCircle !== null}
        onClose={() => setActiveCircle(null)}
        title={activeCircle?.dish ?? 'Demand signal'}
        description={
          activeCircle
            ? `${activeCircle.cuisine} · ${activeCircle.day}, ${activeCircle.time} · ${activeCircle.area}`
            : undefined
        }
        size="md"
        footer={
          activeCircle ? (
            <>
              <Button variant="outline" onClick={() => notify(activeCircle)} icon={<BellRing className="size-4" />}>
                Notify neighbours
              </Button>
              <Button
                onClick={() => navigate(`/seller/offers/new?circle=${activeCircle.id}`)}
                icon={<Sparkles className="size-4" />}
              >
                Send an offer
              </Button>
            </>
          ) : null
        }
      >
        {activeCircle ? (
          <div className="space-y-3 pb-1">
            <div className="flex gap-3">
              <img
                src={activeCircle.image}
                alt={activeCircle.dish}
                className="size-24 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="mango">{activeCircle.estimatedRequests} interested</Badge>
                  <Badge tone="sage">{activeCircle.confirmedReservations} reserved</Badge>
                  <Badge tone="neutral">{activeCircle.targetPortions} target</Badge>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">{activeCircle.note}</p>
                <p className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                  Posted {activeCircle.createdAt}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-cream-50/70 p-3">
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-ink-faint">Demand vs target</span>
                <span className="text-mango-600">
                  {Math.round(
                    Math.min(100, (activeCircle.estimatedRequests / activeCircle.targetPortions) * 100),
                  )}
                  %
                </span>
              </div>
              <div className="mt-1.5">
                <ProgressBar
                  value={activeCircle.estimatedRequests}
                  max={activeCircle.targetPortions}
                  tone="mango"
                  height="h-2.5"
                  segments={Math.min(12, activeCircle.targetPortions)}
                />
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[
                  { label: 'Interested', value: activeCircle.estimatedRequests },
                  { label: 'Reserved', value: activeCircle.confirmedReservations },
                  { label: 'Suggested', value: requestedCook(activeCircle) },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-line bg-paper p-2 text-center">
                    <p className="text-[17px] font-bold leading-none text-ink">{stat.value}</p>
                    <p className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="field-label">Neighbours in this circle</p>
              <div className="space-y-1.5">
                {activeCircle.members.map((member, index) => (
                  <div
                    key={`${member.name}-${index}`}
                    className="flex items-center justify-between rounded-xl border border-line-soft bg-paper px-2.5 py-1.5"
                  >
                    <span className="text-[11px] font-semibold text-ink">{member.name}</span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em]',
                        index < activeCircle.confirmedReservations
                          ? 'bg-sage-100 text-sage-700'
                          : 'bg-cream-100 text-ink-faint',
                      )}
                    >
                      {index < activeCircle.confirmedReservations ? 'Reserved' : 'Interested'}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-1.5 text-[9px] text-ink-faint">
                Showing {activeCircle.members.length} of {activeCircle.estimatedRequests} interested
                neighbours. Names are demo data.
              </p>
            </div>

            <EstimateNote>
              Sending an offer does not cook a batch. Neighbours choose whether to reserve, and you
              confirm the final quantity afterwards.
            </EstimateNote>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
