import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCheck,
  ChefHat,
  ClipboardList,
  LayoutDashboard,
  Layers3,
  Menu,
  PackageOpen,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { ChefAvatar } from '../components/shared/Avatar'
import { LogoMark } from '../components/shared/Logo'
import { Modal } from '../components/shared/Modal'
import { useGharSeStore } from '../store/useGharSeStore'
import { cn } from '../utils/cn'

interface SellerNavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  badge?: 'orders'
}

const navGroups: { label: string; items: SellerNavItem[] }[] = [
  {
    label: 'Kitchen',
    items: [
      { to: '/seller', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/seller/cravings', label: 'Cravings', icon: Sparkles },
      { to: '/seller/food-drops', label: 'Food Drops', icon: PackageOpen },
      { to: '/seller/menu', label: 'My Menu', icon: UtensilsCrossed },
      { to: '/seller/orders', label: 'Orders', icon: ClipboardList, badge: 'orders' },
    ],
  },
  {
    label: 'Business',
    items: [
      { to: '/seller/batches', label: 'Batch Planner', icon: Layers3 },
      { to: '/seller/analytics', label: 'Analytics', icon: BarChart3 },
      { to: '/seller/payouts', label: 'Payouts', icon: Wallet },
      { to: '/seller/settings', label: 'Settings', icon: Settings },
    ],
  },
]

const notificationIcon = {
  order: ShoppingBag,
  craving: Sparkles,
  payout: Wallet,
  system: Bell,
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const seller = useGharSeStore((state) => state.seller)
  const liveOrders = useGharSeStore(
    (state) =>
      state.orders.filter(
        (order) =>
          order.chefId === 'maa' &&
          order.status !== 'delivered' &&
          order.status !== 'cancelled',
      ).length,
  )

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-5">
        <LogoMark className="size-9" />
        <div className="leading-none">
          <p className="font-display text-[21px] tracking-[-0.03em] text-cream-50">
            Seller<span className="text-coral-300"> Studio</span>
          </p>
          <p className="mt-1 text-[7.5px] font-bold uppercase tracking-[0.24em] text-cream-50/45">
            GharSe home kitchens
          </p>
        </div>
      </div>

      <div className="mx-3 rounded-2xl border border-cream-50/10 bg-cream-50/[0.06] p-2.5">
        <div className="flex items-center gap-2.5">
          <ChefAvatar variant={1} tone="coral" size={36} name={seller.name} showVerified={seller.verified} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-bold text-cream-50">{seller.name}</p>
            <p className="mt-0.5 text-[8.5px] font-medium text-cream-50/50">
              {seller.area} · Verified kitchen
            </p>
          </div>
          <span
            className={cn(
              'size-2 shrink-0 rounded-full',
              seller.acceptingOrders ? 'bg-sage-300' : 'bg-mango-300',
            )}
            title={seller.acceptingOrders ? 'Accepting orders' : 'Paused'}
          />
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-cream-50/10 pt-2">
          <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-cream-50/45">
            {seller.acceptingOrders ? 'Accepting orders' : 'Paused'}
          </span>
          <Link
            to="/seller/settings"
            onClick={onNavigate}
            className="text-[8px] font-bold uppercase tracking-[0.12em] text-coral-300 hover:text-coral-200"
          >
            Manage
          </Link>
        </div>
      </div>

      <nav className="thin-scrollbar mt-4 flex-1 overflow-y-auto px-3 pb-4">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            <p className="mb-1.5 px-2.5 text-[8px] font-bold uppercase tracking-[0.22em] text-cream-50/35">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12px] font-semibold transition',
                        isActive
                          ? 'bg-cream-50/[0.11] text-cream-50'
                          : 'text-cream-50/60 hover:bg-cream-50/[0.06] hover:text-cream-50',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive ? (
                          <span className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-coral-300" />
                        ) : null}
                        <Icon
                          className={cn(
                            'size-[15px] shrink-0',
                            isActive ? 'text-coral-300' : 'text-cream-50/45 group-hover:text-cream-50/80',
                          )}
                          strokeWidth={1.8}
                        />
                        <span className="flex-1">{item.label}</span>
                        {item.badge === 'orders' && liveOrders > 0 ? (
                          <span className="flex min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[8px] font-bold text-ink">
                            {liveOrders}
                          </span>
                        ) : null}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-cream-50/10 p-3">
        <Link
          to="/customer"
          onClick={onNavigate}
          className="group flex items-center gap-2.5 rounded-xl bg-cream-50/[0.06] px-3 py-2.5 transition hover:bg-cream-50/[0.11]"
        >
          <Store className="size-4 text-mango-300" />
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-bold text-cream-50">View customer app</p>
            <p className="text-[8.5px] text-cream-50/45">See what neighbours see</p>
          </div>
          <ArrowRight className="size-3.5 text-cream-50/40 transition group-hover:translate-x-0.5 group-hover:text-cream-50" />
        </Link>
        <p className="mt-2 px-1 text-center text-[7.5px] font-bold uppercase tracking-[0.2em] text-cream-50/25">
          Demo build · no live payments
        </p>
      </div>
    </div>
  )
}

export function SellerLayout() {
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const notifications = useGharSeStore((state) => state.notifications)
  const markNotificationsRead = useGharSeStore((state) => state.markNotificationsRead)
  const seller = useGharSeStore((state) => state.seller)
  const unreadCount = notifications.filter((notification) => !notification.read).length

  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    if (drawerOpen) setDrawerOpen(false)
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  return (
    <div className="min-h-[100svh] bg-cream-200">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] bg-ink lg:block">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {drawerOpen ? (
          <div className="fixed inset-0 z-[90] lg:hidden">
            <motion.button
              type="button"
              aria-label="Close menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              className="absolute inset-y-0 left-0 w-[280px] max-w-[84vw] bg-ink shadow-lift"
            >
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="absolute right-3 top-3 z-10 rounded-full border border-cream-50/15 bg-cream-50/10 p-1.5 text-cream-50/70"
              >
                <X className="size-4" />
              </button>
              <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-line/80 bg-cream-200/90 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="flex size-9 items-center justify-center rounded-full border border-line bg-paper text-ink lg:hidden"
              >
                <Menu className="size-4" />
              </button>
              <div className="flex items-center gap-2 lg:hidden">
                <LogoMark className="size-7" />
                <div className="leading-none">
                  <p className="font-display text-[17px] tracking-[-0.03em] text-ink">
                    Seller<span className="text-coral"> Studio</span>
                  </p>
                  <p className="mt-0.5 text-[7px] font-bold uppercase tracking-[0.2em] text-ink-faint">
                    GharSe
                  </p>
                </div>
              </div>
              <div className="hidden lg:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">
                  {seller.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted">
                  <ChefHat className="size-3 text-coral-600" /> Home kitchen workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link
                to="/customer"
                className="hidden items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-[10px] font-bold text-ink transition hover:border-brown/30 sm:inline-flex"
              >
                <Store className="size-3.5 text-coral-600" /> Customer app
              </Link>
              <button
                onClick={() => setNotificationsOpen(true)}
                className="relative flex size-9 items-center justify-center rounded-full border border-line bg-paper text-ink transition hover:border-brown/30"
                aria-label="Notifications"
              >
                <Bell className="size-4" />
                {unreadCount > 0 ? (
                  <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-coral text-[7px] font-bold text-ink ring-2 ring-paper">
                    {unreadCount}
                  </span>
                ) : null}
              </button>
              <Link
                to="/seller/settings"
                aria-label="Open seller settings"
                className="rounded-full ring-2 ring-paper"
              >
                <ChefAvatar variant={1} tone="coral" size={34} name={seller.name} />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1320px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
        </main>
      </div>

      <Modal
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        title="Kitchen notifications"
        description={
          unreadCount > 0
            ? `${unreadCount} new update${unreadCount > 1 ? 's' : ''} for ${seller.name}.`
            : 'You are all caught up.'
        }
        size="md"
        footer={
          <button
            onClick={markNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2 text-xs font-semibold text-ink transition hover:bg-cream-100"
          >
            <CheckCheck className="size-3.5" /> Mark all as read
          </button>
        }
      >
        <div className="space-y-2 pb-1">
          {notifications.map((notification) => {
            const Icon = notificationIcon[notification.kind]
            return (
              <div
                key={notification.id}
                className={cn(
                  'flex gap-3 rounded-2xl border p-3',
                  notification.read
                    ? 'border-line-soft bg-cream-50/60'
                    : 'border-coral-200/70 bg-coral-50/50',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
                    notification.kind === 'order'
                      ? 'bg-coral-100 text-coral-700'
                      : notification.kind === 'craving'
                        ? 'bg-mango-100 text-mango-600'
                        : notification.kind === 'payout'
                          ? 'bg-sage-100 text-sage-700'
                          : 'bg-cream-200 text-ink-muted',
                  )}
                >
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] font-semibold leading-snug text-ink">
                      {notification.title}
                    </p>
                    {!notification.read ? (
                      <span className="mt-1 size-1.5 shrink-0 rounded-full bg-coral" />
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                    {notification.body}
                  </p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                    {notification.time}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </Modal>
    </div>
  )
}
