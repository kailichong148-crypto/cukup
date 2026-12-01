import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Button, Card } from '../components'
import { LeafDivider } from '../illustrations'
import { useApp } from '../app-context'

export default function Login() {
  const navigate = useNavigate()
  const { setOnboarded, setUserName } = useApp()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  // Demo sign-in: no backend yet — this validates locally and proceeds.
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (name.trim()) setUserName(name.trim())
    setOnboarded(true)
    navigate('/', { replace: true })
  }

  return (
    <div className="paper-texture flex min-h-dvh flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-sm">
        <h1 className="font-journal text-center text-2xl font-semibold text-ink">Welcome back</h1>
        <p className="mt-1.5 text-center text-[13.5px] text-ink-soft">Open your journal where you left it.</p>
        <LeafDivider className="mx-auto mt-5 w-40 opacity-80" />

        <Card className="mt-6 p-6">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-[13px] font-medium text-ink">
                Your name <span className="font-normal text-ink-soft">(optional)</span>
              </label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aiman"
                className="w-full rounded-xl border border-line bg-cream/60 px-4 py-3 text-[14.5px] text-ink placeholder:text-ink-soft/60 focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20"
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError('') }}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-line bg-cream/60 px-4 py-3 text-[14.5px] text-ink placeholder:text-ink-soft/60 focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20"
              />
            </div>
            {error && <p className="text-[12.5px] text-alert">{error}</p>}
            <Button type="submit" className="w-full">
              Sign in
            </Button>
            <p className="text-center text-[11.5px] text-ink-soft/80">
              Demo feature — authentication will connect to a backend later.
            </p>
          </form>
        </Card>

        <Link
          to="/welcome"
          className="mt-5 block text-center text-[13.5px] font-medium text-leaf transition-colors hover:text-leaf-deep"
        >
          ← Back to welcome
        </Link>
      </div>
    </div>
  )
}
