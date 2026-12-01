import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Check,
  ChefHat,
  ClipboardList,
  Database,
  Download,
  Info,
  Link2,
  Lock,
  MapPin,
  Megaphone,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Store,
  Wallet,
} from 'lucide-react'
import type { CustomerArea } from '../../types'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { Field, Select, Stepper, Switch, TextArea, TextInput } from '../../components/shared/Form'
import { Modal } from '../../components/shared/Modal'
import { DataChip } from '../../components/shared/Misc'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { integrations } from '../../services/integrations'
import { cn } from '../../utils/cn'

const areas: CustomerArea[] = ['Indiranagar', 'Koramangala', 'HSR Layout', 'Jayanagar']

export function SettingsPage() {
  const seller = useGharSeStore((state) => state.seller)
  const updateSeller = useGharSeStore((state) => state.updateSeller)
  const resetDemo = useGharSeStore((state) => state.resetDemo)
  const orders = useGharSeStore((state) => state.orders)
  const offers = useGharSeStore((state) => state.offers)
  const circles = useGharSeStore((state) => state.circles)
  const menu = useGharSeStore((state) => state.menu)
  const foodDrops = useGharSeStore((state) => state.foodDrops)
  const [resetOpen, setResetOpen] = useState(false)
  const [profile, setProfile] = useState({
    name: seller.name,
    owner: seller.owner,
    bio: seller.bio,
    area: seller.area,
    cuisines: seller.cuisines.join(', '),
    leadTime: seller.leadTime,
    capacity: seller.capacity,
    deliveryRadiusKm: seller.deliveryRadiusKm,
  })

  const dirty = useMemo(
    () =>
      profile.name !== seller.name ||
      profile.owner !== seller.owner ||
      profile.bio !== seller.bio ||
      profile.area !== seller.area ||
      profile.cuisines !== seller.cuisines.join(', ') ||
      profile.leadTime !== seller.leadTime ||
      profile.capacity !== seller.capacity ||
      profile.deliveryRadiusKm !== seller.deliveryRadiusKm,
    [profile, seller],
  )

  const saveProfile = () => {
    if (profile.name.trim().length < 2 || profile.owner.trim().length < 2) {
      toast.error('Kitchen details need a name', { description: 'Add both the kitchen and owner name.' })
      return
    }
    updateSeller({
      name: profile.name.trim(),
      owner: profile.owner.trim(),
      bio: profile.bio.trim(),
      area: profile.area,
      cuisines: profile.cuisines
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      leadTime: profile.leadTime,
      capacity: profile.capacity,
      deliveryRadiusKm: profile.deliveryRadiusKm,
    })
    toast.success('Kitchen profile saved', { description: 'Customer-facing details update instantly.' })
  }

  const toggleAccepting = (value: boolean) => {
    updateSeller({ acceptingOrders: value })
    toast.info(value ? 'Kitchen is accepting orders' : 'Kitchen paused', {
      description: value
        ? 'Neighbours can reserve from your menu and drops again.'
        : 'Existing orders continue. New reservations are paused in the demo.',
    })
  }

  const toggleNotification = (key: keyof typeof seller.notifications, value: boolean) => {
    updateSeller({ notifications: { ...seller.notifications, [key]: value } })
  }

  const exportData = () => {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('gharse-demo-v1') : null
    if (!raw) {
      toast.info('No saved demo data found', { description: 'Place an order or edit something first.' })
      return
    }
    const blob = new Blob([raw], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'gharse-demo-data.json'
    link.click()
    URL.revokeObjectURL(url)
    toast.success('Demo data exported', { description: 'Your local GharSe state as JSON.' })
  }

  const doReset = () => {
    resetDemo()
    setResetOpen(false)
    setProfile({
      name: "Maa's Rasoi",
      owner: 'Sunita Sharma',
      bio: 'A Punjabi home kitchen in Indiranagar, cooking slow, small batches of rajma, chole and parathas with ghee from the family dairy.',
      area: 'Indiranagar',
      cuisines: 'Punjabi, North Indian, Home-style',
      leadTime: 'Pre-order by 10 PM for next-day lunch',
      capacity: 24,
      deliveryRadiusKm: 3,
    })
    toast.success('Demo reset', { description: 'Cravings, orders, offers and seller metrics are back to seed.' })
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow="Settings · local demo"
        title="Your kitchen, your rules"
        subtitle="Everything here is stored on this device in the browser. No account, bank details or payments are connected to a real service."
        actions={
          <>
            <Link
              to="/customer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-xs font-bold text-ink transition hover:border-brown/30"
            >
              <Store className="size-3.5" /> Customer app
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setResetOpen(true)}
              className="border-berry-200 bg-berry-50 text-berry-600 hover:bg-berry-100"
              icon={<RotateCcw className="size-3.5" />}
            >
              Reset demo
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <SellerSection
            title="Kitchen profile"
            subtitle="This is what customers read before they trust you with dinner."
            action={<Badge tone={seller.verified ? 'sage' : 'mango'}>{seller.verified ? 'Verified' : 'Pending'}</Badge>}
          >
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Kitchen name" htmlFor="settings-name">
                  <TextInput
                    id="settings-name"
                    value={profile.name}
                    onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                  />
                </Field>
                <Field label="Owner" htmlFor="settings-owner">
                  <TextInput
                    id="settings-owner"
                    value={profile.owner}
                    onChange={(event) => setProfile({ ...profile, owner: event.target.value })}
                  />
                </Field>
              </div>

              <Field label="Kitchen story" htmlFor="settings-bio" hint="Two lines is enough. Be specific and honest.">
                <TextArea
                  id="settings-bio"
                  rows={3}
                  value={profile.bio}
                  onChange={(event) => setProfile({ ...profile, bio: event.target.value })}
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Neighbourhood" htmlFor="settings-area">
                  <Select
                    id="settings-area"
                    value={profile.area}
                    onChange={(event) =>
                      setProfile({ ...profile, area: event.target.value as CustomerArea })
                    }
                  >
                    {areas.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Cuisines" htmlFor="settings-cuisines" hint="Comma separated">
                  <TextInput
                    id="settings-cuisines"
                    value={profile.cuisines}
                    onChange={(event) => setProfile({ ...profile, cuisines: event.target.value })}
                  />
                </Field>
                <Field label="Lead time" htmlFor="settings-lead">
                  <TextInput
                    id="settings-lead"
                    value={profile.leadTime}
                    onChange={(event) => setProfile({ ...profile, leadTime: event.target.value })}
                  />
                </Field>
                <Field label="Delivery radius">
                  <Stepper
                    value={profile.deliveryRadiusKm}
                    onChange={(value) => setProfile({ ...profile, deliveryRadiusKm: value })}
                    min={1}
                    max={8}
                    suffix="km"
                  />
                </Field>
                <Field label="Daily capacity">
                  <Stepper
                    value={profile.capacity}
                    onChange={(value) => setProfile({ ...profile, capacity: value })}
                    min={4}
                    max={60}
                    suffix="portions"
                  />
                </Field>
                <Field label="Kitchen status" hint="Pause new reservations without closing the kitchen.">
                  <div className="rounded-2xl border border-line bg-cream-50/70 px-3 py-2.5">
                    <Switch
                      checked={seller.acceptingOrders}
                      onChange={toggleAccepting}
                      label={<span className="text-[11px] font-bold">Accepting orders</span>}
                    />
                  </div>
                </Field>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-line-soft pt-3">
                <Button onClick={saveProfile} disabled={!dirty} icon={<Save className="size-4" />}>
                  Save changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    setProfile({
                      name: seller.name,
                      owner: seller.owner,
                      bio: seller.bio,
                      area: seller.area,
                      cuisines: seller.cuisines.join(', '),
                      leadTime: seller.leadTime,
                      capacity: seller.capacity,
                      deliveryRadiusKm: seller.deliveryRadiusKm,
                    })
                  }
                  disabled={!dirty}
                >
                  Discard
                </Button>
                <span className="text-[9px] text-ink-faint">
                  {dirty ? 'Unsaved changes' : 'Profile is up to date'}
                </span>
              </div>
            </div>
          </SellerSection>

          <SellerSection title="Notifications" subtitle="What should reach you while you are cooking.">
            <div className="divide-y divide-line-soft">
              {(
                [
                  {
                    key: 'orders' as const,
                    label: 'Order & reservation alerts',
                    body: 'A new reservation, cancellation or status hand-off.',
                    icon: ClipboardList,
                  },
                  {
                    key: 'cravings' as const,
                    label: 'Nearby craving signals',
                    body: 'When demand for a dish you cook crosses a useful threshold.',
                    icon: Megaphone,
                  },
                  {
                    key: 'payouts' as const,
                    label: 'Payout reminders',
                    body: 'A simulated weekly settlement summary in this demo.',
                    icon: Wallet,
                  },
                ]
              ).map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.key} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-cream-100 text-coral-700">
                      <Icon className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <Switch
                        checked={seller.notifications[item.key]}
                        onChange={(value) => toggleNotification(item.key, value)}
                        label={<span className="text-[11px] font-bold">{item.label}</span>}
                        description={item.body}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-relaxed text-ink-faint">
              <Bell className="mt-0.5 size-3 shrink-0" />
              Notifications are in-app only in this demo. No email, SMS or push provider is connected.
            </p>
          </SellerSection>

          <SellerSection
            title="Integrations"
            subtitle="Every external service is clearly marked. Nothing is live."
            action={<Badge tone="neutral">0 connected</Badge>}
          >
            <div className="space-y-2.5">
              {integrations.map((integration) => (
                <div
                  key={integration.id}
                  className="rounded-2xl border border-line bg-cream-50/60 p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={cn(
                          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
                          integration.status === 'simulated'
                            ? 'bg-mango-100 text-mango-600'
                            : 'bg-cream-200 text-ink-muted',
                        )}
                      >
                        <Link2 className="size-3.5" />
                      </span>
                      <div>
                        <p className="text-[11px] font-bold text-ink">{integration.label}</p>
                        <p className="text-[9px] leading-relaxed text-ink-muted">
                          {integration.description}
                        </p>
                      </div>
                    </div>
                    <Badge
                      tone={integration.status === 'simulated' ? 'mango' : 'neutral'}
                      dot
                      className="shrink-0"
                    >
                      {integration.status === 'simulated' ? 'Simulated' : 'Not connected'}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {integration.capabilities.map((capability) => (
                      <span
                        key={capability}
                        className="rounded-full bg-paper px-2 py-0.5 text-[8px] font-semibold text-ink-muted"
                      >
                        {capability}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[8.5px] leading-relaxed text-ink-faint">{integration.note}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-coral-200/70 bg-coral-50/70 px-3 py-2">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-coral-700" />
              <p className="text-[9px] leading-relaxed text-coral-700">
                No Swiggy MCP tool is connected. No payment is charged. No delivery partner is
                booked. All external calls in this build are simulated or absent.
              </p>
            </div>
          </SellerSection>
        </div>

        <div className="space-y-4">
          <SellerSection title="Verification" subtitle="Trust signals shown to customers.">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-line bg-cream-50/70 p-2.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                  <ShieldCheck className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-ink">FSSAI kitchen</p>
                  <p className="text-[8.5px] text-ink-muted">Demo certificate · registration masked</p>
                </div>
                <Badge tone="sage" className="px-1.5 text-[7.5px]">
                  Approved
                </Badge>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-line bg-cream-50/70 p-2.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-mango-100 text-mango-600">
                  <MapPin className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-ink">{seller.area} kitchen</p>
                  <p className="text-[8.5px] text-ink-muted">
                    {seller.deliveryRadiusKm} km delivery radius · demo address
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-line bg-cream-50/70 p-2.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-berry-100 text-berry-600">
                  <ChefHat className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-ink">Home kitchen</p>
                  <p className="text-[8.5px] text-ink-muted">{seller.reviewCount} demo reviews · {seller.rating} rating</p>
                </div>
              </div>
            </div>
            <p className="mt-2 text-[8.5px] leading-relaxed text-ink-faint">
              Verification badges are static demo content. A production build would need document
              upload and an audit trail.
            </p>
          </SellerSection>

          <SellerSection title="Local demo data" subtitle="What is stored, and how to undo it.">
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Orders', value: orders.length },
                { label: 'Offers', value: offers.length },
                { label: 'Circles', value: circles.length },
                { label: 'Menu', value: menu.length },
                { label: 'Drops', value: foodDrops.length },
                { label: 'Data', value: 'Local' },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-line bg-cream-50/70 p-2 text-center">
                  <p className="text-[15px] font-bold leading-none text-ink">{item.value}</p>
                  <p className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.1em] text-ink-faint">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex flex-col gap-1.5">
              <Button variant="outline" size="sm" onClick={exportData} icon={<Download className="size-3.5" />} fullWidth>
                Export demo JSON
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setResetOpen(true)}
                className="border-berry-200 text-berry-600 hover:bg-berry-50"
                icon={<RotateCcw className="size-3.5" />}
                fullWidth
              >
                Reset everything
              </Button>
            </div>
            <div className="mt-2.5 flex items-start gap-1.5">
              <Lock className="mt-0.5 size-3 shrink-0 text-ink-faint" />
              <p className="text-[8.5px] leading-relaxed text-ink-faint">
                Stored in localStorage under <span className="font-semibold">gharse-demo-v1</span>.
                Clearing site data also resets the demo.
              </p>
            </div>
          </SellerSection>

          <SellerSection title="About this build" subtitle="Honest limits, in one place.">
            <div className="space-y-2">
              {[
                { icon: Sparkles, text: 'AI craving extraction is a deterministic rule-based mock.' },
                { icon: Database, text: 'All data is local mock data. There is no backend or auth.' },
                { icon: Lock, text: 'No payment is charged, captured or refunded.' },
                { icon: Info, text: 'Swiggy MCP, delivery tracking and payouts are simulated or disconnected.' },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.text} className="flex items-start gap-2">
                    <Icon className="mt-0.5 size-3 shrink-0 text-ink-faint" />
                    <p className="text-[9px] leading-relaxed text-ink-muted">{item.text}</p>
                  </div>
                )
              })}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1">
              <DataChip>React + Vite</DataChip>
              <DataChip>Zustand</DataChip>
              <DataChip>Tailwind</DataChip>
            </div>
            <Link
              to="/"
              className="mt-2.5 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              Read the full story <ArrowRight className="size-2.5" />
            </Link>
          </SellerSection>
        </div>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset the demo?"
        description="This restores the original seed kitchen, cravings, circles, menu, drops and orders."
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Keep my changes
            </Button>
            <Button
              onClick={doReset}
              className="border-berry-600/30 bg-berry-400 text-ink shadow-[0_4px_0_0_#A83C24] hover:bg-berry-300"
              icon={<RotateCcw className="size-4" />}
            >
              Reset demo
            </Button>
          </>
        }
      >
        <div className="space-y-2 pb-1">
          <div className="flex items-start gap-2 rounded-xl border border-mango-300/70 bg-mango-50/70 p-3">
            <Info className="mt-0.5 size-3.5 shrink-0 text-mango-600" />
            <p className="text-[10px] leading-relaxed text-mango-600">
              Your new offers, live orders and menu edits will be replaced by the seed data. Any
              customer-side taste memory and profile changes are also restored.
            </p>
          </div>
          <p className="text-[10px] leading-relaxed text-ink-muted">
            This is useful for judging the full journey again from a clean state. Nothing outside
            this browser is affected.
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <DataChip>
              <Check className="size-2.5" /> Seed orders: 26
            </DataChip>
            <DataChip>
              <Check className="size-2.5" /> Demand circles: 4
            </DataChip>
            <DataChip>
              <Check className="size-2.5" /> Menu: 4 dishes
            </DataChip>
          </div>
        </div>
      </Modal>
    </div>
  )
}
