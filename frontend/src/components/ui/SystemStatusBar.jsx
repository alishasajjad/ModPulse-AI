import { useEffect, useState } from 'react'
import { Wifi, WifiOff, RefreshCw } from 'lucide-react'
import { getSocket } from '@/services/socketService'
import { cn } from '@/utils/cn'

export function SystemStatusBar() {
  const [online, setOnline] = useState(navigator.onLine)
  const [socketOk, setSocketOk] = useState(false)

  useEffect(() => {
    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)

    const socket = getSocket()
    const sync = () => setSocketOk(socket?.connected ?? false)
    socket?.on('connect', sync)
    socket?.on('disconnect', sync)
    sync()

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      socket?.off('connect', sync)
      socket?.off('disconnect', sync)
    }
  }, [])

  if (online && socketOk) return null

  return (
    <div
      className={cn(
        'flex items-center justify-center gap-2 border-b px-4 py-2 text-xs font-medium',
        !online
          ? 'border-danger/30 bg-danger/10 text-danger'
          : 'border-warning/30 bg-warning/10 text-warning',
      )}
      role="status"
    >
      {!online ? (
        <>
          <WifiOff className="h-3.5 w-3.5" /> You are offline. Reconnecting when network returns…
        </>
      ) : (
        <>
          <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Real-time feed reconnecting…
        </>
      )}
      {online && !socketOk && <Wifi className="h-3.5 w-3.5 opacity-50" />}
    </div>
  )
}
