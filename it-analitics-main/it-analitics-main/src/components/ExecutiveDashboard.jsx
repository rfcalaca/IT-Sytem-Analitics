import React, { useRef } from 'react';
import { 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Inbox, 
  Calendar, 
  Users, 
  Layers, 
  AlertCircle,
  Zap,
  TrendingDown,
  Upload,
  FileSpreadsheet,
  Check,
  Building2,
  UserCheck,
  Tags
} from 'lucide-react';
import MetricCard from './MetricCard';
import { 
  computeHourlyFlow, 
  computeMonthDaysFlow, 
  computeCategoryStats,
  formatMinsToHours
} from '../utils/analyticsEngine';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartDataLabels
);

export default function ExecutiveDashboard({ 
  metrics, 
  filters, 
  setFilters, 
  onSelectTicket, 
  onUploadResponseCSV,
  onUploadSolutionCSV 
}) {
  const fileInputRespRef = useRef(null);
  const fileInputSolRef = useRef(null);

  const handleResponseChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => onUploadResponseCSV(ev.target.result);
      reader.readAsText(file);
    }
  };

  const handleSolutionChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => onUploadSolutionCSV(ev.target.result);
      reader.readAsText(file);
    }
  };

  const dynamicClients = metrics.dynamicOptions?.clients || [];
  const dynamicTeams = metrics.dynamicOptions?.teams || [];
  const dynamicCategories = metrics.dynamicOptions?.categories || [];
  const dynamicCollaborators = metrics.dynamicOptions?.collaborators || [];

  // TELA DE ESTADO ZERADO (QUANDO NENHUMA DAS 2 PLANILHAS FOI CARREGADA)
  if (metrics.totalTickets === 0) {
    return (
      <div className="space-y-8 py-6">
        <input type="file" ref={fileInputRespRef} onChange={handleResponseChange} accept=".csv,.txt,.tsv" className="hidden" />
        <input type="file" ref={fileInputSolRef} onChange={handleSolutionChange} accept=".csv,.txt,.tsv" className="hidden" />

        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="text-2xl font-black text-white tracking-tight">
            Painel de Análise Dual: SLA de Resposta e SLA de Solução
          </h2>
          <p className="text-xs text-slate-300">
            Você pode fazer o upload das duas planilhas separadas exportadas do Grafana. O sistema unificará os dados automaticamente pelo código do Ticket.
          </p>
        </div>

        {/* 2 DROPZONES SEPARADOS DE UPLOAD */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          
          {/* CARDE UPLOAD 1: RESPOSTA */}
          <div className="glass-panel p-8 rounded-3xl border-2 border-indigo-500/40 glow-indigo flex flex-col justify-between space-y-6 text-center">
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400">
                <Clock className="w-8 h-8" />
              </div>

              <h3 className="text-lg font-black text-white">1. Planilha SLA de Resposta</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Carregue o arquivo com todos os tickets de primeira resposta.
              </p>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-left text-[11px] text-slate-400 space-y-1">
                <strong className="text-indigo-300 block">Campos do Cabeçalho Esperados:</strong>
                <code>Ticket | SLA | Previsão de resposta | Resposta | Cliente | Equipe | Atendente</code>
              </div>
            </div>

            <button
              onClick={() => fileInputRespRef.current?.click()}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs flex items-center justify-center space-x-2 transition-all shadow-lg shadow-indigo-500/25"
            >
              <Upload className="w-4 h-4 text-cyan-400" />
              <span>Subir Planilha de Resposta</span>
            </button>
          </div>

          {/* CARDE UPLOAD 2: SOLUÇÃO */}
          <div className="glass-panel p-8 rounded-3xl border-2 border-emerald-500/40 glow-emerald flex flex-col justify-between space-y-6 text-center">
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <h3 className="text-lg font-black text-white">2. Planilha SLA de Solução</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Carregue o arquivo com todos os tickets de solução e encerramento.
              </p>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-left text-[11px] text-slate-400 space-y-1">
                <strong className="text-emerald-300 block">Campos do Cabeçalho Esperados:</strong>
                <code>Ticket | SLA | Previsão de solução | Solução | Cliente | Equipe | Atendente</code>
              </div>
            </div>

            <button
              onClick={() => fileInputSolRef.current?.click()}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center justify-center space-x-2 transition-all shadow-lg shadow-emerald-500/25"
            >
              <Upload className="w-4 h-4 text-emerald-300" />
              <span>Subir Planilha de Solução</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  // PAINEL CONSOLIDADO QUANDO HÁ DADOS
  const dayLabels = metrics.dayFlow?.list.map(d => d.name.substring(0, 3)) || [];
  const dayTotals = metrics.dayFlow?.list.map(d => d.total) || [];

  const dayChartData = {
    labels: dayLabels,
    datasets: [
      {
        label: 'Volume de Chamados Registrados',
        data: dayTotals,
        backgroundColor: 'rgba(99, 102, 241, 0.5)',
        borderColor: '#6366f1',
        borderWidth: 2,
        borderRadius: 8
      }
    ]
  };



  const clientLabels = metrics.clientStats.slice(0, 6).map(c => c.name);
  const clientTotals = metrics.clientStats.slice(0, 6).map(c => c.total);

  const clientChartData = {
    labels: clientLabels,
    datasets: [
      {
        label: 'Chamados por Cliente',
        data: clientTotals,
        backgroundColor: ['#6366f1', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'],
        borderRadius: 6
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#94a3b8', font: { size: 11 } } },
      tooltip: { backgroundColor: '#0f172a', titleColor: '#fff', bodyColor: '#cbd5e1', borderColor: '#334155', borderWidth: 1 },
      datalabels: { display: false }
    },
    scales: {
      x: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(51, 65, 85, 0.3)' } },
      y: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(51, 65, 85, 0.3)' } }
    }
  };

  const { minDateStr, maxDateStr, monthLabel } = metrics.businessHoursStats || {};

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* GRID DE KPIS DOS DOIS UPLOADS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          title="Tickets Unificados"
          value={metrics.totalTickets}
          subtitle={`Cruzados por Ticket ID`}
          icon={Layers}
          color="indigo"
        />

        <MetricCard
          title="SLA de Resposta"
          value={`${metrics.slaResponsePercentage}%`}
          subtitle={`${metrics.slaResponseMetCount} no prazo (${metrics.responseTicketsCount} total)`}
          icon={Clock}
          color={metrics.slaResponsePercentage >= 90 ? 'emerald' : 'cyan'}
          trend={{ isPositive: metrics.slaResponsePercentage >= 90, text: 'Planilha Resposta' }}
        />

        <MetricCard
          title="SLA de Solução"
          value={`${metrics.slaSolutionPercentage}%`}
          subtitle={`${metrics.slaSolutionMetCount} no prazo (${metrics.solutionTicketsCount} total)`}
          icon={CheckCircle2}
          color={metrics.slaSolutionPercentage >= 90 ? 'emerald' : 'amber'}
          trend={{ isPositive: metrics.slaSolutionPercentage >= 90, text: 'Planilha Solução' }}
        />

        <MetricCard
          title="Estouros de Resposta"
          value={metrics.slaResponseBreachedCount}
          subtitle="Tickets fora do SLA"
          icon={AlertCircle}
          color={metrics.slaResponseBreachedCount > 0 ? 'rose' : 'emerald'}
        />

        <MetricCard
          title="Estouros de Solução"
          value={metrics.slaSolutionBreachedCount}
          subtitle="Tickets fora do SLA"
          icon={XCircle}
          color={metrics.slaSolutionBreachedCount > 0 ? 'rose' : 'emerald'}
        />

        <MetricCard
          title="Total de Clientes"
          value={dynamicClients.length}
          subtitle="Empresas atendidas"
          icon={Building2}
          color="indigo"
        />
      </div>

      {/* NOVO CARD: HORÁRIO COMERCIAL E VOLUMETRIA */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col w-full">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-400" />
            Análise Operacional e Volumetria
          </h3>
          
          {minDateStr && maxDateStr && (
            <div className="flex items-center gap-2 bg-slate-900/80 border border-emerald-500/20 px-3 py-1.5 rounded-xl">
              <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
                Mês:
              </span>
              <span className="text-sm font-black text-emerald-400 uppercase tracking-wider">
                {monthLabel}
              </span>
              <span className="text-xs text-slate-400 mx-1">|</span>
              <span className="text-xs font-medium text-emerald-100">
                {minDateStr} a {maxDateStr}
              </span>
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Dentro do Horário */}
          <div className="bg-slate-900/50 border border-emerald-500/30 p-4 rounded-xl flex flex-col items-center text-center transition-all hover:-translate-y-1 hover:border-emerald-500/50 glow-emerald-sm">
            <span className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1 justify-center w-full text-center">
              <Clock className="w-3 h-3 flex-shrink-0" /> Dentro do Horário
            </span>
            <span className="text-3xl font-black text-emerald-400 mt-auto">{metrics.businessHoursStats?.businessHoursCount || 0}</span>
            <span className="text-xs text-slate-300 font-medium mt-2">Comercial (Seg-Sex)</span>
          </div>
          
          {/* Fora do Horário */}
          <div className="bg-slate-900/50 border border-amber-500/30 p-4 rounded-xl flex flex-col items-center text-center transition-all hover:-translate-y-1 hover:border-amber-500/50 glow-amber-sm">
            <span className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1 justify-center w-full text-center">
              <Zap className="w-3 h-3 flex-shrink-0" /> Fora do Horário
            </span>
            <span className="text-3xl font-black text-amber-400 mt-auto">{metrics.businessHoursStats?.outsideBusinessHoursCount || 0}</span>
            <span className="text-xs text-slate-300 font-medium mt-2">Plantão/Finais de semana</span>
          </div>

          {/* Volumetria do Mês */}
          <div className="bg-slate-900/50 border border-indigo-500/30 p-4 rounded-xl flex flex-col items-center text-center transition-all hover:-translate-y-1 hover:border-indigo-500/50 glow-indigo-sm">
            <span className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1 justify-center w-full text-center">
              <Calendar className="w-3 h-3 flex-shrink-0" /> Volumetria do Mês
            </span>
            <span className="text-3xl font-black text-indigo-400 mt-auto">{metrics.businessHoursStats?.thisMonthCount || 0}</span>
            <span className="text-xs text-slate-300 font-medium mt-2">Mês base da planilha</span>
          </div>

          {/* Chamados Sem Solução */}
          <div className="bg-slate-900/50 border border-rose-500/30 p-4 rounded-xl flex flex-col items-center text-center transition-all hover:-translate-y-1 hover:border-rose-500/50 glow-rose-sm">
            <span className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1 justify-center w-full text-center">
              <AlertCircle className="w-3 h-3 flex-shrink-0" /> Sem Solução
            </span>
            <span className="text-3xl font-black text-rose-400 mt-auto">{metrics.businessHoursStats?.unresolvedCount || 0}</span>
            <span className="text-xs text-slate-300 font-medium mt-2">Abertos pendentes</span>
          </div>

          {/* Tempo Médio Atendimento */}
          <div className="bg-slate-900/50 border border-cyan-500/30 p-4 rounded-xl flex flex-col items-center text-center transition-all hover:-translate-y-1 hover:border-cyan-500/50 glow-cyan-sm">
            <span className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1 justify-center w-full text-center">
              <CheckCircle2 className="w-3 h-3 flex-shrink-0" /> Tempo Médio
            </span>
            <span className="text-3xl font-black text-cyan-400 mt-auto">{formatMinsToHours(metrics.businessHoursStats?.avgResolutionTimeMins || 0)}</span>
            <span className="text-xs text-slate-300 font-medium mt-2">Abertura até Fechamento</span>
          </div>
        </div>
      </div>

      {/* GRÁFICOS INTERATIVOS CONSOLIDADOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gráfico 1: Comparativo SLA Resposta vs Solução */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                Comparativo de Conformidade de SLA (%)
              </h3>
              <p className="text-xs text-slate-400">Percentual de cumprimento entre os dois cenários</p>
            </div>
          </div>
          <div className="flex flex-1 gap-4 mt-2">
             <div className="flex-1 rounded-2xl p-6 flex flex-col justify-center items-center text-center relative overflow-hidden bg-[#0f766e]">
                <span className="text-sm font-bold text-white/90 z-10 mb-2">SLA de Resposta no prazo</span>
                <span className="text-6xl lg:text-7xl font-black text-white z-10 tracking-tighter drop-shadow-md">{metrics.slaResponsePercentage}%</span>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-0"></div>
             </div>
             <div className="flex-1 rounded-2xl p-6 flex flex-col justify-center items-center text-center relative overflow-hidden bg-[#0f766e]">
                <span className="text-sm font-bold text-white/90 z-10 mb-2">SLA de Solução no prazo</span>
                <span className="text-6xl lg:text-7xl font-black text-white z-10 tracking-tighter drop-shadow-md">{metrics.slaSolutionPercentage}%</span>
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-0"></div>
             </div>
          </div>
        </div>

        {/* Gráfico 2: Top Clientes por Volume de Chamados */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-400" />
                Top Clientes Atendidos
              </h3>
              <p className="text-xs text-slate-400">Volume acumulado por empresa parceira</p>
            </div>
          </div>
          <div className="h-64">
            <Bar data={clientChartData} options={{ 
              ...chartOptions, 
              indexAxis: 'y',
              plugins: {
                ...chartOptions.plugins,
                datalabels: {
                  display: true,
                  color: 'white',
                  font: { weight: 'bold', size: 14 },
                  formatter: (value) => value > 0 ? value : ''
                }
              }
            }} />
          </div>
        </div>

      </div>

      {/* GRÁFICOS DE FLUXO E CATEGORIAS (MOVIDOS DE CATEGORY ANALYSIS) */}
      
      {/* Gráficos de Linha do Tempo (Hora do Dia vs Dia do Mês) */}
      <div className="grid grid-cols-1 gap-6 mt-6">
        {/* Gráfico de Abertura por Hora */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-400" />
              Abertura de Tickets por Horário do Dia
            </h3>
            <p className="text-xs text-slate-400">Distribuição do volume de chamados das 00h às 23h</p>
          </div>
          <div className="h-64 mt-4 bg-[#1a1c23]/50 rounded-xl p-4 border border-slate-800/50">
            <Bar 
              data={{
                labels: computeHourlyFlow(metrics.filteredTickets).map(h => h.hour),
                datasets: [{
                  label: 'Abertura de Tickets',
                  data: computeHourlyFlow(metrics.filteredTickets).map(h => h.count),
                  backgroundColor: '#0d9488',
                  hoverBackgroundColor: '#14b8a6',
                  borderRadius: 4,
                  barPercentage: 0.8,
                  categoryPercentage: 0.9,
                }]
              }} 
              options={{
                ...chartOptions, 
                plugins: { ...chartOptions.plugins, legend: { display: false } },
                scales: {
                  ...chartOptions.scales,
                  x: { ...chartOptions.scales.x, grid: { display: false } }
                }
              }} 
            />
          </div>
        </div>

        {/* Gráfico de Abertura por Dia do Mês */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-400" />
              Abertura de Tickets por Dia do Mês
            </h3>
            <p className="text-xs text-slate-400">Distribuição do volume de chamados do dia 01 ao dia 31</p>
          </div>
          <div className="h-64 mt-4 bg-[#1a1c23]/50 rounded-xl p-4 border border-slate-800/50">
            <Bar 
              data={{
                labels: computeMonthDaysFlow(metrics.filteredTickets).map(d => d.day),
                datasets: [{
                  label: 'Tickets Abertos',
                  data: computeMonthDaysFlow(metrics.filteredTickets).map(d => d.count),
                  backgroundColor: '#059669',
                  hoverBackgroundColor: '#10b981',
                  borderRadius: 4,
                  barPercentage: 0.8,
                  categoryPercentage: 0.9,
                }]
              }} 
              options={{
                ...chartOptions, 
                plugins: { ...chartOptions.plugins, legend: { display: false } },
                scales: {
                  ...chartOptions.scales,
                  x: { ...chartOptions.scales.x, grid: { display: false } }
                }
              }} 
            />
          </div>
        </div>
      </div>

      {/* Ranking de Categorias / Tecnologias */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Tags className="w-4 h-4 text-purple-400" />
            Ranking de Volume e SLA por Categoria de Tecnologia
          </h3>
          <span className="text-[11px] text-slate-400">
            Clique em uma tecnologia para filtrar os dados do painel
          </span>
        </div>
        
        {(() => {
          const catStats = computeCategoryStats(metrics.filteredTickets);
          const selectedCategories = filters?.categories || [];

          if (catStats.length === 0) {
            return (
              <div className="p-8 text-center bg-slate-900/50 border border-slate-800 rounded-xl">
                <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                <p className="text-slate-400">Nenhuma categoria de tecnologia encontrada para os filtros selecionados.</p>
              </div>
            );
          }
          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {catStats.map(cat => {
                const isSelected = selectedCategories.includes(cat.name);
                return (
                  <div 
                    key={cat.name} 
                    onClick={() => {
                      if (!setFilters) return;
                      const nextCats = isSelected
                        ? selectedCategories.filter(c => c !== cat.name)
                        : [...selectedCategories, cat.name];
                      setFilters({ ...filters, categories: nextCats });
                    }}
                    className={`glass-panel p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.02] flex flex-col justify-between ${
                      isSelected 
                        ? 'border-purple-500 bg-purple-950/20 shadow-lg shadow-purple-500/10' 
                        : 'border-slate-800/80 hover:border-purple-500/40'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border truncate max-w-[80%] ${
                          isSelected 
                            ? 'bg-purple-500/30 text-purple-200 border-purple-400' 
                            : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                        }`}>
                          {isSelected ? `✓ ${cat.name}` : cat.name}
                        </span>
                        <span className="text-sm font-black text-white">{cat.total}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 mb-4">Total de Chamados</p>
                    </div>
                    
                    <div className="space-y-3 pt-3 border-t border-slate-800/60">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-500"/> SLA Cumprido</span>
                        <span className="font-bold text-emerald-400">{cat.slaMet}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1"><XCircle className="w-3 h-3 text-rose-500"/> SLA Violado</span>
                        <span className="font-bold text-rose-400">{cat.slaBreached}</span>
                      </div>
                      <div className="w-full bg-slate-900 h-2 rounded-full mt-2 overflow-hidden border border-slate-800">
                        <div 
                          className={`h-full rounded-full ${cat.slaPercentage >= 90 ? 'bg-emerald-500' : cat.slaPercentage >= 75 ? 'bg-amber-400' : 'bg-rose-500'}`}
                          style={{ width: `${cat.slaPercentage}%` }}
                        />
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-300">{cat.slaPercentage}% de Sucesso</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

    </div>
  );
}
