import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Card, Pill, ProgressBar, rm } from '../components'
import { PlantGauge } from '../illustrations'
import { ChevronLeft, WalletIcon } from '../icons'
import { finances, spendingShare, spendingTrend } from '../data'

type Tab = 'Focus' | 'Finance' | 'Wellbeing'

function Donut({ shares }: { shares: { label: string; pct: number; color: string }[] }) {
  const R = 15.9155 // circumference = 100 for viewBox 40
  let acc = 0
  return (
    <svg viewBox="0 0 42 42" className="h-36 w-36 -rotate-90" aria-hidden="true">
      <circle cx="21" cy="21" r={R} fill="none" stroke="#E7E1D3" strokeWidth="6" />
      {shares.map((s) => {
        const dash = `${s.pct} ${100 - s.pct}`
        const offset = 100 - acc
        acc += s.pct
        return (
          <circle
            key={s.label}
            cx="21" cy="21" r={R} fill="none"
            stroke={s.color} strokeWidth="6"
            strokeDasharray={dash}
            strokeDashoffset={offset}
            strokeLinecap="butt"
          />
        )
      })}
    </svg>
  )
}

function TrendLine({ data }: { data: number[] }) {
  const W = 300, H = 90
  const max = Math.max(...data, 1)
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * W},${H - (v / max) * (H - 12) - 4}`)
  const path = `M${pts.join(' L')}`
  const area = `${path} L${W},${H} L0,${H} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" aria-hidden="true" preserveAspectRatio="none">
      <path d={area} fill="#8FAF8A" opacity="0.18" />
      <path d={path} fill="none" stroke="#5B7A5B" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((v, i) =>
        i % 6 === 0 || i === data.length - 1 ? (
          <circle key={i} cx={(i / (data.length - 1)) * W} cy={H - (v / max) * (H - 12) - 4} r="3" fill="#5B7A5B" />
        ) : null,
      )}
    </svg>
  )
}

export default function Insights() {
  const [tab, setTab] = useState<Tab>('Finance')
  const budgetUsed = Math.round((finances.spentThisMonth / finances.monthlyBudget) * 100)
  const savingsPct = Math.round((finances.savings.current / finances.savings.target) * 100)

  const wellbeingScore = useMemo(() => 68, [])
  const focusStats = useMemo(
    () => [
      { label: 'Tasks completed', value: '9 / 12', pct: 75 },
      { label: 'Focus sessions', value: '5 this week', pct: 62 },
      { label: 'Quests', value: '1 / 3', pct: 33 },
    ],
    [],
  )

  return (
    <Page className="animate-fade pb-6">
      <div className="mt-2 flex items-center gap-3">
        <Link
          to="/"
          aria-label="Back"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-ink-soft shadow-card transition-transform active:scale-95"
        >
          <ChevronLeft size={16} />
        </Link>
        <h1 className="font-journal flex-1 text-center text-[22px] font-semibold text-ink">Insights</h1>
        <span className="h-9 w-9" />
      </div>

      {/* tabs */}
      <div className="mt-4 flex rounded-xl bg-beige/70 p-1">
        {(['Focus', 'Finance', 'Wellbeing'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-lg py-2 text-[13px] font-semibold transition-all duration-200 ${
              tab === t ? 'bg-leaf text-cream shadow-card' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Finance' && (
        <div className="mt-4 space-y-5 animate-fade">
          {/* this month */}
          <Card className="p-5" delay={40}>
            <p className="text-[13px] text-ink-soft">This Month</p>
            <p className="mt-1 text-[30px] font-semibold tracking-tight text-ink">{rm(finances.spentThisMonth)}</p>
            <p className="mt-1 flex items-center gap-1 text-[12.5px] font-medium text-leaf">
              <span aria-hidden>↓</span> 12% vs last month
            </p>
            <div className="mt-4 flex items-center gap-5">
              <div className="relative shrink-0">
                <Donut shares={spendingShare} />
                <PlantGauge stage={2} className="absolute inset-0 m-auto h-10 w-10" />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                {spendingShare.map((s) => (
                  <div key={s.label} className="flex items-center gap-2 text-[13px]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
                    <span className="flex-1 text-ink-soft">{s.label}</span>
                    <span className="font-semibold text-ink">{s.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* spending trend */}
          <Card className="p-4" delay={90}>
            <p className="text-[15px] font-semibold text-ink">Spending Trend</p>
            <TrendLine data={spendingTrend} />
            <div className="mt-1 flex justify-between text-[11px] text-ink-soft">
              <span>Day 1</span>
              <span>Day {spendingTrend.length}</span>
            </div>
          </Card>

          {/* balance & savings */}
          <Card className="p-4" delay={130}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[12.5px] text-ink-soft">Available balance</p>
                <p className="mt-0.5 text-[22px] font-semibold text-ink">{rm(finances.balance)}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-leaf">
                <WalletIcon size={20} />
              </span>
            </div>
            <div className="mt-3">
              <div className="mb-1.5 flex justify-between text-[12px]">
                <span className="text-ink-soft">Budget</span>
                <span className="font-medium text-ink">
                  {rm(finances.spentThisMonth)} <span className="text-ink-soft">/ {rm(finances.monthlyBudget)}</span>
                </span>
              </div>
              <ProgressBar value={budgetUsed} tone={budgetUsed > 90 ? 'warn' : 'leaf'} />
            </div>
            <div className="mt-4 border-t border-line/70 pt-3.5">
              <div className="mb-1.5 flex justify-between text-[12px]">
                <span className="text-ink-soft">{finances.savings.label}</span>
                <span className="font-medium text-ink">
                  {rm(finances.savings.current)} <span className="text-ink-soft">/ {rm(finances.savings.target)}</span>
                </span>
              </div>
              <ProgressBar value={savingsPct} tone="sand" />
            </div>
          </Card>

          {/* upcoming */}
          <Card className="divide-y divide-line/70 px-4" delay={170}>
            {finances.upcoming.map((u) => (
              <div key={u.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-[14px] text-ink">{u.title}</p>
                  <p className="text-[12px] text-ink-soft">Due {u.due}</p>
                </div>
                <Pill tone={u.status === 'due' ? 'warn' : 'sage'}>{u.status === 'due' ? 'Due today' : 'Upcoming'}</Pill>
                <span className="text-[14px] font-semibold text-ink">{rm(u.amount)}</span>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === 'Focus' && (
        <div className="mt-4 space-y-4 animate-fade">
          <Card className="p-4" delay={40}>
            <p className="text-[15px] font-semibold text-ink">This week's focus</p>
            <div className="mt-3 space-y-4">
              {focusStats.map((s) => (
                <div key={s.label}>
                  <div className="mb-1.5 flex justify-between text-[13px]">
                    <span className="text-ink-soft">{s.label}</span>
                    <span className="font-semibold text-ink">{s.value}</span>
                  </div>
                  <ProgressBar value={s.pct} />
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-4" delay={80}>
            <p className="text-[13px] italic leading-relaxed text-ink-soft">
              “Steady beats perfect. Your focus held strongest in the evenings — keep those hours sacred.”
            </p>
          </Card>
        </div>
      )}

      {tab === 'Wellbeing' && (
        <div className="mt-4 space-y-4 animate-fade">
          <Card className="p-5 text-center" delay={40}>
            <PlantGauge stage={3} className="mx-auto h-20 w-20" />
            <p className="mt-2 text-[22px] font-semibold text-ink">{wellbeingScore}<span className="text-[14px] font-normal text-ink-soft"> / 100</span></p>
            <p className="text-[12.5px] text-ink-soft">Balance score — gently rising</p>
            <div className="mt-3">
              <ProgressBar value={wellbeingScore} tone="leaf" />
            </div>
          </Card>
          <Card className="divide-y divide-line/70 px-4" delay={80}>
            {[
              { label: 'Sleep', value: '7h 10m avg', tone: 'ok' as const },
              { label: 'Movement', value: '3 walks this week', tone: 'ok' as const },
              { label: 'Stress signals', value: '2 evenings flagged', tone: 'warn' as const },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between py-3.5">
                <span className="text-[14px] text-ink">{r.label}</span>
                <Pill tone={r.tone}>{r.value}</Pill>
              </div>
            ))}
          </Card>
        </div>
      )}
    </Page>
  )
}
