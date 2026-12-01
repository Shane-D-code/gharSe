import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Clock3, Sparkles } from 'lucide-react'
import { CustomerAppBar } from '../../components/shared/CustomerAppBar'
import { Button } from '../../components/shared/Button'
import { Sparkle, ScribbleUnderline, HandArrow, ChilliDoodle, TomatoDoodle } from '../../components/shared/Doodle'
import { PotArt } from '../../components/shared/Illustrations'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { extractCraving, cravingSuggestions } from '../../services/ai/extractCraving'
import { cn } from '../../utils/cn'

export function CravePage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const queryParam = params.get('q') ?? ''
  const draft = useGharSeStore((state) => state.cravingDraft)
  const setCravingDraft = useGharSeStore((state) => state.setCravingDraft)
  const setActiveExtraction = useGharSeStore((state) => state.setActiveExtraction)
  const customer = useGharSeStore((state) => state.customer)
  const [text, setText] = useState(queryParam || draft)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const suggestions = useMemo(() => cravingSuggestions, [])

  const [syncedQuery, setSyncedQuery] = useState(queryParam)
  if (queryParam && queryParam !== syncedQuery) {
    setSyncedQuery(queryParam)
    setText(queryParam)
  }

  useEffect(() => {
    setCravingDraft(text)
  }, [text, setCravingDraft])

  const submit = async () => {
    const trimmed = text.trim()
    if (trimmed.length < 6) {
      setError('Tell us a little more — a dish, a mood or a budget is enough.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const extracted = await extractCraving(trimmed, customer.area)
      setActiveExtraction({ input: trimmed, extracted })
      toast.success('Craving understood', {
        description: 'Here is what we heard. You can edit every detail next.',
      })
      navigate('/customer/crave/review')
    } catch {
      toast.error('We could not read that craving', {
        description: 'Please try again with a dish or cuisine name.',
      })
      setLoading(false)
    }
  }

  return (
    <div>
      <CustomerAppBar title="Post a Craving" subtitle="Craving Studio" showBell />

      <div className="px-5 pt-5">
        <div className="flex items-center gap-2">
          <span className="stamp">
            <Sparkles className="size-3" /> Step 2 of 6
          </span>
          <span className="font-hand text-[15px] text-brown/60">no menus, promise</span>
        </div>

        <h1 className="mt-3 font-display text-[34px] leading-[1.01] tracking-[-0.03em] text-ink">
          What is your <span className="relative inline-block italic">heart<ScribbleUnderline className="absolute -bottom-1.5 left-0 h-2.5 w-full text-coral/80" /></span>
          <br />
          craving?
        </h1>
        <p className="mt-2 max-w-[36ch] text-[12px] leading-relaxed text-ink-muted">
          Just tell us. We&apos;ll find someone who can make it — the way you like it, when you want it.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="relative mt-5"
        >
          <div className="relative overflow-hidden rounded-[26px] border border-line bg-paper p-4 pt-5 shadow-card">
            <span className="tape -top-2.5 left-8" />
            <div className="pointer-events-none absolute right-4 top-4 flex size-8 items-center justify-center rounded-full bg-coral-50 text-coral-600">
              <Sparkle className="size-4" />
            </div>
            <label htmlFor="craving-input" className="eyebrow mb-2 block text-brown/60">
              In your own words
            </label>
            <textarea
              id="craving-input"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                  submit()
                }
              }}
              placeholder="I want homemade rajma chawal tomorrow afternoon under ₹120..."
              rows={5}
              autoFocus
              className="paper-lines w-full resize-none bg-transparent text-[16px] leading-[36px] text-ink outline-none placeholder:text-ink-faint/80"
              aria-describedby="craving-hint"
              maxLength={280}
            />
            <div className="mt-1 flex items-center justify-between border-t border-line-soft pt-2.5">
              <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                <Clock3 className="size-2.5" /> {text.length}/280
              </span>
              <button
                type="button"
                onClick={() => setText('')}
                className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-faint transition hover:text-coral-700"
              >
                Clear
              </button>
            </div>
          </div>
          <HandArrow className="absolute -bottom-4 right-4 h-9 w-9 rotate-[35deg] text-brown/30" />
          <p className="mt-2 text-right font-hand text-[16px] text-brown/65">
            be as specific or as vague as you like
          </p>
        </motion.div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-sage-200/80 bg-sage-50/70 p-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-paper text-sage-700">
            <Sparkles className="size-3.5" />
          </span>
          <p className="text-[10.5px] leading-relaxed text-sage-700">
            Our AI reads the dish, cuisine, date, meal time and budget — then looks for neighbours
            craving the same thing.
            <span className="mt-0.5 block font-medium text-sage-700/70">
              Extraction is simulated in this prototype. Every field is editable next.
            </span>
          </p>
        </div>

        {error ? (
          <p className="mt-3 rounded-xl border border-coral-200 bg-coral-50 px-3 py-2 text-[11px] font-medium text-coral-700" role="alert">
            {error}
          </p>
        ) : null}

        <Button
          fullWidth
          size="lg"
          className="mt-4"
          onClick={submit}
          loading={loading}
          icon={!loading ? <Sparkles className="size-4" /> : undefined}
          iconRight={!loading ? <ArrowRight className="size-4" /> : undefined}
        >
          {loading ? 'Reading your craving…' : 'Understand my craving'}
        </Button>
        <p className="mt-2 text-center text-[9px] leading-relaxed text-ink-faint">
          Takes about a second. No order is placed yet.
        </p>

        <div className="mt-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Try an example</p>
            <TomatoDoodle className="size-7 -rotate-6" />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => {
                  setText(suggestion)
                  setError('')
                }}
                className={cn(
                  'rounded-full border border-line bg-paper/70 px-3 py-1.5 text-[10px] font-medium text-ink-muted transition hover:border-coral/40 hover:bg-coral-50 hover:text-brown',
                  text === suggestion && 'border-coral/50 bg-coral-50 text-brown',
                )}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4 rounded-3xl border border-dashed border-line-strong bg-paper/50 p-3">
          <PotArt className="w-24 shrink-0 -rotate-3" />
          <div>
            <p className="font-display text-[17px] leading-tight text-ink">Not sure? Start with a mood.</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink-muted">
              “Something warm and home-made for a rainy Bengaluru evening” works just as well.
            </p>
            <Link
              to="/customer/chefs"
              className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-coral-700"
            >
              Or browse kitchens <ArrowRight className="size-3" />
            </Link>
          </div>
          <ChilliDoodle className="ml-auto hidden w-8 shrink-0 sm:block" />
        </div>
      </div>
    </div>
  )
}
