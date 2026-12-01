import { useMemo, useState } from 'react'
import { Page, Card, Pill } from '../components'
import { SparkIcon, ChevronRight } from '../icons'
import { opportunities } from '../data'

const typeMeta = {
  scholarship: { label: 'Scholarship', tone: 'sage' as const },
  grant: { label: 'Grant', tone: 'sand' as const },
  assistance: { label: 'Assistance', tone: 'blue' as const },
  sponsorship: { label: 'Sponsorship', tone: 'rose' as const },
}

const filters = ['all', 'scholarship', 'grant', 'assistance', 'sponsorship'] as const

export default function Opportunities() {
  const [filter, setFilter] = useState<(typeof filters)[number]>('all')

  const shown = useMemo(
    () => (filter === 'all' ? opportunities : opportunities.filter((o) => o.type === filter)),
    [filter],
  )

  return (
    <Page className="animate-fade pb-6">
      <h1 className="font-journal mt-2 text-[24px] font-semibold text-ink">Opportunities</h1>
      <p className="mt-0.5 max-w-[320px] text-[13px] leading-relaxed text-ink-soft">
        Help for the gaps between you and your goals — scholarships, grants and quiet support.
      </p>

      {/* hope note — e.g. exchange scenario */}
      <Card className="mt-4 flex items-start gap-3.5 p-4" delay={40}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-leaf">
          <SparkIcon size={20} />
        </span>
        <div>
          <p className="text-[14px] font-semibold leading-snug text-ink">
            Dreaming of an overseas exchange?
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
            Your fund has RM640 of the RM8,000 you need. That gap is exactly what these
            opportunities are for — let’s find the ones that fit you.
          </p>
        </div>
      </Card>

      {/* filters */}
      <div className="mt-4 -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium capitalize transition-all ${
              filter === f
                ? 'bg-leaf text-cream shadow-card'
                : 'bg-card text-ink-soft shadow-card hover:text-ink'
            }`}
          >
            {f === 'all' ? 'All' : typeMeta[f].label}
          </button>
        ))}
      </div>

      {/* opportunity cards */}
      <div className="mt-3 space-y-3">
        {shown.map((o, i) => (
          <Card key={o.id} className="p-4" delay={80 + i * 60}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[15px] font-semibold leading-snug text-ink">{o.name}</p>
                <p className="mt-0.5 text-[12.5px] text-ink-soft">{o.organisation}</p>
              </div>
              <Pill tone={typeMeta[o.type].tone} className="shrink-0">
                {typeMeta[o.type].label}
              </Pill>
            </div>

            <div className="mt-3 space-y-1.5 text-[13px]">
              <p className="flex gap-2">
                <span className="w-20 shrink-0 text-ink-soft">Support</span>
                <span className="font-medium text-leaf">{o.amount}</span>
              </p>
              <p className="flex gap-2">
                <span className="w-20 shrink-0 text-ink-soft">Deadline</span>
                <span className="text-ink">{o.deadline}</span>
              </p>
              <p className="flex gap-2">
                <span className="w-20 shrink-0 text-ink-soft">Eligibility</span>
                <span className="text-ink">{o.eligibility}</span>
              </p>
            </div>

            <div className="mt-3 rounded-xl bg-sage-soft/60 px-3.5 py-2.5">
              <p className="text-[12.5px] leading-relaxed text-leaf-deep">
                <span className="font-semibold">Why you: </span>
                {o.relevance}
              </p>
            </div>

            <button className="mt-3 flex items-center gap-1 text-[13px] font-semibold text-leaf transition-colors hover:text-leaf-deep">
              How to apply <ChevronRight size={14} />
            </button>
          </Card>
        ))}
      </div>

      <p className="mt-5 text-center text-[11.5px] text-ink-soft/80">
        Demo listings — live matching arrives with backend integration.
      </p>
    </Page>
  )
}
