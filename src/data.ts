// ── Demo data layer ─────────────────────────────────────────────
// All data here is realistic demo content in RM (Malaysian Ringgit).
// Replace with real API calls when backend integration is available.

export interface Activity {
  id: string
  time: string
  title: string
  category: 'academic' | 'financial' | 'personal' | 'health'
}

export interface PlannerEvent {
  id: string
  date: string // ISO
  time: string
  title: string
  category: 'academic' | 'financial' | 'personal' | 'health'
  done: boolean
}

export interface Opportunity {
  id: string
  name: string
  organisation: string
  type: 'scholarship' | 'grant' | 'assistance' | 'sponsorship'
  eligibility: string
  deadline: string
  amount: string
  relevance: string
}

export const user = {
  name: 'Kai Li',
  assistantName: 'Sara',
  // plant growth stage 0..3 (seed → sprout → growing → flowering)
  growthStage: 2,
  level: 3,
  xp: 320,
  xpNext: 500,
  completedGoals: 4,
  activeGoals: 3,
}

export const weeklyQuests = [
  { id: 'q1', label: 'Complete 5 tasks', xp: 50, done: true },
  { id: 'q2', label: 'Track expenses for 7 days', xp: 80, done: false },
  { id: 'q3', label: 'Maintain sleep ≥ 7h (3 days)', xp: 80, done: false },
]

export const todayActivities: Activity[] = [
  { id: 'a1', time: '09:00', title: 'Data Structures lecture', category: 'academic' },
  { id: 'a2', time: '13:30', title: 'Pay monthly rent — RM450', category: 'financial' },
  { id: 'a3', time: '17:00', title: 'Evening walk at the park', category: 'health' },
  { id: 'a4', time: '20:30', title: 'Revise for quiz (Ch. 4–6)', category: 'academic' },
]

export const upcomingEvents = [
  { id: 'e1', day: 'Tomorrow', title: 'Assignment 2 deadline', detail: 'Programming · 11:59 PM', category: 'academic' as const },
  { id: 'e2', day: 'Wed, 3 Dec', title: 'PTPTN instalment', detail: 'RM180 auto-deduction', category: 'financial' as const },
  { id: 'e3', day: 'Fri, 5 Dec', title: 'Dentist appointment', detail: '10:30 AM · Klinik Pergigian', category: 'health' as const },
  { id: 'e4', day: 'Mon, 8 Dec', title: 'Study group', detail: 'Library · 8:00 PM', category: 'personal' as const },
]

export const finances = {
  balance: 1284.5,
  monthlyBudget: 1500,
  spentThisMonth: 921.3,
  savings: { current: 640, target: 2000, label: 'Exchange programme fund' },
  upcoming: [
    { id: 'u1', title: 'Rent — December', amount: 450, due: 'Dec 1', status: 'due' as const },
    { id: 'u2', title: 'PTPTN instalment', amount: 180, due: 'Dec 3', status: 'upcoming' as const },
    { id: 'u3', title: 'Phone bill', amount: 45, due: 'Dec 10', status: 'upcoming' as const },
    { id: 'u4', title: 'Bus pass', amount: 60, due: 'Dec 15', status: 'upcoming' as const },
  ],
  commitments: [
    { id: 'c1', label: 'Rent & utilities', amount: 520, monthly: true },
    { id: 'c2', label: 'PTPTN repayment', amount: 180, monthly: true },
    { id: 'c3', label: 'Family support', amount: 150, monthly: true },
  ],
  shortfall: null as number | null, // projected shortfall for the month
}

export const spendingByWeek = [
  { week: 'Wk 1', food: 118, transport: 42, study: 55, other: 30 },
  { week: 'Wk 2', food: 132, transport: 38, study: 20, other: 45 },
  { week: 'Wk 3', food: 96, transport: 51, study: 35, other: 22 },
  { week: 'Wk 4', food: 110, transport: 33, study: 15, other: 38 },
]

// category share of this month's spending (for the donut chart)
export const spendingShare = [
  { label: 'Food', pct: 35, color: '#5B7A5B' },
  { label: 'Transport', pct: 20, color: '#8FAF8A' },
  { label: 'Study', pct: 15, color: '#D9B892' },
  { label: 'Others', pct: 30, color: '#C8A36B' },
]

// daily spending for the trend line (day of month, RM)
export const spendingTrend = [
  12, 25, 8, 0, 18, 32, 14, 9, 21, 40, 16, 11, 0, 28, 35, 12, 19, 44, 22, 10, 31, 15, 8, 26, 38, 14, 20, 47, 18, 9,
]

export const opportunities: Opportunity[] = [
  {
    id: 'o1',
    name: 'JPA Global Scholarship (Exchange Track)',
    organisation: 'Jabatan Perkhidmatan Awam',
    type: 'scholarship',
    eligibility: 'CGPA ≥ 3.5 · Malaysian citizen · Undergraduate year 2+',
    deadline: '15 Dec 2026',
    amount: 'Up to RM15,000 / semester',
    relevance: 'You mentioned an overseas exchange. Your CGPA of 3.62 meets the requirement.',
  },
  {
    id: 'o2',
    name: 'Student Mobility Grant',
    organisation: 'Ministry of Higher Education',
    type: 'grant',
    eligibility: 'Accepted into a partner university programme',
    deadline: '10 Jan 2027',
    amount: 'RM8,000 one-off',
    relevance: 'Covers almost exactly the RM8,000 gap for your exchange plan.',
  },
  {
    id: 'o3',
    name: 'BSH — Bantuan Sara Hidup',
    organisation: 'Government of Malaysia',
    type: 'assistance',
    eligibility: 'Household income < RM4,000 · Full-time student',
    deadline: 'Rolling',
    amount: 'RM300 / month',
    relevance: 'Based on your monthly budget profile, this could ease living costs.',
  },
  {
    id: 'o4',
    name: 'Yayasan Bank Rakyat Sponsorship',
    organisation: 'Bank Rakyat Foundation',
    type: 'sponsorship',
    eligibility: 'CGPA ≥ 3.0 · Active in co-curricular activities',
    deadline: '31 Jan 2027',
    amount: 'RM12,000 / year',
    relevance: 'Your society leadership role strengthens your application.',
  },
  {
    id: 'o5',
    name: 'K scholarships — "Kolej Yayasan UEM" Need-based Fund',
    organisation: 'Yayasan UEM',
    type: 'assistance',
    eligibility: 'Demonstrated financial need · Essay required',
    deadline: '20 Dec 2026',
    amount: 'RM5,000 / semester',
    relevance: 'No minimum CGPA — essay-driven, good fit given your journal entries.',
  },
]

export const weeklyProgress = {
  tasksDone: 9,
  tasksTotal: 12,
  goalsOnTrack: 3,
  reflection: 'A steady week — you stayed on top of classes and kept spending under budget.',
}

export const goals = [
  { id: 'g1', title: 'Exchange programme fund', stage: 2, progress: 32 },
  { id: 'g2', title: 'Finish Data Structures project', stage: 1, progress: 60 },
  { id: 'g3', title: 'Run 5 km without stopping', stage: 3, progress: 100 },
]

export const notifications = [
  { id: 'n1', title: 'Rent reminder', body: 'December rent (RM450) is due today.', time: '8:00 AM', unread: true },
  { id: 'n2', title: 'New opportunity', body: 'Student Mobility Grant matches your exchange goal.', time: 'Yesterday', unread: true },
  { id: 'n3', title: 'Assignment due', body: 'Programming Assignment 2 closes tomorrow at 11:59 PM.', time: 'Yesterday', unread: false },
  { id: 'n4', title: 'Weekly summary ready', body: 'Your spending stayed under budget this week.', time: 'Sun', unread: false },
]

export const chatReplies = {
  greeting: [
    'Good morning. How are you feeling about today?',
    'Hello. Your day looks quite manageable — shall we go through it?',
    'Hi there. I found one new opportunity you might like.',
  ],
  listening: 'I’m listening…',
  thinking: 'Let me think about that…',
}
