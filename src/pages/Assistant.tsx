import { useEffect, useRef, useState } from 'react'
import { MicIcon, CloseIcon } from '../icons'
import { WaveLeaf, LeafDivider } from '../illustrations'
import { useApp } from '../app-context'

type Phase = 'idle' | 'listening' | 'thinking' | 'replying'

interface Message {
  id: number
  from: 'user' | 'assistant'
  text: string
}

// ── Demo response engine ────────────────────────────────────────
// A real assistant (speech-to-text, LLM, TTS) plugs in behind this
// same interface later. For now it matches a few keywords so the
// full flow can be experienced end to end.
function demoReply(input: string): string {
  const t = input.toLowerCase()
  if (t.includes('money') || t.includes('spend') || t.includes('budget') || t.includes('balance'))
    return 'You have RM1,284.50 left this month, and you are still under budget. Your next expense is rent — RM450, due today. Would you like me to look at your spending by week?'
  if (t.includes('rent'))
    return 'Your December rent of RM450 is due today. After paying it, you will still have about RM834 left — comfortably within your plan.'
  if (t.includes('exchange') || t.includes('overseas'))
    return 'I found two options for your exchange goal. The Student Mobility Grant covers RM8,000 — almost exactly your gap — and applications close on 10 January. Shall I open the Opportunities page for you?'
  if (t.includes('assignment') || t.includes('deadline') || t.includes('due'))
    return 'Your Programming Assignment 2 is due tomorrow at 11:59 PM. You have planned revision for tonight at 8:30 PM — a calm hour should be enough.'
  if (t.includes('today') || t.includes('plan'))
    return 'Today holds four things: your lecture at nine, rent at half past one, a walk in the evening, and revision before bed. Nothing urgent beyond the rent.'
  if (t.includes('hello') || t.includes('hi') || t.includes('hey'))
    return 'Hello. It is good to hear from you. What shall we look at together — your day, your finances, or something else?'
  return 'I hear you. I am still learning in this demo build, but soon I will be able to plan, remind and search opportunities with you. Try asking about your balance, your deadlines, or your exchange fund.'
}

// ── Organic waveform ────────────────────────────────────────────
// Gently moving leaf-like bars; amplitude driven by phase.
function Waveform({ phase }: { phase: Phase }) {
  const bars = 28
  const active = phase === 'listening' || phase === 'replying'
  const amp = phase === 'listening' ? 1 : phase === 'replying' ? 0.8 : phase === 'thinking' ? 0.35 : 0.12
  return (
    <div className="flex h-28 items-center justify-center gap-[3px]">
      {Array.from({ length: bars }).map((_, i) => {
        const centre = Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2)
        const h = (14 + (1 - centre) * 62) * amp
        return (
          <span
            key={i}
            className="w-[4px] origin-center rounded-full"
            style={{
              height: `${h}px`,
              background: i % 3 === 0 ? '#5B7A5B' : i % 3 === 1 ? '#8FAF8A' : '#D9B892',
              opacity: 0.35 + (1 - centre) * 0.65,
              animation: active
                ? `flow ${1.6 + (i % 5) * 0.22}s ease-in-out ${i * 0.04}s infinite`
                : phase === 'thinking'
                  ? `flow 2.6s ease-in-out ${i * 0.07}s infinite`
                  : undefined,
              transition: 'height 0.4s ease',
            }}
          />
        )
      })}
    </div>
  )
}

export default function Assistant() {
  const { assistantName } = useApp()
  const [phase, setPhase] = useState<Phase>('idle')
  const [messages, setMessages] = useState<Message[]>([])
  const [liveText, setLiveText] = useState('')
  const [typed, setTyped] = useState('')
  const nextId = useRef(1)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, liveText, typed])

  // Full voice-conversation loop: listen → think → reply.
  // Speech recognition / TTS integrate here when the backend is ready.
  const startConversation = () => {
    if (phase !== 'idle') return
    setPhase('listening')
    setLiveText('I’m listening…')
    timers.current.push(
      setTimeout(() => {
        const heard = pickHeard()
        setLiveText(heard)
        timers.current.push(
          setTimeout(() => {
            setPhase('thinking')
            setMessages((m) => [...m, { id: nextId.current++, from: 'user', text: heard }])
            setLiveText('')
            timers.current.push(
              setTimeout(() => {
                setPhase('replying')
                const reply = demoReply(heard)
                // gentle typewriter reply
                let i = 0
                const step = () => {
                  i += 2
                  setTyped(reply.slice(0, i))
                  if (i < reply.length) timers.current.push(setTimeout(step, 24))
                  else
                    timers.current.push(
                      setTimeout(() => {
                        setMessages((m) => [...m, { id: nextId.current++, from: 'assistant', text: reply }])
                        setTyped('')
                        setPhase('idle')
                      }, 500),
                    )
                }
                step()
              }, 1600),
            )
          }, 900),
        )
      }, 2200),
    )
  }

  const pickHeard = () => {
    const samples = [
      'How is my balance this month?',
      'What is due today?',
      'Can I afford an overseas exchange?',
      'When is my assignment deadline?',
    ]
    return samples[Math.floor(Math.random() * samples.length)]
  }

  const reset = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPhase('idle')
    setMessages([])
    setLiveText('')
    setTyped('')
  }

  const statusText =
    phase === 'listening' ? 'Listening…' : phase === 'thinking' ? 'Thinking…' : phase === 'replying' ? 'Speaking…' : null

  return (
    <div className="paper-texture flex min-h-dvh flex-col">
      {/* header */}
      <div className="mx-auto flex w-full max-w-md items-center justify-between px-5 pt-6">
        <div>
          <h1 className="font-journal text-[22px] font-semibold text-ink">{assistantName}</h1>
          <p className="text-[12px] text-ink-soft">Your calm companion · demo voice</p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={reset}
            aria-label="Clear conversation"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-ink-soft shadow-card transition-transform active:scale-95"
          >
            <CloseIcon size={16} />
          </button>
        )}
      </div>

      {/* waveform hero */}
      <div className="relative mt-4 flex flex-col items-center px-6">
        <div
          className={`pointer-events-none absolute top-1/2 h-44 w-44 -translate-y-1/2 rounded-full transition-all duration-700 ${
            phase === 'idle' ? 'bg-sage/10 scale-90' : 'bg-sage/20 scale-110 animate-breathe'
          }`}
        />
        <div className="relative w-full max-w-sm">
          <WaveLeaf className="mx-auto mb-1 h-7 w-7 opacity-80" />
          <Waveform phase={phase} />
          <p className="mt-1 h-5 text-center text-[13px] font-medium text-ink-soft">
            {statusText ?? liveText}
          </p>
        </div>
      </div>

      {/* transcript */}
      <div className="mx-auto w-full max-w-md flex-1 overflow-y-auto px-5 pt-2">
        {messages.length === 0 && phase === 'idle' && (
          <div className="mt-6 text-center">
            <LeafDivider className="mx-auto w-40 opacity-70" />
            <p className="mt-3 text-[13.5px] italic leading-relaxed text-ink-soft">
              Tap the microphone and simply speak —<br />
              ask about your day, your money, or your dreams.
            </p>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`mt-3 flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed shadow-card animate-rise ${
                m.from === 'user'
                  ? 'rounded-br-md bg-leaf text-cream'
                  : 'rounded-bl-md bg-card text-ink'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {phase === 'replying' && typed && (
          <div className="mt-3 flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-card px-4 py-2.5 text-[14px] leading-relaxed shadow-card">
              {typed}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* mic */}
      <div className="pb-safe pt-2">
        <div className="flex flex-col items-center pb-2">
          <button
            onClick={startConversation}
            disabled={phase !== 'idle'}
            aria-label={phase === 'idle' ? 'Start voice conversation' : 'Voice conversation in progress'}
            className={`relative flex h-[68px] w-[68px] items-center justify-center rounded-full shadow-lift transition-all duration-300 active:scale-95 disabled:active:scale-100 ${
              phase === 'idle' ? 'bg-leaf' : 'bg-sage'
            } ${phase !== 'idle' ? 'animate-breathe' : ''}`}
          >
            {phase === 'idle' && (
              <span className="absolute inset-0 animate-breathe rounded-full bg-leaf/20" aria-hidden="true" />
            )}
            <MicIcon size={28} className="relative text-cream" />
          </button>
          <p className="mt-2 text-[11.5px] text-ink-soft">
            {phase === 'idle' ? 'Tap to talk' : statusText}
          </p>
        </div>
      </div>
    </div>
  )
}
