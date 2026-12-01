import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { user as demoUser } from './data'

interface AppState {
  onboarded: boolean
  setOnboarded: (v: boolean) => void
  userName: string
  setUserName: (v: string) => void
  assistantName: string
  setAssistantName: (v: string) => void
}

const AppContext = createContext<AppState | null>(null)

const STORAGE_KEY = 'lifebook-state-v1'

function load(): Partial<AppState> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const saved = load()
  const [onboarded, setOnboarded] = useState<boolean>(saved.onboarded ?? false)
  const [userName, setUserName] = useState<string>(saved.userName ?? demoUser.name)
  const [assistantName, setAssistantName] = useState<string>(saved.assistantName ?? demoUser.assistantName)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ onboarded, userName, assistantName }))
  }, [onboarded, userName, assistantName])

  return (
    <AppContext.Provider
      value={{ onboarded, setOnboarded, userName, setUserName, assistantName, setAssistantName }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
