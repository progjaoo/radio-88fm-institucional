import { Component, type ErrorInfo, type ReactNode } from 'react';

interface AppErrorBoundaryProps { children: ReactNode }
interface AppErrorBoundaryState { failed: boolean }

export default class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Do not forward exception messages or component data to browser storage or analytics.
  }

  render() {
    if (this.state.failed) {
      return <main role="alert" className="container max-w-3xl py-16 text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-radio-blue">Rádio 88 FM</p>
        <h1 className="mt-3 font-display text-2xl font-extrabold">Esta página não carregou</h1>
        <p className="mt-3 text-muted-foreground">Tente novamente ou volte para a programação.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="min-h-11 rounded-lg bg-radio-blue px-5 font-bold text-white hover:bg-radio-blue-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            Tentar novamente
          </button>
          <a href="/" className="inline-flex min-h-11 items-center rounded-lg border border-radio-blue px-5 font-bold text-radio-blue hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            Voltar para a rádio
          </a>
        </div>
      </main>;
    }
    return this.props.children;
  }
}
