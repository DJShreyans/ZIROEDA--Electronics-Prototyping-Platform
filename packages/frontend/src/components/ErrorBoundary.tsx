import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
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
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    // Attempt to safely reload
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-dark-800/80 backdrop-blur-xl border border-red-500/30 p-8 rounded-3xl shadow-[0_0_50px_rgba(239,68,68,0.15)] flex flex-col items-center text-center animate-in fade-in zoom-in-95">
            
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
              <AlertTriangle className="w-10 h-10 text-red-500 animate-pulse" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-100 mb-2 font-mono">Circuit Shorted!</h1>
            
            <p className="text-gray-400 mb-6 leading-relaxed">
              A critical rendering error occurred in the IDE. Don't worry, your backend state is likely intact.
            </p>

            {this.state.error && (
              <div className="w-full bg-dark-900 border border-dark-700 rounded-xl p-4 mb-8 text-left overflow-hidden">
                <p className="text-red-400 font-mono text-xs break-all">
                  {this.state.error.message}
                </p>
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-full font-bold transition-all hover:scale-105 active:scale-95 shadow-lg"
            >
              <RefreshCcw className="w-5 h-5" />
              Reset Workspace
            </button>
            
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
