import { useNavigate } from 'react-router-dom'
import { Button } from '../components'
import { SproutToFlower, LeafDivider } from '../illustrations'
import { useApp } from '../app-context'

function SproutLogo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden="true">
      <path d="M32 36 C32 30 32 26 32 22" stroke="#5B7A5B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M32 26 c -8 -2 -12 -7 -13 -15 8 1 12 6 13 15z" fill="#8FAF8A" />
      <path d="M32 22 c 8 -3 12 -8 13 -16 -8 2 -12 7 -13 16z" fill="#5B7A5B" />
      <ellipse cx="32" cy="37" rx="9" ry="2.5" fill="#D9B892" opacity="0.6" />
    </svg>
  )
}

export default function Welcome() {
  const navigate = useNavigate()
  const { setOnboarded } = useApp()

  const start = () => {
    setOnboarded(true)
    navigate('/', { replace: true })
  }

  return (
    <div className="paper-texture flex min-h-dvh flex-col items-center px-6 pb-10 pt-16">
      <SproutLogo className="h-10 w-16" />

      <h1 className="font-journal mt-3 text-[34px] font-semibold tracking-wide text-ink">LifeBalance</h1>
      <p className="mt-1.5 text-[13px] font-medium tracking-[0.18em] text-ink-soft">PLAN · TRACK · GROW</p>

      <div className="mt-10 w-full max-w-sm animate-rise">
        <SproutToFlower className="w-full drop-shadow-sm" />
      </div>

      <LeafDivider className="mt-8 w-44 opacity-80" />

      <div className="mt-auto w-full max-w-sm pt-10">
        <Button onClick={start} className="w-full py-3.5">
          Get Started <span aria-hidden>→</span>
        </Button>
        <button
          onClick={() => navigate('/login')}
          className="mt-4 w-full py-2 text-center text-[13.5px] font-medium text-ink-soft transition-colors hover:text-ink"
        >
          I already have an account
        </button>
        <p className="mt-3 text-center text-[11px] text-ink-soft/70">
          Demo build · your data stays on this device
        </p>
      </div>
      <style>{`button.w-full.flex.items-center.justify-center.gap-2 span[aria-hidden]{margin-left:2px}`}</style>
    </div>
  )
}
