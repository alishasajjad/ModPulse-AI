import { describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import Splash from './splash'
import { createElement } from 'react'

vi.mock('@devvit/web/client', () => {
  return {
    context: {
      username: 'test-user',
    },
  }
})

describe('Splash', () => {
  it('renders an "Enter Dashboard" button and updates UI on click', async () => {
    document.body.innerHTML = '<div id="root"></div>'
    const root = document.getElementById('root')
    expect(root).toBeTruthy()

    createRoot(root!).render(createElement(Splash))
    await new Promise((r) => setTimeout(r, 0))

    const enterButton = Array.from(document.querySelectorAll('button')).find((b) =>
      /enter dashboard/i.test(b.textContent ?? ''),
    )
    expect(enterButton).toBeTruthy()

    enterButton!.click()

    // React state update is async; let it commit.
    await new Promise((r) => setTimeout(r, 0))

    const enteringButton = Array.from(document.querySelectorAll('button')).find((b) =>
      /entering/i.test(b.textContent ?? ''),
    )
    expect(enteringButton).toBeTruthy()
  })
})
