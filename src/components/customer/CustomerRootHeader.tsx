import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { Bell } from 'lucide-react'
import { useGharSeStore } from '../../store/useGharSeStore'
import { Logo } from '../shared/Logo'
import { ChefAvatar } from '../shared/Avatar'
import { cn } from '../../utils/cn'

export function CustomerRootHeader({
  eyebrow,
  title,
  subtitle,
  right,
  showAvatar = true,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  right?: ReactNode
  showAvatar?: boolean
  className?: string
}) {
  const customer = useGharSeStore((state) => state.customer)
  const unread = useGharSeStore((state) =>
    state.notifications.some((notification) => !notification.read),
  )

  return (
    <header className={cn('px-5 pt-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <Logo size="sm" />
        <div className="flex items-center gap-1.5">
          {right}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('gharse:open-notifications'))}
            className="press relative flex size-8 items-center justify-center rounded-full border border-line bg-paper/80 text-ink"
            aria-label="Notifications"
          >
            <Bell className="size-3.5" />
            {unread ? (
              <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-coral ring-2 ring-paper" />
            ) : null}
          </button>
          {showAvatar ? (
            <Link to="/customer/profile" aria-label="Open profile">
              <ChefAvatar
                variant={2}
                tone="coral"
                size={32}
                name={customer.name}
                className="rounded-full border-2 border-paper shadow-sm"
              />
            </Link>
          ) : null}
        </div>
      </div>
      <div className="mt-4">
        {eyebrow ? <p className="eyebrow mb-1 text-brown/60">{eyebrow}</p> : null}
        <h1 className="font-display text-[29px] leading-[1.02] tracking-[-0.025em] text-ink">{title}</h1>
        {subtitle ? (
          <p className="mt-1.5 max-w-[42ch] text-[11px] leading-relaxed text-ink-muted">{subtitle}</p>
        ) : null}
      </div>
    </header>
  )
}
