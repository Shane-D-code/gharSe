import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ChefHat,
  PackageOpen,
  Search,
  SlidersHorizontal,
  Sparkles,
  Store,
  X,
} from 'lucide-react'
import { CustomerAppBar } from '../../components/shared/CustomerAppBar'
import { ChefOfferCard } from '../../components/customer/ChefOfferCard'
import { ChefCard } from '../../components/customer/ChefCard'
import { Button } from '../../components/shared/Button'
import { Badge } from '../../components/shared/Badge'
import { EmptyState } from '../../components/shared/EmptyState'
import { Chip, Select } from '../../components/shared/Form'
import { EstimateNote } from '../../components/shared/Misc'
import { HandArrow } from '../../components/shared/Doodle'
import { BowlArt } from '../../components/shared/Illustrations'
import { useGharSeStore } from '../../store/useGharSeStore'
import { chefs } from '../../data/mockChefs'
import { cn, inr } from '../../utils/cn'

type Filter = 'all' | 'drops' | 'daily' | 'regional'
type Sort = 'recommended' | 'price' | 'rating' | 'earliest'
type View = 'offers' | 'kitchens'

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All offers' },
  { id: 'drops', label: 'Food drops' },
  { id: 'daily', label: 'Home chefs' },
  { id: 'regional', label: 'Regional' },
]

const regionalCuisines = ['Bengali', 'Andhra', 'Gujarati', 'Hyderabadi', 'South Indian']

const dayOrder = (day: string) =>
  day === 'Today' ? 0 : day === 'Tomorrow' ? 1 : 2

const dishTokens = (dish: string) =>
  dish
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((token) => token.length > 2)

const dishMatches = (name: string, dish: string) => {
  const tokens = dishTokens(dish)
  if (tokens.length === 0) return true
  const normalized = name.toLowerCase()
  return tokens.every((token) => normalized.includes(token))
}

export function ChefsPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const offers = useGharSeStore((state) => state.offers)
  const circles = useGharSeStore((state) => state.circles)
  const dishFilter = params.get('dish') ?? ''
  const section = params.get('section')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>(() => {
    if (section === 'drops') return 'drops'
    if (section === 'regional') return 'regional'
    if (section === 'chefs') return 'daily'
    return 'all'
  })
  const [sort, setSort] = useState<Sort>('recommended')
  const [view, setView] = useState<View>('offers')

  const [lastSection, setLastSection] = useState(section)
  if (section !== lastSection) {
    setLastSection(section)
    if (section === 'drops') setFilter('drops')
    else if (section === 'regional') setFilter('regional')
    else if (section === 'chefs') setFilter('daily')
  }

  const matchingCircle = useMemo(() => {
    if (!dishFilter) return undefined
    return circles.find((circle) => dishMatches(circle.dish, dishFilter))
  }, [circles, dishFilter])

  const filteredOffers = useMemo(() => {
    let list = [...offers]

    if (dishFilter) list = list.filter((offer) => dishMatches(offer.dish, dishFilter))
    if (filter === 'drops') list = list.filter((offer) => offer.kind === 'drop')
    if (filter === 'daily') list = list.filter((offer) => offer.kind === 'daily')
    if (filter === 'regional') {
      list = list.filter((offer) => regionalCuisines.includes(offer.cuisine))
    }
    if (query.trim()) {
      const text = query.trim().toLowerCase()
      list = list.filter((offer) =>
        [offer.dish, offer.chefName, offer.cuisine, ...offer.tags]
          .join(' ')
          .toLowerCase()
          .includes(text),
      )
    }

    list.sort((a, b) => {
      switch (sort) {
        case 'price':
          return a.price - b.price
        case 'rating':
          return b.rating - a.rating
        case 'earliest':
          return dayOrder(a.day) - dayOrder(b.day) || a.time.localeCompare(b.time)
        default:
          return b.rating - a.rating || b.portions - a.portions
      }
    })
    return list
  }, [offers, dishFilter, filter, query, sort])

  const filteredChefs = useMemo(() => {
    let list = [...chefs]
    if (dishFilter) {
      list = list.filter((chef) => {
        if (dishMatches(chef.signatureDish, dishFilter)) return true
        return offers.some((offer) => offer.chefId === chef.id && dishMatches(offer.dish, dishFilter))
      })
    }
    if (filter === 'drops') {
      const dropChefs = new Set(
        offers.filter((offer) => offer.kind === 'drop').map((offer) => offer.chefId),
      )
      list = list.filter((chef) => dropChefs.has(chef.id))
    }
    if (filter === 'regional') {
      list = list.filter((chef) =>
        chef.cuisines.some((cuisine) => regionalCuisines.includes(cuisine)),
      )
    }
    if (filter === 'daily') {
      const dailyChefs = new Set(
        offers.filter((offer) => offer.kind === 'daily').map((offer) => offer.chefId),
      )
      list = list.filter((chef) => dailyChefs.has(chef.id))
    }
    if (query.trim()) {
      const text = query.trim().toLowerCase()
      list = list.filter((chef) =>
        [chef.name, chef.tagline, chef.area, ...chef.cuisines]
          .join(' ')
          .toLowerCase()
          .includes(text),
      )
    }
    return list.sort((a, b) => b.rating - a.rating)
  }, [offers, dishFilter, filter, query])

  const clearDish = () => {
    const next = new URLSearchParams(params)
    next.delete('dish')
    setParams(next, { replace: true })
  }

  const resetAll = () => {
    setParams({}, { replace: true })
    setQuery('')
    setFilter('all')
    setSort('recommended')
  }

  const lowestPrice =
    filteredOffers.length > 0 ? Math.min(...filteredOffers.map((offer) => offer.price)) : 0

  return (
    <div className="pb-8">
      <CustomerAppBar
        title={dishFilter ? dishFilter : 'Chefs & offers'}
        subtitle={dishFilter ? 'Step 4 of 6 · Choose a kitchen' : 'Home kitchens near you'}
        showBell
      />

      <div className="px-5 pt-4">
        {dishFilter ? (
          <div className="relative overflow-hidden rounded-[26px] border border-line bg-paper p-4 shadow-card">
            <div className="pointer-events-none absolute -right-10 -top-10 size-28 rounded-full bg-mango-100" />
            <div className="relative">
              <div className="flex items-center justify-between gap-2">
                <span className="stamp">
                  <Sparkles className="size-3" /> Matched demand
                </span>
                <button
                  onClick={clearDish}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-cream-50 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-muted transition hover:text-ink"
                >
                  Clear <X className="size-2.5" />
                </button>
              </div>
              <h1 className="mt-2 font-display text-[26px] leading-tight tracking-[-0.02em] text-ink">
                {filteredOffers.length} chef{filteredOffers.length === 1 ? '' : 's'} cooking{' '}
                <span className="italic text-brown">{dishFilter}</span>
              </h1>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                {matchingCircle
                  ? `${matchingCircle.estimatedRequests} neighbours expressed this craving in ${matchingCircle.area}. Only ${matchingCircle.confirmedReservations} portions are confirmed.`
                  : 'Compare batch pricing, ratings and pickup windows before you reserve.'}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {matchingCircle ? (
                  <>
                    <Badge tone="mango">{matchingCircle.day} · {matchingCircle.time}</Badge>
                    <Badge tone="coral">{matchingCircle.estimatedRequests} cravings</Badge>
                    <Badge tone="sage">{matchingCircle.confirmedReservations} confirmed</Badge>
                  </>
                ) : null}
                {lowestPrice > 0 ? <Badge tone="neutral">from {inr(lowestPrice)}</Badge> : null}
              </div>
            </div>
            <HandArrow className="absolute -bottom-1 right-4 h-9 w-9 rotate-[30deg] text-brown/25" />
          </div>
        ) : (
          <div>
            <h1 className="font-display text-[30px] leading-[1.02] tracking-[-0.025em] text-ink">
              Pick a kitchen that <span className="italic text-brown">feels right.</span>
            </h1>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">
              Verified home chefs, small batches and honest prices. Every dish is cooked after it
              is reserved.
            </p>
          </div>
        )}

        <div className="mt-4 flex items-center gap-1.5 rounded-2xl border border-line bg-paper p-1.5 pl-3 shadow-soft focus-within:border-coral/50 focus-within:ring-4 focus-within:ring-coral/10">
          <Search className="size-4 shrink-0 text-ink-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search dish, chef or cuisine..."
            aria-label="Search offers and kitchens"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-[12px] text-ink outline-none placeholder:text-ink-faint"
          />
          {query ? (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="rounded-full p-1 text-ink-faint hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="hide-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            {filters.map((item) => (
              <Chip
                key={item.id}
                active={filter === item.id}
                onClick={() => {
                  setFilter(item.id)
                  setView('offers')
                }}
              >
                {item.label}
              </Chip>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="segmented">
            <button
              onClick={() => setView('offers')}
              className={cn('segmented-item', view === 'offers' && 'segmented-item-active')}
            >
              Offers · {filteredOffers.length}
            </button>
            <button
              onClick={() => setView('kitchens')}
              className={cn('segmented-item', view === 'kitchens' && 'segmented-item-active')}
            >
              Kitchens · {filteredChefs.length}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="size-3 text-ink-faint" />
            <Select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="h-8 w-[116px] rounded-full border-line bg-paper px-2.5 py-0 text-[10px] font-semibold"
              aria-label="Sort offers"
            >
              <option value="recommended">Recommended</option>
              <option value="price">Lowest price</option>
              <option value="rating">Top rated</option>
              <option value="earliest">Earliest</option>
            </Select>
          </div>
        </div>

        {view === 'offers' ? (
          <div className="mt-4 space-y-3">
            {filteredOffers.length === 0 ? (
              <EmptyState
                title={dishFilter ? `No live offers for ${dishFilter} yet` : 'No offers match that'}
                description={
                  dishFilter
                    ? 'Chefs may still be deciding. Start or join a demand circle so they know you are waiting.'
                    : 'Try a different search or filter. New batches are added every morning.'
                }
                illustration={<BowlArt />}
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button size="sm" variant="outline" onClick={resetAll}>
                      Clear filters
                    </Button>
                    <Button size="sm" onClick={() => navigate('/customer/crave')} icon={<Sparkles className="size-3.5" />}>
                      Post a craving
                    </Button>
                  </div>
                }
              />
            ) : (
              filteredOffers.map((offer) => <ChefOfferCard key={offer.id} offer={offer} />)
            )}

            {filteredOffers.length > 0 ? (
              <EstimateNote>
                Prices are per portion and set by each home chef. Nothing is charged until a real
                payment integration is connected — this demo only reserves a portion.
              </EstimateNote>
            ) : null}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {filteredChefs.length === 0 ? (
              <EmptyState
                title="No kitchens match that"
                description="Try clearing the search or exploring all nearby kitchens."
                illustration={<BowlArt />}
                action={
                  <Button size="sm" variant="outline" onClick={resetAll}>
                    Show all kitchens
                  </Button>
                }
              />
            ) : (
              filteredChefs.map((chef) => <ChefCard key={chef.id} chef={chef} className="w-full" />)
            )}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            onClick={() => navigate('/customer/circles')}
            className="group rounded-2xl border border-line bg-paper/80 p-3 text-left transition hover:border-brown/25 hover:bg-paper"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-mango-100 text-mango-600">
              <Sparkles className="size-4" />
            </span>
            <p className="mt-2 text-[11px] font-bold text-ink">See nearby demand</p>
            <p className="mt-0.5 text-[9.5px] leading-relaxed text-ink-muted">
              Join a circle before chefs respond
            </p>
          </button>
          <button
            onClick={() => {
              setFilter('drops')
              setView('offers')
            }}
            className="group rounded-2xl border border-line bg-paper/80 p-3 text-left transition hover:border-brown/25 hover:bg-paper"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-sage-100 text-sage-700">
              <PackageOpen className="size-4" />
            </span>
            <p className="mt-2 text-[11px] font-bold text-ink">Today&apos;s food drops</p>
            <p className="mt-0.5 text-[9.5px] leading-relaxed text-ink-muted">
              Limited batches, pre-order to claim
            </p>
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-line-strong bg-paper/50 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <ChefHat className="size-4 text-brown/70" />
            <p className="text-[10px] leading-relaxed text-ink-muted">
              Every kitchen is FSSAI-verified for this demo.
            </p>
          </div>
          <button
            onClick={() => navigate('/customer/chefs?section=regional')}
            className="inline-flex shrink-0 items-center gap-1 text-[9px] font-bold uppercase tracking-[0.1em] text-coral-700"
          >
            <Store className="size-3" /> Regional
            <ArrowRight className="size-3" />
          </button>
        </div>
      </div>
    </div>
  )
}
