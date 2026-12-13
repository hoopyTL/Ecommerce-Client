import { Component, type ErrorInfo, type ReactNode } from 'react'
import { UI_COPY } from '@/lib/i18n'
import { getStoredLang } from '@/lib/storage'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  errorMessage: string
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || '',
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    const lang = getStoredLang()
    const t = UI_COPY[lang]

    return (
      <div className="min-h-screen flex items-center justify-center bg-bg px-4 py-12 text-ink">
        <div className="flex w-full max-w-[460px] flex-col items-center text-center gap-4">
          <span className="text-[18px] font-extrabold tracking-[-0.04em] uppercase text-ink">VENDORA</span>
          <h1 className="m-0 text-[24px] font-bold tracking-[-0.02em] text-ink">{t.errorBoundaryTitle}</h1>
          <p className="m-0 max-w-[44ch] text-[14.5px] leading-relaxed text-ink-muted">
            {t.errorBoundaryDesc}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full bg-primary px-6 text-[14px] font-semibold text-on-primary transition-[background-color,transform] duration-150 hover:bg-primary-hover active:scale-[0.97] cursor-pointer"
          >
            {t.errorBoundaryReload}
          </button>
        </div>
      </div>
    )
  }
}
