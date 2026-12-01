import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Card, categoryMeta, Page } from '../components'
import { CheckIcon, ChevronLeft, ChevronRight, PlusIcon } from '../icons'

type View = 'day' | 'week' | 'month'

interface Ev {
  id: string
  date: string
  time: string
  title: string
  category: 'academic' | 'financial' | 'personal' | 'health'
  done: boolean
}

const todayISO = new Date().toISOString().slice(0, 10)
const daysFromNow = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

const initialEvents: Ev[] = [
  { id: 'p1', date: todayISO, time: '09:00', title: 'Data Structures lecture', category: 'academic', done: true },
  { id: 'p2', date: todayISO, time: '13:30', title: 'Pay monthly rent — RM450', category: 'financial', done: false },
  { id: 'p3', date: todayISO, time: '17:00', title: 'Evening walk', category: 'health', done: false },
  { id: 'p4', date: todayISO, time: '20:30', title: 'Revise for quiz (Ch. 4–6)', category: 'academic', done: false },
  { id: 'p5', date: daysFromNow(1), time: '14:00', title: 'Team meeting', category: 'personal', done: false },
  { id: 'p6', date: daysFromNow(1), time: '23:59', title: 'Assignment 2 deadline', category: 'academic', done: false },
  { id: 'p7', date: daysFromNow(2), time: '18:00', title: 'Gym', category: 'health', done: false },
  { id: 'p8', date: daysFromNow(3), time: '00:00', title: 'Project milestone', category: 'personal', done: false },
  { id: 'p9', date: daysFromNow(3), time: '00:00', title: 'PTPTN instalment — RM180', category: 'financial', done: false },
  { id: 'p10', date: daysFromNow(5), time: '10:30', title: 'Dentist appointment', category: 'health', done: false },
  { id: 'p11', date: daysFromNow(10), time: '00:00', title: 'Phone bill — RM45', category: 'financial', done: false },
  { id: 'p12', date: daysFromNow(14), time: '00:00', title: 'Bus pass renewal — RM60', category: 'financial', done: false },
]

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const CATS = ['academic', 'financial', 'personal', 'health'] as const

export default function Planner() {
  const [events, setEvents] = useState<Ev[]>(initialEvents)
  const [view, setView] = useState<View>('week')
  const [cursor, setCursor] = useState(new Date())
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({ title: '', time: '', category: 'personal' as Ev['category'] })

  const toggle = (id: string) =>
    setEvents((es) => es.map((e) => (e.id === id ? { ...e, done: !e.done } : e)))

  const shiftCursor = (dir: 1 | -1) => {
    const d = new Date(cursor)
    if (view === 'day') d.setDate(d.getDate() + dir)
    else if (view === 'week') d.setDate(d.getDate() + dir * 7)
    else d.setMonth(d.getMonth() + dir)
    setCursor(d)
  }

  const iso = (d: Date) => d.toISOString().slice(0, 10)

  const weekStart = useMemo(() => {
    const d = new Date(cursor)
    const day = (d.getDay() + 6) % 7
    d.setDate(d.getDate() - day)
    return d
  }, [cursor])

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart)
      d.setDate(d.getDate() + i)
      return d
    }),
    [weekStart],
  )

  const shown = useMemo(() => {
    if (view === 'day') return events.filter((e) => e.date === iso(cursor)).sort((a, b) => a.time.localeCompare(b.time))
    if (view === 'week') {
      const start = iso(weekStart)
      const end = iso(weekDays[6])
      return events.filter((e) => e.date >= start && e.date <= end).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    }
    const prefix = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`
    return events.filter((e) => e.date.startsWith(prefix)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  }, [events, view, cursor, weekStart, weekDays])

  const headerLabel =
    view === 'day'
      ? `${DAYS[(cursor.getDay() + 6) % 7]}, ${cursor.getDate()} ${MONTHS[cursor.getMonth()].slice(0, 3)}`
      : view === 'week'
        ? `${MONTHS[weekStart.getMonth()].slice(0, 3)} ${weekDays[0].getDate()} – ${MONTHS[weekDays[6].getMonth()].slice(0, 3)} ${weekDays[6].getDate()}`
        : `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`

  const addEvent = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.title.trim()) return
    setEvents((es) => [
      ...es,
      {
        id: `p${Date.now()}`,
        date: iso(cursor),
        time: draft.time || '09:00',
        title: draft.title.trim(),
        category: draft.category,
        done: false,
      },
    ].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)))
    setDraft({ title: '', time: '', category: 'personal' })
    setAdding(false)
  }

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
        <h1 className="font-journal flex-1 text-center text-[22px] font-semibold text-ink">Schedule</h1>
        <span className="h-9 w-9" />
      </div>

      {/* view switcher */}
      <div className="mt-4 flex rounded-xl bg-beige/70 p-1">
        {(['day', 'week', 'month'] as View[]).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`flex-1 rounded-lg py-2 text-[13px] font-semibold capitalize transition-all duration-200 ${
              view === v ? 'bg-leaf text-cream shadow-card' : 'text-ink-soft hover:text-ink'
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      {/* date navigation */}
      <div className="mt-3 flex items-center justify-between">
        <button
          onClick={() => shiftCursor(-1)}
          aria-label="Previous"
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-transform active:scale-95"
        >
          <ChevronLeft size={16} />
        </button>
        <p className="text-[14.5px] font-semibold text-ink">{headerLabel}</p>
        <button
          onClick={() => shiftCursor(1)}
          aria-label="Next"
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-transform active:scale-95"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* timeline */}
      <div className="mt-3 space-y-2.5">
        {shown.length === 0 && (
          <Card className="px-4 py-8 text-center">
            <p className="text-[14px] text-ink-soft">A quiet page — nothing planned here yet.</p>
          </Card>
        )}
        {shown.map((e, i) => {
          const showDate = view !== 'day' && (i === 0 || shown[i - 1].date !== e.date)
          return (
            <div key={e.id}>
              {showDate && (
                <div className="mb-1.5 mt-3 flex items-center gap-2">
                  <span className="w-12 shrink-0 text-right text-[11.5px] font-semibold text-ink-soft">
                    {DAYS[(new Date(e.date + 'T00:00:00').getDay() + 6) % 7]}
                  </span>
                  <span className="text-[11.5px] font-semibold text-ink-soft">
                    {new Date(e.date + 'T00:00:00').getDate()} {MONTHS[new Date(e.date + 'T00:00:00').getMonth()].slice(0, 3)}
                  </span>
                  <span className="h-px flex-1 bg-line" />
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="w-12 shrink-0 text-right text-[11.5px] font-medium text-ink-soft">{view !== 'day' ? '' : ''}{e.time === '00:00' ? '' : view !== 'day' ? '' : e.time}</span>
                <Card className={`flex-1 ${e.done ? 'opacity-75' : ''}`} delay={i * 40}>
                  <div className="flex items-center gap-3 px-4 py-3">
                    <button
                      onClick={() => toggle(e.id)}
                      aria-label={e.done ? 'Mark as not done' : 'Mark as done'}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-200 active:scale-90 ${
                        e.done ? 'border-leaf bg-leaf text-cream' : 'border-line bg-cream hover:border-sage'
                      }`}
                    >
                      {e.done && <CheckIcon size={13} />}
                    </button>
                    <p className={`min-w-0 flex-1 truncate text-[14px] ${e.done ? 'text-ink-soft line-through decoration-sage/60' : 'text-ink'}`}>
                      {e.title}
                    </p>
                    {e.time !== '00:00' && (
                      <span className="shrink-0 text-[12px] font-medium text-ink-soft">{e.time}</span>
                    )}
                    <span className={`h-2 w-2 shrink-0 rounded-full ${categoryMeta[e.category].dot}`} />
                  </div>
                </Card>
              </div>
            </div>
          )
        })}
      </div>

      {/* floating add button */}
      <button
        onClick={() => setAdding(true)}
        aria-label="Add event"
        className="fixed bottom-24 z-30 flex items-center justify-center rounded-full bg-leaf text-cream shadow-lift transition-transform active:scale-95"
        style={{ width: 52, height: 52, left: 'calc(50% + 140px)' }}
      >
        <PlusIcon size={22} />
      </button>

      {/* add sheet */}
      {adding && (
        <div className="fixed inset-0 z-50 flex items-end bg-ink/30 backdrop-blur-[2px]" onClick={() => setAdding(false)}>
          <div
            className="mx-auto w-full max-w-md rounded-t-3xl bg-card p-5 pb-28 animate-rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />
            <h2 className="font-journal text-[18px] font-semibold text-ink">New plan</h2>
            <form onSubmit={addEvent} className="mt-4 space-y-3.5">
              <input
                autoFocus
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="What is it?"
                className="w-full rounded-xl border border-line bg-cream/60 px-4 py-3 text-[14.5px] focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20"
              />
              <input
                type="time"
                value={draft.time}
                onChange={(e) => setDraft({ ...draft, time: e.target.value })}
                className="w-full rounded-xl border border-line bg-cream/60 px-4 py-3 text-[14.5px] focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20"
              />
              <div className="flex flex-wrap gap-2">
                {CATS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setDraft({ ...draft, category: c })}
                    className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium capitalize transition-all ${
                      draft.category === c ? 'bg-leaf text-cream' : 'bg-beige/70 text-ink-soft'
                    }`}
                  >
                    {categoryMeta[c].label}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-leaf py-3 text-[15px] font-semibold text-cream shadow-card transition-transform active:scale-[0.98]"
              >
                Add to schedule
              </button>
            </form>
          </div>
        </div>
      )}
    </Page>
  )
}
