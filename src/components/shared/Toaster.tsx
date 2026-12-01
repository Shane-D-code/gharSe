import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useToastStore } from '../../store/useToastStore'
import { cn } from '../../utils/cn'

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

const tones = {
  success: 'bg-sage-50 border-sage-200 text-sage-700',
  error: 'bg-coral-50 border-coral-200 text-coral-700',
  info: 'bg-mango-50 border-mango-200 text-mango-600',
}

export function Toaster() {
  const { toasts, dismiss } = useToastStore()

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(5.75rem,calc(env(safe-area-inset-bottom)+4.5rem))] z-[120] flex flex-col-reverse items-center gap-2 px-3 sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-5 sm:items-end">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = icons[toast.variant]
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto flex w-full max-w-[380px] items-start gap-3 rounded-2xl border border-line bg-paper/95 p-3.5 pr-3 shadow-lift backdrop-blur"
              role="status"
            >
              <span
                className={cn(
                  'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border',
                  tones[toast.variant],
                )}
              >
                <Icon className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-snug text-ink">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {toast.description}
                  </p>
                ) : null}
              </div>
              <button
                onClick={() => dismiss(toast.id)}
                className="rounded-full p-1 text-ink-faint transition hover:bg-cream-200 hover:text-ink"
                aria-label="Dismiss notification"
              >
                <X className="size-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
