import { Page, Card } from '../components'
import { PlantGauge } from '../illustrations'
import { ChevronLeft } from '../icons'
import { Link } from 'react-router-dom'
import { user, weeklyQuests, goals } from '../data'
import { useApp } from '../app-context'

const stages = [
  { label: 'Sprouting', at: 0 },
  { label: 'Leaf Growth', at: 50 },
  { label: 'Flowering', at: 100 },
]

export default function Growth() {
  const { userName } = useApp()
  const pct = Math.round((user.xp / user.xpNext) * 100)
  const questsDone = weeklyQuests.filter((q) => q.done).length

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
        <h1 className="font-journal flex-1 text-center text-[22px] font-semibold text-ink">My Growth</h1>
        <span className="h-9 w-9" />
      </div>

      {/* plant hero */}
      <div className="mt-6 flex flex-col items-center">
        <PlantGauge stage={2} className="h-36 w-36" />
        <p className="mt-2 text-[26px] font-semibold text-ink">Lv. {user.level}</p>
        <p className="text-[13px] text-ink-soft">Keep balancing your life, {userName}!</p>
      </div>

      {/* stage slider */}
      <div className="mt-8 px-2">
        <div className="relative h-1 rounded-full bg-beige">
          <div className="absolute inset-y-0 left-0 rounded-full bg-sage" style={{ width: '50%' }} />
          <span className="absolute left-0 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full bg-leaf text-[10px] text-cream">✓</span>
          <span className="absolute left-1/2 top-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-leaf text-[10px] text-cream">✓</span>
          <span className="absolute right-0 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-2 border-line bg-card" />
        </div>
        <div className="mt-2 flex justify-between text-[11.5px] font-medium text-ink-soft">
          {stages.map((s) => (
            <span key={s.label} className={pct >= s.at ? 'text-leaf' : ''}>{s.label}</span>
          ))}
        </div>
      </div>

      {/* quests */}
      <section className="mt-8">
        <Card className="divide-y divide-line/70 px-4" delay={80}>
          {weeklyQuests.map((q) => (
            <div key={q.id} className="flex items-center gap-3 py-3.5">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] ${
                  q.done ? 'border-leaf bg-leaf text-cream' : 'border-line bg-cream'
                }`}
              >
                {q.done ? '✓' : ''}
              </span>
              <span className={`flex-1 text-[14px] ${q.done ? 'text-ink-soft line-through' : 'text-ink'}`}>{q.label}</span>
              <span className={`text-[12.5px] font-semibold ${q.done ? 'text-ink-soft' : 'text-leaf'}`}>
                {q.done ? 'Done' : `+${q.xp} XP`}
              </span>
            </div>
          ))}
        </Card>
        <p className="mt-2 text-center text-[11.5px] text-ink-soft/80">
          {questsDone} of {weeklyQuests.length} quests · gentle quests, real progress
        </p>
      </section>

      {/* real goals behind the metaphor */}
      <section className="mt-6">
        <Card className="p-4" delay={140}>
          <p className="text-[13px] font-semibold text-ink">What the plant represents</p>
          <div className="mt-3 space-y-3">
            {goals.map((g) => (
              <div key={g.id} className="flex items-center gap-3">
                <PlantGauge stage={g.stage} className="h-8 w-8 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{g.title}</p>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-beige/70">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${g.progress === 100 ? 'bg-leaf' : 'bg-sand'}`}
                      style={{ width: `${g.progress}%` }}
                    />
                  </div>
                </div>
                <span className="text-[11.5px] font-medium text-ink-soft">{g.progress}%</span>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </Page>
  )
}
