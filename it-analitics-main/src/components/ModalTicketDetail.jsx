import React from 'react';
import { X, Clock, CheckCircle2, AlertTriangle, User, Tag, Calendar, Layers } from 'lucide-react';

export default function ModalTicketDetail({ ticket, onClose }) {
  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="glass-panel w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl p-6 relative overflow-hidden space-y-6">
        
        {/* Botão Fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Cabeçalho */}
        <div className="space-y-2 pr-8">
          <div className="flex items-center space-x-2">
            <span className="font-mono text-sm font-extrabold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-md border border-indigo-500/20">
              {ticket.id}
            </span>
            <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
              ticket.priority === 'P1 - Crítico' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-amber-500/20 text-amber-300'
            }`}>
              {ticket.priority}
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {ticket.status}
            </span>
          </div>

          <h3 className="text-lg font-extrabold text-white leading-snug">
            {ticket.title}
          </h3>
        </div>

        {/* Detalhes de Alocação e Categoria */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Analista Responsável</span>
            <strong className="text-white text-sm font-bold">{ticket.collaboratorName}</strong>
          </div>

          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Equipe / Time</span>
            <strong className="text-slate-300 text-sm font-semibold">{ticket.team}</strong>
          </div>

          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Categoria</span>
            <strong className="text-cyan-400 text-sm font-semibold">{ticket.category}</strong>
          </div>
        </div>

        {/* Detalhes de SLAs e Horários */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Métricas de Tempo e SLA</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* SLA de Resposta */}
            <div className={`p-4 rounded-xl border ${
              ticket.slaResponseMet ? 'bg-emerald-950/10 border-emerald-500/30' : 'bg-rose-950/10 border-rose-500/30'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-300">1ª Resposta</span>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                  ticket.slaResponseMet ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}>
                  {ticket.slaResponseMet ? 'SLA OK' : 'Estourado'}
                </span>
              </div>
              <p className="text-lg font-black text-white">{ticket.actualResponseMins} min</p>
              <span className="text-[10px] text-slate-400">Meta: {ticket.slaResponseTargetMins} min</span>
            </div>

            {/* SLA de Solução */}
            <div className={`p-4 rounded-xl border ${
              ticket.slaSolutionMet ? 'bg-emerald-950/10 border-emerald-500/30' : ticket.slaSolutionMet === false ? 'bg-rose-950/10 border-rose-500/30' : 'bg-slate-900 border-slate-800'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-300">Tempo de Solução</span>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                  ticket.slaSolutionMet ? 'bg-emerald-500/20 text-emerald-300' : ticket.slaSolutionMet === false ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {ticket.slaSolutionMet ? 'SLA OK' : ticket.slaSolutionMet === false ? 'Estourado' : 'Em Andamento'}
                </span>
              </div>
              <p className="text-lg font-black text-white">
                {ticket.actualSolutionMins ? `${ticket.actualSolutionMins} min` : 'Pendente'}
              </p>
              <span className="text-[10px] text-slate-400">Meta: {ticket.slaSolutionTargetMins} min</span>
            </div>

          </div>
        </div>

        {/* Timestamps */}
        <div className="text-[11px] text-slate-500 flex flex-wrap gap-4 pt-4 border-t border-slate-800">
          <span>Criado em: <strong className="text-slate-300">{new Date(ticket.createdAt).toLocaleString('pt-BR')}</strong></span>
          {ticket.resolvedAt && (
            <span>Resolvido em: <strong className="text-slate-300">{new Date(ticket.resolvedAt).toLocaleString('pt-BR')}</strong></span>
          )}
        </div>

      </div>
    </div>
  );
}
