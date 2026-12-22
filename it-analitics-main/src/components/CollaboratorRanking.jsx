import React, { useState } from 'react';
import { 
  Trophy, 
  Medal, 
  ArrowUpDown, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Hourglass, 
  Inbox, 
  Layers,
  ShieldAlert,
  Zap,
  TrendingDown
} from 'lucide-react';

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'AT';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AT';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function CollaboratorRanking({ stats = [], onSelectCollaborator }) {
  const [sortBy, setSortBy] = useState('score');
  const [sortOrder, setSortOrder] = useState('desc');

  const handleSort = (field, defaultOrder = 'desc') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder(defaultOrder);
    }
  };

  const sortedStats = [...(stats || [])].sort((a, b) => {
    const factor = sortOrder === 'desc' ? -1 : 1;
    const valA = a[sortBy] ?? 0;
    const valB = b[sortBy] ?? 0;
    if (valA < valB) return -1 * factor;
    if (valA > valB) return 1 * factor;
    return 0;
  });

  const podium = [...(stats || [])].sort((a, b) => b.score - a.score).slice(0, 3);

  // Diagnóstico dos Piores / Ofensores
  const worstSlaAgent = [...(stats || [])].sort((a, b) => b.solutionBreached - a.solutionBreached || a.slaSolutionPct - b.slaSolutionPct)[0];
  const slowestAgent = [...(stats || [])].sort((a, b) => b.avgSolutionMins - a.avgSolutionMins)[0];
  const biggestQueueAgent = [...(stats || [])].sort((a, b) => b.openQueueCount - a.openQueueCount)[0];

  return (
    <div className="space-y-8">

      {/* DIGNÓSTICO DOS PIORES NÚMEROS / OFENSORES DE SLA */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              Painel de Diagnóstico de Ofensores e Demora de Solução
            </h2>
            <p className="text-xs text-slate-400">
              Identificação direta de quem está com os piores índices e quem demorou mais para solucionar chamados
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/30">
            Atenção Operacional
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          
          {/* Card 1: Pior SLA de Solução */}
          {worstSlaAgent && (
            <div 
              className="glass-panel p-5 rounded-2xl border border-rose-500/40 bg-rose-950/10 flex flex-col justify-between space-y-3 cursor-pointer hover:border-rose-500/80 transition-all hover:scale-[1.02]"
              onClick={() => onSelectCollaborator && onSelectCollaborator(worstSlaAgent)}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-400 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Pior Cumprimento de SLA
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300">
                  {worstSlaAgent.solutionBreached} violações
                </span>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-white">{worstSlaAgent.name}</h3>
                <p className="text-xs text-slate-400">{worstSlaAgent.team}</p>
              </div>

              <div className="pt-3 border-t border-rose-500/20 flex justify-between items-center text-xs">
                <span className="text-slate-400">SLA de Solução:</span>
                <strong className="text-rose-400 font-extrabold text-sm">{worstSlaAgent.slaSolutionPct}%</strong>
              </div>
            </div>
          )}

          {/* Card 2: Quem Demorou Mais a Solucionar */}
          {slowestAgent && (
            <div 
              className="glass-panel p-5 rounded-2xl border border-amber-500/40 bg-amber-950/10 flex flex-col justify-between space-y-3 cursor-pointer hover:border-amber-500/80 transition-all hover:scale-[1.02]"
              onClick={() => onSelectCollaborator && onSelectCollaborator(slowestAgent)}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                  <Hourglass className="w-3.5 h-3.5" /> Mais Demorado na Solução
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                  Tempo Elevado
                </span>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-white">{slowestAgent.name}</h3>
                <p className="text-xs text-slate-400">{slowestAgent.team}</p>
              </div>

              <div className="pt-3 border-t border-amber-500/20 flex justify-between items-center text-xs">
                <span className="text-slate-400">Tempo Médio de Solução:</span>
                <strong className="text-amber-400 font-extrabold text-sm">{slowestAgent.formatAvgSolution}</strong>
              </div>
            </div>
          )}

          {/* Card 3: Maior Fila de Chamados em Aberto */}
          {biggestQueueAgent && (
            <div 
              className="glass-panel p-5 rounded-2xl border border-cyan-500/40 bg-cyan-950/10 flex flex-col justify-between space-y-3 cursor-pointer hover:border-cyan-500/80 transition-all hover:scale-[1.02]"
              onClick={() => onSelectCollaborator && onSelectCollaborator(biggestQueueAgent)}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                  <Inbox className="w-3.5 h-3.5" /> Maior Fila em Aberto
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">
                  Sobrecarga
                </span>
              </div>

              <div>
                <h3 className="text-base font-extrabold text-white">{biggestQueueAgent.name}</h3>
                <p className="text-xs text-slate-400">{biggestQueueAgent.team}</p>
              </div>

              <div className="pt-3 border-t border-cyan-500/20 flex justify-between items-center text-xs">
                <span className="text-slate-400">Chamados em Aberto:</span>
                <strong className="text-cyan-400 font-extrabold text-sm">{biggestQueueAgent.openQueueCount} abertos</strong>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* PÓDIO DOS CAMPEÕES */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Pódio dos Melhores Atendentes
            </h2>
            <p className="text-xs text-slate-400">
              Classificação geral ponderando SLA de Solução, SLA de Resposta e Produtividade
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
            Top Performers
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          
          {podium[1] && (
            <div 
              className="glass-panel p-6 rounded-2xl border border-slate-300/30 relative flex flex-col items-center text-center order-2 md:order-1 transition-all hover:scale-105 cursor-pointer"
              onClick={() => onSelectCollaborator && onSelectCollaborator(podium[1])}
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-800 border-2 border-slate-300 flex items-center justify-center text-2xl mb-3 shadow-lg">
                🥈
              </div>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-1">2º Lugar</span>
              <h3 className="text-base font-extrabold text-white">{podium[1].name || 'Atendente'}</h3>
              <p className="text-xs text-slate-400 mb-4">{podium[1].team || 'Geral'}</p>

              <div className="w-full grid grid-cols-2 gap-2 pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Solucionados</span>
                  <strong className="text-emerald-400 font-extrabold text-sm">{podium[1].resolvedCount}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">SLA Solução</span>
                  <strong className="text-white font-extrabold text-sm">{podium[1].slaSolutionPct}%</strong>
                </div>
              </div>
            </div>
          )}

          {podium[0] && (
            <div 
              className="glass-panel p-6 rounded-2xl border-2 border-amber-500/50 glow-amber relative flex flex-col items-center text-center order-1 md:order-2 -mt-4 transition-all hover:scale-105 cursor-pointer"
              onClick={() => onSelectCollaborator && onSelectCollaborator(podium[0])}
            >
              <div className="absolute -top-4 px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-widest shadow-md">
                1º LUGAR GERAL
              </div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-3xl mb-3 shadow-xl">
                🥇
              </div>
              <h3 className="text-lg font-extrabold text-white">{podium[0].name || 'Atendente'}</h3>
              <p className="text-xs text-amber-300/80 mb-4">{podium[0].team || 'Geral'}</p>

              <div className="w-full grid grid-cols-3 gap-2 pt-4 border-t border-amber-500/20 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Score</span>
                  <strong className="text-amber-400 font-extrabold text-base">{podium[0].score} pts</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Solucionados</span>
                  <strong className="text-emerald-400 font-extrabold text-base">{podium[0].resolvedCount}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">SLA Sol.</span>
                  <strong className="text-white font-extrabold text-base">{podium[0].slaSolutionPct}%</strong>
                </div>
              </div>
            </div>
          )}

          {podium[2] && (
            <div 
              className="glass-panel p-6 rounded-2xl border border-orange-600/30 relative flex flex-col items-center text-center order-3 transition-all hover:scale-105 cursor-pointer"
              onClick={() => onSelectCollaborator && onSelectCollaborator(podium[2])}
            >
              <div className="w-14 h-14 rounded-2xl bg-slate-800 border-2 border-orange-500/40 flex items-center justify-center text-2xl mb-3 shadow-lg">
                🥉
              </div>
              <span className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-1">3º Lugar</span>
              <h3 className="text-base font-extrabold text-white">{podium[2].name || 'Atendente'}</h3>
              <p className="text-xs text-slate-400 mb-4">{podium[2].team || 'Geral'}</p>

              <div className="w-full grid grid-cols-2 gap-2 pt-3 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Solucionados</span>
                  <strong className="text-emerald-400 font-extrabold text-sm">{podium[2].resolvedCount}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">SLA Solução</span>
                  <strong className="text-white font-extrabold text-sm">{podium[2].slaSolutionPct}%</strong>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* TABELA COMPLETA DE ATENDENTES COM BOTÕES DE FILTRO/ORDENAÇÃO */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Medal className="w-5 h-5 text-indigo-400" />
              Lista Completa de Atendentes ({sortedStats.length})
            </h3>
            <p className="text-xs text-slate-400">
              Selecione como deseja ordenar e filtrar o ranking abaixo
            </p>
          </div>

          {/* BOTÕES RÁPIDOS DE FILTRO DE ORDENAÇÃO */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleSort('score', 'desc')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sortBy === 'score' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              🏆 Score Geral
            </button>

            <button
              onClick={() => handleSort('totalTickets', 'desc')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sortBy === 'totalTickets' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              📞 Atendidos
            </button>

            <button
              onClick={() => handleSort('resolvedCount', 'desc')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sortBy === 'resolvedCount' ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              ✅ Solucionados
            </button>

            <button
              onClick={() => handleSort('openQueueCount', 'desc')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sortBy === 'openQueueCount' ? 'bg-cyan-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              📥 Em Aberto
            </button>

            <button
              onClick={() => handleSort('totalBreached', 'desc')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sortBy === 'totalBreached' ? 'bg-rose-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              🚨 Ofensores de SLA (Piores)
            </button>

            <button
              onClick={() => handleSort('avgSolutionMins', 'desc')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                sortBy === 'avgSolutionMins' ? 'bg-orange-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              ⏱️ Quem Demorou Mais
            </button>
          </div>
        </div>

        {/* TABELA DETALHADA */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-3.5 px-3">Rank</th>
                <th className="py-3.5 px-3">Atendente / Equipe</th>
                <th className="py-3.5 px-3 text-center cursor-pointer hover:text-white" onClick={() => handleSort('totalTickets')}>
                  <div className="flex items-center justify-center space-x-1">
                    <span>Atendidos</span>
                    <ArrowUpDown className="w-3 h-3 text-indigo-400" />
                  </div>
                </th>
                <th className="py-3.5 px-3 text-center cursor-pointer hover:text-white" onClick={() => handleSort('resolvedCount')}>
                  <div className="flex items-center justify-center space-x-1">
                    <span>Solucionados</span>
                    <ArrowUpDown className="w-3 h-3 text-emerald-400" />
                  </div>
                </th>
                <th className="py-3.5 px-3 text-center cursor-pointer hover:text-white" onClick={() => handleSort('openQueueCount')}>
                  <div className="flex items-center justify-center space-x-1">
                    <span>Em Aberto</span>
                    <ArrowUpDown className="w-3 h-3 text-cyan-400" />
                  </div>
                </th>
                <th className="py-3.5 px-3 text-center cursor-pointer hover:text-white" onClick={() => handleSort('slaResponsePct')}>
                  <div className="flex items-center justify-center space-x-1">
                    <span>SLA Resposta</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3.5 px-3 text-center cursor-pointer hover:text-white" onClick={() => handleSort('slaSolutionPct')}>
                  <div className="flex items-center justify-center space-x-1">
                    <span>SLA Solução</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3.5 px-3 text-center cursor-pointer hover:text-white" onClick={() => handleSort('avgSolutionMins')}>
                  <div className="flex items-center justify-center space-x-1">
                    <span>Tempo Médio Solução</span>
                    <ArrowUpDown className="w-3 h-3 text-orange-400" />
                  </div>
                </th>
                <th className="py-3.5 px-3 text-center cursor-pointer hover:text-white" onClick={() => handleSort('score')}>
                  <div className="flex items-center justify-center space-x-1">
                    <span>Score Geral</span>
                    <ArrowUpDown className="w-3 h-3 text-amber-400" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {sortedStats.map((item, idx) => (
                <tr 
                  key={item.id || item.name || idx} 
                  className="hover:bg-slate-800/40 transition-colors cursor-pointer group"
                  onClick={() => onSelectCollaborator && onSelectCollaborator(item)}
                >
                  {/* Rank */}
                  <td className="py-4 px-3 font-extrabold text-sm">
                    {item.rankBadge ? (
                      <span className={`px-2.5 py-1 rounded-full text-xs border ${item.badgeColor}`}>
                        {item.rankBadge}
                      </span>
                    ) : (
                      <span className="text-slate-500 pl-2">#{idx + 1}</span>
                    )}
                  </td>

                  {/* Nome & Equipe */}
                  <td className="py-4 px-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-indigo-400 text-xs">
                        {getInitials(item.name)}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm group-hover:text-indigo-400 transition-colors">
                          {item.name || 'Atendente'}
                        </h4>
                        <span className="text-[11px] text-slate-400">{item.team || 'Geral'}</span>
                      </div>
                    </div>
                  </td>

                  {/* Atendidos Total */}
                  <td className="py-4 px-3 text-center font-bold text-sm text-indigo-300">
                    {item.totalTickets ?? 0}
                  </td>

                  {/* Solucionados */}
                  <td className="py-4 px-3 text-center font-extrabold text-sm text-emerald-400">
                    {item.resolvedCount ?? 0}
                  </td>

                  {/* Em Aberto */}
                  <td className="py-4 px-3 text-center font-bold text-sm text-cyan-400">
                    <span className={`px-2 py-0.5 rounded-full ${item.openQueueCount >= 5 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : ''}`}>
                      {item.openQueueCount ?? 0}
                    </span>
                  </td>

                  {/* SLA Resposta */}
                  <td className="py-4 px-3 text-center">
                    <span className={`font-bold ${(item.slaResponsePct ?? 100) >= 90 ? 'text-cyan-400' : 'text-rose-400'}`}>
                      {item.slaResponsePct ?? 100}%
                    </span>
                    {item.responseBreached > 0 && (
                      <span className="block text-[10px] text-rose-400">{item.responseBreached} violações</span>
                    )}
                  </td>

                  {/* SLA Solução */}
                  <td className="py-4 px-3 text-center">
                    <span className={`font-bold ${(item.slaSolutionPct ?? 100) >= 90 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {item.slaSolutionPct ?? 100}%
                    </span>
                    {item.solutionBreached > 0 && (
                      <span className="block text-[10px] text-rose-400">{item.solutionBreached} violações</span>
                    )}
                  </td>

                  {/* Tempo Médio de Solução */}
                  <td className="py-4 px-3 text-center font-semibold text-slate-300">
                    <span className="font-extrabold text-amber-300">{item.formatAvgSolution}</span>
                    {item.maxSolutionMins > 0 && (
                      <span className="block text-[10px] text-slate-500">Máx: {item.formatMaxSolution}</span>
                    )}
                  </td>

                  {/* Score Geral */}
                  <td className="py-4 px-3 text-center font-black text-amber-400 text-sm">
                    {item.score ?? 0} pts
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
