import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Page, Card, Pill, ProgressBar, SectionTitle } from '../components'
import { PlantGauge, LeafDivider } from '../illustrations'
import { BellIcon, SettingsIcon, ChevronRight, SparkIcon, MicIcon } from '../icons'
import { goals } from '../data'
import { useApp } from '../app-context'

export default function Profile() {
  const navigate = useNavigate()
  const { userName, setUserName, assistantName } = useApp()
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState(userName)
  const bloomed = goals.filter((g) => g.progress === 100).length

  const rows = [
    { to: '/opportunities', icon: <SparkIcon size={19} />, label: 'Opportunities & assistance', detail: 'Scholarships matched to you' },
    { to: '/notifications', icon: <BellIcon size={19} />, label: 'Notifications', detail: 'Reminders and gentle nudges' },
    { to: '/assistant', icon: <MicIcon size={19} />, label: 'Voice assistant', detail: `${assistantName} is ready to listen` },
    { to: '/settings', icon: <SettingsIcon size={19} />, label: 'Settings', detail: 'Preferences and about' },
  ]

  return (
    <Page className="animate-fade pb-6">
      {/* identity */}
      <div className="mt-2 flex flex-col items-center pt-3 text-center">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-sage-soft shadow-card">
            <PlantGauge stage={3} className="h-14 w-14" />
          </div>
          <span className="absolute -bottom-1 rounded-full bg-leaf px-2.5 py-0.5 text-[10.5px] font-semibold text-cream shadow-card">
            Growing
          </span>
        </div>
        {editing ? (
          <form
            className="mt-3 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              setUserName(draftName.trim() || userName)
              setEditing(false)
            }}
          >
            <input
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="w-40 rounded-lg border border-line bg-card px-3 py-1.5 text-center text-[15px] font-semibold focus:border-leaf focus:outline-none"
            />
            <button type="submit" className="rounded-lg bg-leaf px-3 py-1.5 text-[12.5px] font-semibold text-cream">
              Save
            </button>
          </form>
        ) : (
          <button onClick={() => { setDraftName(userName); setEditing(true) }} className="mt-3">
            <h1 className="font-journal text-[22px] font-semibold text-ink">{userName}</h1>
            <p className="mt-0.5 text-[12px] text-ink-soft">Tap to rename yourself</p>
          </button>
        )}
        <LeafDivider className="mt-3 w-36 opacity-70" />
      </div>

      {/* growth summary */}
      <section className="mt-5">
        <SectionTitle>Your garden of goals</SectionTitle>
        <Card className="p-4" delay={60}>
          <div className="flex items-center justify-around text-center">
            <div>
              <p className="text-[22px] font-semibold text-ink">{bloomed}</p>
              <p className="text-[11.5px] text-ink-soft">Bloomed</p>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <p className="text-[22px] font-semibold text-ink">{goals.length - bloomed}</p>
              <p className="text-[11.5px] text-ink-soft">Growing</p>
            </div>
            <div className="h-8 w-px bg-line" />
            <div>
              <p className="text-[22px] font-semibold text-ink">3</p>
              <p className="text-[11.5px] text-ink-soft">Seeds kept</p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {goals.map((g) => (
              <div key={g.id} className="flex items-center gap-3">
                <PlantGauge stage={g.stage} className="h-9 w-9 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{g.title}</p>
                  <ProgressBar value={g.progress} tone={g.progress === 100 ? 'leaf' : 'sand'} className="mt-1 h-1.5" />
                </div>
                <Pill tone={g.progress === 100 ? 'ok' : 'sage'}>{g.progress === 100 ? 'Bloomed' : `${g.progress}%`}</Pill>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11.5px] italic text-ink-soft">
            Growth here mirrors real progress — no points, no levels, just your life taking root.
          </p>
        </Card>
      </section>

      {/* links */}
      <section className="mt-6">
        <SectionTitle>Explore</SectionTitle>
        <Card className="divide-y divide-line/70 px-4" delay={100}>
          {rows.map((r) => (
            <Link key={r.to} to={r.to} className="flex items-center gap-3.5 py-3.5 transition-opacity hover:opacity-80">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-soft text-leaf">
                {r.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium text-ink">{r.label}</p>
                <p className="truncate text-[12px] text-ink-soft">{r.detail}</p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-ink-soft" />
            </Link>
          ))}
        </Card>
      </section>

      <button
        onClick={() => navigate('/welcome')}
        className="mt-6 w-full rounded-xl border border-line bg-card py-3 text-[14px] font-medium text-ink-soft shadow-card transition-colors hover:text-alert"
      >
        Close journal (back to welcome)
      </button>
    </Page>
  )
}
