import { useState } from 'react'
import Splash from './splash'
import Game from './game'

type Route = 'splash' | 'dashboard'

export default function App() {
  const [route, setRoute] = useState<Route>('splash')

  if (route === 'splash') {
    return <Splash onEnterDashboard={() => setRoute('dashboard')} />
  }

  return <Game onBackToSplash={() => setRoute('splash')} />
}

