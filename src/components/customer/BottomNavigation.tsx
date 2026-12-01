import { NavLink, useLocation } from 'react-router-dom'
import { Home, ReceiptText, Sparkles, UserRound, UsersRound } from 'lucide-react'
import { cn } from '../../utils/cn'
import { useShallow } from 'zustand/react/shallow'
import { useGharSeStore, selectCustomerOrders } from '../../store/useGharSeStore'

const items = [
  { to: '/customer', label: 'Home', icon: Home, end: true },
  { to: '/customer/crave', label: 'Crave', icon: Sparkles, match: '/customer/crave' },
  { to: '/customer/circles', label: 'Circles', icon: UsersRound, match: '/customer/circles' },
  { to: '/customer/orders', label: 'Orders', icon: ReceiptText, match: '/customer/orders' },
  { to: '/customer/profile', label: 'Profile', icon: UserRound, match: '/customer/profile' },
]

export function BottomNavigation() {
  const location = useLocation()
  const orders = useGharSeStore(useShallow(selectCustomerOrders))
  const activeOrders = orders.filter(
    (order) => order.status !== 'delivered' && order.status !== 'cancelled',
  ).length

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:pb-6">
      <nav
        aria-label="Customer app navigation"
        className="pointer-events-auto grid w-full max-w-[456px] grid-cols-5 items-end rounded-[24px] border border-line bg-paper/95 px-1.5 pb-1.5 pt-1 shadow-nav backdrop-blur-xl"
      >
        {items.map((item) => {
          const active = item.end
            ? location.pathname === item.to
            : location.pathname.startsWith(item.match ?? item.to)
          const Icon = item.icon
          const isCrave = item.label === 'Crave'
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                'group relative flex flex-col items-center gap-1 rounded-2xl px-1 py-1.5 transition-colors',
                active ? 'text-ink' : 'text-ink-faint hover:text-ink-muted',
              )}
              aria-label={item.label}
            >
              {isCrave ? (
                <span
                  className={cn(
                    'flex size-9 -translate-y-1 items-center justify-center rounded-full border transition-all',
                    active
                      ? 'border-coral-600/30 bg-coral text-ink shadow-[0_3px_0_0_#A83C24]'
                      : 'border-line bg-cream-100 text-coral',
                  )}
                >
                  <Icon className="size-[17px]" />
                  {active ? (
                    <span className="absolute inset-0 -z-10 animate-soft-pulse rounded-full bg-coral/30" />
                  ) : null}
                </span>
              ) : (
                <span
                  className={cn(
                    'flex size-8 items-center justify-center rounded-full transition-colors',
                    active ? 'bg-ink text-cream-50' : 'bg-transparent',
                  )}
                >
                  <Icon className="size-[17px]" />
                </span>
              )}
              <span
                className={cn(
                  'text-[9px] font-bold uppercase tracking-[0.09em]',
                  isCrave ? 'mt-0.5' : '',
                  active ? 'text-ink' : 'text-ink-faint',
                )}
              >
                {item.label}
              </span>
              {item.label === 'Orders' && activeOrders > 0 ? (
                <span className="absolute right-2 top-1 flex size-3.5 items-center justify-center rounded-full bg-coral text-[8px] font-bold text-ink">
                  {activeOrders}
                </span>
              ) : null}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
