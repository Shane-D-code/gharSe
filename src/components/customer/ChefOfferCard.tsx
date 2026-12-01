import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Bike,
  Clock3,
  Heart,
  MapPin,
  ShoppingBag,
} from 'lucide-react'
import type { Offer } from '../../types'
import { chefById } from '../../data/mockChefs'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { cn, inr } from '../../utils/cn'
import { ChefAvatar } from '../shared/Avatar'
import { Badge } from '../shared/Badge'
import { Button } from '../shared/Button'
import { Rating } from '../shared/Misc'
import { ChefProfileModal } from './ChefProfileModal'

export function ChefOfferCard({ offer, compact = false }: { offer: Offer; compact?: boolean }) {
  const navigate = useNavigate()
  const [profileOpen, setProfileOpen] = useState(false)
  const favourites = useGharSeStore((state) => state.favourites)
  const toggleFavourite = useGharSeStore((state) => state.toggleFavourite)
  const chef = chefById(offer.chefId)
  const isFavourite = favourites.includes(offer.id)
  const soldOut = offer.portions === 0

  const onFavourite = () => {
    toggleFavourite(offer.id)
    toast.success(
      isFavourite ? 'Removed from favourites' : 'Saved to favourites',
      { description: offer.dish },
    )
  }

  if (compact) {
    return (
      <>
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          className="group w-[230px] shrink-0 overflow-hidden rounded-[22px] border border-line bg-paper text-left shadow-card transition hover:-translate-y-1"
        >
          <div className="relative h-24 overflow-hidden">
            <img src={offer.image} alt={offer.dish} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent" />
            <span className="absolute bottom-2 left-2 rounded-full bg-paper/95 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink">
              {chef?.cuisines[0] ?? offer.cuisine}
            </span>
          </div>
          <div className="space-y-2 p-3">
            <div className="flex items-center gap-2">
              <ChefAvatar variant={chef?.avatarVariant ?? 1} tone={chef?.avatarTone ?? 'coral'} size={26} showVerified={chef?.verified} />
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold text-ink">{offer.chefName}</p>
                <p className="text-[9px] text-ink-faint">{offer.distanceKm} km away</p>
              </div>
              <Rating value={offer.rating} className="ml-auto" />
            </div>
            <p className="line-clamp-2 min-h-[32px] font-display text-[15px] leading-snug text-ink">{offer.dish}</p>
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-bold text-ink">
                {inr(offer.price)} <span className="text-[9px] font-medium text-ink-faint">/ portion</span>
              </p>
              <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-sage-700">
                <Clock3 className="size-2.5" /> {offer.time.split('–')[0].trim()}
              </span>
            </div>
          </div>
        </button>
        <ChefProfileModal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          chefId={offer.chefId}
          offerId={offer.id}
        />
      </>
    )
  }

  return (
    <>
      <article className="overflow-hidden rounded-[26px] border border-line bg-paper shadow-card">
        <div className="relative h-[168px] overflow-hidden">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="block size-full text-left"
            aria-label={`View ${offer.chefName} kitchen`}
          >
            <img
              src={offer.image}
              alt={offer.dish}
              loading="lazy"
              className="size-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent" />
          </button>
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-start justify-between">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full bg-paper/92 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-ink shadow-sm backdrop-blur">
                {offer.kind === 'drop' ? 'Food drop' : 'Home chef'}
              </span>
              {chef?.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sage-500/90 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-paper shadow-sm">
                  <BadgeCheck className="size-2.5" /> Verified
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onFavourite}
              aria-label={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
              aria-pressed={isFavourite}
              className={cn(
                'pointer-events-auto flex size-9 items-center justify-center rounded-full border shadow-sm backdrop-blur transition',
                isFavourite
                  ? 'border-coral-300 bg-coral text-paper'
                  : 'border-paper/70 bg-paper/85 text-ink hover:bg-paper',
              )}
            >
              <Heart className={cn('size-4', isFavourite && 'fill-current')} />
            </button>
          </div>
          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 rounded-full bg-paper/92 px-2.5 py-1 text-[9px] font-bold text-ink shadow-sm backdrop-blur">
              <Clock3 className="size-3 text-coral-600" /> {offer.day}, {offer.time}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-ink/75 px-2.5 py-1 text-[9px] font-semibold text-cream-50 backdrop-blur">
              <MapPin className="size-2.5" /> {offer.distanceKm} km
            </span>
          </div>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex items-center gap-2.5">
            <ChefAvatar
              variant={chef?.avatarVariant ?? 1}
              tone={chef?.avatarTone ?? 'coral'}
              size={36}
              name={offer.chefName}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-bold leading-tight text-ink">{offer.chefName}</p>
              <p className="mt-0.5 text-[10px] font-medium text-ink-faint">{chef?.tagline ?? 'Home kitchen'}</p>
            </div>
            <div className="text-right">
              <Rating value={offer.rating} count={offer.reviewCount} />
              <p className="mt-0.5 text-[9px] text-ink-faint">{offer.fulfilment.includes('delivery') ? 'Delivery & pickup' : 'Pickup only'}</p>
            </div>
          </div>

          <div>
            <h3 className="font-display text-[21px] leading-tight tracking-[-0.01em] text-ink">{offer.dish}</h3>
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">{offer.description}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Badge tone="coral">{offer.portions} portions left</Badge>
            <Badge tone="sage" icon={<Bike className="size-2.5" />}>
              {offer.fulfilment.includes('delivery') ? 'Home delivery' : 'Pickup'}
            </Badge>
            <Badge tone="neutral" icon={<ShoppingBag className="size-2.5" />}>
              {offer.tags[0]}
            </Badge>
          </div>

          <div className="flex items-end justify-between gap-2 border-t border-line-soft pt-3">
            <div>
              <p className="font-sans text-[22px] font-bold leading-none tracking-tight text-ink">
                {inr(offer.price)}
                <span className="ml-1 text-[10px] font-medium tracking-normal text-ink-faint">/ portion</span>
              </p>
              <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-sage-700">
                Freshly cooked · small batch
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="sm" onClick={() => setProfileOpen(true)} className="px-3">
                Kitchen
              </Button>
              <Button
                size="sm"
                disabled={soldOut}
                onClick={() => navigate(`/customer/checkout?offer=${offer.id}`)}
                iconRight={<ArrowRight className="size-3.5" />}
              >
                {soldOut ? 'Sold out' : 'Reserve'}
              </Button>
            </div>
          </div>
        </div>
      </article>

      <ChefProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        chefId={offer.chefId}
        offerId={offer.id}
      />
    </>
  )
}
