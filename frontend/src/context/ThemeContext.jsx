import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getStoredTheme,
} from '@/utils/themeInit'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getStoredTheme)

  const setTheme = useCallback((next) => {
    const resolved = typeof next === 'function' ? next(getStoredTheme()) : next
    const value = resolved === 'light' ? 'light' : 'dark'
    setThemeState(value)
    applyThemeToDocument(value)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, value)
    } catch {
      /* ignore */
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [setTheme])

  useEffect(() => {
    applyThemeToDocument(theme)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, isDark: theme === 'dark' }),
    [theme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
