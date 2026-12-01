import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import { AppProvider, useApp } from './app-context'
import { BottomNav } from './BottomNav'
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Planner from './pages/Planner'
import Growth from './pages/Growth'
import Assistant from './pages/Assistant'
import Insights from './pages/Insights'
import Opportunities from './pages/Opportunities'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

function Shell() {
  const { onboarded } = useApp()
  return (
    <div className="paper-texture min-h-dvh">
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="*"
          element={
            onboarded ? (
              <div className="pb-24">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/planner" element={<Planner />} />
                  <Route path="/growth" element={<Growth />} />
                  <Route path="/assistant" element={<Assistant />} />
                  <Route path="/insights" element={<Insights />} />
                  <Route path="/opportunities" element={<Opportunities />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <BottomNav />
              </div>
            ) : (
              <Navigate to="/welcome" replace />
            )
          }
        />
      </Routes>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <Shell />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)
