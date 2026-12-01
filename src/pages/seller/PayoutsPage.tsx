import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  IndianRupee,
  Info,
  Landmark,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { SellerPageHeader, SellerSection } from '../../components/seller/SellerPageHeader'
import { MetricCard } from '../../components/seller/MetricCard'
import { Badge } from '../../components/shared/Badge'
import { Button } from '../../components/shared/Button'
import { Modal } from '../../components/shared/Modal'
import { useShallow } from 'zustand/react/shallow'
import { useGharSeStore, selectLiveSellerMetrics } from '../../store/useGharSeStore'
import { toast } from '../../store/useToastStore'
import { PAYOUTS } from '../../data/mockSeller'
import { cn, downloadCsv, inr } from '../../utils/cn'

type Payout = (typeof PAYOUTS)[number]

const weekLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

export function PayoutsPage() {
  const seller = useGharSeStore((state) => state.seller)
  const metrics = useGharSeStore(useShallow(selectLiveSellerMetrics))
  const [selected, setSelected] = useState<Payout | null>(null)

  const lifetimeNet = PAYOUTS.reduce((sum, payout) => sum + payout.net, 0)
  const lifetimeGross = PAYOUTS.reduce((sum, payout) => sum + payout.gross, 0)
  const lifetimeFee = PAYOUTS.reduce((sum, payout) => sum + payout.fee, 0)
  const nextPayout = { gross: metrics.earnings + 520, fee: Math.round((metrics.earnings + 520) * 0.05) }
  const nextNet = nextPayout.gross - nextPayout.fee

  const exportStatement = () => {
    downloadCsv('gharse-payout-statement.csv', [
      ['Date', 'Orders', 'Gross', 'Platform fee', 'Net payout', 'Status'],
      ...PAYOUTS.map((payout) => [
        payout.date,
        payout.orders,
        payout.gross,
        payout.fee,
        payout.net,
        payout.status,
      ]),
      [],
      ['Simulated payouts only. No money moved in this demo.'],
    ])
    toast.success('Statement downloaded', { description: `${PAYOUTS.length} payout cycles · CSV` })
  }

  const simulatePayout = () => {
    toast.info('Payouts are simulated', {
      description: 'A real build would send this to the connected payment provider. Nothing was charged or transferred.',
    })
  }

  return (
    <div className="space-y-5">
      <SellerPageHeader
        eyebrow="Payouts · simulated ledger"
        title="What the kitchen earned"
        subtitle="A demo settlement ledger. No bank transfer, UPI collect or payment gateway is connected in this build."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={exportStatement}
              icon={<Download className="size-3.5" />}
            >
              Download statement
            </Button>
            <Button
              size="sm"
              onClick={simulatePayout}
              icon={<Banknote className="size-3.5" />}
              iconRight={<ArrowRight className="size-3.5" />}
            >
              Request payout
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Next payout (est.)"
          value={inr(nextNet)}
          icon={<Wallet className="size-[18px]" />}
          tone="sage"
          note={`Week of ${weekLabel} · simulated`}
        />
        <MetricCard
          label="Lifetime net"
          value={inr(lifetimeNet)}
          icon={<IndianRupee className="size-[18px]" />}
          tone="coral"
          note={`From ${PAYOUTS.length} settled cycles`}
        />
        <MetricCard
          label="Platform fees"
          value={inr(lifetimeFee)}
          icon={<CreditCard className="size-[18px]" />}
          tone="mango"
          note={`${Math.round((lifetimeFee / Math.max(1, lifetimeGross)) * 100)}% of gross demo value`}
        />
        <MetricCard
          label="New demo orders"
          value={metrics.liveOrders}
          icon={<ArrowUpRight className="size-[18px]" />}
          tone="berry"
          note={`${inr(metrics.liveRevenue)} pending in the demo ledger`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
        <SellerSection
          title="Payout history"
          subtitle="Weekly cycles. Tap a row for the fee breakdown."
          action={<Badge tone="neutral">Simulated</Badge>}
          bodyClassName="p-0 sm:p-0"
        >
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line-soft bg-cream-50/70 text-[8px] font-bold uppercase tracking-[0.12em] text-ink-faint">
                  <th className="px-4 py-2.5">Cycle</th>
                  <th className="px-2 py-2.5">Orders</th>
                  <th className="px-2 py-2.5">Gross</th>
                  <th className="px-2 py-2.5">Fee</th>
                  <th className="px-2 py-2.5">Net</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {PAYOUTS.map((payout) => (
                  <tr
                    key={payout.id}
                    onClick={() => setSelected(payout)}
                    className="cursor-pointer transition hover:bg-cream-50/70"
                  >
                    <td className="px-4 py-3">
                      <p className="text-[10.5px] font-bold text-ink">{payout.date}</p>
                      <p className="text-[8.5px] text-ink-faint">Weekly settlement</p>
                    </td>
                    <td className="px-2 py-3 text-[10px] text-ink-muted">{payout.orders}</td>
                    <td className="px-2 py-3 text-[10px] text-ink-muted">{inr(payout.gross)}</td>
                    <td className="px-2 py-3 text-[10px] text-ink-muted">− {inr(payout.fee)}</td>
                    <td className="px-2 py-3 text-[10.5px] font-bold text-ink">{inr(payout.net)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-sage-700">
                        <CheckCircle2 className="size-2.5" /> {payout.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-line-soft sm:hidden">
            {PAYOUTS.map((payout) => (
              <button
                key={payout.id}
                onClick={() => setSelected(payout)}
                className="flex w-full items-center gap-3 p-3 text-left transition hover:bg-cream-50/70"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-700">
                  <Banknote className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-ink">{inr(payout.net)}</p>
                  <p className="text-[9px] text-ink-muted">
                    {payout.date} · {payout.orders} orders
                  </p>
                </div>
                <span className="rounded-full bg-sage-50 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-sage-700">
                  {payout.status}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft bg-cream-50/60 px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-[9px] text-ink-muted">
              <Info className="size-3" /> Values are demo data. No real settlement occurred.
            </span>
            <Link
              to="/seller/settings"
              className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.1em] text-coral-700"
            >
              Payout settings <ArrowRight className="size-2.5" />
            </Link>
          </div>
        </SellerSection>

        <div className="space-y-4">
          <SellerSection title="Deposit account" subtitle="Where future payouts would go.">
            <div className="rounded-2xl border border-line bg-cream-50/70 p-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-ink text-cream-50">
                  <Landmark className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-bold text-ink">{seller.bankMasked}</p>
                  <p className="text-[9px] text-ink-muted">{seller.owner} · primary account</p>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-line-soft pt-2">
                <span className="inline-flex items-center gap-1 text-[8.5px] font-semibold text-sage-700">
                  <ShieldCheck className="size-3" /> Verified demo account
                </span>
                <Link
                  to="/seller/settings"
                  className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-coral-700"
                >
                  Manage
                </Link>
              </div>
            </div>
            <div className="mt-2 rounded-xl bg-mango-50/70 px-2.5 py-2">
              <p className="flex items-start gap-1.5 text-[8.5px] leading-relaxed text-mango-600">
                <Info className="mt-0.5 size-2.5 shrink-0" />
                No bank details are collected or stored. The masked account above is demo text.
              </p>
            </div>
          </SellerSection>

          <SellerSection title="Settlement rhythm" subtitle="How a real weekly cycle would run.">
            <div className="space-y-2.5">
              {[
                {
                  title: 'Monday · close the week',
                  body: 'Orders delivered by Sunday night are included in the cycle.',
                  icon: CalendarDays,
                },
                {
                  title: 'Tuesday · review the ledger',
                  body: 'Gross, platform fee and any refunds are shown line by line.',
                  icon: CreditCard,
                },
                {
                  title: 'Wednesday · transfer',
                  body: 'Net amount is sent to the verified account. Simulated in this demo.',
                  icon: Banknote,
                },
              ].map((step) => {
                const Icon = step.icon
                return (
                  <div key={step.title} className="flex gap-2.5">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-cream-100 text-coral-700">
                      <Icon className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-[9px] leading-relaxed text-ink-muted">{step.body}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </SellerSection>

          <div className="rounded-3xl border border-ink/15 bg-ink p-4 text-cream-50">
            <div className="flex items-center gap-2">
              <Wallet className="size-4 text-mango-300" />
              <p className="text-[11px] font-bold">Estimated next cycle</p>
            </div>
            <p className="mt-1.5 font-sans text-[28px] font-bold leading-none">{inr(nextNet)}</p>
            <p className="mt-1 text-[9px] leading-relaxed text-cream-50/60">
              Includes {inr(metrics.liveRevenue)} from new demo orders this session. Fees are
              illustrative.
            </p>
            <div className="mt-2.5 flex items-center justify-between border-t border-cream-50/10 pt-2 text-[9px]">
              <span className="text-cream-50/50">Gross</span>
              <span className="font-bold">{inr(nextPayout.gross)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[9px]">
              <span className="text-cream-50/50">Demo fee · 5%</span>
              <span className="font-bold">− {inr(nextPayout.fee)}</span>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `Payout · ${selected.date}` : 'Payout'}
        description={selected ? `${selected.orders} orders · settled weekly` : undefined}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelected(null)}>
              Close
            </Button>
            <Button onClick={exportStatement} icon={<Download className="size-4" />}>
              Download all
            </Button>
          </>
        }
      >
        {selected ? (
          <div className="space-y-3 pb-1">
            <div className="rounded-2xl border border-sage-200 bg-sage-50/70 p-3 text-center">
              <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-sage-700/70">
                Net payout
              </p>
              <p className="mt-1 font-sans text-[30px] font-bold leading-none text-ink">
                {inr(selected.net)}
              </p>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-paper px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] text-sage-700">
                <CheckCircle2 className="size-2.5" /> {selected.status}
              </span>
            </div>
            <div className="space-y-1.5">
              {[
                { label: 'Orders in cycle', value: String(selected.orders) },
                { label: 'Gross value', value: inr(selected.gross) },
                { label: 'Platform fee', value: `− ${inr(selected.fee)}` },
                { label: 'Net payout', value: inr(selected.net), strong: true },
              ].map((row) => (
                <div
                  key={row.label}
                  className={cn(
                    'flex items-center justify-between rounded-xl px-2.5 py-2 text-[10.5px]',
                    row.strong ? 'bg-sage-50 font-bold text-sage-700' : 'bg-cream-50 text-ink-muted',
                  )}
                >
                  <span>{row.label}</span>
                  <span className={cn('font-bold', row.strong ? 'text-sage-700' : 'text-ink')}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[9px] leading-relaxed text-ink-faint">
              This is a demo ledger entry. No payment provider, bank transfer or tax record is
              connected in this prototype.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
