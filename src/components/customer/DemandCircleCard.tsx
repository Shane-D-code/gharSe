import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Clock3, Flame, MapPin, Sparkles, Tag, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import type { DemandCircle } from '../../types'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { inr } from '../../utils/cn'
import { AvatarStack } from '../shared/Avatar'
import { Badge } from '../shared/Badge'
import { Button } from '../shared/Button'
import { EstimateNote, ProgressBar } from '../shared/Misc'
import { cn } from '../../utils/cn'

export function DemandCircleCard({
  circle,
  className,
}: {
  circle: DemandCircle
  className?: string
}) {
  const navigate = useNavigate()
  const joinCircle = useGharSeStore((state) => state.joinCircle)
  const currentCircle = useGharSeStore((state) =>
    state.circles.find((item) => item.id === circle.id),
  )
  const active = currentCircle ?? circle
  const percent = Math.round((active.estimatedRequests / active.targetPortions) * 100)

  const onJoin = () => {
    if (active.joined) {
      navigate(`/customer/chefs?dish=${encodeURIComponent(active.dish)}`)
      return
    }
    joinCircle(active.id)
    toast.success("You're in this craving", {
      description: `${active.estimatedRequests} neighbours are already in. We'll show chef offers as they arrive.`,
    })
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={cn(
        'relative overflow-hidden rounded-[28px] border border-line bg-paper shadow-card',
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-mango-100/75" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 size-40 rounded-full bg-peach-100/60" />
      <div className="relative p-5">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="mango" icon={<Sparkles className="size-3" />}>
            Demand circle
          </Badge>
          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-cream-50 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-muted">
            <span className="size-1.5 animate-pulse rounded-full bg-sage-500" />
            Gathering
          </span>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <span className="font-display text-[54px] leading-[0.8] tracking-[-0.05em] text-ink">
            {active.estimatedRequests}
          </span>
          <p className="pt-0.5 text-[13px] leading-snug text-ink-muted">
            people nearby are also craving
            <span className="mt-0.5 block font-display text-[24px] leading-tight text-ink">
              {active.dish}!
            </span>
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <AvatarStack members={active.members} total={active.estimatedRequests} size="sm" />
          <Badge tone="peach">
            {active.confirmedReservations} confirmed
          </Badge>
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-cream-50/80 p-3">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold">
            <span className="uppercase tracking-[0.12em] text-ink-muted">Demand progress</span>
            <span className="text-ink">
              {active.estimatedRequests} / {active.targetPortions} portions
            </span>
          </div>
          <ProgressBar
            value={active.estimatedRequests}
            max={active.targetPortions}
            tone="coral"
            height="h-2.5"
            segments={active.targetPortions > 12 ? 12 : active.targetPortions}
          />
          <p className="mt-1.5 font-hand text-[15px] text-brown/75">
            {percent}% of the batch is spoken for by nearby cravings.
          </p>
        </div>

        <div className="mt-3 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-paper">
          {[
            {
              icon: Clock3,
              label: 'Window',
              value: `${active.day} · ${active.time}`,
            },
            {
              icon: MapPin,
              label: 'Radius',
              value: `${active.radiusKm} km in ${active.area}`,
            },
            {
              icon: Users,
              label: 'Reserved',
              value: `${active.confirmedReservations} portions`,
            },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className="px-2.5 py-2.5">
                <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                  <Icon className="size-2.5" /> {item.label}
                </p>
                <p className="mt-1 text-[10px] font-semibold leading-tight text-ink">{item.value}</p>
              </div>
            )
          })}
        </div>

        <div className="mt-3 grid gap-1.5">
          {[
            { icon: Users, text: 'Higher chance of chefs responding' },
            { icon: Tag, text: `Better batch pricing (offers from ${inr(100)})` },
            { icon: Flame, text: 'Freshly made in one planned batch' },
          ].map((benefit) => {
            const Icon = benefit.icon
            return (
              <div key={benefit.text} className="flex items-center gap-2 text-[11px] text-ink-soft">
                <span className="flex size-5 items-center justify-center rounded-full bg-sage-50 text-sage-700">
                  <Icon className="size-3" />
                </span>
                {benefit.text}
              </div>
            )
          })}
        </div>

        <EstimateNote className="mt-3">
          {active.estimatedRequests} expressed cravings are an <strong>estimate of interest</strong>, not
          confirmed orders. Only {active.confirmedReservations} portions are confirmed so far.
        </EstimateNote>

        <div className="mt-4 flex flex-col gap-2">
          <Button
            fullWidth
            onClick={onJoin}
            variant={active.joined ? 'sage' : 'primary'}
            icon={active.joined ? undefined : <Sparkles className="size-4" />}
            iconRight={<ArrowRight className="size-4" />}
          >
            {active.joined ? "You're in — view available chefs" : 'Join this craving'}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="md"
              onClick={() => navigate(`/customer/chefs?dish=${encodeURIComponent(active.dish)}`)}
            >
              View chefs
            </Button>
            <Link to="/customer/crave" className="contents">
              <Button variant="ghost" size="md" className="border border-line">
                New craving
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export function CircleMiniCard({
  circle,
  onSelect,
  active = false,
}: {
  circle: DemandCircle
  onSelect?: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'w-full rounded-2xl border p-3 text-left transition',
        active
          ? 'border-coral-300 bg-coral-50/60 shadow-soft'
          : 'border-line bg-paper/80 hover:border-brown/25 hover:bg-paper',
      )}
    >
      <div className="flex items-center gap-2.5">
        <img src={circle.image} alt={circle.dish} className="size-12 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[12px] font-bold text-ink">{circle.dish}</p>
            <span className="shrink-0 text-[10px] font-bold text-coral-700">{circle.estimatedRequests} in</span>
          </div>
          <p className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.08em] text-ink-faint">
            {circle.day} · {circle.time} · {circle.cuisine}
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <ProgressBar
              value={circle.estimatedRequests}
              max={circle.targetPortions}
              height="h-1"
              tone={active ? 'coral' : 'sage'}
              className="flex-1"
            />
            <span className="shrink-0 text-[9px] text-ink-faint">{circle.confirmedReservations} confirmed</span>
          </div>
        </div>
      </div>
    </button>
  )
}
