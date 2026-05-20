'use client'

import React, { ErrorInfo, ReactNode } from 'react'

interface Props {
  children?: ReactNode
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  }

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error, errorInfo: null }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
    this.setState({ error, errorInfo })
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#05060F] text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-2xl w-full bg-red-500/10 border border-red-500/20 rounded-[32px] p-8 md:p-12 shadow-2xl">
            <h2 className="text-3xl font-black uppercase tracking-tighter mb-4 text-red-500">Application Error</h2>
            <p className="text-[var(--color-text-muted)] mb-8 font-light">The client-side environment encountered an unexpected exception.</p>
            
            <div className="bg-black/40 rounded-2xl p-6 mb-8 text-left overflow-auto max-h-[300px] border border-white/5 custom-scrollbar">
               <p className="text-red-400 font-mono text-sm mb-2 font-bold">Error: {this.state.error?.message || 'Unknown Error'}</p>
               {this.state.error?.stack && (
                 <pre className="text-[10px] text-white/30 font-mono leading-relaxed whitespace-pre-wrap italic">
                   {this.state.error.stack}
                 </pre>
               )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                    onClick={() => window.location.reload()}
                    className="px-8 py-4 bg-white text-black rounded-full font-black uppercase text-sm tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
                >
                    Try Refreshing
                </button>
                <a
                    href="/"
                    className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-full font-black uppercase text-sm tracking-widest hover:bg-white/10 transition-all"
                >
                    Go to Home
                </a>
            </div>
          </div>
          <p className="mt-8 text-[10px] text-white/20 uppercase tracking-[0.3em] font-bold">Crazy Turtle Engine • Error Protection Active</p>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
