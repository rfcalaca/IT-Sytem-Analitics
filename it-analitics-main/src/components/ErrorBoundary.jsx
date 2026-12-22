import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("React ErrorBoundary capturou um erro:", error, errorInfo);
  }

  handleReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080c14] text-white flex items-center justify-center p-6">
          <div className="glass-panel p-8 rounded-3xl border border-rose-500/40 text-center max-w-md space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">Ops! Erro ao Processar Dados</h2>
              <p className="text-xs text-slate-300">
                Ocorreu uma inconsistência ao renderizar os dados da planilha. Clique no botão abaixo para restaurar o sistema.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 text-left text-[11px] text-rose-300 font-mono overflow-auto max-h-32">
              {this.state.error?.toString()}
            </div>

            <button
              onClick={this.handleReset}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center justify-center space-x-2 shadow-lg"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Zerar Dados e Reiniciar</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
