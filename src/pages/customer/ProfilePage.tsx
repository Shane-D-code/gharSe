import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChefHat,
  ChevronRight,
  Flame,
  Heart,
  HelpCircle,
  Info,
  Leaf,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plug,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react'
import type { CustomerArea, TasteMemory } from '../../types'
import { CustomerAppBar } from '../../components/shared/CustomerAppBar'
import { ChefAvatar } from '../../components/shared/Avatar'
import { Badge, VerifiedBadge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { Chip, Field, Select, TextArea, TextInput } from '../../components/shared/Form'
import { Modal } from '../../components/shared/Modal'
import { Rating } from '../../components/shared/Misc'
import { SectionHeader } from '../../components/shared/SectionHeader'
import { ChefProfileModal } from '../../components/customer/ChefProfileModal'
import { dishCatalog } from '../../data/dishes'
import { chefById } from '../../data/mockChefs'
import { useShallow } from 'zustand/react/shallow'
import { useGharSeStore, selectCustomerOrders } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { integrations } from '../../services/integrations'
import { cn, inr } from '../../utils/cn'

const areas: CustomerArea[] = ['Indiranagar', 'Koramangala', 'HSR Layout', 'Jayanagar']
const cuisines = Array.from(new Set(dishCatalog.map((dish) => dish.cuisine)))
const spiceLevels: TasteMemory['spiceLevel'][] = ['Mild', 'Medium', 'Spicy']
const favouriteDishOptions = Array.from(new Set(dishCatalog.map((dish) => dish.name)))

const faqs = [
  {
    q: 'What is a demand circle?',
    a: 'A circle groups neighbours craving the same dish for the same meal window. It measures interest; it is not an order. Chefs use the signal to decide whether to cook a batch.',
  },
  {
    q: 'When am I charged?',
    a: 'You are not charged anywhere in this demo. In a real product, a small pre-payment would be authorised when you reserve a portion.',
  },
  {
    q: 'How does AI extraction work here?',
    a: 'The prototype uses a deterministic rule-based extractor, not a live model. It reads dish, cuisine, timing, budget and quantity. Every field is editable.',
  },
  {
    q: 'Is Swiggy connected?',
    a: 'No. No Swiggy MCP tool is connected in this build. Tracking updates are simulated from Seller Studio and labelled as such.',
  },
]

export function ProfilePage() {
  const navigate = useNavigate()
  const customer = useGharSeStore((state) => state.customer)
  const tasteMemory = useGharSeStore((state) => state.tasteMemory)
  const orders = useGharSeStore(useShallow(selectCustomerOrders))
  const cravings = useGharSeStore((state) => state.cravings)
  const offers = useGharSeStore((state) => state.offers)
  const favourites = useGharSeStore((state) => state.favourites)
  const chefFavourites = useGharSeStore((state) => state.chefFavourites)
  const toggleFavourite = useGharSeStore((state) => state.toggleFavourite)
  const toggleChefFavourite = useGharSeStore((state) => state.toggleChefFavourite)
  const updateCustomer = useGharSeStore((state) => state.updateCustomer)
  const updateTasteMemory = useGharSeStore((state) => state.updateTasteMemory)
  const addAddress = useGharSeStore((state) => state.addAddress)
  const setDefaultAddress = useGharSeStore((state) => state.setDefaultAddress)
  const removeAddress = useGharSeStore((state) => state.removeAddress)
  const resetDemo = useGharSeStore((state) => state.resetDemo)

  const [editOpen, setEditOpen] = useState(false)
  const [tasteOpen, setTasteOpen] = useState(false)
  const [addressOpen, setAddressOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [integrationsOpen, setIntegrationsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [selectedChef, setSelectedChef] = useState<string | null>(null)

  const [profileForm, setProfileForm] = useState({
    name: customer.name,
    phone: customer.phone,
    email: customer.email,
    area: customer.area,
  })
  const [tasteForm, setTasteForm] = useState<TasteMemory>({ ...tasteMemory })
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    line: '',
    area: customer.area,
  })

  const favouriteOffers = useMemo(
    () => offers.filter((offer) => favourites.includes(offer.id)),
    [offers, favourites],
  )
  const favouriteChefs = useMemo(
    () => chefFavourites.map((id) => chefById(id)).filter(Boolean),
    [chefFavourites],
  )
  const activeOrders = orders.filter(
    (order) => order.status !== 'delivered' && order.status !== 'cancelled',
  ).length

  const openProfile = () => {
    setProfileForm({
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      area: customer.area,
    })
    setEditOpen(true)
  }

  const openTaste = () => {
    setTasteForm({ ...tasteMemory })
    setTasteOpen(true)
  }

  const saveProfile = () => {
    if (!profileForm.name.trim()) {
      toast.error('Your name cannot be empty')
      return
    }
    updateCustomer({
      name: profileForm.name.trim(),
      phone: profileForm.phone.trim(),
      email: profileForm.email.trim(),
      area: profileForm.area,
    })
    setEditOpen(false)
    toast.success('Profile updated')
  }

  const toggleInList = (key: 'favouriteDishes' | 'cuisines' | 'restrictions', value: string) => {
    setTasteForm((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value],
    }))
  }

  const saveTaste = () => {
    updateTasteMemory(tasteForm)
    setTasteOpen(false)
    toast.success('Taste memory updated', {
      description: 'Recommendations and chef offers will use these preferences.',
    })
  }

  const saveAddress = () => {
    if (!addressForm.line.trim()) {
      toast.error('Please add the address line')
      return
    }
    addAddress({
      label: addressForm.label.trim() || 'Address',
      line: addressForm.line.trim(),
      area: addressForm.area,
    })
    setAddressOpen(false)
    setAddressForm({ label: 'Home', line: '', area: customer.area })
    toast.success('Address saved')
  }

  const confirmReset = () => {
    resetDemo()
    setResetOpen(false)
    toast.success('Demo reset', {
      description: 'Seed cravings, orders and seller data are back to their original state.',
    })
    navigate('/customer')
  }

  return (
    <div className="pb-8">
      <CustomerAppBar
        title="Your profile"
        subtitle="Taste memory & demo settings"
        backTo="/customer"
        showBell
      />

      <div className="px-5 pt-4">
        <div className="relative overflow-hidden rounded-[28px] border border-line bg-paper p-4 shadow-card">
          <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-coral-100/70" />
          <span className="tape -top-2.5 left-8" />
          <div className="relative flex items-start gap-3">
            <ChefAvatar
              variant={2}
              tone={customer.avatarTone}
              size={64}
              name={customer.name}
              className="rounded-full border-2 border-paper shadow-soft"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h1 className="truncate font-display text-[24px] leading-tight text-ink">
                    {customer.name}
                  </h1>
                  <p className="mt-0.5 text-[10px] font-medium text-ink-muted">
                    GharSe member since {customer.joinedOn}
                  </p>
                </div>
                <button
                  onClick={openProfile}
                  aria-label="Edit profile"
                  className="press flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-cream-50 text-ink transition hover:border-brown/30"
                >
                  <Pencil className="size-3.5" />
                </button>
              </div>
              <div className="mt-2 space-y-1">
                <p className="flex items-center gap-1.5 text-[10px] text-ink-muted">
                  <Phone className="size-3 shrink-0 text-ink-faint" /> {customer.phone}
                </p>
                <p className="flex items-center gap-1.5 truncate text-[10px] text-ink-muted">
                  <Mail className="size-3 shrink-0 text-ink-faint" /> {customer.email}
                </p>
                <p className="flex items-center gap-1.5 text-[10px] text-ink-muted">
                  <MapPin className="size-3 shrink-0 text-ink-faint" /> {customer.area}, Bengaluru
                </p>
              </div>
            </div>
          </div>
          <div className="relative mt-3 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-cream-50/70 py-2">
            {[
              { label: 'Orders', value: orders.length },
              { label: 'Cravings', value: cravings.length },
              { label: 'Kitchens', value: chefFavourites.length },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-[20px] leading-none text-ink">{stat.value}</p>
                <p className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
          {activeOrders > 0 ? (
            <Link
              to="/customer/orders"
              className="relative mt-2 flex items-center gap-2 rounded-xl bg-coral-50 px-2.5 py-2 text-[10px] font-semibold text-coral-700"
            >
              <ChefHat className="size-3.5" /> {activeOrders} live reservation{activeOrders > 1 ? 's' : ''} in the kitchen
              <ArrowRight className="ml-auto size-3" />
            </Link>
          ) : null}
        </div>

        <section className="mt-4">
          <SectionHeader
            eyebrow="Picked for you"
            title="Taste memory"
            subtitle="The more we know, the better the match. Everything is editable."
            action={
              <button
                onClick={openTaste}
                className="press inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ink transition hover:border-brown/30"
              >
                <Pencil className="size-2.5" /> Edit
              </button>
            }
          />
          <div className="mt-3 rounded-[24px] border border-sage-200 bg-sage-50/60 p-4">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-paper text-sage-700">
                <Sparkles className="size-4" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-ink">
                  {tasteMemory.spiceLevel} spice · {tasteMemory.cuisines.length} cuisines
                </p>
                <p className="text-[9px] text-ink-muted">Learned from your orders and edits</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {tasteMemory.cuisines.map((cuisine) => (
                <Badge key={cuisine} tone="sage">
                  {cuisine}
                </Badge>
              ))}
              <Badge tone="mango" icon={<Flame className="size-2.5" />}>
                {tasteMemory.spiceLevel}
              </Badge>
            </div>
            <div className="mt-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                Favourite dishes
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {tasteMemory.favouriteDishes.map((dish) => (
                  <span
                    key={dish}
                    className="rounded-full border border-line bg-paper px-2 py-0.5 text-[9.5px] font-semibold text-ink-soft"
                  >
                    {dish}
                  </span>
                ))}
              </div>
            </div>
            {tasteMemory.restrictions.length > 0 || tasteMemory.allergies.length > 0 ? (
              <div className="mt-3 grid gap-1.5">
                {tasteMemory.restrictions.length > 0 ? (
                  <p className="flex items-start gap-1.5 text-[10px] text-ink-muted">
                    <Leaf className="mt-0.5 size-3 shrink-0 text-sage-600" />
                    {tasteMemory.restrictions.join(' · ')}
                  </p>
                ) : null}
                {tasteMemory.allergies.length > 0 ? (
                  <p className="flex items-start gap-1.5 text-[10px] text-berry-600">
                    <Info className="mt-0.5 size-3 shrink-0" />
                    Allergies: {tasteMemory.allergies.join(', ')}
                  </p>
                ) : null}
              </div>
            ) : null}
            {tasteMemory.notes ? (
              <p className="mt-3 rounded-xl rounded-tl-sm border border-line bg-paper px-2.5 py-2 font-hand text-[17px] leading-snug text-brown">
                “{tasteMemory.notes}”
              </p>
            ) : null}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader
            eyebrow="Delivery"
            title="Saved addresses"
            action={
              <button
                onClick={() => setAddressOpen(true)}
                className="press inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ink transition hover:border-brown/30"
              >
                <Plus className="size-2.5" /> Add
              </button>
            }
          />
          <div className="mt-3 space-y-2">
            {customer.addresses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line-strong p-4 text-center text-[11px] text-ink-muted">
                No addresses yet. Add one to make checkout faster.
              </div>
            ) : (
              customer.addresses.map((address) => (
                <div
                  key={address.id}
                  className={cn(
                    'rounded-2xl border p-3 transition',
                    address.isDefault ? 'border-coral-200 bg-coral-50/50' : 'border-line bg-paper/80',
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-cream-100 text-brown">
                      <MapPin className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-[11px] font-bold text-ink">{address.label}</p>
                        {address.isDefault ? <Badge tone="coral" className="px-1.5 py-0 text-[8px]">Default</Badge> : null}
                      </div>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-ink-muted">{address.line}</p>
                      <p className="mt-0.5 text-[9px] text-ink-faint">{address.area}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {!address.isDefault ? (
                        <button
                          onClick={() => {
                            setDefaultAddress(address.id)
                            toast.success(`${address.label} is now your default address`)
                          }}
                          className="rounded-full border border-line bg-paper p-1.5 text-ink-faint transition hover:border-sage-300 hover:text-sage-700"
                          aria-label="Set as default address"
                        >
                          <Check className="size-3" />
                        </button>
                      ) : null}
                      <button
                        onClick={() => {
                          removeAddress(address.id)
                          toast.info('Address removed')
                        }}
                        className="rounded-full border border-line bg-paper p-1.5 text-ink-faint transition hover:border-berry-200 hover:text-berry-600"
                        aria-label="Remove address"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader
            eyebrow="Saved for later"
            title="Favourite kitchens"
            action={
              <Link
                to="/customer/chefs?section=chefs"
                className="text-[9px] font-bold uppercase tracking-[0.1em] text-coral-700"
              >
                Browse
              </Link>
            }
          />
          <div className="mt-3 space-y-2">
            {favouriteChefs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line-strong p-4 text-center text-[11px] text-ink-muted">
                Tap the heart on any kitchen to keep it here.
              </div>
            ) : (
              favouriteChefs.map((chef) =>
                chef ? (
                  <div
                    key={chef.id}
                    className="flex items-center gap-2.5 rounded-2xl border border-line bg-paper/80 p-2.5"
                  >
                    <ChefAvatar
                      variant={chef.avatarVariant}
                      tone={chef.avatarTone}
                      size={40}
                      name={chef.name}
                      showVerified={chef.verified}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[11px] font-bold text-ink">{chef.name}</p>
                        {chef.verified ? <VerifiedBadge compact className="px-1 py-0 text-[7px]" /> : null}
                      </div>
                      <p className="truncate text-[9px] text-ink-muted">{chef.tagline}</p>
                      <Rating value={chef.rating} count={chef.reviewCount} className="mt-0.5" />
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        onClick={() => setSelectedChef(chef.id)}
                        className="rounded-full border border-line bg-cream-50 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.08em] text-ink"
                      >
                        View
                      </button>
                      <button
                        onClick={() => {
                          toggleChefFavourite(chef.id)
                          toast.info('Removed from favourite kitchens')
                        }}
                        aria-label="Remove favourite chef"
                        className="rounded-full border border-line bg-paper p-1.5 text-ink-faint hover:text-coral"
                      >
                        <Heart className="size-3 fill-coral text-coral" />
                      </button>
                    </div>
                  </div>
                ) : null,
              )
            )}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader
            eyebrow="Your shortlist"
            title="Favourite dishes"
            action={
              <Link to="/customer/chefs" className="text-[9px] font-bold uppercase tracking-[0.1em] text-coral-700">
                Find more
              </Link>
            }
          />
          <div className="mt-3 space-y-2">
            {favouriteOffers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line-strong p-4 text-center text-[11px] text-ink-muted">
                Heart a dish from any chef offer and it will wait here.
              </div>
            ) : (
              favouriteOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex items-center gap-2.5 rounded-2xl border border-line bg-paper/80 p-2.5"
                >
                  <img src={offer.image} alt={offer.dish} className="size-11 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-bold text-ink">{offer.dish}</p>
                    <p className="truncate text-[9px] text-ink-muted">
                      {offer.chefName} · {offer.day}, {offer.time}
                    </p>
                    <p className="text-[10px] font-bold text-ink">
                      {inr(offer.price)}{' '}
                      <span className="text-[8px] font-medium text-ink-faint">/ portion</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => navigate(`/customer/checkout?offer=${offer.id}`)}
                      disabled={offer.portions === 0}
                      className="rounded-full bg-coral px-2.5 py-1.5 text-[8px] font-bold uppercase tracking-[0.08em] text-ink disabled:opacity-40"
                    >
                      {offer.portions === 0 ? 'Sold out' : 'Reserve'}
                    </button>
                    <button
                      onClick={() => {
                        toggleFavourite(offer.id)
                        toast.info('Removed from favourite dishes')
                      }}
                      aria-label="Remove favourite dish"
                      className="rounded-full border border-line bg-paper p-1.5 text-ink-faint hover:text-coral"
                    >
                      <Heart className="size-3 fill-coral text-coral" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader eyebrow="Demo controls" title="This prototype" />
          <div className="mt-3 space-y-2">
            <button
              onClick={() => setIntegrationsOpen(true)}
              className="flex w-full items-center gap-2.5 rounded-2xl border border-line bg-paper/80 p-3 text-left transition hover:border-brown/25 hover:bg-paper"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mango-100 text-mango-600">
                <Plug className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold text-ink">Integrations & simulations</span>
                <span className="block text-[9.5px] text-ink-muted">
                  What is real, what is mocked, what is not connected
                </span>
              </span>
              <ChevronRight className="size-3.5 text-ink-faint" />
            </button>
            <button
              onClick={() => setHelpOpen(true)}
              className="flex w-full items-center gap-2.5 rounded-2xl border border-line bg-paper/80 p-3 text-left transition hover:border-brown/25 hover:bg-paper"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                <HelpCircle className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold text-ink">Help & common questions</span>
                <span className="block text-[9.5px] text-ink-muted">Circles, reservations, AI and tracking</span>
              </span>
              <ChevronRight className="size-3.5 text-ink-faint" />
            </button>
            <button
              onClick={() => setResetOpen(true)}
              className="flex w-full items-center gap-2.5 rounded-2xl border border-berry-200 bg-berry-50/60 p-3 text-left transition hover:bg-berry-50"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-paper text-berry-600">
                <RotateCcw className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold text-berry-600">Reset demo data</span>
                <span className="block text-[9.5px] text-berry-600/75">
                  Restores seed cravings, orders and seller metrics
                </span>
              </span>
              <ChevronRight className="size-3.5 text-berry-500" />
            </button>
          </div>
        </section>

        <section className="mt-6">
          <div className="relative overflow-hidden rounded-[26px] border border-ink/15 bg-ink p-4 text-cream-50">
            <span className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full border border-dashed border-cream-50/20" />
            <p className="eyebrow text-cream-50/50">For home chefs</p>
            <h3 className="mt-1 font-display text-[23px] leading-tight text-cream-50">
              Cook what the neighbourhood actually wants.
            </h3>
            <p className="mt-1 max-w-[32ch] text-[10.5px] leading-relaxed text-cream-50/70">
              Switch to Seller Studio to see demand circles, plan a batch, post a food drop and
              track orders in one place.
            </p>
            <Button
              className="mt-3"
              size="sm"
              variant="mango"
              onClick={() => navigate('/seller')}
              icon={<ChefHat className="size-3.5" />}
              iconRight={<ArrowRight className="size-3.5" />}
            >
              Open Seller Studio
            </Button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-2 text-[9px] text-ink-faint">
            <ShieldCheck className="size-3 text-sage-600" />
            <span>Saved locally in your browser · reset anytime</span>
          </div>
          <Link
            to="/"
            className="mt-2 flex items-center justify-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em] text-ink-muted underline decoration-line-strong underline-offset-4"
          >
            <UtensilsCrossed className="size-3" /> About GharSe
          </Link>
        </section>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit your profile"
        description="Your details stay on this device in the demo."
        footer={
          <>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveProfile} icon={<Check className="size-4" />}>
              Save profile
            </Button>
          </>
        }
      >
        <div className="space-y-3 pb-1">
          <Field label="Full name" htmlFor="profile-name">
            <TextInput
              id="profile-name"
              value={profileForm.name}
              onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2.5">
            <Field label="Phone" htmlFor="profile-phone">
              <TextInput
                id="profile-phone"
                value={profileForm.phone}
                onChange={(event) => setProfileForm({ ...profileForm, phone: event.target.value })}
              />
            </Field>
            <Field label="Email" htmlFor="profile-email">
              <TextInput
                id="profile-email"
                type="email"
                value={profileForm.email}
                onChange={(event) => setProfileForm({ ...profileForm, email: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Neighbourhood" htmlFor="profile-area">
            <Select
              id="profile-area"
              value={profileForm.area}
              onChange={(event) =>
                setProfileForm({ ...profileForm, area: event.target.value as CustomerArea })
              }
            >
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex items-center gap-2 rounded-xl bg-cream-50 px-3 py-2 text-[9.5px] text-ink-muted">
            <CalendarDays className="size-3.5 shrink-0" /> Member since {customer.joinedOn}
          </div>
        </div>
      </Modal>

      <Modal
        open={tasteOpen}
        onClose={() => setTasteOpen(false)}
        title="Edit taste memory"
        description="Useful for recommendations, not a restrictive filter. You can always order anything."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setTasteOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveTaste} icon={<Sparkles className="size-4" />}>
              Save taste memory
            </Button>
          </>
        }
      >
        <div className="space-y-4 pb-1">
          <div>
            <p className="field-label">Spice level</p>
            <div className="flex flex-wrap gap-1.5">
              {spiceLevels.map((level) => (
                <Chip
                  key={level}
                  active={tasteForm.spiceLevel === level}
                  onClick={() => setTasteForm({ ...tasteForm, spiceLevel: level })}
                  icon={<Flame className="size-3" />}
                >
                  {level}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="field-label">Favourite dishes</p>
            <div className="flex flex-wrap gap-1.5">
              {favouriteDishOptions.map((dish) => (
                <Chip
                  key={dish}
                  active={tasteForm.favouriteDishes.includes(dish)}
                  onClick={() => toggleInList('favouriteDishes', dish)}
                >
                  {dish}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="field-label">Cuisines you enjoy</p>
            <div className="flex flex-wrap gap-1.5">
              {cuisines.map((cuisine) => (
                <Chip
                  key={cuisine}
                  active={tasteForm.cuisines.includes(cuisine)}
                  onClick={() => toggleInList('cuisines', cuisine)}
                >
                  {cuisine}
                </Chip>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Restrictions" htmlFor="taste-restrictions">
              <TextInput
                id="taste-restrictions"
                value={tasteForm.restrictions.join(', ')}
                onChange={(event) =>
                  setTasteForm({
                    ...tasteForm,
                    restrictions: event.target.value
                      .split(',')
                      .map((item) => item.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Low oil, no beef"
              />
            </Field>
            <Field label="Allergies" htmlFor="taste-allergies">
              <TextInput
                id="taste-allergies"
                value={tasteForm.allergies.join(', ')}
                onChange={(event) =>
                  setTasteForm({
                    ...tasteForm,
                    allergies: event.target.value
                      .split(',')
                      .map((item) => item.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="Peanuts, shellfish"
              />
            </Field>
          </div>
          <Field label="Anything else?" htmlFor="taste-notes">
            <TextArea
              id="taste-notes"
              rows={3}
              value={tasteForm.notes}
              onChange={(event) => setTasteForm({ ...tasteForm, notes: event.target.value })}
              placeholder="Extra achar, always..."
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={addressOpen}
        onClose={() => setAddressOpen(false)}
        title="Add an address"
        description="Used for delivery in this demo."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddressOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveAddress} icon={<Plus className="size-4" />}>
              Save address
            </Button>
          </>
        }
      >
        <div className="space-y-3 pb-1">
          <Field label="Label" htmlFor="address-label">
            <TextInput
              id="address-label"
              value={addressForm.label}
              onChange={(event) => setAddressForm({ ...addressForm, label: event.target.value })}
              placeholder="Home, Work, Parents..."
            />
          </Field>
          <Field label="Full address" htmlFor="address-line">
            <TextArea
              id="address-line"
              rows={3}
              value={addressForm.line}
              onChange={(event) => setAddressForm({ ...addressForm, line: event.target.value })}
              placeholder="Flat, building, street, area, pincode"
            />
          </Field>
          <Field label="Neighbourhood" htmlFor="address-area">
            <Select
              id="address-area"
              value={addressForm.area}
              onChange={(event) =>
                setAddressForm({ ...addressForm, area: event.target.value as CustomerArea })
              }
            >
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </Select>
          </Field>
          <p className="flex items-start gap-1.5 rounded-xl bg-cream-50 px-2.5 py-2 text-[9.5px] leading-relaxed text-ink-muted">
            <Info className="mt-0.5 size-3 shrink-0" /> No GPS is requested. Address lookup is
            simulated.
          </p>
        </div>
      </Modal>

      <Modal
        open={integrationsOpen}
        onClose={() => setIntegrationsOpen(false)}
        title="Integrations"
        description="Honest status for every external service in this prototype."
        size="lg"
        footer={
          <Button variant="outline" onClick={() => setIntegrationsOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-2 pb-1">
          {integrations.map((integration) => (
            <div key={integration.id} className="rounded-2xl border border-line bg-cream-50/60 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold text-ink">{integration.label}</p>
                  <p className="mt-0.5 text-[9.5px] leading-relaxed text-ink-muted">
                    {integration.description}
                  </p>
                </div>
                <Badge
                  tone={integration.status === 'simulated' ? 'mango' : 'neutral'}
                  className="shrink-0 px-2 py-0.5 text-[8px]"
                >
                  {integration.status === 'simulated' ? 'Simulated' : 'Not connected'}
                </Badge>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {integration.capabilities.map((capability) => (
                  <span
                    key={capability}
                    className="rounded-full bg-paper px-2 py-0.5 text-[8.5px] font-medium text-ink-muted"
                  >
                    {capability}
                  </span>
                ))}
              </div>
              <p className="mt-1.5 text-[9px] leading-relaxed text-ink-faint">{integration.note}</p>
            </div>
          ))}
        </div>
      </Modal>

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Help"
        description="Straight answers about how this demo behaves."
        size="md"
        footer={
          <Button variant="outline" onClick={() => setHelpOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-2 pb-1">
          {faqs.map((faq) => (
            <details key={faq.q} className="group rounded-2xl border border-line bg-cream-50/60 p-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-bold text-ink">
                {faq.q}
                <ChevronRight className="size-3.5 shrink-0 text-ink-faint transition group-open:rotate-90" />
              </summary>
              <p className="mt-1.5 text-[10px] leading-relaxed text-ink-muted">{faq.a}</p>
            </details>
          ))}
          <Link
            to="/customer/orders"
            className="flex items-center justify-between rounded-2xl border border-line bg-paper p-3 text-[11px] font-semibold text-ink transition hover:border-brown/25"
          >
            Go to your orders <ArrowRight className="size-3.5 text-ink-faint" />
          </Link>
        </div>
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset the demo?"
        description="This wipes your local changes and restores the seed state."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Keep my data
            </Button>
            <Button variant="sage" onClick={confirmReset} icon={<RotateCcw className="size-4" />}>
              Reset demo
            </Button>
          </>
        }
      >
        <div className="rounded-2xl border border-berry-200 bg-berry-50 p-3 text-[11px] leading-relaxed text-berry-600">
          Your cravings, reservations, menu edits and profile changes are stored in this browser.
          Resetting restores 12 neighbouring cravings, 24 seed kitchen orders and the original
          seller metrics.
        </div>
      </Modal>

      {selectedChef ? (
        <ChefProfileModal
          open={Boolean(selectedChef)}
          onClose={() => setSelectedChef(null)}
          chefId={selectedChef}
        />
      ) : null}
    </div>
  )
}
