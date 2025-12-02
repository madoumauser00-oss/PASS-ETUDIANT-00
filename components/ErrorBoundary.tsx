import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Erreur capturée par ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B1120] text-white flex flex-col items-center justify-center p-6">
          <AlertCircle size={64} className="text-red-500 mb-4" />
          <h1 className="text-3xl font-bold mb-4">Une erreur s'est produite</h1>
          <p className="text-slate-400 text-center max-w-2xl mb-6">
            {this.state.error?.message || 'Une erreur inattendue s\'est produite'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-3 bg-emerald-600 rounded hover:bg-emerald-700 transition-colors"
          >
            Recharger la page
          </button>
          <details className="mt-6 text-left max-w-2xl w-full">
            <summary className="cursor-pointer text-slate-500 hover:text-slate-300">Détails techniques</summary>
            <pre className="mt-4 p-4 bg-slate-900 rounded text-xs overflow-auto">
              {this.state.error?.stack}
            </pre>
          </details>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

