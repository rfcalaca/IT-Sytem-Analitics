import React, { useState } from 'react';
import { User, Clock, CheckCircle2, PauseCircle, PlayCircle, Calendar, CalendarDays, CalendarRange, Filter, Calculator, Sunrise, Moon, AlertTriangle, ShieldCheck, FileText, Check, X } from 'lucide-react';
import { computeCollaboratorDetailedStats } from '../utils/analyticsEngine';

// Função para calcular os dias úteis entre duas datas
function countWorkingDays(startDate, endDate) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  if (start > end) return 0;

  let count = 0;
  let current = new Date(start);

  while (current <= end) {
    const dayOfWeek = current.getDay();
    // Exclui Sábado (6) e Domingo (0)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}

export default function CollaboratorAnalysis({ metrics, selectedCollabId: externalSelectedCollabId, onSelectCollabId }) {
  const [internalCollabId, setInternalCollabId] = useState('');
  
  const selectedCollabId = (externalSelectedCollabId !== undefined && externalSelectedCollabId !== '') 
    ? externalSelectedCollabId 
    : internalCollabId;

  const handleCollabChange = (val) => {
    if (onSelectCollabId) {
      onSelectCollabId(val);
    }
    setInternalCollabId(val);
  };
  
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Extrair colaboradores APENAS dos tickets filtrados (respeitando o filtro de equipe)
  const colMap = new Map();
  metrics.filteredTickets.forEach(t => {
    if (t.collaboratorName) {
      colMap.set(t.collaboratorId || t.collaboratorName, {
        id: t.collaboratorId || t.collaboratorName,
        name: t.collaboratorName
      });
    }
  });
  const collaborators = Array.from(colMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  
  const stats = selectedCollabId ? computeCollaboratorDetailedStats(metrics.filteredTickets, selectedCollabId) : null;

  // Calcula a média customizada de dias úteis
  let customRangeTotal = 0;
  let customRangeAvg = 0;
  let workingDays = 0;

  if (stats && startDate && endDate) {
    workingDays = countWorkingDays(startDate, endDate);
    
    // Obter todos os tickets do colaborador
    const colTickets = metrics.filteredTickets.filter(
      t => t.collaboratorId === selectedCollabId || t.collaboratorName === selectedCollabId
    );

    // Ajusta as datas com tzoffset para evitar que "2026-08-01" vire dia 31 do mês anterior devido a UTC
    const startObj = new Date(startDate + 'T00:00:00');
    const endObj = new Date(endDate + 'T23:59:59');

    if (workingDays > 0) {
      // Filtrar chamados atendidos (criados/recebidos) no período
      colTickets.forEach(t => {
        if (t.createdAt) {
          const d = new Date(t.createdAt);
          if (!isNaN(d.getTime()) && d >= startObj && d <= endObj) {
            customRangeTotal++;
          }
        }
      });
      customRangeAvg = (customRangeTotal / workingDays).toFixed(1);
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-indigo-400" />
          Selecione o Atendente
        </h2>
        
        <select 
          value={selectedCollabId}
          onChange={(e) => handleCollabChange(e.target.value)}
          className="w-full md:w-1/2 lg:w-1/3 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        >
          <option value="">-- Escolha um atendente --</option>
          {collaborators.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {stats && (
        <div className="space-y-6">
          
          {/* Core Volume Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              icon={FileText} iconColor="text-indigo-400" bgColor="bg-indigo-500/10" borderColor="border-indigo-500/20"
              title="Chamados Atendidos" value={stats.total} 
              subtitle="Total de tickets atribuídos"
            />
            <StatCard 
              icon={CheckCircle2} iconColor="text-emerald-400" bgColor="bg-emerald-500/10" borderColor="border-emerald-500/20"
              title="Resolvidos" value={stats.resolvedCount} 
              subtitle="Solucionados e encerrados"
            />
            <StatCard 
              icon={PlayCircle} iconColor="text-cyan-400" bgColor="bg-cyan-500/10" borderColor="border-cyan-500/20"
              title="Ativos (Fila)" value={stats.activeCount} 
              subtitle="Sem solução pendente"
            />
            <StatCard 
              icon={PauseCircle} iconColor="text-amber-400" bgColor="bg-amber-500/10" borderColor="border-amber-500/20"
              title="Suspensos" value={stats.suspendedCount} 
              subtitle="Aguardando terceiros/cliente"
            />
          </div>

          {/* SLA Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              icon={ShieldCheck} iconColor="text-emerald-400" bgColor="bg-emerald-500/10" borderColor="border-emerald-500/20"
              title="SLA de Resposta" value={`${stats.slaResponsePct}%`} 
              subtitle={`${stats.responseMet} no prazo / ${stats.responseBreached} fora`}
            />
            <StatCard 
              icon={ShieldCheck} iconColor="text-cyan-400" bgColor="bg-cyan-500/10" borderColor="border-cyan-500/20"
              title="SLA de Solução" value={`${stats.slaSolutionPct}%`} 
              subtitle={`${stats.solutionMet} no prazo / ${stats.solutionBreached} fora`}
            />
            <StatCard 
              icon={AlertTriangle} iconColor="text-rose-400" bgColor="bg-rose-500/10" borderColor="border-rose-500/20"
              title="Estouros de Resposta" value={stats.responseBreached} 
              subtitle="Tickets fora do SLA de Resposta"
            />
            <StatCard 
              icon={AlertTriangle} iconColor="text-rose-500" bgColor="bg-rose-500/10" borderColor="border-rose-500/20"
              title="Estouros de Solução" value={stats.solutionBreached} 
              subtitle="Tickets fora do SLA de Solução"
            />
          </div>

          {/* Tempo Médio e Horário Comercial */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard 
              icon={Clock} iconColor="text-indigo-400" bgColor="bg-indigo-500/10" borderColor="border-indigo-500/20"
              title="Tempo Médio de Atendimento" value={stats.formatAvgSolution} 
              subtitle="Média da abertura até a solução"
            />
            <StatCard 
              icon={Sunrise} iconColor="text-amber-400" bgColor="bg-slate-900/50" borderColor="border-amber-500/20"
              title="Horário Comercial" value={stats.businessHoursCount} 
              subtitle="Abertos entre 08h e 18h (Seg-Sex)"
            />
            <StatCard 
              icon={Moon} iconColor="text-indigo-400" bgColor="bg-slate-900/50" borderColor="border-indigo-500/20"
              title="Fora do Expediente" value={stats.outsideBusinessHoursCount} 
              subtitle="Plantão / Fins de Semana / Noite"
            />
          </div>

          {/* Custom Date Range Component (Média por Dia Útil) */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Filter className="w-5 h-5 text-indigo-400" />
                  Média de Atendimento por Período (Dias Úteis)
                </h3>
                <p className="text-sm text-slate-400 mt-1">Selecione uma data inicial e final para obter a média dividida apenas pelos dias úteis (Segunda a Sexta).</p>
              </div>
              
              <div className="flex items-center gap-3">
                <input 
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <span className="text-slate-500">até</span>
                <input 
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {startDate && endDate && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <StatCard 
                  icon={CalendarRange} iconColor="text-cyan-400" bgColor="bg-slate-950" borderColor="border-slate-800/80"
                  title="Total de Tickets no Período" value={customRangeTotal} 
                  subtitle={`Em ${workingDays} dias úteis filtrados`}
                />
                <StatCard 
                  icon={Calculator} iconColor="text-indigo-400" bgColor="bg-slate-950" borderColor="border-slate-800/80"
                  title="Média por Dia Útil" value={customRangeAvg} 
                  subtitle={`Média de chamados atendidos/dia`}
                />
              </div>
            )}
            
            {startDate && endDate && workingDays === 0 && (
              <p className="text-amber-400 text-sm mt-4">Nenhum dia útil encontrado nesse período selecionado.</p>
            )}
          </div>

          {/* Periods Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <PeriodCard 
              title="Hoje (Diário)" 
              icon={Calendar} 
              attended={stats.periods.daily.attended} 
              resolved={stats.periods.daily.resolved} 
            />
            <PeriodCard 
              title="Esta Semana" 
              icon={CalendarDays} 
              attended={stats.periods.weekly.attended} 
              resolved={stats.periods.weekly.resolved} 
            />
            <PeriodCard 
              title="Este Mês" 
              icon={CalendarRange} 
              attended={stats.periods.monthly.attended} 
              resolved={stats.periods.monthly.resolved} 
            />
          </div>

          {/* Tabela de Chamados Atendidos pelo Atendente */}
          {stats.ticketsList && stats.ticketsList.length > 0 && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-between">
                <span>Lista e Ranking de Chamados ({stats.ticketsList.length} tickets)</span>
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-xs">
                    <tr>
                      <th className="py-3 px-4 rounded-l-xl">Ticket ID</th>
                      <th className="py-3 px-4">Cliente</th>
                      <th className="py-3 px-4">SLA Resposta</th>
                      <th className="py-3 px-4">SLA Solução</th>
                      <th className="py-3 px-4">Tempo de Atendimento</th>
                      <th className="py-3 px-4 rounded-r-xl">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {stats.ticketsList.map(t => (
                      <tr key={t.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 font-bold text-white">{t.id}</td>
                        <td className="py-3 px-4 text-slate-300">{t.client}</td>
                        <td className="py-3 px-4">
                          {t.hasResponseData ? (
                            t.slaResponseMet ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                <Check className="w-3 h-3" /> No Prazo
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                <X className="w-3 h-3" /> Estourado
                              </span>
                            )
                          ) : (
                            <span className="text-xs text-slate-500">N/A</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {t.hasSolutionData ? (
                            t.slaSolutionMet ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                <Check className="w-3 h-3" /> No Prazo
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                <X className="w-3 h-3" /> Estourado
                              </span>
                            )
                          ) : (
                            <span className="text-xs text-slate-500">N/A</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-semibold text-indigo-300">
                          {t.formatSolutionTime}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            t.status === 'Resolvido' ? 'bg-emerald-500/10 text-emerald-400' :
                            t.status === 'Suspenso' ? 'bg-amber-500/10 text-amber-400' :
                            'bg-cyan-500/10 text-cyan-400'
                          }`}>
                            {t.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Monthly Volume */}
          {stats.monthlyHistory && stats.monthlyHistory.length > 0 && (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white mb-4">Tickets Analisados por Mês</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {stats.monthlyHistory.map(m => (
                  <div key={m.key} className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 text-center">
                    <p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wider">{m.label}</p>
                    <p className="text-2xl font-black text-indigo-400">{m.count}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
      
      {!stats && selectedCollabId && (
        <div className="text-center py-12 bg-slate-900/30 rounded-2xl border border-slate-800">
          <p className="text-slate-400">Nenhum dado encontrado para o atendente selecionado.</p>
        </div>
      )}

    </div>
  );
}

function StatCard({ icon: Icon, iconColor, bgColor, borderColor, title, value, subtitle }) {
  return (
    <div className={`rounded-2xl p-5 border shadow-lg ${bgColor} ${borderColor}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-300">{title}</p>
          <h4 className="text-2xl font-black text-white mt-1">{value}</h4>
          <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        </div>
        <div className="p-2 rounded-lg bg-slate-900/50 border border-white/5">
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>
    </div>
  );
}

function PeriodCard({ title, icon: Icon, attended, resolved }) {
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <h3 className="text-md font-bold text-slate-200 mb-4 flex items-center gap-2">
        <Icon className="w-4 h-4 text-slate-400" />
        {title}
      </h3>
      <div className="space-y-3">
        <div className="flex items-center justify-between bg-slate-950 rounded-xl p-3 border border-slate-800/50">
          <span className="text-sm text-slate-400 font-medium">Atendidos / Recebidos</span>
          <span className="text-lg font-bold text-cyan-400">{attended}</span>
        </div>
        <div className="flex items-center justify-between bg-slate-950 rounded-xl p-3 border border-slate-800/50">
          <span className="text-sm text-slate-400 font-medium">Resolvidos</span>
          <span className="text-lg font-bold text-emerald-400">{resolved}</span>
        </div>
      </div>
    </div>
  );
}
