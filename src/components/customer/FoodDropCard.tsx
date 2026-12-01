import type { FoodDrop } from '../../types'
import { Link } from 'react-router-dom'
import { Clock3, Users } from 'lucide-react'
import { chefById } from '../../data/mockChefs'
import { ChefAvatar } from '../shared/Avatar'
import { Badge } from '../shared/Badge'
import { inr } from '../../utils/cn'

export function FoodDropCard({ drop }: { drop: FoodDrop }) {
  const chef = chefById(drop.chefId)
  const remaining = Math.max(0, drop.totalPortions - drop.claimed)
  const soldOut = remaining === 0 || !drop.active

  return (
    <Link
      to={`/customer/chefs?dish=${encodeURIComponent(drop.dish)}`}
      className="group block w-[196px] shrink-0 overflow-hidden rounded-[22px] border border-line bg-paper shadow-card transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="relative h-28 overflow-hidden">
        <img
          src={drop.image}
          alt={drop.dish}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-ink/55 to-transparent" />
        <span className="absolute left-2 top-2 rounded-full bg-paper/95 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink">
          Drop
        </span>
        <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-mango-100 px-2 py-1 text-[9px] font-bold text-mango-600">
          <Users className="size-2.5" /> {remaining} left
        </span>
        {soldOut ? (
          <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-[11px] font-bold uppercase tracking-[0.16em] text-cream-50 backdrop-blur-[1px]">
            Sold out
          </span>
        ) : null}
      </div>
      <div className="space-y-2 p-3">
        <div className="flex items-center gap-1.5">
          {chef ? (
            <ChefAvatar variant={chef.avatarVariant} tone={chef.avatarTone} size={20} />
          ) : null}
          <span className="truncate text-[10px] font-semibold text-ink-muted">{drop.chefId === 'maa' ? "Maa's Rasoi" : chef?.name}</span>
          {chef?.verified ? <span className="size-1.5 rounded-full bg-sage-500" title="Verified" /> : null}
        </div>
        <h3 className="line-clamp-2 min-h-[36px] font-display text-[16px] leading-tight text-ink">
          {drop.dish}
        </h3>
        <div className="flex items-end justify-between gap-1">
          <div>
            <p className="font-sans text-[15px] font-bold leading-none text-ink">{inr(drop.price)}</p>
            <p className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.08em] text-ink-faint">per portion</p>
          </div>
          <Badge tone="neutral" className="px-1.5 py-1 text-[8px]">
            {drop.claimed}/{drop.totalPortions}
          </Badge>
        </div>
        <p className="flex items-center gap-1 truncate text-[9px] font-medium text-ink-muted">
          <Clock3 className="size-2.5 shrink-0" /> {drop.prepWindow}
        </p>
      </div>
    </Link>
  )
}
