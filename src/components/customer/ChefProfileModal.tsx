import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  ChefHat,
  Clock3,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react'
import { Modal } from '../shared/Modal'
import { ChefAvatar, PersonAvatar } from '../shared/Avatar'
import { Badge, VerifiedBadge } from '../shared/Badge'
import { Button } from '../shared/Button'
import { Rating } from '../shared/Misc'
import { chefById } from '../../data/mockChefs'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { cn, inr } from '../../utils/cn'

type ProfileTab = 'menu' | 'kitchen' | 'reviews'

const reviewSamples = [
  {
    name: 'Rohit K.',
    tone: 'sage' as const,
    text: 'Tastes exactly like my mother’s rajma. The achar is a lovely touch, and it arrived hot.',
    days: '2 days ago',
    rating: 5,
  },
  {
    name: 'Ishita M.',
    tone: 'berry' as const,
    text: 'Portion was generous and the ghee rice was perfect. You can tell it was cooked for a small batch.',
    days: '5 days ago',
    rating: 5,
  },
  {
    name: 'Aditya N.',
    tone: 'mango' as const,
    text: 'Lovely home-style food. Slightly mild for me, but the achar fixed that. Will order again.',
    days: '1 week ago',
    rating: 4,
  },
]

export function ChefProfileModal({
  open,
  onClose,
  chefId,
  offerId,
}: {
  open: boolean
  onClose: () => void
  chefId: string
  offerId?: string
}) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<ProfileTab>('menu')
  const chef = chefById(chefId)
  const offers = useGharSeStore((state) => state.offers)
  const favouriteChefs = useGharSeStore((state) => state.chefFavourites)
  const toggleChefFavourite = useGharSeStore((state) => state.toggleChefFavourite)
  const favourites = useGharSeStore((state) => state.favourites)
  const toggleFavourite = useGharSeStore((state) => state.toggleFavourite)

  const chefOffers = useMemo(
    () => offers.filter((offer) => offer.chefId === chefId),
    [offers, chefId],
  )
  const featured = chefOffers.find((offer) => offer.id === offerId) ?? chefOffers[0]
  const isChefFavourite = favouriteChefs.includes(chefId)

  if (!chef) return null

  const onSaveChef = () => {
    toggleChefFavourite(chefId)
    toast.success(
      isChefFavourite ? 'Removed from favourite chefs' : `${chef.name} saved to favourite chefs`,
      { description: isChefFavourite ? undefined : 'Find them again under Profile → Favourite chefs.' },
    )
  }

  const reserve = (id: string) => {
    onClose()
    navigate(`/customer/checkout?offer=${id}`)
  }

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: 'menu', label: 'Menu' },
    { id: 'kitchen', label: 'The kitchen' },
    { id: 'reviews', label: 'Reviews' },
  ]

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={undefined}
      className="sm:max-h-[88svh]"
      footer={
        <>
          <Button variant="outline" size="md" onClick={onSaveChef} icon={<Heart className={cn('size-4', isChefFavourite && 'fill-coral text-coral')} />}>
            {isChefFavourite ? 'Saved' : 'Favourite kitchen'}
          </Button>
          {featured ? (
            <Button size="md" onClick={() => reserve(featured.id)} iconRight={<ArrowRight className="size-4" />}>
              Reserve from {inr(featured.price)}
            </Button>
          ) : null}
        </>
      }
    >
      <div className="-mx-5 -mt-1 sm:-mx-6">
        <div className="relative h-32 overflow-hidden sm:h-36">
          {featured ? (
            <img src={featured.image} alt={chef.signatureDish} className="size-full object-cover" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/10 to-transparent" />
          <div className="absolute right-4 top-3">
            <Badge tone="mango" icon={<Sparkles className="size-3" />}>
              Home kitchen
            </Badge>
          </div>
        </div>
        <div className="-mt-9 px-5 sm:px-6">
          <div className="flex items-end justify-between gap-3">
            <ChefAvatar
              variant={chef.avatarVariant}
              tone={chef.avatarTone}
              size={72}
              name={chef.name}
              className="rounded-full border-4 border-paper bg-paper shadow-soft"
              showVerified={chef.verified}
            />
            <div className="mb-1 flex items-center gap-2">
              <Rating value={chef.rating} count={chef.reviewCount} size="md" />
              <span className="text-[10px] font-semibold text-ink-faint">·</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted">
                <MapPin className="size-3" /> {chef.area}
              </span>
            </div>
          </div>
          <div className="mt-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-[28px] leading-none text-ink">{chef.name}</h2>
              {chef.verified ? <VerifiedBadge compact /> : null}
            </div>
            <p className="mt-1.5 font-hand text-[18px] leading-snug text-brown/85">{chef.tagline}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {chef.cuisines.map((cuisine) => (
                <Badge key={cuisine} tone="neutral">
                  {cuisine}
                </Badge>
              ))}
              <Badge tone="sage" icon={<Clock3 className="size-2.5" />}>
                Since {chef.since}
              </Badge>
            </div>
          </div>
        </div>
        <div className="mt-4 flex gap-1 border-b border-line px-5 sm:px-6">
          {tabs.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                'relative px-3 pb-2.5 pt-1 text-[12px] font-bold transition-colors',
                tab === item.id ? 'text-ink' : 'text-ink-faint hover:text-ink-muted',
              )}
            >
              {item.label}
              {tab === item.id ? (
                <span className="absolute inset-x-2 -bottom-px h-[3px] rounded-full bg-coral" />
              ) : null}
            </button>
          ))}
        </div>
      </div>

      <div className="px-0 pt-4 sm:px-0">
        {tab === 'menu' ? (
          <div className="space-y-3">
            <p className="text-[12px] leading-relaxed text-ink-muted">{chef.bio}</p>
            {chefOffers.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line-strong p-4 text-center text-xs text-ink-muted">
                This kitchen has no live offers right now. Follow them to hear about the next batch.
              </p>
            ) : null}
            {chefOffers.map((offer) => {
              const isFav = favourites.includes(offer.id)
              return (
                <div key={offer.id} className="rounded-2xl border border-line bg-cream-50/60 p-3.5">
                  <div className="flex items-start gap-3">
                    <img src={offer.image} alt={offer.dish} className="size-16 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[13px] font-bold leading-tight text-ink">{offer.dish}</p>
                          <p className="mt-0.5 text-[10px] text-ink-muted">
                            {offer.day}, {offer.time} · {offer.portions} portions
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            toggleFavourite(offer.id)
                            toast.success(isFav ? 'Removed from favourites' : 'Saved to favourites', { description: offer.dish })
                          }}
                          aria-label="Toggle favourite"
                          className="rounded-full p-1 text-ink-faint hover:text-coral"
                        >
                          <Heart className={cn('size-4', isFav && 'fill-coral text-coral')} />
                        </button>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-ink-muted">{offer.description}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="text-sm font-bold text-ink">
                          {inr(offer.price)} <span className="text-[9px] font-medium text-ink-faint">/ portion</span>
                        </p>
                        <button
                          onClick={() => reserve(offer.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-coral px-3 py-1.5 text-[10px] font-bold text-ink transition hover:bg-coral-300"
                        >
                          Reserve <ArrowRight className="size-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {offer.ingredients.slice(0, 4).map((ingredient) => (
                      <span key={ingredient} className="rounded-full bg-cream-200/80 px-2 py-0.5 text-[9px] font-medium text-ink-muted">
                        {ingredient}
                      </span>
                    ))}
                    {offer.allergens.length > 0 ? (
                      <span className="rounded-full bg-berry-50 px-2 py-0.5 text-[9px] font-semibold text-berry-600">
                        Allergens: {offer.allergens.join(', ')}
                      </span>
                    ) : (
                      <span className="rounded-full bg-sage-50 px-2 py-0.5 text-[9px] font-semibold text-sage-700">
                        No listed allergens
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : null}

        {tab === 'kitchen' ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-sage-200 bg-sage-50/60 p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-sage-700" />
                <div>
                  <p className="text-[12px] font-bold text-sage-700">Verified home kitchen</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-sage-700/80">
                    FSSAI registration and kitchen verification are on file. Verification is issued by the GharSe team and shown only when approved.
                  </p>
                </div>
              </div>
            </div>
            <div>
              <p className="eyebrow mb-2">About the kitchen</p>
              <p className="text-[12px] leading-relaxed text-ink-muted">{chef.bio}</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {chef.credentials.map((credential) => (
                <div key={credential} className="flex items-center gap-2 rounded-xl border border-line bg-cream-50 px-3 py-2.5">
                  <BadgeCheck className="size-4 shrink-0 text-sage-600" />
                  <span className="text-[11px] font-medium text-ink-soft">{credential}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="eyebrow mb-2">Preparation schedule</p>
              <div className="space-y-2 rounded-2xl border border-line bg-paper p-3">
                {[
                  ['Order cut-off', '10:00 PM, previous night'],
                  ['Cooking window', '7:00 AM – 12:00 PM'],
                  ['Dispatch', '12:00 – 2:00 PM'],
                  ['Batch size', 'Small, 12–18 portions'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 text-[11px]">
                    <span className="text-ink-muted">{label}</span>
                    <span className="text-right font-semibold text-ink">{value}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="eyebrow mb-2">Kitchen note</p>
              <p className="rounded-2xl rounded-tl-sm border border-line bg-cream-50 p-3 font-hand text-[18px] leading-snug text-brown">
                “Everything is cooked after your order is confirmed. No freezer, no shortcuts — just the day’s fresh batch.”
              </p>
            </div>
          </div>
        ) : null}

        {tab === 'reviews' ? (
          <div className="space-y-4">
            <div className="flex items-center gap-5 rounded-2xl border border-line bg-cream-50 p-4">
              <div className="text-center">
                <p className="font-display text-4xl leading-none text-ink">{chef.rating.toFixed(1)}</p>
                <div className="mt-1 flex justify-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={cn(
                        'size-3',
                        index < Math.round(chef.rating)
                          ? 'fill-mango-300 text-mango-400'
                          : 'text-line-strong',
                      )}
                    />
                  ))}
                </div>
                <p className="mt-1 text-[9px] text-ink-faint">{chef.reviewCount} reviews</p>
              </div>
              <div className="flex-1 space-y-1.5">
                {[
                  [5, 84],
                  [4, 12],
                  [3, 3],
                  [2, 1],
                  [1, 0],
                ].map(([star, percent]) => (
                  <div key={star} className="flex items-center gap-2">
                    <span className="w-2 text-[9px] font-semibold text-ink-faint">{star}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream-300">
                      <div className="h-full rounded-full bg-mango-300" style={{ width: `${percent}%` }} />
                    </div>
                    <span className="w-6 text-right text-[9px] text-ink-faint">{percent}%</span>
                  </div>
                ))}
              </div>
            </div>
            {reviewSamples.map((review) => (
              <div key={review.name} className="rounded-2xl border border-line bg-paper p-3.5">
                <div className="flex items-center gap-2">
                  <PersonAvatar name={review.name} tone={review.tone} size="sm" />
                  <div>
                    <p className="text-[12px] font-bold text-ink">{review.name}</p>
                    <p className="text-[9px] text-ink-faint">{review.days} · verified order</p>
                  </div>
                  <Rating value={review.rating} className="ml-auto" />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">{review.text}</p>
              </div>
            ))}
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-mango-50 py-2 text-[10px] font-semibold text-mango-600">
              <ChefHat className="size-3" /> Reviews are from completed demo orders
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  )
}
