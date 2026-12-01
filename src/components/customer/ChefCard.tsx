import { useState } from 'react'
import { ArrowUpRight, Heart, MapPin } from 'lucide-react'
import type { ChefProfile } from '../../types'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { cn, inr } from '../../utils/cn'
import { ChefAvatar } from '../shared/Avatar'
import { VerifiedBadge } from '../shared/Badge'
import { Rating } from '../shared/Misc'
import { ChefProfileModal } from './ChefProfileModal'

export function ChefCard({ chef, className }: { chef: ChefProfile; className?: string }) {
  const [open, setOpen] = useState(false)
  const offers = useGharSeStore((state) => state.offers)
  const favouriteChefs = useGharSeStore((state) => state.chefFavourites)
  const toggleChefFavourite = useGharSeStore((state) => state.toggleChefFavourite)
  const chefOffers = offers.filter((offer) => offer.chefId === chef.id)
  const minPrice = chefOffers.length > 0 ? Math.min(...chefOffers.map((offer) => offer.price)) : 0
  const featured = chefOffers[0]
  const isFavourite = favouriteChefs.includes(chef.id)

  const onFavourite = (event: React.MouseEvent) => {
    event.stopPropagation()
    toggleChefFavourite(chef.id)
    toast.success(
      isFavourite ? 'Removed from favourite chefs' : `${chef.name} saved`,
      { description: isFavourite ? undefined : 'Find them under Profile → Favourite chefs.' },
    )
  }

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') setOpen(true)
        }}
        className={cn(
          'w-[248px] shrink-0 cursor-pointer rounded-[26px] border border-line bg-paper p-3.5 text-left shadow-card transition duration-300 hover:-translate-y-1 hover:border-brown/25',
          className,
        )}
      >
        <div className="flex items-start justify-between">
          <div className="relative">
            <ChefAvatar
              variant={chef.avatarVariant}
              tone={chef.avatarTone}
              size={54}
              name={chef.name}
              showVerified={chef.verified}
            />
            {featured ? (
              <span className="absolute -bottom-1 -right-1 inline-flex items-center gap-1 rounded-full border border-line bg-paper px-1.5 py-0.5 text-[8px] font-bold text-brown shadow-sm">
                {chef.cuisines[0]}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onFavourite}
              aria-label="Toggle favourite chef"
              className="rounded-full border border-line bg-cream-50 p-1.5 text-ink-faint transition hover:text-coral"
            >
              <Heart className={cn('size-3.5', isFavourite && 'fill-coral text-coral')} />
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1.5">
          <h3 className="truncate font-display text-[18px] leading-tight text-ink">{chef.name}</h3>
          {chef.verified ? <VerifiedBadge compact className="shrink-0 px-1.5 py-0 text-[8px]" /> : null}
        </div>
        <p className="mt-1 flex items-center gap-1 truncate text-[9px] font-medium uppercase tracking-[0.08em] text-ink-faint">
          <MapPin className="size-2.5" /> {chef.area} · {chef.distanceKm} km
        </p>

        {featured ? (
          <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-cream-50 p-1.5">
            <img src={featured.image} alt={featured.dish} className="size-9 rounded-lg object-cover" />
            <div className="min-w-0">
              <p className="truncate text-[9px] font-bold uppercase tracking-[0.08em] text-mango-600">Signature</p>
              <p className="truncate text-[10px] font-semibold text-ink">{featured.dish}</p>
            </div>
          </div>
        ) : null}

        <div className="mt-3 flex items-end justify-between border-t border-line-soft pt-2.5">
          <div>
            <Rating value={chef.rating} count={chef.reviewCount} />
            <p className="mt-0.5 text-[9px] text-ink-faint">from <span className="font-bold text-ink">{inr(minPrice)}</span></p>
          </div>
          <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.09em] text-coral-700">
            Kitchen <ArrowUpRight className="size-3" />
          </span>
        </div>
      </div>
      <ChefProfileModal
        open={open}
        onClose={() => setOpen(false)}
        chefId={chef.id}
        offerId={featured?.id}
      />
    </>
  )
}
