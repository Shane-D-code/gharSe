import { Check, MapPin, Navigation } from 'lucide-react'
import type { CustomerArea } from '../../types'
import { useGharSeStore } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { cn } from '../../utils/cn'
import { Modal } from '../shared/Modal'

const areas: { name: CustomerArea; detail: string }[] = [
  { name: 'Indiranagar', detail: '12 home kitchens nearby' },
  { name: 'Koramangala', detail: '9 home kitchens nearby' },
  { name: 'HSR Layout', detail: '6 home kitchens nearby' },
  { name: 'Jayanagar', detail: '8 home kitchens nearby' },
]

export function LocationSheet({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const area = useGharSeStore((state) => state.customer.area)
  const setArea = useGharSeStore((state) => state.setArea)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Where should we cook?"
      description="Choose a neighbourhood to see nearby cravings, home chefs and food drops."
    >
      <div className="space-y-2 pb-1">
        <div className="mb-3 flex items-center gap-2 rounded-2xl border border-sage-200 bg-sage-50 px-3 py-2.5 text-[11px] text-sage-700">
          <Navigation className="size-4 shrink-0" />
          Live location is not requested in this demo. Pick an area manually.
        </div>
        {areas.map((item) => (
          <button
            key={item.name}
            onClick={() => {
              setArea(item.name)
              toast.success(`Location set to ${item.name}`, {
                description: 'Demand circles and kitchen distances now use this area.',
              })
              onClose()
            }}
            className={cn(
              'flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition',
              area === item.name
                ? 'border-coral-300 bg-coral-50/60'
                : 'border-line bg-paper hover:border-brown/25 hover:bg-cream-50',
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cream-100 text-brown">
              <MapPin className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-ink">{item.name}</span>
              <span className="mt-0.5 block text-[10px] text-ink-muted">{item.detail}</span>
            </span>
            {area === item.name ? (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-coral text-ink">
                <Check className="size-3.5" />
              </span>
            ) : null}
          </button>
        ))}
        <p className="pt-1 text-center text-[9px] leading-relaxed text-ink-faint">
          Location adapter is simulated in this prototype. No GPS permission is requested.
        </p>
      </div>
    </Modal>
  )
}
