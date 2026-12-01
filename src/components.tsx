import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { ChevronRight } from './icons'

// ── Card ────────────────────────────────────────────────────────
export function Card({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setShown(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return (
    <div
      className={`rounded-2xl bg-card shadow-card transition-all duration-500 ${
        shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      } ${className}`}
    >
      {children}
    </div>
  )
}

// ── Section header ──────────────────────────────────────────────
export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div className="mb-3 flex items-baseline justify-between">
      <h2 className="font-journal text-[17px] font-semibold text-ink">{children}</h2>
      {action && (
        <button
          onClick={action.onClick}
          className="flex items-center gap-0.5 text-[13px] font-medium text-leaf transition-colors hover:text-leaf-deep"
        >
          {action.label}
          <ChevronRight size={14} />
        </button>
      )}
    </div>
  )
}

// ── Button ──────────────────────────────────────────────────────
export function Button({
  children,
  onClick,
  variant = 'primary',
  className = '',
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'soft'
  className?: string
  type?: 'button' | 'submit'
}) {
  const styles = {
    primary: 'bg-leaf text-cream hover:bg-leaf-deep shadow-card',
    soft: 'bg-sage-soft text-leaf hover:bg-[#d2dfcc]',
    ghost: 'bg-transparent text-ink-soft hover:text-ink hover:bg-beige/60',
  }[variant]
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[15px] font-semibold transition-all duration-200 active:scale-[0.98] ${styles} ${className}`}
    >
      {children}
    </button>
  )
}

// ── Pill / badge ────────────────────────────────────────────────
export function Pill({
  children,
  tone = 'sage',
  className = '',
}: {
  children: ReactNode
  tone?: 'sage' | 'sand' | 'blue' | 'rose' | 'warn' | 'alert' | 'ok'
  className?: string
}) {
  const tones = {
    sage: 'bg-sage-soft text-leaf',
    sand: 'bg-[#f2e6d4] text-[#8a6a3f]',
    blue: 'bg-[#e3e8f0] text-[#5c6c85]',
    rose: 'bg-[#f0e2e8] text-[#8a5f72]',
    warn: 'bg-[#f3e8d2] text-warn',
    alert: 'bg-[#f2ded9] text-alert',
    ok: 'bg-sage-soft text-ok',
  }[tone]
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${tones} ${className}`}>
      {children}
    </span>
  )
}

// ── Category helpers ────────────────────────────────────────────
export const categoryMeta = {
  academic: { label: 'Academic', dot: 'bg-cat-academic', pill: 'sage' as const },
  financial: { label: 'Financial', dot: 'bg-cat-financial', pill: 'sand' as const },
  personal: { label: 'Personal', dot: 'bg-cat-personal', pill: 'blue' as const },
  health: { label: 'Health', dot: 'bg-cat-health', pill: 'rose' as const },
}

// ── Progress bar ────────────────────────────────────────────────
export function ProgressBar({
  value,
  tone = 'leaf',
  className = '',
}: {
  value: number // 0..100
  tone?: 'leaf' | 'sand' | 'warn' | 'alert'
  className?: string
}) {
  const tones = { leaf: 'bg-leaf', sand: 'bg-sand', warn: 'bg-warn', alert: 'bg-alert' }[tone]
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-beige/70 ${className}`}>
      <div
        className={`h-full rounded-full ${tones} transition-all duration-700 ease-out`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

// ── Page container with top padding for content under app bar ──
export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <main className={`mx-auto w-full max-w-md px-5 pt-4 ${className}`}>{children}</main>
  )
}

// ── RM currency formatter ───────────────────────────────────────
export const rm = (n: number) => `RM${n.toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
