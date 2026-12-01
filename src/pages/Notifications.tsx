import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Page, Card, Pill } from '../components'
import { ChevronLeft, BellIcon, SparkIcon, BookIcon, WalletIcon } from '../icons'
import { notifications as initial } from '../data'

const iconFor = (title: string) => {
  if (title.toLowerCase().includes('opportunit')) return <SparkIcon size={18} />
  if (title.toLowerCase().includes('assignment')) return <BookIcon size={18} />
  if (title.toLowerCase().includes('rent') || title.toLowerCase().includes('summary'))
    return <WalletIcon size={18} />
  return <BellIcon size={18} />
}

export default function Notifications() {
  const [items, setItems] = useState(initial)
  const unread = items.filter((n) => n.unread).length

  const open = (id: string) =>
    setItems((ns) => ns.map((n) => (n.id === id ? { ...n, unread: false } : n)))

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
        <h1 className="font-journal text-[22px] font-semibold text-ink">Notifications</h1>
        {unread > 0 && <Pill tone="warn" className="ml-auto">{unread} new</Pill>}
      </div>

      <div className="mt-4 space-y-2.5">
        {items.map((n, i) => (
          <Card
            key={n.id}
            className={`flex items-start gap-3.5 p-4 ${n.unread ? 'ring-1 ring-sage/50' : 'opacity-85'}`}
            delay={i * 50}
          >
            <button onClick={() => open(n.id)} className="flex min-w-0 flex-1 items-start gap-3.5 text-left">
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  n.unread ? 'bg-sage-soft text-leaf' : 'bg-beige/70 text-ink-soft'
                }`}
              >
                {iconFor(n.title)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className={`text-[14px] ${n.unread ? 'font-semibold text-ink' : 'font-medium text-ink'}`}>
                    {n.title}
                  </p>
                  <span className="shrink-0 text-[11px] text-ink-soft">{n.time}</span>
                </div>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-soft">{n.body}</p>
              </div>
              {n.unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-leaf" />}
            </button>
          </Card>
        ))}
      </div>

      {unread > 0 && (
        <button
          onClick={() => setItems((ns) => ns.map((n) => ({ ...n, unread: false })))}
          className="mt-4 w-full rounded-xl bg-card py-3 text-[13.5px] font-semibold text-leaf shadow-card transition-colors hover:text-leaf-deep"
        >
          Mark all as read
        </button>
      )}
    </Page>
  )
}
