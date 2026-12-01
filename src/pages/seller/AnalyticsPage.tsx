import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  ChefHat,
  Download,
  Flame,
  IndianRupee,
  Repeat2,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
  UsersRound,
} from 'lucide-react'
import type { AnalyticsRange } from '../../data/mockAnalytics'
import {
  analyticsSeries,
  analyticsSummary,
  complaintTopics,
  cravingFunnel,
  demandToday,
  demandWeek,
  popularDishes,
} from '../../data/mockAnalytics'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { MetricCard } from '../../components/seller/MetricCard'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { ProgressBar, DataChip } from '../../components/shared/Misc'
import { useShallow } from 'zustand/react/shallow'
import { useGharSeStore, selectLiveSellerMetrics } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { cn, downloadCsv, inr } from '../../utils/cn'

const ranges: AnalyticsRange[] = [7, 30, 90]

const chartTooltip = {
  contentStyle: {
    borderRadius: 14,
    border: '1px solid #E8D8C0',
    background: '#FFFBF4',
    fontSize: 11,
  },
}

export function AnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange>(7)
  const [demandMode, setDemandMode] = useState<'today' | 'week'>('today')
  const liveMetrics = useGharSeStore(useShallow(selectLiveSellerMetrics))
  const seller = useGharSeStore((state) => state.seller)
  const orders = useGharSeStore((state) => state.orders)

  const series = analyticsSeries[range]
  const summary = analyticsSummary(range)
  const demand = demandMode === 'today' ? demandToday : demandWeek
  const maxDish = Math.max(...popularDishes.map((dish) => dish.orders))
  const funnelTop = cravingFunnel[0]?.value ?? 1
  const liveOrders = orders.filter(
    (order) => order.chefId === 'maa' && order.source === 'live' && order.status !== 'cancelled',
  )

  const peak = useMemo(
    () => [...series].sort((a, b) => b.orders - a.orders)[0],
    [series],
  )

  const exportReport = () => {
    downloadCsv(`gharse-analytics-${range}d.csv`, [
      ['GharSe demo analytics', `${range}-day window`],
      ['Orders', summary.orders],
      ['Revenue', summary.revenue],
      ['Repeat rate', `${summary.repeatRate}%`],
      ['Fill rate', `${summary.fillRate}%`],
      ['Conversion', `${summary.conversion}%`],
      ['Average batch', summary.avgBatch],
      ['Satisfaction', summary.satisfaction],
      [],
      ['Date', 'Orders', 'Revenue', 'Repeat orders', 'Fill rate'],
      ...series.map((day) => [
        day.label,
        day.orders,
        day.revenue,
        day.repeat,
        `${day.fillRate}%`,
      ]),
    ])
    toast.success('Analytics exported', { description: `${range}-day report downloaded as CSV.` })
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow="Analytics · demo data"
        title="Know what the neighbourhood repeats"
        subtitle="Revenue, fill rate and demand patterns from the demo kitchen. These charts are generated mock data, not live telemetry."
        actions={
          <>
            <div className="segmented">
              {ranges.map((item) => (
                <button
                  key={item}
                  onClick={() => setRange(item)}
                  aria-pressed={range === item}
                  className={cn(
                    'segmented-item',
                    range === item && 'segmented-item-active',
                  )}
                >
                  {item}d
                </button>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={exportReport}
              icon={<Download className="size-3.5" />}
            >
              Export report
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={`${range}-day revenue`}
          value={inr(summary.revenue)}
          icon={<IndianRupee className="size-[18px]" />}
          tone="sage"
          trend={{ value: '8% vs previous', direction: 'up' }}
          note={`${inr(Math.round(summary.revenue / Math.max(1, series.length)))} average per day`}
        />
        <MetricCard
          label="Orders"
          value={summary.orders}
          icon={<ShoppingBag className="size-[18px]" />}
          tone="coral"
          trend={{ value: '12% vs previous', direction: 'up' }}
          note={`Peak day ${peak?.label ?? '—'} · ${peak?.orders ?? 0} orders`}
        />
        <MetricCard
          label="Repeat rate"
          value={`${summary.repeatRate}%`}
          icon={<Repeat2 className="size-[18px]" />}
          tone="mango"
          note="Neighbours who ordered more than once"
        />
        <MetricCard
          label="Batch fill"
          value={`${summary.fillRate}%`}
          icon={<ChefHat className="size-[18px]" />}
          tone="berry"
          note={`Average batch ${summary.avgBatch} portions`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SellerSection
          className="xl:col-span-2"
          title="Revenue pulse"
          subtitle={`${range}-day demo revenue, plotted by day.`}
          action={
            <Badge tone="sage" icon={<TrendingUp className="size-3" />}>
              Trending up
            </Badge>
          }
        >
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F47755" stopOpacity={0.36} />
                    <stop offset="100%" stopColor="#F47755" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="#F0E5D4" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval={range === 7 ? 0 : range === 30 ? 4 : 13}
                  tick={{ fontSize: 10 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={46}
                  tick={{ fontSize: 10 }}
                  tickFormatter={(value) => `₹${Math.round(Number(value) / 1000)}k`}
                />
                <Tooltip
                  {...chartTooltip}
                  formatter={(value) => [inr(Number(value)), 'Revenue']}
                  labelStyle={{ fontWeight: 700, color: '#263C35' }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#F47755"
                  strokeWidth={2.2}
                  fill="url(#analyticsRevenue)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#F47755', stroke: '#FFFBF4', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line-soft pt-2.5">
            <DataChip>Gross kitchen revenue</DataChip>
            <DataChip>{range} days</DataChip>
            <DataChip>Before demo fees</DataChip>
            <span className="ml-auto text-[9px] font-semibold text-ink-faint">
              No live payment data is connected.
            </span>
          </div>
        </SellerSection>

        <SellerSection
          title="Live demo snapshot"
          subtitle="What changed in this session."
          action={<Badge tone="coral" dot>Live</Badge>}
        >
          <div className="space-y-2">
            {[
              {
                label: 'New demo reservations',
                value: liveMetrics.liveOrders,
                note: 'Placed through the customer app',
                icon: ShoppingBag,
              },
              {
                label: 'New demo revenue',
                value: inr(liveMetrics.liveRevenue),
                note: 'No payment was processed',
                icon: IndianRupee,
              },
              {
                label: 'Confirmed baseline',
                value: liveMetrics.confirmedOrders,
                note: 'Seed history + new reservations',
                icon: UsersRound,
              },
              {
                label: 'Kitchen rating',
                value: seller.rating.toFixed(1),
                note: `${seller.reviewCount} verified reviews`,
                icon: Star,
              },
            ].map((row) => {
              const Icon = row.icon
              return (
                <div
                  key={row.label}
                  className="flex items-center gap-2.5 rounded-2xl border border-line bg-cream-50/60 p-2.5"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-paper text-coral-700">
                    <Icon className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                      {row.label}
                    </p>
                    <p className="text-[9px] text-ink-muted">{row.note}</p>
                  </div>
                  <span className="font-sans text-[17px] font-bold text-ink">{row.value}</span>
                </div>
              )
            })}
          </div>
          {liveOrders.length > 0 ? (
            <Link
              to="/seller/orders"
              className="mt-2.5 flex items-center justify-center gap-1 rounded-xl bg-ink px-3 py-2 text-[9.5px] font-bold uppercase tracking-[0.1em] text-cream-50 transition hover:bg-ink-soft"
            >
              Open the live queue <ArrowRight className="size-3" />
            </Link>
          ) : (
            <Link
              to="/customer"
              className="mt-2.5 flex items-center justify-center gap-1 rounded-xl border border-line bg-paper px-3 py-2 text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink transition hover:border-brown/30"
            >
              Place a demo order <ArrowRight className="size-3" />
            </Link>
          )}
        </SellerSection>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SellerSection
          title="Orders & repeat customers"
          subtitle="Orders as bars, repeat orders as a line."
          action={<DataChip>{range} days</DataChip>}
        >
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={series} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="#F0E5D4" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  interval={range === 7 ? 0 : range === 30 ? 5 : 14}
                  tick={{ fontSize: 10 }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <Tooltip {...chartTooltip} />
                <Bar dataKey="orders" name="Orders" fill="#F6C96B" radius={[6, 6, 0, 0]} maxBarSize={22} />
                <Line
                  type="monotone"
                  dataKey="repeat"
                  name="Repeat"
                  stroke="#8DB7A0"
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </SellerSection>

        <SellerSection
          title="Demand vs reservations"
          subtitle="Expressed cravings are shown next to portions actually reserved."
          action={
            <div className="segmented">
              {(['today', 'week'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setDemandMode(mode)}
                  aria-pressed={demandMode === mode}
                  className={cn('segmented-item', demandMode === mode && 'segmented-item-active')}
                >
                  {mode === 'today' ? 'Today' : 'This week'}
                </button>
              ))}
            </div>
          }
        >
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demand} margin={{ top: 6, right: 6, left: -18, bottom: 0 }} barGap={2}>
                <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="#F0E5D4" />
                <XAxis dataKey="slot" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                <Tooltip {...chartTooltip} />
                <Bar dataKey="cravings" name="Cravings" fill="#E9A2B8" radius={[5, 5, 0, 0]} maxBarSize={18} />
                <Bar dataKey="reserved" name="Reserved" fill="#F47755" radius={[5, 5, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1.5 flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-[8.5px] font-semibold text-ink-muted">
              <span className="size-2 rounded-full bg-berry-300" /> Cravings
            </span>
            <span className="inline-flex items-center gap-1 text-[8.5px] font-semibold text-ink-muted">
              <span className="size-2 rounded-full bg-coral" /> Reserved
            </span>
            <span className="ml-auto text-[8.5px] text-ink-faint">Simulated demand</span>
          </div>
        </SellerSection>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <SellerSection
          title="Popular dishes"
          subtitle="Ranked by demo orders in the window."
          action={<Flame className="size-4 text-coral-600" />}
        >
          <div className="space-y-2.5">
            {popularDishes.map((dish, index) => (
              <div key={dish.dish}>
                <div className="mb-1 flex items-end justify-between gap-2">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-ink">
                    <span className="flex size-4 items-center justify-center rounded-full bg-cream-100 text-[8px] text-ink-muted">
                      {index + 1}
                    </span>
                    {dish.dish}
                  </p>
                  <p className="text-[9px] text-ink-muted">
                    {dish.orders} orders · <span className="font-bold text-ink">{inr(dish.revenue)}</span>
                  </p>
                </div>
                <ProgressBar
                  value={dish.orders}
                  max={maxDish}
                  tone={index === 0 ? 'coral' : index === 1 ? 'mango' : 'sage'}
                  height="h-1.5"
                />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[8.5px] leading-relaxed text-ink-faint">
            Rajma remains the strongest repeat dish. Consider keeping one rajma slot open each
            weekday even when demand dips.
          </p>
        </SellerSection>

        <SellerSection
          title="Craving funnel"
          subtitle="From a posted craving to a reserved portion."
          action={<Sparkles className="size-4 text-mango-600" />}
        >
          <div className="space-y-2">
            {cravingFunnel.map((stage, index) => {
              const percent = Math.round((stage.value / Math.max(1, funnelTop)) * 100)
              return (
                <div key={stage.stage}>
                  <div className="mb-1 flex items-center justify-between text-[9.5px]">
                    <span className="font-semibold text-ink-muted">{stage.stage}</span>
                    <span className="font-bold text-ink">{stage.value}</span>
                  </div>
                  <div className="relative h-7 overflow-hidden rounded-lg bg-cream-100">
                    <div
                      className={cn(
                        'h-full rounded-lg',
                        index === 0
                          ? 'bg-berry-200'
                          : index === 1
                            ? 'bg-mango-200'
                            : index === 2
                              ? 'bg-sage-200'
                              : 'bg-coral-200',
                      )}
                      style={{ width: `${Math.max(8, percent)}%` }}
                    />
                    <span className="absolute inset-y-0 left-2 flex items-center text-[8.5px] font-bold text-brown/70">
                      {percent}%
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-3 rounded-xl bg-sage-50/70 px-2.5 py-2">
            <p className="text-[8.5px] leading-relaxed text-sage-700">
              {Math.round((cravingFunnel[3].value / cravingFunnel[0].value) * 100)}% of posted cravings
              end in a reservation in this demo. The biggest drop is between matching and receiving
              an offer.
            </p>
          </div>
        </SellerSection>

        <SellerSection
          title="What to improve"
          subtitle="Demo complaint topics and your current strengths."
          action={<Star className="size-4 text-berry-600" />}
        >
          <div className="space-y-2">
            {complaintTopics.map((topic) => (
              <div key={topic.topic} className="flex items-center gap-2">
                <span className="w-[92px] shrink-0 text-[9.5px] font-semibold text-ink-muted">
                  {topic.topic}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-200">
                  <div
                    className="h-full rounded-full bg-berry-300"
                    style={{ width: `${(topic.count / Math.max(1, complaintTopics[0].count)) * 100}%` }}
                  />
                </div>
                <span className="w-5 text-right text-[9px] font-bold text-ink">{topic.count}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-sage-200 bg-sage-50/70 p-2.5">
              <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-sage-700/70">Strength</p>
              <p className="mt-1 text-[10px] font-semibold text-ink">Home-style taste & portion size</p>
            </div>
            <div className="rounded-xl border border-mango-300/70 bg-mango-50/70 p-2.5">
              <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-mango-600/80">Watch</p>
              <p className="mt-1 text-[10px] font-semibold text-ink">Delivery timing at peak lunch</p>
            </div>
          </div>
          <p className="mt-2 text-[8.5px] leading-relaxed text-ink-faint">
            Complaint counts are illustrative demo content, not real customer feedback.
          </p>
        </SellerSection>
      </div>
    </div>
  )
}
