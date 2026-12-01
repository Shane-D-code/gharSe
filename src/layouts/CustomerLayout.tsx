import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Bell, CheckCheck, ShoppingBag, Sparkles, Wallet } from 'lucide-react'
import { BottomNavigation } from '../components/customer/BottomNavigation'
import { Modal } from '../components/shared/Modal'
import { useGharSeStore } from '../store/useGharSeStore'
import { cn } from '../utils/cn'
import { ChefAvatar } from '../components/shared/Avatar'

const kindIcon = {
  order: ShoppingBag,
  craving: Sparkles,
  payout: Wallet,
  system: Bell,
}

export function CustomerLayout() {
  const location = useLocation()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const notifications = useGharSeStore((state) => state.notifications)
  const markNotificationsRead = useGharSeStore((state) => state.markNotificationsRead)

  useEffect(() => {
    const open = () => setNotificationsOpen(true)
    window.addEventListener('gharse:open-notifications', open)
    return () => window.removeEventListener('gharse:open-notifications', open)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  const unreadCount = notifications.filter((notification) => !notification.read).length

  return (
    <div className="relative min-h-[100svh] bg-cream-300/60">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden lg:block"
      >
        <div className="absolute inset-0 bg-[radial-gradient(#DCC7A8_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />
        <div className="absolute left-[max(2rem,calc(50%-430px))] top-[18%] hidden w-52 xl:block">
          <p className="font-display text-[26px] leading-tight text-ink/65">
            Crave it.
            <br />
            We&apos;ll cook it.
          </p>
          <svg viewBox="0 0 120 24" className="mt-2 h-4 w-28 text-coral/60" fill="none">
            <path d="M2 14c26-7 55-9 86-4 10 2 19 0 30-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <p className="mt-4 max-w-[190px] text-xs leading-relaxed text-ink-muted">
            Demand-first homemade food. Post what you crave, cook what people actually want.
          </p>
          <div className="mt-6 inline-flex -rotate-3 items-center gap-2 rounded-full border border-dashed border-brown/30 bg-paper/60 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-brown/60">
            <Sparkles className="size-3" /> Live demo
          </div>
        </div>

        <div className="absolute right-[max(2rem,calc(50%-430px))] top-[26%] hidden w-56 xl:block">
          <div className="rotate-[2deg] rounded-2xl border border-line bg-paper/75 p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                <ChefAvatar variant={3} tone="berry" size={28} />
                <ChefAvatar variant={2} tone="mango" size={28} className="ring-2 ring-paper rounded-full" />
                <ChefAvatar variant={5} tone="sage" size={28} className="ring-2 ring-paper rounded-full" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                12 neighbours
              </span>
            </div>
            <p className="mt-2 font-hand text-[19px] leading-snug text-brown">
              “Rajma chawal tomorrow, under ₹120?”
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink-faint">
              One craving becomes a batch. A batch becomes a home chef&apos;s plan.
            </p>
          </div>
          <div className="ml-auto mt-6 w-fit rotate-[-4deg] rounded-full border border-line bg-mango-100 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-brown">
            Made with love
          </div>
        </div>

        <div className="absolute bottom-10 left-[max(2rem,calc(50%-440px))] hidden size-24 items-center justify-center rounded-full border border-dashed border-brown/25 text-center xl:flex">
          <span className="font-sans text-[8px] font-bold uppercase leading-relaxed tracking-[0.18em] text-brown/50">
            Home
            <br />
            kitchens
            <br />
            only
          </span>
        </div>
      </div>

      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[480px] flex-col overflow-hidden bg-cream-200 lg:my-6 lg:min-h-[calc(100svh-3rem)] lg:rounded-[38px] lg:border lg:border-line/80 lg:shadow-lift">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="flex-1 pb-28"
        >
          <Outlet />
        </motion.main>
        <BottomNavigation />
      </div>

      <Modal
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        title="Notifications"
        description={
          unreadCount > 0
            ? `${unreadCount} new update${unreadCount > 1 ? 's' : ''} from your kitchens.`
            : 'You are all caught up.'
        }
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
            const Icon = kindIcon[notification.kind]
            return (
              <div
                key={notification.id}
                className={cn(
                  'flex gap-3 rounded-2xl border p-3 transition',
                  notification.read ? 'border-line-soft bg-cream-50/60' : 'border-coral-200/70 bg-coral-50/50',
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
                    <p className="text-[12px] font-semibold leading-snug text-ink">{notification.title}</p>
                    {!notification.read ? <span className="mt-1 size-1.5 shrink-0 rounded-full bg-coral" /> : null}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">{notification.body}</p>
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
