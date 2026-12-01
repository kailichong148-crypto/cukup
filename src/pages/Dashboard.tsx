import { useNavigate, Link } from 'react-router-dom'
import { Card, SectionTitle, Pill, rm, categoryMeta } from '../components'
import { LandscapeHeader, PlantGauge } from '../illustrations'
import { BellIcon, MicIcon, CalendarIcon, WalletIcon, SparkIcon } from '../icons'
import { todayActivities, finances, opportunities, user, weeklyQuests } from '../data'
import { useApp } from '../app-context'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 18) return 'Good Afternoon'
  return 'Good Evening'
}

const greetingWord = greeting()

// quick-action tiles
function Tile({
  icon,
  label,
  onClick,
  delay = 0,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
  delay?: number
}) {
  return (
    <Card className="flex flex-col items-center gap-1.5 px-3 py-4 active:scale-[0.98] transition-transform" delay={delay}>
      <button onClick={onClick} className="flex flex-col items-center gap-1.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft/70 text-leaf">{icon}</span>
        <span className="text-[13px] font-semibold text-ink">{label}</span>
      </button>
    </Card>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { userName } = useApp()
  const unread = 2

  return (
    <div className="animate-fade">
      {/* ── Header ── */}
      <header className="relative overflow-hidden rounded-b-3xl">
        <LandscapeHeader className="absolute inset-x-0 bottom-0 h-28 opacity-70 animate-sway origin-bottom" />
        <div className="relative mx-auto max-w-md px-5 pb-16 pt-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[14px] text-ink-soft">{greetingWord},</p>
              <h1 className="font-journal mt-0.5 text-[26px] font-semibold text-ink">
                {userName} <span aria-hidden>👋</span>
              </h1>
            </div>
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative mt-1 flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-card text-ink transition-transform active:scale-95"
            >
              <BellIcon size={20} />
              {unread > 0 && (
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-card bg-alert" />
              )}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-md space-y-6 px-5 pt-4">
        {/* ── Your Growth card ── */}
        <Card className="p-0.5" delay={40}>
          <Link to="/growth" className="flex items-center gap-3.5 p-3.5 transition-opacity active:opacity-80">
            <PlantGauge stage={1} className="h-11 w-11 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between">
                <p className="text-[15px] font-semibold text-ink">Your Growth</p>
                <p className="text-[13px] font-semibold text-leaf">Lv. {user.level}</p>
              </div>
              <p className="text-[12px] text-ink-soft">Keep going! 🌱</p>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-beige/70">
                <div
                  className="h-full rounded-full bg-leaf transition-all duration-700"
                  style={{ width: `${(user.xp / user.xpNext) * 100}%` }}
                />
              </div>
            </div>
            <span className="shrink-0 text-[12px] font-medium text-ink-soft">
              {user.xp} / {user.xpNext} XP
            </span>
          </Link>
        </Card>

        {/* ── Quick tiles ── */}
        <div className="grid grid-cols-2 gap-3">
          <Tile icon={<CalendarIcon size={22} />} label="Schedule" onClick={() => navigate('/planner')} delay={70} />
          <Tile icon={<SparkIcon size={22} />} label="Tasks" onClick={() => navigate('/planner')} delay={100} />
          <Tile icon={<WalletIcon size={22} />} label="Finance" onClick={() => navigate('/insights')} delay={130} />
          <Tile icon={<MicIcon size={22} />} label="Wellbeing" onClick={() => navigate('/assistant')} delay={160} />
        </div>

        {/* ── This Week ── */}
        <section>
          <Card className="p-4" delay={190}>
            <div className="flex items-baseline justify-between">
              <p className="text-[15px] font-semibold text-ink">This Week</p>
              <p className="text-[12px] text-ink-soft">
                {weeklyQuests.filter((q) => q.done).length} / {weeklyQuests.length} quests completed
              </p>
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              {weeklyQuests.map((q) => (
                <span
                  key={q.id}
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] ${
                    q.done ? 'border-leaf bg-leaf text-cream' : 'border-line bg-cream text-ink-soft'
                  }`}
                >
                  {q.done ? '✓' : ''}
                </span>
              ))}
              <div className="mx-1 h-px flex-1 bg-line" />
              <span className="text-[11px] text-ink-soft">+{weeklyQuests.reduce((s, q) => s + (q.done ? 0 : q.xp), 0)} XP left</span>
            </div>
          </Card>
        </section>

        {/* ── Today ── */}
        <section>
          <SectionTitle action={{ label: 'Plan', onClick: () => navigate('/planner') }}>
            Today
          </SectionTitle>
          <Card className="divide-y divide-line/70 px-4" delay={220}>
            {todayActivities.map((a) => (
              <div key={a.id} className="flex items-center gap-3 py-3">
                <span className={`h-2 w-2 shrink-0 rounded-full ${categoryMeta[a.category].dot}`} />
                <span className="w-12 shrink-0 text-[12.5px] font-medium text-ink-soft">{a.time}</span>
                <span className="text-[14px] text-ink">{a.title}</span>
                <Pill tone={categoryMeta[a.category].pill} className="ml-auto shrink-0">
                  {categoryMeta[a.category].label}
                </Pill>
              </div>
            ))}
          </Card>
        </section>

        {/* ── Finance snapshot ── */}
        <section>
          <SectionTitle action={{ label: 'Insights', onClick: () => navigate('/insights') }}>
            Finance
          </SectionTitle>
          <Card className="p-4" delay={250}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[12.5px] text-ink-soft">This month</p>
                <p className="mt-0.5 text-[24px] font-semibold tracking-tight text-ink">{rm(finances.spentThisMonth)}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-leaf">
                <WalletIcon size={20} />
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-cream/80 px-3.5 py-2.5">
              <span className="text-[12.5px] text-ink-soft">Next expense</span>
              <span className="text-[13px] font-medium text-ink">
                {finances.upcoming[0].title} · {rm(finances.upcoming[0].amount)}
                <span className="ml-1 text-ink-soft">({finances.upcoming[0].due})</span>
              </span>
            </div>
          </Card>
        </section>

        {/* ── Opportunities ── */}
        <section>
          <SectionTitle action={{ label: 'See all', onClick: () => navigate('/opportunities') }}>
            Opportunities for you
          </SectionTitle>
          {opportunities.slice(0, 2).map((o, i) => (
            <Card key={o.id} className="mb-2.5 p-4" delay={280 + i * 60}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f2e6d4] text-[#8a6a3f]">
                  <SparkIcon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold leading-snug text-ink">{o.name}</p>
                  <p className="mt-0.5 text-[12px] text-ink-soft">{o.organisation}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Pill tone="sand">{o.amount}</Pill>
                    <Pill tone="sage">by {o.deadline}</Pill>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </section>
      </div>
    </div>
  )
}
