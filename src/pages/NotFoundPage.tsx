import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Logo } from '../components/shared/Logo'
import { Sparkle, StarDoodle } from '../components/shared/Doodle'

export function NotFoundPage() {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center gap-6 bg-cream-200 px-6 py-16 text-center">
      <Logo />
      <div className="relative mt-4">
        <Sparkle className="absolute -left-16 -top-8 size-14 text-mango" />
        <StarDoodle className="absolute -right-14 top-2 size-12 -rotate-12 text-berry" />
        <p className="font-display text-[clamp(5rem,18vw,9rem)] leading-none text-ink">404</p>
      </div>
      <div className="max-w-sm space-y-2">
        <h1 className="font-display text-3xl text-ink">This page isn&apos;t on the menu</h1>
        <p className="text-sm leading-relaxed text-ink-muted">
          The link you followed doesn&apos;t exist — but the kitchen is still warm.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/customer"
          className="inline-flex items-center gap-2 rounded-full border border-ink bg-ink px-5 py-2.5 text-sm font-semibold text-cream-50 shadow-[0_3px_0_0_#0F1D18] transition hover:-translate-y-0.5"
        >
          <ArrowLeft className="size-4" /> Back to the app
        </Link>
        <Link
          to="/seller"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-cream-100"
        >
          <Compass className="size-4" /> Seller Studio
        </Link>
      </div>
    </div>
  )
}
