import { cn } from '../../utils/cn'

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-block size-5 animate-spin rounded-full border-2 border-coral/25 border-t-coral',
        className,
      )}
      aria-label="Loading"
    />
  )
}

export function LoadingState({
  label = 'Bringing the kitchen to you…',
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-16', className)}>
      <div className="relative flex size-14 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-coral/20" />
        <span className="absolute inset-0 animate-soft-pulse rounded-full bg-coral/20" />
        <span className="relative font-display text-xl text-coral">G</span>
      </div>
      <p className="font-hand text-lg text-brown/80">{label}</p>
    </div>
  )
}

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-2xl bg-gradient-to-r from-cream-200 via-cream-100 to-cream-200 bg-[length:200%_100%]',
        className,
      )}
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="surface space-y-3 p-4">
      <SkeletonBlock className="h-36 w-full" />
      <SkeletonBlock className="h-4 w-2/3" />
      <SkeletonBlock className="h-3 w-1/2" />
      <div className="flex gap-2">
        <SkeletonBlock className="h-6 w-16" />
        <SkeletonBlock className="h-6 w-12" />
      </div>
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="flex min-h-[60svh] items-center justify-center">
      <LoadingState />
    </div>
  )
}
