import { Component, type ReactNode } from 'react'

type ErrorBoundaryProps = {
  children: ReactNode
  fallback: (retry: () => void, error: unknown) => ReactNode
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  { failed: boolean; error: unknown }
> {
  state = { failed: false, error: null as unknown }

  static getDerivedStateFromError(error: unknown) {
    return { failed: true, error }
  }

  componentDidCatch(error: unknown) {
    console.error('Render failed', error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return this.props.fallback(
      () => this.setState({ failed: false, error: null }),
      this.state.error,
    )
  }
}
