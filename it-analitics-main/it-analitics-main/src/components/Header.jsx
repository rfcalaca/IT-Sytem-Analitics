import React, { useRef } from 'react';
import { 
  BarChart3, 
  Trophy, 
  AlertTriangle, 
  CheckSquare, 
  Sparkles, 
  Upload, 
  Download,
  Database,
  ShieldCheck,
  Trash2,
  CheckCircle2,
  Clock,
  UserSearch,
  Tags,
  Calendar,
  LogOut,
  User,
  Users
} from 'lucide-react';
import { exportDashboardToExcel } from '../utils/exportUtils';
import { useAuth } from '../context/AuthContext';

export default function Header({ 
  activeTab, 
  setActiveTab, 
  responseCount,
  solutionCount,
  onUploadResponseCSV,
  onUploadSolutionCSV,
  onClearData,
  recommendationsCount = 0,
  metrics,
  filteredTickets = [],
  monthLabel
}) {
  const { user, profile, signOut } = useAuth();
  const fileInputRespRef = useRef(null);
  const fileInputSolRef = useRef(null);

  const handleResponseFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => onUploadResponseCSV(ev.target.result);
      reader.readAsText(file);
    }
  };

  const handleSolutionFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => onUploadSolutionCSV(ev.target.result);
      reader.readAsText(file);
    }
  };

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between py-4 gap-4">
          
          {/* Logo & Marca */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/25 flex items-center justify-center">
              <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-extrabold text-white tracking-tight">
                  Grafana <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">Ticket Analytics</span>
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <ShieldCheck className="w-3 h-3" /> IT Leadership
                </span>
                {monthLabel && monthLabel !== 'Mês Atual' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Calendar className="w-3 h-3" /> {monthLabel}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Upload duplo inteligente: Planilha de SLA de Resposta + Planilha de SLA de Solução
              </p>
            </div>
          </div>

          {/* DOIS UPLOADS SEPARADOS (RESPOSTA E SOLUÇÃO) */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Inputs de Arquivo Ocultos */}
            <input type="file" ref={fileInputRespRef} onChange={handleResponseFileChange} accept=".csv,.txt,.tsv" className="hidden" />
            <input type="file" ref={fileInputSolRef} onChange={handleSolutionFileChange} accept=".csv,.txt,.tsv" className="hidden" />

            {/* Upload 1: SLA de Resposta */}
            <button
              onClick={() => fileInputRespRef.current?.click()}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                responseCount > 0 
                  ? 'bg-cyan-950/40 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-900/60' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'
              }`}
              title="Carregar Planilha de Tickets de Resposta (Ticket, SLA, Previsão de resposta, Resposta, Cliente, Equipe, Atendente)"
            >
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>
                {responseCount > 0 ? `1. Resposta (${responseCount})` : '1. Upload Resposta'}
              </span>
            </button>

            {/* Upload 2: SLA de Solução */}
            <button
              onClick={() => fileInputSolRef.current?.click()}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
                solutionCount > 0 
                  ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-900/60' 
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20'
              }`}
              title="Carregar Planilha de Tickets de Solução (Ticket, SLA, Previsão de solução, Solução, Cliente, Equipe, Atendente)"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>
                {solutionCount > 0 ? `2. Solução (${solutionCount})` : '2. Upload Solução'}
              </span>
            </button>

            {/* Limpar Dados */}
            {(responseCount > 0 || solutionCount > 0) && (
              <button
                onClick={onClearData}
                className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-rose-600/10 hover:bg-rose-600/20 text-rose-300 text-xs font-medium border border-rose-500/20 transition-all"
                title="Zerar dados das duas planilhas"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Zerar</span>
              </button>
            )}

            {(responseCount > 0 || solutionCount > 0) && (
              <button 
                onClick={() => exportDashboardToExcel(metrics)}
                className="p-2 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-xl text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-2 group text-xs"
                title="Exportar Dashboard para Excel (.xlsx)"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>Exportar</span>
              </button>
            )}

            {/* Perfil & Logout do Usuário */}
            {user && (
              <div className="flex items-center space-x-2 border-l border-slate-800 pl-3 ml-1">
                <div className="flex items-center space-x-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
                  <div className="w-6 h-6 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-extrabold text-[11px]">
                    {user.email ? user.email[0].toUpperCase() : 'U'}
                  </div>
                  <span className="text-slate-300 font-medium max-w-[120px] truncate hidden md:inline">
                    {user.user_metadata?.full_name || user.email}
                  </span>
                </div>
                <button
                  onClick={signOut}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition-all text-xs flex items-center gap-1.5"
                  title="Sair do Sistema"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Sair</span>
                </button>
              </div>
            )}

          </div>

        </div>

        {/* Abas de Navegação Principal */}
        <div className="flex flex-wrap gap-2 border-t border-slate-800/60 py-3">
          <TabButton
            active={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
            icon={BarChart3}
            label="Dashboard Consolidado"
          />
          <TabButton
            active={activeTab === 'ranking'}
            onClick={() => setActiveTab('ranking')}
            icon={Trophy}
            label="Ranking dos Atendentes"
            badge={responseCount > 0 || solutionCount > 0 ? "Com SLA Dual" : null}
          />
          <TabButton
            active={activeTab === 'offenders'}
            onClick={() => setActiveTab('offenders')}
            icon={AlertTriangle}
            label="Ticket Offenders"
          />
          <TabButton
            active={activeTab === 'collaborator_analysis'}
            onClick={() => setActiveTab('collaborator_analysis')}
            icon={UserSearch}
            label="Análise por Atendente"
          />
          <TabButton
            active={activeTab === 'kanban'}
            onClick={() => setActiveTab('kanban')}
            icon={CheckSquare}
            label="Kanban de Gestão & Atribuições"
          />
          {/* Aba de IA Insights oculta temporariamente conforme solicitado */}
          {/* <TabButton
            active={activeTab === 'recommendations'}
            onClick={() => setActiveTab('recommendations')}
            icon={Sparkles}
            label="IA Insights & Recomendações"
            count={recommendationsCount}
            highlight={recommendationsCount > 0}
          /> */}

          {profile?.role === 'admin' && (
            <TabButton
              active={activeTab === 'users'}
              onClick={() => setActiveTab('users')}
              icon={Users}
              label="Gerenciar Usuários"
              highlight={activeTab === 'users'}
            />
          )}
        </div>

      </div>
    </header>
  );
}

function TabButton({ active, onClick, icon: Icon, label, badge, count, highlight }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
        active 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' 
          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
      }`}
    >
      <Icon className={`w-4 h-4 ${active ? 'text-white' : highlight ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
      <span>{label}</span>
      {badge && (
        <span className="ml-1.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          {badge}
        </span>
      )}
      {count > 0 && (
        <span className={`ml-1.5 px-2 py-0.5 text-[10px] font-bold rounded-full ${
          active ? 'bg-white text-indigo-600' : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
        }`}>
          {count}
        </span>
      )}
    </button>
  );
}
