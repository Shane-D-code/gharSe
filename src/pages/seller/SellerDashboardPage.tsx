import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import {
  ArrowRight,
  ChefHat,
  ClipboardList,
  Clock3,
  Flame,
  IndianRupee,
  Layers3,
  PackageOpen,
  Plus,
  Sparkles,
  Star,
  TrendingUp,
  UsersRound,
} from 'lucide-react'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { MetricCard } from '../../components/seller/MetricCard'
import { StatusBadge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { PersonAvatar } from '../../components/shared/Avatar'
import { ProgressBar } from '../../components/shared/Misc'
import { useShallow } from 'zustand/react/shallow'
import { useGharSeStore, selectLiveSellerMetrics } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { getBatchRecommendation } from '../../services/forecast/batchPlanner'
import { analyticsSeries } from '../../data/mockAnalytics'
import { nextOrderStatus, sellerActionLabel } from '../../utils/orders'
import { inr, todayLabel } from '../../utils/cn'

export function SellerDashboardPage() {
  const navigate = useNavigate()
  const seller = useGharSeStore((state) => state.seller)
  const metrics = useGharSeStore(useShallow(selectLiveSellerMetrics))
  const orders = useGharSeStore((state) => state.orders)
  const circles = useGharSeStore((state) => state.circles)
  const batches = useGharSeStore((state) => state.batches)
  const foodDrops = useGharSeStore((state) => state.foodDrops)
  const notifications = useGharSeStore((state) => state.notifications)
  const updateOrderStatus = useGharSeStore((state) => state.updateOrderStatus)

  const activeOrders = useMemo(
    () =>
      orders
        .filter(
          (order) =>
            order.chefId === 'maa' &&
            ['confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(order.status),
        )
        .slice(0, 5),
    [orders],
  )

  const nextBatch = batches.find((batch) => batch.status === 'suggested') ?? batches[0]
  const recommendation = nextBatch ? getBatchRecommendation(nextBatch) : null
  const topCircles = [...circles].sort((a, b) => b.estimatedRequests - a.estimatedRequests).slice(0, 3)
  const liveDrops = foodDrops.filter((drop) => drop.chefId === 'maa' && drop.active)
  const series = analyticsSeries[7]
  const weekRevenue = series.reduce((sum, day) => sum + day.revenue, 0)

  const advance = (orderId: string) => {
    const order = orders.find((item) => item.id === orderId)
    if (!order) return
    const next = nextOrderStatus(order)
    if (!next) return
    updateOrderStatus(order.id, next)
    toast.success(`${order.code} updated`, {
      description: next === 'preparing' ? 'Cooking started.' : next.replaceAll('_', ' '),
    })
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow={`Dashboard · ${todayLabel()}`}
        title={`Good morning, ${seller.name}!`}
        subtitle="Here is what your neighbourhood is craving today — and what needs your hands in the kitchen."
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
              onClick={() => navigate('/seller/offers/new')}
              icon={<Plus className="size-3.5" />}
              iconRight={<ArrowRight className="size-3.5" />}
            >
              Send an offer
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Confirmed orders"
          value={metrics.confirmedOrders}
          icon={<ClipboardList className="size-[18px]" />}
          tone="coral"
          trend={{ value: '12% vs last week', direction: 'up' }}
          note={`${metrics.liveOrders} live order${metrics.liveOrders === 1 ? '' : 's'} from this demo today`}
        />
        <MetricCard
          label="This week's earnings"
          value={inr(metrics.earnings)}
          icon={<IndianRupee className="size-[18px]" />}
          tone="sage"
          trend={{ value: '8% vs last week', direction: 'up' }}
          note={`${inr(metrics.liveRevenue)} from new demo reservations`}
        />
        <MetricCard
          label="Active batches"
          value={metrics.activeBatches}
          icon={<Layers3 className="size-[18px]" />}
          tone="mango"
          note={`${batches.filter((batch) => batch.status === 'suggested').length} suggested · ${batches.filter((batch) => batch.status === 'confirmed').length} confirmed`}
        />
        <MetricCard
          label="Kitchen rating"
          value={metrics.rating.toFixed(1)}
          icon={<Star className="size-[18px]" />}
          tone="berry"
          trend={{ value: 'Top 5% nearby', direction: 'up' }}
          note={`${seller.reviewCount} verified reviews · ${seller.verified ? 'FSSAI verified' : 'Verification pending'}`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SellerSection
          className="xl:col-span-2"
          title="Today's kitchen queue"
          subtitle="Orders that need a chef action right now. Updates flow straight to the customer timeline."
          action={
            <Link
              to="/seller/orders"
              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              All orders <ArrowRight className="size-3" />
            </Link>
          }
          bodyClassName="p-0 sm:p-0"
        >
          {activeOrders.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <ChefHat className="mx-auto size-8 text-ink-faint" />
              <p className="mt-2 text-sm font-semibold text-ink">The queue is clear</p>
              <p className="mt-1 text-xs text-ink-muted">New reservations will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-line-soft">
              {activeOrders.map((order) => {
                const action = sellerActionLabel(order)
                return (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3 transition hover:bg-cream-50/60 sm:px-5"
                  >
                    <PersonAvatar name={order.customerName} tone="sage" size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[12px] font-bold text-ink">{order.customerName}</p>
                        <span className="text-[9px] font-bold text-ink-faint">{order.code}</span>
                        {order.source === 'live' ? (
                          <span className="rounded-full bg-coral-50 px-1.5 py-0.5 text-[7.5px] font-bold uppercase tracking-[0.08em] text-coral-700">
                            New demo
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] text-ink-muted">
                        {order.quantity} × {order.dish} · {order.day}, {order.time}
                      </p>
                      {order.notes ? (
                        <p className="mt-0.5 truncate text-[9.5px] italic text-brown/70">
                          “{order.notes}”
                        </p>
                      ) : null}
                    </div>
                    <StatusBadge status={order.status} fulfilment={order.fulfilment} />
                    {action ? (
                      <button
                        onClick={() => advance(order.id)}
                        className="press shrink-0 rounded-full border border-line bg-paper px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-ink transition hover:border-coral/50 hover:bg-coral-50"
                      >
                        {action}
                      </button>
                    ) : (
                      <Link
                        to="/seller/orders"
                        className="text-[9px] font-bold uppercase tracking-[0.08em] text-coral-700"
                      >
                        Track
                      </Link>
                    )}
                  </div>
                )
              })}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft bg-cream-50/60 px-4 py-2.5 sm:px-5">
            <span className="inline-flex items-center gap-1.5 text-[9.5px] text-ink-muted">
              <Clock3 className="size-3" /> Cut-off for tomorrow&apos;s lunch is 10:00 PM tonight
            </span>
            <Link
              to="/seller/orders?status=confirmed"
              className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-muted hover:text-ink"
            >
              Open queue <ArrowRight className="size-2.5" />
            </Link>
          </div>
        </SellerSection>

        <SellerSection
          title="Next batch to plan"
          subtitle="A recommendation, not a confirmed order."
          action={
            <Link
              to="/seller/batches"
              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              Planner <ArrowRight className="size-3" />
            </Link>
          }
        >
          {nextBatch && recommendation ? (
            <div>
              <div className="flex items-start gap-3">
                <img
                  src={nextBatch.image}
                  alt={nextBatch.dish}
                  className="size-14 shrink-0 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-[20px] leading-tight text-ink">{nextBatch.dish}</p>
                  <p className="mt-0.5 text-[10px] text-ink-muted">
                    {nextBatch.day} · {nextBatch.time} · {nextBatch.ingredients.length} ingredients
                  </p>
                  <span className="mt-1 inline-flex rounded-full bg-mango-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-mango-600">
                    {recommendation.riskLabel}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-line bg-cream-50 p-2.5">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                    Confirmed
                  </p>
                  <p className="mt-1 font-sans text-[24px] font-bold leading-none text-ink">
                    {recommendation.confirmedPortions}
                  </p>
                  <p className="mt-1 text-[9px] text-ink-muted">portions</p>
                </div>
                <div className="rounded-2xl border border-coral-200 bg-coral-50/70 p-2.5">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-coral-700/70">
                    Suggested cook
                  </p>
                  <p className="mt-1 font-sans text-[24px] font-bold leading-none text-ink">
                    {recommendation.suggestedQty}
                  </p>
                  <p className="mt-1 text-[9px] text-coral-700/70">+{recommendation.buffer} buffer</p>
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.1em]">
                  <span className="text-ink-faint">Batch fill</span>
                  <span className="text-sage-700">{recommendation.fillRate}%</span>
                </div>
                <ProgressBar value={recommendation.fillRate} tone="sage" height="h-2" />
              </div>

              <div className="mt-3 space-y-1">
                {recommendation.ingredients.slice(0, 3).map((ingredient) => (
                  <div key={ingredient.name} className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="truncate text-ink-muted">{ingredient.name}</span>
                    <span className="shrink-0 font-semibold text-ink">{ingredient.quantity}</span>
                  </div>
                ))}
                {recommendation.ingredients.length > 3 ? (
                  <p className="text-[9px] text-ink-faint">
                    +{recommendation.ingredients.length - 3} more in the checklist
                  </p>
                ) : null}
              </div>

              <Button
                fullWidth
                size="sm"
                className="mt-3"
                onClick={() => navigate('/seller/batches')}
                icon={<Layers3 className="size-3.5" />}
                iconRight={<ArrowRight className="size-3.5" />}
              >
                Review batch plan
              </Button>
              <p className="mt-2 text-[8.5px] leading-relaxed text-ink-faint">
                Suggested quantity uses current reservations, historical fill and cancellations.
              </p>
            </div>
          ) : null}
        </SellerSection>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SellerSection
          className="xl:col-span-2"
          title="Neighbourhood demand"
          subtitle="Expressed cravings nearby. Estimates only — no one has ordered yet."
          action={
            <Link
              to="/seller/cravings"
              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              All cravings <ArrowRight className="size-3" />
            </Link>
          }
        >
          <div className="grid gap-2.5 sm:grid-cols-3">
            {topCircles.map((circle) => (
              <div key={circle.id} className="rounded-2xl border border-line bg-cream-50/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <img src={circle.image} alt={circle.dish} className="size-9 rounded-xl object-cover" />
                  <span className="inline-flex items-center gap-1 rounded-full bg-mango-100 px-2 py-0.5 text-[8px] font-bold text-mango-600">
                    <Flame className="size-2.5" /> {circle.estimatedRequests}
                  </span>
                </div>
                <p className="mt-2 truncate text-[11.5px] font-bold text-ink">{circle.dish}</p>
                <p className="mt-0.5 text-[9px] text-ink-muted">
                  {circle.day} · {circle.time} · {circle.area}
                </p>
                <div className="mt-2">
                  <ProgressBar
                    value={circle.estimatedRequests}
                    max={circle.targetPortions}
                    height="h-1.5"
                    tone="mango"
                  />
                  <div className="mt-1 flex items-center justify-between text-[8.5px] text-ink-faint">
                    <span>{circle.targetPortions} target</span>
                    <span>{circle.confirmedReservations} confirmed</span>
                  </div>
                </div>
                <Link
                  to={`/seller/offers/new?circle=${circle.id}`}
                  className="mt-2 inline-flex items-center gap-0.5 text-[8.5px] font-bold uppercase tracking-[0.08em] text-coral-700"
                >
                  Send offer <ArrowRight className="size-2.5" />
                </Link>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-mango-50/80 px-3 py-2">
            <UsersRound className="mt-0.5 size-3.5 shrink-0 text-mango-600" />
            <p className="text-[9.5px] leading-relaxed text-mango-600">
              Demand counts are simulated interest from nearby customers. They are never treated as
              confirmed orders.
            </p>
          </div>
        </SellerSection>

        <SellerSection
          title="Revenue pulse"
          subtitle="Last 7 days · demo data"
          action={
            <Link
              to="/seller/analytics"
              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              Analytics <ArrowRight className="size-3" />
            </Link>
          }
        >
          <div className="rounded-2xl border border-line bg-cream-50/60 p-3">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                  7-day revenue
                </p>
                <p className="mt-1 font-sans text-[26px] font-bold leading-none text-ink">
                  {inr(weekRevenue)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2 py-1 text-[8.5px] font-bold text-sage-700">
                <TrendingUp className="size-3" /> +8%
              </span>
            </div>
            <div className="mt-3 h-[112px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 4, right: 2, left: 2, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashboardRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F47755" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#F47755" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="#F0E5D4" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 9 }} />
                  <Tooltip formatter={(value) => [inr(Number(value)), 'Revenue']} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#F47755"
                    strokeWidth={2}
                    fill="url(#dashboardRevenue)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: 'Avg batch', value: '13.1' },
              { label: 'Repeat', value: '38%' },
              { label: 'Fill rate', value: '92%' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-line bg-paper p-2 text-center">
                <p className="font-sans text-[15px] font-bold leading-none text-ink">{stat.value}</p>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </SellerSection>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SellerSection
          className="xl:col-span-2"
          title="Live food drops"
          subtitle="Limited batches customers can pre-order before they sell out."
          action={
            <Link
              to="/seller/food-drops"
              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              Manage drops <ArrowRight className="size-3" />
            </Link>
          }
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            {liveDrops.slice(0, 4).map((drop) => {
              const remaining = Math.max(0, drop.totalPortions - drop.claimed)
              return (
                <div key={drop.id} className="flex gap-3 rounded-2xl border border-line bg-cream-50/60 p-2.5">
                  <img src={drop.image} alt={drop.dish} className="size-14 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink">{drop.dish}</p>
                    <p className="text-[9px] text-ink-muted">{drop.prepWindow}</p>
                    <div className="mt-1.5">
                      <ProgressBar
                        value={drop.claimed}
                        max={drop.totalPortions}
                        height="h-1.5"
                        tone="coral"
                      />
                      <div className="mt-1 flex items-center justify-between text-[8.5px]">
                        <span className="text-ink-faint">{drop.claimed}/{drop.totalPortions} claimed</span>
                        <span className="font-bold text-coral-700">{remaining} left</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => navigate('/seller/food-drops')}
            icon={<PackageOpen className="size-3.5" />}
          >
            Create another drop
          </Button>
        </SellerSection>

        <SellerSection
          title="Recent activity"
          subtitle="Latest signals across the kitchen."
          action={
            <Link
              to="/seller/settings"
              className="text-[10px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              Settings
            </Link>
          }
        >
          <div className="space-y-2.5">
            {notifications.slice(0, 4).map((notification) => (
              <div key={notification.id} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-cream-100 text-brown">
                  <Sparkles className="size-3" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-semibold leading-snug text-ink">
                    {notification.title}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-relaxed text-ink-muted">
                    {notification.body}
                  </p>
                  <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                    {notification.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </SellerSection>
      </div>
    </div>
  )
}
