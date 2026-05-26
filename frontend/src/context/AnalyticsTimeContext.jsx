import { createContext, useContext, useState } from 'react'

const AnalyticsTimeContext = createContext(null)

export function AnalyticsTimeProvider({ children }) {
  const [range, setRange] = useState('7d')

  return (
    <AnalyticsTimeContext.Provider value={{ range, setRange }}>
      {children}
    </AnalyticsTimeContext.Provider>
  )
}

export function useAnalyticsTime() {
  const ctx = useContext(AnalyticsTimeContext)
  if (!ctx) throw new Error('useAnalyticsTime must be used within AnalyticsTimeProvider')
  return ctx
}
