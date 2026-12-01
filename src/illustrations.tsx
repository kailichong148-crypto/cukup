// Hand-drawn style botanical illustrations as inline SVGs.
// Soft strokes, muted palette, gently animated where appropriate.

export function SproutToFlower({ className = '' }: { className?: string }) {
  // Open notebook with plants growing across its pages: sprout → plant → flower
  return (
    <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
      {/* notebook */}
      <path d="M28 96 C28 88 34 84 44 84 L276 84 C286 84 292 88 292 96 L292 148 C292 156 286 160 276 160 L44 160 C34 160 28 156 28 148 Z"
        fill="#FFFCF5" stroke="#30372F" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M160 84 L160 160" stroke="#E4DFD2" strokeWidth="2" />
      {/* spiral binding */}
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${52 + i * 27} 84 c 3 -8 8 -8 11 0`} stroke="#8FAF8A" strokeWidth="2" strokeLinecap="round" />
      ))}
      {/* stage 1: seed + sprout */}
      <ellipse cx="80" cy="146" rx="7" ry="5" fill="#D9B892" />
      <path d="M80 141 C80 134 78 130 74 126" stroke="#5B7A5B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M74 126 c -5 -2 -8 -6 -9 -11 6 1 9 4 9 11z" fill="#8FAF8A" />
      <path d="M79 133 c 4 -3 5 -7 4 -12 -4 3 -6 7 -4 12z" fill="#DCE6D8" stroke="#5B7A5B" strokeWidth="1.4" />
      {/* stage 2: growing plant */}
      <path d="M190 148 C189 136 190 122 186 108" stroke="#5B7A5B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M188 132 c -9 -3 -14 -9 -16 -18 9 1 14 8 16 18z" fill="#8FAF8A" />
      <path d="M188 120 c 8 -4 12 -10 13 -19 -9 2 -12 9 -13 19z" fill="#8FAF8A" />
      <path d="M187 112 c -6 -2 -9 -6 -10 -12 6 0 9 4 10 12z" fill="#DCE6D8" stroke="#5B7A5B" strokeWidth="1.3" />
      <ellipse cx="188" cy="150" rx="10" ry="4" fill="#E7E1D3" />
      {/* stage 3: flowering plant */}
      <path d="M262 148 C260 132 262 112 256 92" stroke="#5B7A5B" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M260 130 c -10 -3 -16 -10 -18 -20 10 1 16 9 18 20z" fill="#8FAF8A" />
      <path d="M259 114 c 9 -5 13 -12 14 -22 -10 3 -13 11 -14 22z" fill="#8FAF8A" />
      {/* flower */}
      {Array.from({ length: 5 }).map((_, i) => {
        const a = (i * 72 * Math.PI) / 180
        const cx = 256 + Math.cos(a) * 9
        const cy = 86 + Math.sin(a) * 9
        return <ellipse key={i} cx={cx} cy={cy} rx="6.5" ry="5" fill="#D9B892" opacity="0.9"
          transform={`rotate(${i * 72} ${cx} ${cy})`} />
      })}
      <circle cx="256" cy="86" r="4" fill="#30372F" opacity="0.75" />
      <ellipse cx="261" cy="150" rx="10" ry="4" fill="#E7E1D3" />
      {/* ground dashes */}
      {[70, 186, 258].map((x, i) => (
        <path key={i} d={`M${x - 16} 156 h ${i === 1 ? 32 : 36}`} stroke="#D9B892" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1 7" />
      ))}
    </svg>
  )
}

export function LandscapeHeader({ className = '' }: { className?: string }) {
  // Soft hills, sun and leaves — a quiet horizon for the dashboard header
  return (
    <svg viewBox="0 0 400 120" fill="none" className={className} aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <circle cx="322" cy="34" r="20" fill="#E7E1D3" />
      <circle cx="322" cy="34" r="26" fill="#E7E1D3" opacity="0.35" />
      <path d="M-10 96 C60 60 120 78 180 88 C260 100 330 66 410 84 L410 121 L-10 121 Z" fill="#DCE6D8" />
      <path d="M-10 108 C80 84 180 108 260 100 C330 94 370 102 410 100 L410 121 L-10 121 Z" fill="#8FAF8A" opacity="0.55" />
      {/* tree */}
      <path d="M64 92 C63 80 64 68 62 56" stroke="#4A664A" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="60" cy="48" rx="16" ry="13" fill="#5B7A5B" opacity="0.85" />
      <ellipse cx="72" cy="56" rx="11" ry="9" fill="#8FAF8A" opacity="0.8" />
      {/* leaves near left */}
      <path d="M20 96 C22 84 28 76 38 70 C36 82 30 90 20 96z" fill="#8FAF8A" />
      <path d="M34 98 C38 90 44 86 52 84 C50 92 43 97 34 98z" fill="#5B7A5B" opacity="0.7" />
      {/* birds */}
      <path d="M120 40 c 4 -4 8 -4 11 0 M131 40 c 4 -4 8 -4 11 0" stroke="#777C73" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M160 26 c 3 -3 6 -3 9 0 M169 26 c 3 -3 6 -3 9 0" stroke="#777C73" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function LeafDivider({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 14" fill="none" className={className} aria-hidden="true">
      <path d="M4 7 H 82" stroke="#C9C2B0" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M118 7 H 196" stroke="#C9C2B0" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M100 3 C96 5 94 8 94 11 C98 10 101 7 100 3z" fill="#8FAF8A" />
      <path d="M100 3 C104 5 106 8 106 11 C102 10 99 7 100 3z" fill="#5B7A5B" opacity="0.7" />
    </svg>
  )
}

export function PlantGauge({ stage, className = '' }: { stage: number; className?: string }) {
  // stage 0 seed, 1 sprout, 2 growing, 3 flower — used for goals
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <ellipse cx="24" cy="40" rx="9" ry="3" fill="#E7E1D3" />
      {stage === 0 && <ellipse cx="24" cy="37" rx="5" ry="4" fill="#D9B892" />}
      {stage >= 0 && <path d="M24 36 C24 30 24 26 24 22" stroke="#5B7A5B" strokeWidth="2.4" strokeLinecap="round" opacity={stage === 0 ? 0.25 : 1} />}
      {stage >= 1 && (
        <path d="M24 28 c -6 -1 -9 -5 -10 -11 6 0 9 4 10 11z" fill="#8FAF8A" />
      )}
      {stage >= 2 && (
        <path d="M24 22 c 6 -2 8 -6 9 -12 -7 1 -9 5 -9 12z" fill="#8FAF8A" />
      )}
      {stage >= 3 && (
        <g>
          {Array.from({ length: 5 }).map((_, i) => {
            const a = (i * 72 * Math.PI) / 180
            const cx = 24 + Math.cos(a) * 6
            const cy = 14 + Math.sin(a) * 6
            return <ellipse key={i} cx={cx} cy={cy} rx="4.5" ry="3.5" fill="#D9B892" transform={`rotate(${i * 72} ${cx} ${cy})`} />
          })}
          <circle cx="24" cy="14" r="2.5" fill="#30372F" opacity="0.7" />
        </g>
      )}
    </svg>
  )
}

export function WaveLeaf({ className = '' }: { className?: string }) {
  // A single flowing leaf-line used in the voice waveform
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 14 C7 6 13 6 12 12 C11 17 6 18 4 14z" fill="#8FAF8A" opacity="0.9" />
      <path d="M12 14 C16 12 19 9 20 5 C15 6 12 9 12 14z" fill="#5B7A5B" opacity="0.75" />
    </svg>
  )
}
