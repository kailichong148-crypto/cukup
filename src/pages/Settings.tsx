import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Card, SectionTitle } from '../components'
import { ChevronLeft } from '../icons'
import { useApp } from '../app-context'

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
        on ? 'bg-leaf' : 'bg-beige'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-card shadow transition-all duration-200 ${
          on ? 'left-[22px]' : 'left-0.5'
        }`}
      />
    </button>
  )
}

export default function Settings() {
  const { assistantName, setAssistantName, userName, setUserName } = useApp()
  const [reminders, setReminders] = useState(true)
  const [weeklyDigest, setWeeklyDigest] = useState(true)
  const [opportunityAlerts, setOpportunityAlerts] = useState(true)

  return (
    <Page className="animate-fade pb-6">
      <div className="mt-2 flex items-center gap-3">
        <Link
          to="/profile"
          aria-label="Back"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-ink-soft shadow-card transition-transform active:scale-95"
        >
          <ChevronLeft size={16} />
        </Link>
        <h1 className="font-journal text-[22px] font-semibold text-ink">Settings</h1>
      </div>

      <section className="mt-5">
        <SectionTitle>Your journal</SectionTitle>
        <Card className="px-4" delay={40}>
          <label className="block py-3.5">
            <span className="mb-1.5 block text-[12.5px] text-ink-soft">Your name</span>
            <input
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full rounded-xl border border-line bg-cream/60 px-3.5 py-2.5 text-[14.5px] text-ink focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20"
            />
          </label>
          <div className="border-t border-line/70 py-3.5">
            <span className="mb-1.5 block text-[12.5px] text-ink-soft">
              Assistant name <span className="italic">(how you’d like to be called)</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {['Sara', 'Ayla', 'Reef', 'Nadi'].map((n) => (
                <button
                  key={n}
                  onClick={() => setAssistantName(n)}
                  className={`rounded-full px-4 py-2 text-[13px] font-medium transition-all ${
                    assistantName === n
                      ? 'bg-leaf text-cream shadow-card'
                      : 'bg-beige/70 text-ink-soft hover:text-ink'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <input
              value={assistantName}
              onChange={(e) => setAssistantName(e.target.value)}
              placeholder="Or type your own…"
              className="mt-2.5 w-full rounded-xl border border-line bg-cream/60 px-3.5 py-2.5 text-[14.5px] text-ink focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20"
            />
          </div>
        </Card>
      </section>

      <section className="mt-6">
        <SectionTitle>Gentle nudges</SectionTitle>
        <Card className="divide-y divide-line/70 px-4" delay={80}>
          <div className="flex items-center justify-between py-3.5">
            <div>
              <p className="text-[14px] font-medium text-ink">Daily reminders</p>
              <p className="text-[12px] text-ink-soft">A quiet morning note about today</p>
            </div>
            <Toggle on={reminders} onChange={setReminders} />
          </div>
          <div className="flex items-center justify-between py-3.5">
            <div>
              <p className="text-[14px] font-medium text-ink">Weekly summary</p>
              <p className="text-[12px] text-ink-soft">Sunday reflections on your week</p>
            </div>
            <Toggle on={weeklyDigest} onChange={setWeeklyDigest} />
          </div>
          <div className="flex items-center justify-between py-3.5">
            <div>
              <p className="text-[14px] font-medium text-ink">Opportunity alerts</p>
              <p className="text-[12px] text-ink-soft">When something fits your goals</p>
            </div>
            <Toggle on={opportunityAlerts} onChange={setOpportunityAlerts} />
          </div>
        </Card>
      </section>

      <section className="mt-6">
        <SectionTitle>About</SectionTitle>
        <Card className="p-4" delay={120}>
          <p className="text-[14px] font-semibold text-ink">Lifebook</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
            A demo build (v0.1.0). Your data stays on this device. Voice replies, sign-in and
            opportunity matching are demo features — the interfaces are ready for backend and AI
            integration.
          </p>
        </Card>
      </section>
    </Page>
  )
}
