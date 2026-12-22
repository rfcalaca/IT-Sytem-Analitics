import React from 'react';
import { Sparkles, ArrowRight, CheckCircle2, ShieldAlert, Users, Layers, Zap } from 'lucide-react';
import { generateSmartRecommendations } from '../utils/analyticsEngine';

export default function RecommendationsEngine({ metrics, responsibilities, onApplyRecommendation }) {
  const recommendations = generateSmartRecommendations(metrics, responsibilities);

  return (
    <div className="space-y-6">

      {/* CABEÇALHO DA CENTRAL DE IA INSIGHTS */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 glow-indigo">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                Motor de IA & Plano de Ação Inteligente
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Insights em Tempo Real
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Cruzamento automatizado dos dados de chamados do Grafana com suas responsabilidades de liderança para otimização de tempo e SLAs
            </p>
          </div>

          <div className="px-4 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-xs text-indigo-300 font-bold flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>{recommendations.length} Ações Sugeridas para Hoje</span>
          </div>
        </div>
      </div>

      {/* LISTA DE CARDS DE RECOMENDAÇÃO INTELIGENTE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {recommendations.map((rec, index) => (
          <div 
            key={rec.id} 
            className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-md border border-indigo-500/20">
                  {rec.type}
                </span>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  rec.badgeColor === 'rose' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                  rec.badgeColor === 'amber' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                  'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                }`}>
                  Impacto: {rec.impact}
                </span>
              </div>

              <h3 className="font-extrabold text-white text-base leading-snug">
                {rec.title}
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                {rec.description}
              </p>
            </div>

            {/* Ação / Integração com o Kanban */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Vínculo: <strong>{rec.responsibilityTitle}</strong></span>
              
              <button
                onClick={() => onApplyRecommendation && onApplyRecommendation(rec)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
              >
                <span>Mover para Kanban</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* DICAS DE MELHORIA CONTINUA DE PRODUTIVIDADE */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-emerald-400" />
          Guia de Boas Práticas para Alavancar SLAs e Ocupação
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <h4 className="font-bold text-indigo-400">1. Gestão de Filas Ativas</h4>
            <p>Evite acúmulo de mais de 5 chamados abertos por analista. Realize redistribuições diárias às 10h e às 15h.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <h4 className="font-bold text-cyan-400">2. Padronização Técnica</h4>
            <p>Categorias com estouro de SLA repetido devem ser priorizadas no backlog de documentação de Base de Conhecimento (KB).</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <h4 className="font-bold text-emerald-400">3. Qualidade & Retorno</h4>
            <p>Amostre semanalmente 10% dos chamados fechados para assegurar que a solução aplicada foi conclusiva e definitiva.</p>
          </div>
        </div>
      </div>

    </div>
  );
}
