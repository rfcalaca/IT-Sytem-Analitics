import React, { useState } from 'react';
import { AlertTriangle, Building2, ExternalLink } from 'lucide-react';

export default function TicketOffenders({ metrics, onSelectTicket }) {
  const clients = metrics.clientStats || [];
  const topClient = clients[0] || null;

  const criticalTickets = (metrics.filteredTickets || []).filter(
    t => t.slaResponseMet === false || t.slaSolutionMet === false
  ).slice(0, 10);

  const [sortBy, setSortBy] = useState('total');

  const sortedClients = [...clients].sort((a, b) => {
    if (sortBy === 'total') return b.total - a.total;
    if (sortBy === 'responseBreached') return b.responseBreached - a.responseBreached;
    if (sortBy === 'solutionBreached') return b.solutionBreached - a.solutionBreached;
    if (sortBy === 'outsideHours') return b.outsideBusinessHoursCount - a.outsideBusinessHoursCount;
    if (sortBy === 'businessHours') return b.businessHoursCount - a.businessHoursCount;
    return 0;
  });

  return (
    <div className="space-y-8">

      {/* CABEÇALHO DA ANÁLISE POR CLIENTE & EQUIPE */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-400" />
              Análise por Cliente & Desempenho Operacional
            </h2>
            <p className="text-xs text-slate-400">
              Identificação dos clientes com maior demanda de chamados e violações de SLA de Resposta e Solução
            </p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
            {clients.length} Clientes Analisados
          </span>
        </div>
      </div>

      {/* MAIOR CLIENTE DEMANDANTE */}
      {topClient && (
        <div className="glass-panel p-6 rounded-2xl border border-indigo-500/40 relative overflow-hidden bg-indigo-950/10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-400 flex items-center gap-1">
              <Building2 className="w-4 h-4" /> Cliente com Maior Volume
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
              {topClient.percentage}% dos Tickets
            </span>
          </div>

          <h3 className="text-xl font-extrabold text-white mb-2">{topClient.name}</h3>
          <p className="text-xs text-slate-300 mb-4">
            Este cliente acumulou <strong className="text-white">{topClient.total} chamados</strong> nas planilhas enviadas.
          </p>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-indigo-500/20 text-sm">
            <div>
              <span className="text-slate-400 text-xs block mb-1">Total de Tickets</span>
              <strong className="text-white font-extrabold text-2xl">{topClient.total}</strong>
            </div>
            <div>
              <span className="text-slate-400 text-xs block mb-1">Estouros Resposta</span>
              <strong className="text-cyan-400 font-extrabold text-2xl">{topClient.responseBreached}</strong>
            </div>
            <div>
              <span className="text-slate-400 text-xs block mb-1">Estouros Solução</span>
              <strong className="text-rose-400 font-extrabold text-2xl">{topClient.solutionBreached}</strong>
            </div>
          </div>
        </div>
      )}

      {/* MATRIZ DE CLIENTES */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-cyan-400" />
            Ranking de Demanda por Cliente
          </h3>
          
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-semibold">Ordenar por:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="total">Nº de Chamados</option>
              <option value="outsideHours">Abertos Fora do Horário</option>
              <option value="businessHours">Abertos no Horário</option>
              <option value="responseBreached">Atraso Resposta</option>
              <option value="solutionBreached">Atraso Solução</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {sortedClients.map((client, index) => (
            <div 
              key={client.name} 
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center space-x-3 w-full lg:w-1/3">
                <span className="w-8 h-8 flex-shrink-0 rounded-lg bg-slate-800 flex items-center justify-center font-extrabold text-xs text-slate-400">
                  #{index + 1}
                </span>
                <div className="truncate">
                  <h4 className="font-bold text-white text-sm truncate" title={client.name}>{client.name}</h4>
                  <p className="text-xs text-slate-400">
                    {client.percentage}% do volume total
                  </p>
                </div>
              </div>

              <div className="hidden lg:block w-full lg:w-1/3 px-4">
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${index === 0 ? 'bg-indigo-500' : 'bg-cyan-500'}`} 
                    style={{ width: `${client.percentage}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2 sm:gap-4 text-sm w-full lg:w-auto lg:min-w-[450px] mt-4 lg:mt-0 pt-4 lg:pt-0 border-t border-slate-800 lg:border-t-0">
                <div className="flex flex-col items-center justify-end">
                  <span className="text-slate-500 text-[10px] xl:text-xs mb-1 whitespace-nowrap text-center">Nº Chamados</span>
                  <strong className="text-white font-bold text-base xl:text-lg">{client.total}</strong>
                </div>
                <div className="flex flex-col items-center justify-end">
                  <span className="text-slate-500 text-[10px] xl:text-xs mb-1 whitespace-nowrap text-center">Horário Com.</span>
                  <strong className="text-emerald-400 font-bold text-base xl:text-lg">{client.businessHoursCount}</strong>
                </div>
                <div className="flex flex-col items-center justify-end">
                  <span className="text-slate-500 text-[10px] xl:text-xs mb-1 whitespace-nowrap text-center">Fora Horário</span>
                  <strong className="text-amber-400 font-bold text-base xl:text-lg">{client.outsideBusinessHoursCount}</strong>
                </div>
                <div className="flex flex-col items-center justify-end">
                  <span className="text-slate-500 text-[10px] xl:text-xs mb-1 whitespace-nowrap text-center">Atraso Resposta</span>
                  <strong className="text-cyan-400 font-bold text-base xl:text-lg">{client.responseBreached}</strong>
                </div>
                <div className="flex flex-col items-center justify-end">
                  <span className="text-slate-500 text-[10px] xl:text-xs mb-1 whitespace-nowrap text-center">Atraso Solução</span>
                  <strong className="text-rose-400 font-bold text-base xl:text-lg">{client.solutionBreached}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TICKETS FORA DE SLA */}
      {criticalTickets.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            Tickets com SLA Violado (Atenção Necessária)
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase">
                  <th className="py-3 px-3">Ticket ID</th>
                  <th className="py-3 px-3">Cliente</th>
                  <th className="py-3 px-3">Atendente</th>
                  <th className="py-3 px-3 text-center">SLA Resposta</th>
                  <th className="py-3 px-3 text-center">SLA Solução</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {criticalTickets.map(t => (
                  <tr key={t.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-indigo-400">{t.id}</td>
                    <td className="py-3 px-3 font-bold text-white">{t.client}</td>
                    <td className="py-3 px-3 text-slate-300 font-medium">{t.collaboratorName}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.slaResponseMet === false ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        {t.slaResponseMet === false ? 'Violado' : 'OK / N/A'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        t.slaSolutionMet === false ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        {t.slaSolutionMet === false ? 'Violado' : 'OK / N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
