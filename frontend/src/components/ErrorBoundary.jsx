import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('[ModPulse ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 p-8 text-center">
          <AlertTriangle className="h-12 w-12 text-warning" />
          <h2 className="text-xl font-semibold text-pulse-white">Something went wrong</h2>
          <p className="max-w-md text-sm text-pulse-silver">
            {this.props.fallbackMessage || 'This section failed to render. Try refreshing the page.'}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: null })}
            className="rounded-lg bg-reddit px-4 py-2 text-sm font-semibold text-white hover:bg-reddit-light"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
