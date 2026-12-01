// Simple outlined icons with consistent 1.6 stroke width
interface IconProps {
  className?: string
  size?: number
}

const base = (size = 22) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none' as const,
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
})

export const HomeIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" />
    <path d="M9.5 20.5v-6h5v6" />
  </svg>
)

export const PlannerIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="4" y="5" width="16" height="15" rx="2.5" />
    <path d="M4 9.5h16M8.5 3.5v3M15.5 3.5v3" />
    <path d="M8 13.5h3M8 16.5h5" />
  </svg>
)

export const InsightsIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M4 19V10M10 19V5M16 19v-6M21 19H3.5" />
  </svg>
)

export const ProfileIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c1.2-3.6 3.8-5 7-5s5.8 1.4 7 5" />
  </svg>
)

export const MicIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="9" y="3.5" width="6" height="11" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9.5 21h5" />
  </svg>
)

export const BellIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 14 6 10Z" />
    <path d="M10 18.5a2 2 0 0 0 4 0" />
  </svg>
)

export const SettingsIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M18 6l-1.6 1.6M7.6 16.4 6 18M18 18l-1.6-1.6M7.6 7.6 6 6" />
  </svg>
)

export const CheckIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M5 12.5 10 17.5 19 7" />
  </svg>
)

export const ChevronRight = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="m9 5 7 7-7 7" />
  </svg>
)

export const ChevronLeft = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="m15 5-7 7 7 7" />
  </svg>
)

export const WalletIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5Z" />
    <path d="M15 12h5v4h-5a2 2 0 0 1 0-4Z" />
  </svg>
)

export const CalendarIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <rect x="4" y="5" width="16" height="15" rx="2.5" />
    <path d="M4 9.5h16M8.5 3.5v3M15.5 3.5v3" />
  </svg>
)

export const SparkIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M12 3.5c.6 3.8 2.2 5.6 6.5 6.5-4.3.9-5.9 2.7-6.5 6.5-.6-3.8-2.2-5.6-6.5-6.5 4.3-.9 5.9-2.7 6.5-6.5Z" />
    <path d="M18.5 15.5c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3Z" />
  </svg>
)

export const BookIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M12 6.5C10.5 5 8.4 4.5 4.5 4.5v14c3.9 0 6 .5 7.5 2 1.5-1.5 3.6-2 7.5-2v-14c-3.9 0-6 .5-7.5 2Z" />
    <path d="M12 6.5v14" />
  </svg>
)

export const CloseIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const SendIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
)

export const PlusIcon = ({ className, size }: IconProps) => (
  <svg {...base(size)} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)
