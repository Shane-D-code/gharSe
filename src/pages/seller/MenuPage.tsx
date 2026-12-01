import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ChefHat,
  Eye,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tag,
  UtensilsCrossed,
} from 'lucide-react'
import type { MenuItem } from '../../types'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { MetricCard } from '../../components/seller/MetricCard'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { Field, Select, Stepper, Switch, TextArea, TextInput } from '../../components/shared/Form'
import { Modal } from '../../components/shared/Modal'
import { EmptyState } from '../../components/shared/EmptyState'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { foodImages } from '../../data/images'
import { cn, inr, plural } from '../../utils/cn'

const menuImages = [
  { key: 'rajmaChawal', label: 'Rajma Chawal', src: foodImages.rajmaChawal },
  { key: 'choleBhature', label: 'Chole Bhature', src: foodImages.choleBhature },
  { key: 'paneerParatha', label: 'Paneer Paratha', src: foodImages.paneerParatha },
  { key: 'alooParatha', label: 'Aloo Paratha', src: foodImages.alooParatha },
  { key: 'kadhiChawal', label: 'Kadhi Chawal', src: foodImages.kadhiChawal },
  { key: 'dalBhat', label: 'Dal Chawal', src: foodImages.dalBhat },
  { key: 'paneerMasala', label: 'Paneer Masala', src: foodImages.paneerMasala },
  { key: 'andhraMeal', label: 'Andhra Meal', src: foodImages.andhraMeal },
] as const

type Tab = 'all' | 'available' | 'paused'

const tabs: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All dishes' },
  { id: 'available', label: 'Available' },
  { id: 'paused', label: 'Paused' },
]

const emptyForm = {
  dish: '',
  cuisine: 'North Indian',
  description: '',
  price: 110,
  totalPortions: 16,
  recurring: 'Every day · pre-order by 10 PM',
  ingredients: '',
  allergens: '',
  imageKey: 'rajmaChawal',
}

export function MenuPage() {
  const menu = useGharSeStore((state) => state.menu)
  const updateMenuItem = useGharSeStore((state) => state.updateMenuItem)
  const addMenuItem = useGharSeStore((state) => state.addMenuItem)
  const seller = useGharSeStore((state) => state.seller)
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return menu
      .filter((item) =>
        tab === 'all' ? true : tab === 'available' ? item.available : !item.available,
      )
      .filter((item) =>
        term ? `${item.dish} ${item.cuisine} ${item.ingredients.join(' ')}`.toLowerCase().includes(term) : true,
      )
  }, [menu, tab, query])

  const available = menu.filter((item) => item.available)
  const avgPrice = Math.round(menu.reduce((sum, item) => sum + item.price, 0) / Math.max(1, menu.length))
  const totalPortions = available.reduce((sum, item) => sum + item.totalPortions, 0)
  const image = menuImages.find((item) => item.key === form.imageKey) ?? menuImages[0]

  const update = <Key extends keyof typeof emptyForm>(key: Key, value: (typeof emptyForm)[Key]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setErrors({})
    setEditorOpen(true)
  }

  const openEdit = (item: MenuItem) => {
    setEditingId(item.id)
    setForm({
      dish: item.dish,
      cuisine: item.cuisine,
      description: item.description,
      price: item.price,
      totalPortions: item.totalPortions,
      recurring: item.recurring,
      ingredients: item.ingredients.join(', '),
      allergens: item.allergens.join(', '),
      imageKey:
        menuImages.find((option) => option.src === item.image)?.key ?? 'rajmaChawal',
    })
    setErrors({})
    setEditorOpen(true)
  }

  const save = () => {
    const nextErrors: Record<string, string> = {}
    if (form.dish.trim().length < 2) nextErrors.dish = 'Give the dish a name.'
    if (form.description.trim().length < 20) nextErrors.description = 'Add a short description.'
    if (form.price < 40) nextErrors.price = 'Minimum price is ₹40.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Check the dish details', { description: 'A few fields need attention.' })
      return
    }

    const payload = {
      dish: form.dish.trim(),
      cuisine: form.cuisine,
      description: form.description.trim(),
      price: form.price,
      totalPortions: form.totalPortions,
      recurring: form.recurring,
      ingredients: form.ingredients
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      allergens: form.allergens
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      image: image.src,
    }

    if (editingId) {
      updateMenuItem(editingId, payload)
      toast.success('Menu dish updated', { description: `${payload.dish} · ${inr(payload.price)}` })
    } else {
      addMenuItem(payload)
      toast.success('Dish added to the menu', {
        description: `${payload.dish} is now available to nearby customers.`,
      })
    }
    setEditorOpen(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const toggleAvailable = (item: MenuItem) => {
    updateMenuItem(item.id, { available: !item.available })
    toast.info(item.available ? `${item.dish} paused` : `${item.dish} is available`, {
      description: item.available
        ? 'It stays on the menu but customers cannot order it right now.'
        : 'Neighbours can see and reserve it again.',
    })
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow={`My menu · ${seller.name}`}
        title="The dishes your kitchen is known for"
        subtitle="Your standing menu. Customers browse it, reserve a portion, and you cook to the reservations. Food drops are separate, limited batches."
        actions={
          <>
            <Link
              to="/customer/chefs?chef=maa"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold text-ink transition hover:border-brown/30"
            >
              <Eye className="size-3.5" /> Customer view
            </Link>
            <Button size="sm" onClick={openCreate} icon={<Plus className="size-3.5" />}>
              Add a dish
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Available dishes"
          value={available.length}
          icon={<UtensilsCrossed className="size-[18px]" />}
          tone="coral"
          note={`${menu.length - available.length} paused on the menu`}
        />
        <MetricCard
          label="Portions on offer"
          value={totalPortions}
          icon={<ChefHat className="size-[18px]" />}
          tone="sage"
          note={`Across ${plural(available.length, 'available dish', 'available dishes')}`}
        />
        <MetricCard
          label="Average price"
          value={inr(avgPrice)}
          icon={<Tag className="size-[18px]" />}
          tone="mango"
          note="Healthy range for the neighbourhood"
        />
        <MetricCard
          label="Ingredients listed"
          value={menu.reduce((sum, item) => sum + item.ingredients.length, 0)}
          icon={<Sparkles className="size-[18px]" />}
          tone="berry"
          note="Allergens are shown per dish"
        />
      </div>

      <SellerSection
        title="Menu"
        subtitle="Everything here is demo data and editable."
        action={<span className="stamp">{visible.length} shown</span>}
        bodyClassName="p-3 sm:p-4"
      >
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" />
            <TextInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search dish, cuisine or ingredient"
              aria-label="Search menu"
              className="h-10 py-2 pl-9 text-xs"
            />
          </div>
          <div className="flex items-center gap-1">
            {tabs.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={cn(
                  'press rounded-full px-3 py-1.5 text-[10px] font-bold transition',
                  tab === item.id
                    ? 'bg-ink text-cream-50'
                    : 'border border-line bg-paper text-ink-muted hover:border-brown/30 hover:text-ink',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            compact
            title="No dish in this view"
            description="Try another tab or clear your search. You can add a new dish anytime."
            action={
              <Button size="sm" onClick={openCreate} icon={<Plus className="size-3.5" />}>
                Add a dish
              </Button>
            }
          />
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((item) => (
              <article
                key={item.id}
                className={cn(
                  'overflow-hidden rounded-2xl border bg-paper shadow-soft transition hover:border-brown/25',
                  item.available ? 'border-line' : 'border-line-soft bg-cream-50/50',
                )}
              >
                <div className="relative">
                  <img
                    src={item.image}
                    alt={item.dish}
                    className={cn('h-32 w-full object-cover', !item.available && 'opacity-65 saturate-50')}
                  />
                  <span
                    className={cn(
                      'absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em]',
                      item.available ? 'bg-sage-500 text-paper' : 'bg-cream-100 text-ink-muted',
                    )}
                  >
                    {item.available ? 'Available' : 'Paused'}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 rounded-full bg-paper/95 px-2.5 py-1 text-[11px] font-bold text-ink backdrop-blur">
                    {inr(item.price)}
                  </span>
                </div>
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-display text-[19px] leading-tight text-ink">{item.dish}</p>
                      <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink-faint">
                        {item.cuisine} · {item.totalPortions} portions
                      </p>
                    </div>
                    <Badge tone="neutral" className="shrink-0 px-1.5 py-0.5 text-[7.5px]">
                      {item.recurring.split('·')[0].trim()}
                    </Badge>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[9.5px] leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {item.ingredients.slice(0, 3).map((ingredient) => (
                      <span
                        key={ingredient}
                        className="rounded-full bg-cream-100 px-1.5 py-0.5 text-[7.5px] font-semibold text-ink-muted"
                      >
                        {ingredient}
                      </span>
                    ))}
                    {item.ingredients.length > 3 ? (
                      <span className="rounded-full bg-cream-100 px-1.5 py-0.5 text-[7.5px] font-semibold text-ink-faint">
                        +{item.ingredients.length - 3}
                      </span>
                    ) : null}
                  </div>
                  {item.allergens.length > 0 ? (
                    <p className="mt-1 text-[8px] font-semibold text-coral-700">
                      Allergens: {item.allergens.join(', ')}
                    </p>
                  ) : (
                    <p className="mt-1 text-[8px] font-semibold text-sage-700">No listed allergens</p>
                  )}

                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-line-soft pt-2">
                    <Switch
                      checked={item.available}
                      onChange={() => toggleAvailable(item)}
                      label={<span className="text-[9px] font-bold uppercase tracking-[0.08em]">Available</span>}
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <button
                      onClick={() => openEdit(item)}
                      className="press inline-flex items-center gap-1 rounded-full border border-line bg-paper px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.08em] text-ink-muted transition hover:border-brown/30 hover:text-ink"
                    >
                      <Pencil className="size-2.5" /> Edit
                    </button>
                    <Link
                      to={`/seller/offers/new?dish=${encodeURIComponent(item.dish)}`}
                      className="press inline-flex items-center gap-1 rounded-full bg-coral px-2.5 py-1.5 text-[9px] font-bold text-ink shadow-[0_2px_0_0_#A83C24] transition hover:bg-coral-300"
                    >
                      Send offer <ArrowRight className="size-2.5" />
                    </Link>
                    <Link
                      to={`/customer/chefs?dish=${encodeURIComponent(item.dish)}`}
                      aria-label={`Preview ${item.dish} as a customer`}
                      className="press ml-auto flex size-7 items-center justify-center rounded-full border border-line bg-paper text-ink-muted transition hover:border-coral/50 hover:text-coral-700"
                    >
                      <Eye className="size-3" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-mango-50/80 px-3 py-2">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-mango-600" />
          <p className="text-[9.5px] leading-relaxed text-mango-600">
            Pausing a dish hides it from new reservations but keeps existing orders. Ingredient and
            allergen labels are demo content.
          </p>
        </div>
      </SellerSection>

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? 'Edit menu dish' : 'Add a menu dish'}
        description="Changes appear in the shared customer app immediately."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} icon={<Check className="size-4" />}>
              {editingId ? 'Save changes' : 'Add dish'}
            </Button>
          </>
        }
      >
        <div className="space-y-3 pb-1">
          <div className="flex gap-3 rounded-2xl border border-line bg-cream-50/70 p-3">
            <img src={image.src} alt={image.label} className="size-20 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-faint">Preview</p>
              <p className="mt-1 font-display text-[20px] leading-tight text-ink">
                {form.dish || 'Your dish'}
              </p>
              <p className="text-[10px] text-ink-muted">
                {form.cuisine} · {form.totalPortions} portions · {inr(form.price)}
              </p>
              <p className="mt-1 text-[9px] text-ink-faint">{form.recurring}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Dish name" required htmlFor="menu-dish" error={errors.dish}>
              <TextInput
                id="menu-dish"
                value={form.dish}
                onChange={(event) => update('dish', event.target.value)}
                placeholder="e.g. Homestyle Rajma Chawal"
              />
            </Field>
            <Field label="Cuisine" htmlFor="menu-cuisine">
              <Select
                id="menu-cuisine"
                value={form.cuisine}
                onChange={(event) => update('cuisine', event.target.value)}
              >
                {['North Indian', 'Punjabi', 'Home-style', 'Bengali', 'Gujarati', 'South Indian'].map(
                  (cuisine) => (
                    <option key={cuisine} value={cuisine}>
                      {cuisine}
                    </option>
                  ),
                )}
              </Select>
            </Field>
          </div>

          <Field label="Description" required htmlFor="menu-description" error={errors.description}>
            <TextArea
              id="menu-description"
              rows={2}
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              placeholder="What is in the box, and what makes it yours?"
            />
          </Field>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Price" required htmlFor="menu-price" error={errors.price}>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-ink-muted">
                  ₹
                </span>
                <TextInput
                  id="menu-price"
                  type="number"
                  min={40}
                  max={900}
                  value={form.price}
                  onChange={(event) => update('price', Math.max(0, Number(event.target.value)))}
                  className="pl-8"
                />
              </div>
            </Field>
            <Field label="Portions">
              <Stepper
                value={form.totalPortions}
                onChange={(value) => update('totalPortions', value)}
                min={2}
                max={40}
                suffix="pcs"
              />
            </Field>
            <Field label="Recurring" htmlFor="menu-recurring">
              <TextInput
                id="menu-recurring"
                value={form.recurring}
                onChange={(event) => update('recurring', event.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Ingredients" htmlFor="menu-ingredients" hint="Comma separated">
              <TextInput
                id="menu-ingredients"
                value={form.ingredients}
                onChange={(event) => update('ingredients', event.target.value)}
                placeholder="Kidney beans, basmati rice, onion, ghee"
              />
            </Field>
            <Field label="Allergens" htmlFor="menu-allergens" hint="Leave blank if none">
              <TextInput
                id="menu-allergens"
                value={form.allergens}
                onChange={(event) => update('allergens', event.target.value)}
                placeholder="Milk, gluten"
              />
            </Field>
          </div>

          <div>
            <p className="field-label">Photo</p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {menuImages.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => update('imageKey', option.key)}
                  aria-label={`Use photo of ${option.label}`}
                  aria-pressed={form.imageKey === option.key}
                  className={cn(
                    'relative aspect-square overflow-hidden rounded-xl border-2 transition',
                    form.imageKey === option.key
                      ? 'border-coral shadow-[0_0_0_3px_rgba(244,119,85,0.15)]'
                      : 'border-transparent hover:border-line-strong',
                  )}
                >
                  <img src={option.src} alt={option.label} className="size-full object-cover" />
                  {form.imageKey === option.key ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-ink/25">
                      <span className="flex size-5 items-center justify-center rounded-full bg-coral text-ink">
                        <Check className="size-3" />
                      </span>
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            <p className="mt-1.5 flex items-center gap-1 text-[9px] text-ink-faint">
              <ImagePlus className="size-3" /> Demo photo library · uploads are mocked.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}
