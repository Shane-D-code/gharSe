import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Bell,
  ChevronDown,
  CookingPot,
  MapPin,
  MapPinned,
  PackageOpen,
  Search,
  Sparkles,
  UsersRound,
} from 'lucide-react'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { ChefAvatar } from '../../components/shared/Avatar'
import { Logo } from '../../components/shared/Logo'
import { ThaliArt } from '../../components/shared/Illustrations'
import { Sparkle, ScribbleUnderline, HandArrow } from '../../components/shared/Doodle'
import { FoodDropCard } from '../../components/customer/FoodDropCard'
import { ChefCard } from '../../components/customer/ChefCard'
import { ChefOfferCard } from '../../components/customer/ChefOfferCard'
import { LocationSheet } from '../../components/customer/LocationSheet'
import { SectionHeader } from '../../components/shared/SectionHeader'
import { Rating } from '../../components/shared/Misc'
import { chefs } from '../../data/mockChefs'
import { inr } from '../../utils/cn'

const categories = [
  {
    label: 'Home Meals',
    icon: CookingPot,
    tone: 'bg-coral-100 text-coral-700',
    to: '/customer/chefs',
  },
  {
    label: 'Regional',
    icon: MapPinned,
    tone: 'bg-mango-100 text-mango-600',
    to: '/customer/chefs?section=regional',
  },
  {
    label: 'Food Drops',
    icon: PackageOpen,
    tone: 'bg-sage-100 text-sage-700',
    to: '/customer/chefs?section=drops',
  },
  {
    label: 'Bulk Orders',
    icon: UsersRound,
    tone: 'bg-berry-100 text-berry-600',
    to: '/customer/crave?q=Bulk%20order%20for%208%20people%20this%20weekend',
  },
]

export function CustomerHomePage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [locationOpen, setLocationOpen] = useState(false)
  const customer = useGharSeStore((state) => state.customer)
  const foodDrops = useGharSeStore((state) => state.foodDrops)
  const circles = useGharSeStore((state) => state.circles)
  const offers = useGharSeStore((state) => state.offers)
  const orders = useGharSeStore((state) => state.orders)
  const tasteMemory = useGharSeStore((state) => state.tasteMemory)
  const setCravingDraft = useGharSeStore((state) => state.setCravingDraft)
  const notifications = useGharSeStore((state) => state.notifications)
  const firstName = customer.name.split(' ')[0]

  const activeDrops = foodDrops.filter((drop) => drop.active).slice(0, 5)
  const popularChefs = chefs.slice(0, 5)
  const recentOrders = useMemo(
    () =>
      orders
        .filter((order) => order.customerId === customer.id && order.status === 'delivered')
        .slice(0, 3),
    [orders, customer.id],
  )
  const recommendedOffers = useMemo(() => {
    const preferred = tasteMemory.cuisines
    return [...offers]
      .sort((a, b) => {
        const aScore = preferred.includes(a.cuisine) ? 1 : 0
        const bScore = preferred.includes(b.cuisine) ? 1 : 0
        return bScore - aScore || b.rating - a.rating
      })
      .slice(0, 4)
  }, [offers, tasteMemory.cuisines])

  const startCraving = (value: string) => {
    const text = value.trim()
    if (!text) {
      toast.info('Tell us what you are craving', {
        description: 'A dish, a mood, a budget — anything works.',
      })
      return
    }
    setCravingDraft(text)
    navigate(`/customer/crave?q=${encodeURIComponent(text)}`)
  }

  const reorder = (dish: string) => {
    const offer = offers.find(
      (item) => item.dish.toLowerCase().includes(dish.toLowerCase()) && item.portions > 0,
    )
    if (offer) {
      navigate(`/customer/checkout?offer=${offer.id}`)
      return
    }
    startCraving(`I want homemade ${dish.toLowerCase()} tomorrow afternoon under ₹150`)
  }

  return (
    <div className="pb-8">
      <header className="px-5 pt-5">
        <div className="flex items-center justify-between gap-2">
          <Logo size="sm" className="pt-0.5" />
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setLocationOpen(true)}
              className="press flex items-center gap-1 rounded-full border border-line bg-paper/80 py-1.5 pl-2.5 pr-2 text-[10px] font-semibold text-ink transition hover:border-brown/30"
            >
              <MapPin className="size-3 text-coral-600" />
              <span className="max-w-[74px] truncate">{customer.area}</span>
              <ChevronDown className="size-3 text-ink-faint" />
            </button>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('gharse:open-notifications'))}
              className="press relative flex size-8 items-center justify-center rounded-full border border-line bg-paper/80 text-ink"
              aria-label="Notifications"
            >
              <Bell className="size-3.5" />
              {notifications.some((notification) => !notification.read) ? (
                <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-coral ring-2 ring-paper" />
              ) : null}
            </button>
            <Link to="/customer/profile" aria-label="Open profile">
              <ChefAvatar
                variant={2}
                tone="coral"
                size={32}
                name={customer.name}
                className="rounded-full border-2 border-paper shadow-sm"
              />
            </Link>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-[12px] font-medium text-ink-muted">
            Hi, {firstName}! <span className="text-[14px]">👋</span>{' '}
            <span className="font-hand text-[16px] text-brown/70">good to see you</span>
          </p>
          <h1 className="relative mt-1 font-display text-[31px] leading-[1.02] tracking-[-0.025em] text-ink">
            What are you
            <br />
            <span className="relative inline-block italic">
              craving
              <ScribbleUnderline className="absolute -bottom-2 left-0 h-2.5 w-full text-coral/80" />
            </span>{' '}
            today?
          </h1>
        </div>

        <form
          className="mt-5"
          onSubmit={(event) => {
            event.preventDefault()
            startCraving(search)
          }}
        >
          <div className="flex items-center gap-1.5 rounded-[20px] border border-line bg-paper p-1.5 pl-3.5 shadow-card transition focus-within:border-coral/50 focus-within:ring-4 focus-within:ring-coral/10">
            <Search className="size-4 shrink-0 text-ink-faint" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tell us what you want to eat..."
              aria-label="Tell us what you want to eat"
              className="min-w-0 flex-1 bg-transparent py-2 text-[12px] text-ink outline-none placeholder:text-ink-faint"
            />
            <button
              type="submit"
              aria-label="Understand my craving"
              className="press flex size-9 shrink-0 items-center justify-center rounded-[14px] bg-coral text-ink shadow-[0_2px_0_0_#A83C24] transition hover:bg-coral-300"
            >
              <Sparkle className="size-4" />
            </button>
          </div>
        </form>
        <div className="mt-2 flex items-center gap-1.5 pl-1">
          <span className="font-hand text-[15px] text-brown/60">try</span>
          {['rajma chawal under ₹120', 'bengali fish curry'].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => startCraving(`I want homemade ${suggestion} tomorrow afternoon`)}
              className="rounded-full border border-dashed border-line-strong px-2 py-0.5 text-[9px] font-medium text-ink-muted transition hover:border-coral/50 hover:text-brown"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2">
          {categories.map((category) => {
            const Icon = category.icon
            return (
              <Link
                key={category.label}
                to={category.to}
                className="group flex flex-col items-center gap-1.5"
              >
                <span
                  className={`flex size-12 items-center justify-center rounded-[18px] border border-line/60 ${category.tone} shadow-soft transition group-hover:-translate-y-0.5 group-hover:shadow-card`}
                >
                  <Icon className="size-[21px]" strokeWidth={1.7} />
                </span>
                <span className="text-center text-[9.5px] font-semibold leading-tight text-ink-soft">
                  {category.label}
                </span>
              </Link>
            )
          })}
        </div>
      </header>

      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05 }}
        className="mt-5 px-5"
      >
        <div className="relative overflow-hidden rounded-[26px] border border-mango-300/70 bg-mango-100 p-5 pb-4 shadow-card">
          <span className="tape -top-2.5 left-7" />
          <span className="pointer-events-none absolute -right-5 -top-5 flex size-20 items-center justify-center rounded-full border border-dashed border-brown/20 text-[7px] font-bold uppercase leading-tight tracking-[0.15em] text-brown/50">
            Cooked
            <br />
            only for
            <br />
            you
          </span>
          <div className="relative z-10 w-[62%]">
            <p className="eyebrow mb-1.5 text-brown/60">Demand-first kitchen</p>
            <h2 className="font-display text-[28px] leading-[0.98] tracking-[-0.02em] text-ink">
              Crave it.
              <br />
              <span className="italic text-brown">We&apos;ll cook it.</span>
            </h2>
            <p className="mt-2 max-w-[210px] text-[10.5px] leading-relaxed text-brown/80">
              Tell us what your heart wants. Nearby home chefs cook it in one fresh batch.
            </p>
            <button
              onClick={() => navigate('/customer/crave')}
              className="press mt-3 inline-flex items-center gap-1.5 rounded-full bg-coral px-3.5 py-2 text-[11px] font-bold text-ink shadow-[0_3px_0_0_#A83C24]"
            >
              Post a craving <ArrowRight className="size-3" />
            </button>
            <p className="mt-2.5 font-hand text-[15px] leading-none text-brown/65">
              made after you ask
            </p>
          </div>
          <ThaliArt className="absolute -bottom-7 -right-7 w-[198px] rotate-[-5deg]" />
          <Sparkles className="absolute right-[46%] top-4 size-3.5 text-coral" />
          <HandArrow className="absolute -bottom-1 right-4 h-9 w-9 rotate-[-20deg] text-brown/30" />
        </div>
      </motion.section>

      <section className="mt-6">
        <div className="px-5">
          <SectionHeader
            title="Today's Food Drops"
            subtitle="Limited batches, pre-order before they sell out."
            action={
              <Link
                to="/customer/chefs?section=drops"
                className="inline-flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700"
              >
                View all <ArrowRight className="size-3" />
              </Link>
            }
          />
        </div>
        <div className="hide-scrollbar mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
          {activeDrops.map((drop) => (
            <FoodDropCard key={drop.id} drop={drop} />
          ))}
        </div>
      </section>

      <section className="mt-6 px-5">
        <SectionHeader
          eyebrow="Nearby demand"
          title="Trending cravings"
          action={
            <Link to="/customer/circles" className="text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700">
              All circles
            </Link>
          }
        />
        <div className="mt-3 space-y-2">
          {circles.slice(0, 3).map((circle) => (
            <button
              key={circle.id}
              onClick={() =>
                startCraving(
                  `I want homemade ${circle.dish.toLowerCase()} ${circle.day.toLowerCase()} ${circle.time.toLowerCase()} under ₹${circle.targetPortions > 0 ? 150 : 120}`,
                )
              }
              className="group flex w-full items-center gap-3 rounded-2xl border border-line bg-paper/80 p-2.5 text-left transition hover:border-brown/25 hover:bg-paper"
            >
              <img src={circle.image} alt={circle.dish} className="size-11 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold text-ink">{circle.dish}</p>
                <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-ink-faint">
                  {circle.day} · {circle.time} · {circle.area}
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-mango-50 px-2 py-1 text-[9px] font-bold text-mango-600">
                <Sparkles className="size-2.5" /> {circle.estimatedRequests} craving
              </div>
              <ArrowRight className="size-3.5 text-ink-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <div className="px-5">
          <SectionHeader
            title="Popular near you"
            subtitle="Home chefs your neighbours keep coming back to."
            action={
              <Link to="/customer/chefs" className="text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700">
                See all
              </Link>
            }
          />
        </div>
        <div className="hide-scrollbar mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
          {popularChefs.map((chef) => (
            <ChefCard key={chef.id} chef={chef} />
          ))}
        </div>
      </section>

      <section className="mt-6 px-5">
        <div className="relative overflow-hidden rounded-3xl border border-sage-200 bg-sage-50/80 p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage-200 text-sage-700">
              <Sparkles className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="eyebrow text-sage-700/70">Picked for you</p>
              <p className="mt-1 font-display text-[18px] leading-tight text-ink">
                Because you love {tasteMemory.cuisines[0]} food
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-ink-muted">
                Your Taste Memory says {tasteMemory.spiceLevel.toLowerCase()} spice, little oil and
                a soft spot for rajma. Here&apos;s what matches today.
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {tasteMemory.cuisines.slice(0, 3).map((cuisine) => (
                  <span key={cuisine} className="rounded-full bg-paper px-2 py-0.5 text-[9px] font-semibold text-sage-700">
                    {cuisine}
                  </span>
                ))}
              </div>
              <Link
                to="/customer/profile"
                className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-sage-700 underline decoration-sage-300 underline-offset-2"
              >
                Edit Taste Memory <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
        </div>
        <div className="hide-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
          {recommendedOffers.map((offer) => (
            <ChefOfferCard key={offer.id} offer={offer} compact />
          ))}
        </div>
      </section>

      <section className="mt-6 px-5">
        <SectionHeader
          title="Recently ordered"
          subtitle="The meals you loved, one tap away."
          action={
            <Link to="/customer/orders" className="text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700">
              Orders
            </Link>
          }
        />
        <div className="mt-3 space-y-2">
          {recentOrders.map((order) => (
            <div
              key={order.id}
              className="flex items-center gap-3 rounded-2xl border border-line bg-paper/80 p-2.5"
            >
              <img src={order.image} alt={order.dish} className="size-12 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-bold text-ink">{order.dish}</p>
                <p className="text-[9px] text-ink-muted">
                  {order.chefName} · {order.code} · {order.total !== undefined ? inr(order.total) : ''}
                </p>
                <div className="mt-0.5 flex items-center gap-1">
                  <Rating value={4.7} />
                  <span className="text-[8px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
                    repeat favourite
                  </span>
                </div>
              </div>
              <button
                onClick={() => reorder(order.dish)}
                className="press shrink-0 rounded-full border border-line bg-cream-50 px-3 py-1.5 text-[10px] font-bold text-ink transition hover:border-coral/50 hover:bg-coral-50"
              >
                Order again
              </button>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-8 px-5 pb-4">
        <div className="rounded-3xl border border-dashed border-line-strong px-5 py-4 text-center">
          <p className="font-hand text-[20px] leading-tight text-brown/80">
            “No menus to scroll forever. Just say what you crave.”
          </p>
          <p className="mt-1.5 text-[8px] font-bold uppercase tracking-[0.2em] text-ink-faint">
            GharSe · From Craving to Cooking
          </p>
        </div>
      </footer>

      <LocationSheet open={locationOpen} onClose={() => setLocationOpen(false)} />
    </div>
  )
}
