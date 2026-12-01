import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ChevronLeft } from 'lucide-react'
import { cn } from '../../utils/cn'
import { useGharSeStore } from '../../store/useGharSeStore'

export function CustomerAppBar({
  title,
  subtitle,
  backTo,
  fallbackTo = '/customer',
  right,
  showBell = false,
  className,
}: {
  title?: string
  subtitle?: string
  backTo?: string
  fallbackTo?: string
  right?: ReactNode
  showBell?: boolean
  className?: string
}) {
  const navigate = useNavigate()
  const unread = useGharSeStore((state) =>
    state.notifications.some((notification) => !notification.read),
  )

  const goBack = () => {
    if (backTo) {
      navigate(backTo)
      return
    }
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate(fallbackTo)
    }
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-line/70 bg-cream-200/90 px-4 backdrop-blur-md',
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <button
          onClick={goBack}
          className="press flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink shadow-sm transition hover:border-brown/30"
          aria-label="Go back"
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="min-w-0">
          {title ? (
            <p className="truncate font-display text-[19px] leading-tight text-ink">{title}</p>
          ) : null}
          {subtitle ? (
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {right}
        {showBell ? (
          <button
            className="press relative flex size-9 items-center justify-center rounded-full border border-line bg-paper text-ink shadow-sm"
            aria-label="Notifications"
            onClick={() =>
              window.dispatchEvent(new CustomEvent('gharse:open-notifications'))
            }
          >
            <Bell className="size-4" />
            {unread ? (
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-coral ring-2 ring-paper" />
            ) : null}
          </button>
        ) : null}
      </div>
    </header>
  )
}
