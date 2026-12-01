import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Bike,
  Check,
  ChefHat,
  ClipboardList,
  Flame,
  Leaf,
  PackageOpen,
  ShieldCheck,
  Sparkles,
  UsersRound,
  UtensilsCrossed,
} from 'lucide-react'
import { Logo, LogoMark } from '../components/shared/Logo'
import { Button } from '../components/shared/Button'
import { Badge } from '../components/shared/Badge'
import { ChefAvatar } from '../components/shared/Avatar'
import { AvatarStack } from '../components/shared/Avatar'
import { PotArt, ThaliArt } from '../components/shared/Illustrations'
import { HandArrow, ScribbleUnderline, StarDoodle } from '../components/shared/Doodle'
import { ProgressBar } from '../components/shared/Misc'
import { useGharSeStore } from '../store/useGharSeStore'
import { chefs } from '../data/mockChefs'
import { integrations } from '../services/integrations'
import { foodImages } from '../data/images'
import { inr } from '../utils/cn'

const steps = [
  {
    title: 'Post a craving',
    body: '“Rajma chawal tomorrow, under ₹120.” No menu archaeology — just say it in your own words.',
    icon: Sparkles,
    tone: 'bg-mango-100 text-mango-600',
  },
  {
    title: 'Find your people',
    body: 'GharSe groups nearby, similar cravings into a demand circle. Interest is shown honestly.',
    icon: UsersRound,
    tone: 'bg-berry-100 text-berry-600',
  },
  {
    title: 'Meet a home chef',
    body: 'A verified kitchen nearby publishes an offer with a price, portion count and hand-off window.',
    icon: ChefHat,
    tone: 'bg-coral-100 text-coral-700',
  },
  {
    title: 'Reserve a portion',
    body: 'Neighbours reserve only what they want. A reservation counts — a craving never does.',
    icon: ClipboardList,
    tone: 'bg-sage-100 text-sage-700',
  },
  {
    title: 'Cook one fresh batch',
    body: 'The chef confirms a suggested quantity, shops, cooks and packs one small batch.',
    icon: Flame,
    tone: 'bg-peach-100 text-brown',
  },
  {
    title: 'Track it home',
    body: 'Kitchen updates flow to the customer timeline. Pickup or a simulated delivery hand-off.',
    icon: Bike,
    tone: 'bg-cream-200 text-ink',
  },
]

const palette = [
  { name: 'Coral', hex: '#F47755', className: 'bg-coral text-ink' },
  { name: 'Mango', hex: '#F6C96B', className: 'bg-mango-300 text-ink' },
  { name: 'Sage', hex: '#8DB7A0', className: 'bg-sage-400 text-ink' },
  { name: 'Berry', hex: '#E9A2B8', className: 'bg-berry-300 text-ink' },
  { name: 'Forest', hex: '#263C35', className: 'bg-ink text-cream-50' },
  { name: 'Cream', hex: '#F8EEDB', className: 'bg-cream-200 text-ink' },
  { name: 'Brown', hex: '#75432D', className: 'bg-brown text-cream-50' },
  { name: 'Peach', hex: '#FCE1CF', className: 'bg-peach-200 text-ink' },
]

const circleMembers = [
  { name: 'Rohit K.', tone: 'sage' as const },
  { name: 'Ishita M.', tone: 'berry' as const },
  { name: 'Veer P.', tone: 'mango' as const },
  { name: 'Sneha R.', tone: 'coral' as const },
]

export function LandingPage() {
  const navigate = useNavigate()
  const circles = useGharSeStore((state) => state.circles)
  const offers = useGharSeStore((state) => state.offers)
  const orders = useGharSeStore((state) => state.orders)
  const topCircle = [...circles].sort((a, b) => b.estimatedRequests - a.estimatedRequests)[0]

  return (
    <div className="min-h-[100svh] overflow-hidden bg-cream-200">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-cream-200/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1180px] items-center justify-between gap-3 px-4 sm:px-6">
          <Logo size="sm" subtitle="From Craving to Cooking" />
          <nav className="hidden items-center gap-5 md:flex">
            {[
              { href: '#how', label: 'How it works' },
              { href: '#customer', label: 'For customers' },
              { href: '#chefs', label: 'For home chefs' },
              { href: '#honesty', label: 'What is real' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted transition hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/customer"
              className="hidden rounded-full border border-line bg-paper px-3.5 py-2 text-[10px] font-bold text-ink transition hover:border-brown/30 sm:inline-flex"
            >
              Customer demo
            </Link>
            <Link
              to="/seller"
              className="inline-flex items-center gap-1.5 rounded-full bg-coral px-3.5 py-2 text-[10px] font-bold text-ink shadow-[0_3px_0_0_#A83C24] transition hover:bg-coral-300"
            >
              <ChefHat className="size-3.5" /> Seller Studio
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative mx-auto w-full max-w-[1180px] px-4 pb-14 pt-10 sm:px-6 lg:pb-20 lg:pt-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 top-6 size-[360px] rounded-full border border-dashed border-brown/10"
          />
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="stamp">
                <Leaf className="size-3" /> A demand-first home food demo
              </span>
              <h1 className="mt-5 font-display text-[46px] leading-[0.94] tracking-[-0.035em] text-ink sm:text-[62px] lg:text-[68px]">
                Some dinners
                <br />
                begin with a
                <br />
                <span className="relative inline-block italic text-brown">
                  craving.
                  <ScribbleUnderline className="absolute -bottom-2 left-0 h-3 w-full text-coral/80" />
                </span>
              </h1>
              <p className="mt-5 max-w-[48ch] text-[13px] leading-relaxed text-ink-muted sm:text-sm">
                GharSe turns what your neighbourhood wants into one fresh batch from a nearby home
                chef. Not a menu to scroll. Not a dark kitchen. Dinner, made after you ask.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Button
                  size="lg"
                  onClick={() => navigate('/customer/crave')}
                  icon={<Sparkles className="size-4" />}
                  iconRight={<ArrowRight className="size-4" />}
                >
                  Start with a craving
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/seller')}
                  icon={<ChefHat className="size-4" />}
                >
                  I cook, show me demand
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-ink-muted">
                  <ShieldCheck className="size-3.5 text-sage-600" /> No payment in the demo
                </span>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-ink-muted">
                  <Check className="size-3.5 text-sage-600" /> Reset anytime
                </span>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-ink-muted">
                  <ChefHat className="size-3.5 text-coral-600" /> {chefs.length} home kitchens
                </span>
              </div>

              <div className="mt-7 grid max-w-[440px] grid-cols-3 gap-2">
                {[
                  { label: 'Open circles', value: circles.length },
                  { label: 'Live offers', value: offers.length },
                  { label: 'Demo orders', value: orders.length },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-line bg-paper/75 px-3 py-2.5">
                    <p className="font-sans text-[22px] font-bold leading-none text-ink">{stat.value}</p>
                    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, rotate: 1 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="relative mx-auto w-full max-w-[470px]"
            >
              <span className="pointer-events-none absolute -left-10 top-10 hidden h-20 w-20 items-center justify-center rounded-full border border-dashed border-brown/25 text-center sm:flex">
                <span className="font-sans text-[7px] font-bold uppercase leading-relaxed tracking-[0.16em] text-brown/50">
                  Cooked
                  <br />
                  once
                  <br />
                  for you
                </span>
              </span>
              <div className="relative rotate-[1.2deg] overflow-hidden rounded-[32px] border border-mango-300/80 bg-mango-100 p-4 shadow-lift sm:p-5">
                <span className="tape -top-2.5 left-8" />
                <div className="flex items-center justify-between gap-2">
                  <span className="eyebrow text-brown/60">Tomorrow · lunch circle</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-paper/80 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-brown/70">
                    <Flame className="size-2.5" /> {topCircle?.estimatedRequests ?? 12} neighbours
                  </span>
                </div>
                <h2 className="mt-2 font-display text-[30px] leading-[0.98] tracking-[-0.02em] text-ink">
                  Rajma chawal,
                  <br />
                  <span className="italic text-brown">one big handi.</span>
                </h2>
                <p className="mt-1.5 max-w-[260px] text-[10px] leading-relaxed text-brown/75">
                  Three-hour rajma, jeera rice, ghee and achar. Reserved portions decide the batch.
                </p>
                <ThaliArt className="mt-1 w-full" />
                <div className="mt-1 flex items-center justify-between gap-2 rounded-2xl border border-line bg-paper/85 p-2.5">
                  <AvatarStack members={circleMembers} total={12} size="xs" />
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-ink">3 portions reserved</p>
                    <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                      target 18 · estimate only
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -left-4 top-[46%] hidden w-[180px] rotate-[-4deg] rounded-2xl border border-line bg-paper p-3 shadow-card sm:block">
                <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                  <ChefHat className="size-2.5" /> Batch suggestion
                </p>
                <p className="mt-1 font-display text-[22px] leading-none text-ink">13 portions</p>
                <p className="mt-0.5 text-[8.5px] text-ink-muted">12 reserved + 1 freshness buffer</p>
                <div className="mt-1.5">
                  <ProgressBar value={12} max={18} tone="coral" height="h-1.5" />
                </div>
              </div>

              <div className="absolute -right-3 bottom-16 hidden rotate-[3deg] rounded-2xl border border-sage-200 bg-sage-50 p-3 shadow-card sm:block">
                <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.1em] text-sage-700/70">
                  <Check className="size-2.5" /> Honest by design
                </p>
                <p className="mt-1 max-w-[130px] text-[9px] leading-relaxed text-sage-700">
                  A craving is interest. A reservation is an order. We never blur the two.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        <div className="border-y border-line/70 bg-ink py-3 text-cream-50">
          <div className="hide-scrollbar mx-auto flex w-full max-w-[1180px] items-center gap-6 overflow-x-auto px-4 sm:px-6">
            {['Crave it', 'Match neighbours', 'One fresh batch', 'A real home chef', 'Track it home'].map(
              (item, index) => (
                <span key={item} className="inline-flex shrink-0 items-center gap-6">
                  <span className="font-display text-[18px] italic text-cream-50/85">{item}</span>
                  {index < 4 ? <StarDoodle className="size-3 text-mango-300" /> : null}
                </span>
              ),
            )}
          </div>
        </div>

        <section id="how" className="mx-auto w-full max-w-[1180px] px-4 py-14 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-brown/60">The whole loop</p>
              <h2 className="mt-2 max-w-[560px] font-display text-[36px] leading-[1.02] tracking-[-0.03em] text-ink sm:text-[44px]">
                Six small steps between a craving and dinner.
              </h2>
            </div>
            <p className="max-w-[270px] text-[11px] leading-relaxed text-ink-muted">
              No infinite menu. No guessing how much to cook. Just enough signal to make one good
              batch.
            </p>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.35, delay: index * 0.04 }}
                  className="relative overflow-hidden rounded-3xl border border-line bg-paper p-4 shadow-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`flex size-10 items-center justify-center rounded-2xl ${step.tone}`}>
                      <Icon className="size-[19px]" strokeWidth={1.8} />
                    </span>
                    <span className="font-display text-[28px] leading-none text-line-strong">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-[21px] leading-tight text-ink">{step.title}</h3>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-ink-muted">{step.body}</p>
                  {index === 2 ? (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-coral-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-coral-700">
                      Customer side
                    </span>
                  ) : null}
                  {index === 4 ? (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-sage-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-sage-700">
                      Home chef side
                    </span>
                  ) : null}
                </motion.div>
              )
            })}
          </div>
        </section>

        <section id="customer" className="border-y border-line/70 bg-cream-300/50">
          <div className="mx-auto w-full max-w-[1180px] px-4 py-14 sm:px-6 lg:py-20">
            <div className="grid items-center gap-8 lg:grid-cols-2">
              <div className="order-2 lg:order-1">
                <p className="eyebrow text-brown/60">For the hungry</p>
                <h2 className="mt-2 font-display text-[36px] leading-[1.02] tracking-[-0.03em] text-ink sm:text-[44px]">
                  A customer app that asks first.
                </h2>
                <p className="mt-3 max-w-[46ch] text-[12px] leading-relaxed text-ink-muted">
                  Tell GharSe what you want in plain language. It reads the dish, budget, mealtime
                  and area, then shows nearby demand circles and home-chef offers that actually fit.
                </p>
                <ul className="mt-4 space-y-2">
                  {[
                    'Craving parser with editable details — no black box',
                    'Demand circles you can join before ordering',
                    'Real reservations, live kitchen timeline, no payment',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[11px] text-ink-muted">
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                        <Check className="size-2.5" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button onClick={() => navigate('/customer')} icon={<Sparkles className="size-4" />}>
                    Open the customer app
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate('/customer/crave')}
                    icon={<UtensilsCrossed className="size-4" />}
                  >
                    Try a craving
                  </Button>
                </div>
              </div>

              <div className="order-1 flex justify-center lg:order-2">
                <div className="relative w-full max-w-[330px] rotate-[-1.5deg] rounded-[32px] border border-line bg-cream-200 p-3 shadow-lift">
                  <div className="rounded-[24px] border border-line bg-paper p-3.5">
                    <div className="flex items-center justify-between">
                      <Logo size="sm" subtitle="From Craving to Cooking" />
                      <ChefAvatar variant={2} tone="coral" size={28} />
                    </div>
                    <p className="mt-4 text-[10px] font-semibold text-ink-muted">Hi, Ananya!</p>
                    <p className="mt-1 font-display text-[25px] leading-[1.02] tracking-[-0.02em] text-ink">
                      What are you
                      <br />
                      <span className="italic text-brown">craving</span> today?
                    </p>
                    <div className="mt-3 flex items-center gap-2 rounded-2xl border border-line bg-cream-50 px-3 py-2">
                      <Sparkles className="size-3.5 text-coral-700" />
                      <span className="text-[10px] text-ink-muted">
                        rajma chawal under ₹120
                      </span>
                    </div>
                    <div className="mt-3 rounded-2xl border border-mango-300/60 bg-mango-50/70 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-mango-600">
                          Nearby circle
                        </p>
                        <span className="text-[8px] font-bold text-mango-600">3 reserved</span>
                      </div>
                      <p className="mt-1 font-display text-[17px] leading-tight text-ink">
                        Rajma Chawal
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <AvatarStack members={circleMembers} total={12} size="xs" />
                        <span className="text-[8px] text-ink-faint">12 interested</span>
                      </div>
                    </div>
                    <div className="mt-2.5 overflow-hidden rounded-2xl border border-line bg-paper">
                      <img
                        src={foodImages.rajmaChawal}
                        alt="Rajma chawal"
                        className="h-20 w-full object-cover"
                      />
                      <div className="p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[10px] font-bold text-ink">Maa&apos;s Rasoi</p>
                          <span className="text-[10px] font-bold text-ink">₹110</span>
                        </div>
                        <div className="mt-1.5 rounded-full bg-coral py-1.5 text-center text-[9px] font-bold text-ink">
                          Reserve a portion
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-center font-hand text-[15px] text-brown/65">
                    made after you ask
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="chefs" className="mx-auto w-full max-w-[1180px] px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div className="flex justify-center">
              <div className="relative w-full max-w-[430px] rotate-[1.2deg] rounded-[30px] border border-line bg-paper p-3 shadow-lift">
                <div className="overflow-hidden rounded-[22px] border border-line">
                  <div className="flex items-center justify-between bg-ink px-3 py-2.5 text-cream-50">
                    <div className="flex items-center gap-2">
                      <LogoMark className="size-6" />
                      <span className="font-display text-[14px] tracking-[-0.02em]">
                        Seller<span className="text-coral-300"> Studio</span>
                      </span>
                    </div>
                    <span className="rounded-full bg-cream-50/10 px-2 py-0.5 text-[7px] font-bold uppercase tracking-[0.1em] text-cream-50/65">
                      Today
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 bg-cream-200 p-2.5">
                    {[
                      { label: 'Orders', value: '24' },
                      { label: 'Earnings', value: inr(2640) },
                      { label: 'Batches', value: '3' },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-line bg-paper p-2">
                        <p className="text-[15px] font-bold leading-none text-ink">{stat.value}</p>
                        <p className="mt-1 text-[6.5px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-cream-200 px-2.5 pb-2.5">
                    <div className="rounded-xl border border-line bg-paper p-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                          Neighbourhood demand
                        </p>
                        <span className="text-[7px] font-bold text-mango-600">12 asking</span>
                      </div>
                      <div className="mt-1.5 flex items-end gap-1">
                        {[30, 48, 38, 62, 55, 80, 68, 88, 74, 92, 60, 72].map((height, index) => (
                          <div
                            key={index}
                            className="flex-1 rounded-t bg-coral/70"
                            style={{ height: `${height * 0.45}px` }}
                          />
                        ))}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between rounded-lg bg-mango-50 px-2 py-1">
                        <span className="text-[7.5px] font-semibold text-mango-600">
                          Rajma Chawal · tomorrow lunch
                        </span>
                        <ArrowRight className="size-2.5 text-mango-600" />
                      </div>
                    </div>
                    <div className="mt-1.5 rounded-xl border border-line bg-paper p-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[8px] font-bold text-ink">Today&apos;s queue</p>
                        <span className="text-[7px] font-bold text-coral-700">4 need action</span>
                      </div>
                      {[
                        ['GHS-4826', 'Ananya S.', 'Confirmed'],
                        ['GHS-4824', 'Rohit K.', 'Cooking'],
                      ].map((row) => (
                        <div key={row[0]} className="mt-1 flex items-center gap-1.5">
                          <span className="size-1.5 rounded-full bg-coral" />
                          <span className="text-[7px] font-bold text-ink">{row[0]}</span>
                          <span className="text-[7px] text-ink-faint">{row[1]}</span>
                          <span className="ml-auto rounded-full bg-cream-100 px-1.5 py-0.5 text-[6px] font-bold text-ink-muted">
                            {row[2]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <span className="pointer-events-none absolute -right-3 -top-3 flex size-14 rotate-6 items-center justify-center rounded-full border border-dashed border-sage-500/40 bg-sage-50 text-center text-[6px] font-bold uppercase leading-tight tracking-[0.12em] text-sage-700">
                  Cook
                  <br />
                  what
                  <br />
                  sells
                </span>
              </div>
            </div>

            <div>
              <p className="eyebrow text-brown/60">For the cook</p>
              <h2 className="mt-2 font-display text-[36px] leading-[1.02] tracking-[-0.03em] text-ink sm:text-[44px]">
                A studio built around the handi, not the dashboard.
              </h2>
              <p className="mt-3 max-w-[46ch] text-[12px] leading-relaxed text-ink-muted">
                See nearby cravings, send one offer, plan the exact batch, then move each order
                through the kitchen. Customer tracking updates as you cook.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {[
                  {
                    title: 'Demand, not guesswork',
                    body: 'Estimated interest and confirmed reservations are shown separately, always.',
                    icon: Flame,
                  },
                  {
                    title: 'Batch suggestions you can edit',
                    body: 'Ingredients and prep timelines scale with the quantity you choose.',
                    icon: ChefHat,
                  },
                  {
                    title: 'Drops for limited batches',
                    body: 'Publish a small batch, watch it claim, cook only what is spoken for.',
                    icon: PackageOpen,
                  },
                  {
                    title: 'Payouts are labelled demo',
                    body: 'No bank connection and no money moves in this build.',
                    icon: ShieldCheck,
                  },
                ].map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.title} className="rounded-2xl border border-line bg-paper p-3">
                      <Icon className="size-4 text-coral-600" />
                      <p className="mt-1.5 text-[10.5px] font-bold text-ink">{item.title}</p>
                      <p className="mt-0.5 text-[9px] leading-relaxed text-ink-muted">{item.body}</p>
                    </div>
                  )
                })}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={() => navigate('/seller')} icon={<ChefHat className="size-4" />}>
                  Open Seller Studio
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/seller/cravings')}
                  icon={<Flame className="size-4" />}
                >
                  See nearby cravings
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-line/70 bg-mango-100/60">
          <div className="mx-auto w-full max-w-[1180px] px-4 py-14 sm:px-6 lg:py-16">
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
              <div>
                <p className="eyebrow text-brown/60">The honest bit</p>
                <h2 className="mt-2 max-w-[560px] font-display text-[34px] leading-[1.03] tracking-[-0.03em] text-ink sm:text-[42px]">
                  Interest is not an order.
                  <br />
                  <span className="italic text-brown">We say so, everywhere.</span>
                </h2>
                <p className="mt-3 max-w-[50ch] text-[12px] leading-relaxed text-brown/80">
                  Demand circles show what people are thinking about. Offers turn that into
                  reservations. Only reserved portions become a batch suggestion — and the chef
                  still confirms the final quantity.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge tone="ink" icon={<Sparkles className="size-3" />}>
                    Estimate
                  </Badge>
                  <Badge tone="sage" icon={<Check className="size-3" />}>
                    Reservation
                  </Badge>
                  <Badge tone="coral" icon={<ChefHat className="size-3" />}>
                    Confirmed batch
                  </Badge>
                </div>
              </div>
              <div className="rounded-3xl border border-line bg-paper p-4 shadow-card">
                <p className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.14em] text-ink-faint">
                  <UsersRound className="size-3" /> The Rajma circle
                </p>
                <div className="mt-2 space-y-2.5">
                  {[
                    { label: 'Interested neighbours', value: topCircle?.estimatedRequests ?? 12, tone: 'mango' as const, note: 'Estimate only' },
                    { label: 'Portions reserved', value: topCircle?.confirmedReservations ?? 3, tone: 'sage' as const, note: 'Real reservations' },
                    { label: 'Suggested cook', value: 13, tone: 'coral' as const, note: 'Chef confirms' },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="mb-1 flex items-end justify-between gap-2">
                        <span className="text-[10px] font-semibold text-ink-muted">{row.label}</span>
                        <span className="text-[14px] font-bold text-ink">
                          {row.value}
                          <span className="ml-1 text-[8px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
                            {row.note}
                          </span>
                        </span>
                      </div>
                      <ProgressBar
                        value={row.tone === 'coral' ? 13 : row.value}
                        max={row.tone === 'coral' ? 18 : 18}
                        tone={row.tone}
                        height="h-2"
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-3 border-t border-line-soft pt-2 text-[9px] leading-relaxed text-ink-faint">
                  Dumbbell numbers update live as the demo runs. Suggested cook = reserved + a small
                  freshness buffer, never a hidden order.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="honesty" className="mx-auto w-full max-w-[1180px] px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div>
              <p className="eyebrow text-brown/60">What is real in this build</p>
              <h2 className="mt-2 font-display text-[34px] leading-[1.03] tracking-[-0.03em] text-ink sm:text-[42px]">
                A full journey, with honest edges.
              </h2>
              <p className="mt-3 max-w-[48ch] text-[12px] leading-relaxed text-ink-muted">
                The customer and seller sides share one local store. Add a craving, send an offer,
                reserve a portion, confirm a batch and advance the order — the whole loop works. What
                is external is clearly marked.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {[
                  'No payment is charged',
                  'No Swiggy MCP connection',
                  'No real rider is booked',
                  'AI extraction is rule-based',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2">
                    <Check className="size-3 text-sage-600" />
                    <span className="text-[9.5px] font-semibold text-ink-muted">{item}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 max-w-[46ch] font-hand text-[20px] leading-snug text-brown/75">
                “A demo should tell you what it is.” — the kitchen, probably
              </p>
            </div>

            <div className="space-y-2">
              {integrations.map((integration) => (
                <div
                  key={integration.id}
                  className="rounded-2xl border border-line bg-paper p-3 shadow-soft"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold text-ink">{integration.label}</p>
                      <p className="mt-0.5 text-[9px] leading-relaxed text-ink-muted">
                        {integration.description}
                      </p>
                    </div>
                    <Badge
                      tone={integration.status === 'simulated' ? 'mango' : 'neutral'}
                      dot
                      className="shrink-0"
                    >
                      {integration.status === 'simulated' ? 'Simulated' : 'Not connected'}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-[8.5px] leading-relaxed text-ink-faint">
                    {integration.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-line/70 bg-cream-300/50">
          <div className="mx-auto w-full max-w-[1180px] px-4 py-14 sm:px-6 lg:py-16">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
              <div>
                <p className="eyebrow text-brown/60">The visual language</p>
                <h2 className="mt-2 font-display text-[34px] leading-[1.03] tracking-[-0.03em] text-ink sm:text-[42px]">
                  Warm paper, editorial type, hand-drawn edges.
                </h2>
                <p className="mt-3 max-w-[48ch] text-[12px] leading-relaxed text-ink-muted">
                  Cream paper and coral warmth rather than clinical white. DM Serif Display for the
                  feelings, DM Sans for the facts, Caveat for the margin notes. Rounded cards and a
                  little grain keep it feeling home-made.
                </p>
                <div className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                  {palette.map((swatch) => (
                    <div key={swatch.name} className="text-center">
                      <span
                        className={`flex h-12 w-full items-end justify-center rounded-xl border border-ink/10 pb-1 text-[6px] font-bold ${swatch.className}`}
                        title={swatch.hex}
                      />
                      <p className="mt-1 text-[7px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                        {swatch.name}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-line bg-paper p-4 shadow-card">
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-brown/60">Type specimen</p>
                  <Badge tone="peach">3 families</Badge>
                </div>
                <p className="mt-2 font-display text-[38px] leading-[0.95] tracking-[-0.03em] text-ink">
                  Dinner, made
                  <br />
                  after you ask.
                </p>
                <p className="mt-2 font-sans text-[11px] leading-relaxed text-ink-muted">
                  DM Sans keeps prices, windows and statuses legible. No counting plates on a
                  marketing page.
                </p>
                <p className="mt-2 font-hand text-[24px] leading-none text-brown">
                  one batch, cooked together
                </p>
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-cream-50 px-3 py-2">
                  <span className="font-display text-[16px] text-ink">Aa</span>
                  <span className="font-sans text-[10px] text-ink-muted">Aa</span>
                  <span className="font-hand text-[16px] text-brown">Aa</span>
                  <span className="ml-auto text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                    Serif · Sans · Hand
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden">
          <div className="mx-auto w-full max-w-[1180px] px-4 py-14 sm:px-6 lg:py-20">
            <div className="relative overflow-hidden rounded-[36px] border border-ink/15 bg-ink px-5 py-8 text-cream-50 sm:px-10 lg:px-12 lg:py-12">
              <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full border border-dashed border-cream-50/15" />
              <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
                <div>
                  <p className="eyebrow text-cream-50/45">Try the whole thing</p>
                  <h2 className="mt-2 max-w-[560px] font-display text-[36px] leading-[0.98] tracking-[-0.03em] sm:text-[48px]">
                    Start with a craving.
                    <br />
                    <span className="italic text-mango-300">End with a full plate.</span>
                  </h2>
                  <p className="mt-3 max-w-[50ch] text-[12px] leading-relaxed text-cream-50/65">
                    Both sides are ready. The demo resets whenever you want, so you can follow a
                    rajma order from a chat bubble to the kitchen queue and back.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button
                      variant="mango"
                      onClick={() => navigate('/customer')}
                      icon={<Sparkles className="size-4" />}
                      iconRight={<ArrowRight className="size-4" />}
                    >
                      Open the customer app
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigate('/seller')}
                      className="border-cream-50/25 bg-transparent text-cream-50 hover:border-cream-50/50 hover:bg-cream-50/10"
                      icon={<ChefHat className="size-4" />}
                    >
                      Open Seller Studio
                    </Button>
                  </div>
                  <p className="mt-3 text-[8.5px] font-bold uppercase tracking-[0.16em] text-cream-50/35">
                    Demo build · no live payments · reset anytime
                  </p>
                </div>
                <div className="relative mx-auto w-full max-w-[260px]">
                  <PotArt className="w-full" />
                  <HandArrow className="absolute -bottom-2 left-0 h-10 w-10 rotate-[-15deg] text-mango-300/60" />
                  <span className="absolute -right-4 top-2 flex size-16 rotate-6 items-center justify-center rounded-full border border-dashed border-cream-50/25 text-center text-[6px] font-bold uppercase leading-tight tracking-[0.14em] text-cream-50/55">
                    Slow
                    <br />
                    cooked
                    <br />
                    small batch
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line/70 bg-cream-200">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Logo size="sm" subtitle="From Craving to Cooking" />
              <p className="mt-2 max-w-[34ch] text-[10px] leading-relaxed text-ink-muted">
                A demand-first home food prototype. Built with React, Vite, Tailwind and a lot of
                rajma references.
              </p>
              <p className="mt-2 inline-flex items-center gap-1 text-[8.5px] font-bold uppercase tracking-[0.14em] text-ink-faint">
                <StarDoodle className="size-2.5 text-mango-500" /> Made for a demo, labelled like one
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-[10px]">
              <Link to="/customer" className="font-semibold text-ink-muted transition hover:text-ink">
                Customer home
              </Link>
              <Link to="/seller" className="font-semibold text-ink-muted transition hover:text-ink">
                Seller Studio
              </Link>
              <Link to="/customer/crave" className="font-semibold text-ink-muted transition hover:text-ink">
                Post a craving
              </Link>
              <Link to="/seller/cravings" className="font-semibold text-ink-muted transition hover:text-ink">
                Nearby demand
              </Link>
              <Link to="/customer/orders" className="font-semibold text-ink-muted transition hover:text-ink">
                Order tracking
              </Link>
              <Link to="/seller/settings" className="font-semibold text-ink-muted transition hover:text-ink">
                Demo settings
              </Link>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3">
            <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-ink-faint">
              GharSe · From Craving to Cooking · Demo
            </p>
            <p className="text-[8px] text-ink-faint">
              Food photography from Wikimedia Commons · fonts via Google Fonts
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
