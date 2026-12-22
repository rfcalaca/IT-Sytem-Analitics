import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import CollaboratorRanking from './components/CollaboratorRanking';
import TicketOffenders from './components/TicketOffenders';
import ManagerKanban from './components/ManagerKanban';
import RecommendationsEngine from './components/RecommendationsEngine';
import ModalTicketDetail from './components/ModalTicketDetail';
import CollaboratorAnalysis from './components/CollaboratorAnalysis';
import GlobalFilterBar from './components/GlobalFilterBar';
import AuthScreen from './components/AuthScreen';
import UserManagement from './components/UserManagement';

import { AuthProvider, useAuth } from './context/AuthContext';
import { 
  loadTicketsFromSupabase, 
  syncTicketsToSupabase, 
  loadResponsibilitiesFromSupabase, 
  syncResponsibilitiesToSupabase 
} from './lib/supabaseSync';

import { 
  parseResponseTicketsCSV, 
  parseSolutionTicketsCSV, 
  mergeTicketsData 
} from './utils/csvParser';
import { computeMetrics, generateSmartRecommendations } from './utils/analyticsEngine';
import { initialResponsibilities, defaultCategories } from './data/initialResponsibilities';

function MainDashboard() {
  const { user, loading, isConfigured } = useAuth();
  const [demoMode, setDemoMode] = useState(false);

  const [responseTicketsRaw, setResponseTicketsRaw] = useState(() => {
    const saved = localStorage.getItem('grafana_response_tickets_raw');
    return saved ? JSON.parse(saved) : [];
  });

  const [solutionTicketsRaw, setSolutionTicketsRaw] = useState(() => {
    const saved = localStorage.getItem('grafana_solution_tickets_raw');
    return saved ? JSON.parse(saved) : [];
  });

  const [responsibilities, setResponsibilities] = useState(() => {
    const saved = localStorage.getItem('manager_responsibilities');
    return saved ? JSON.parse(saved) : initialResponsibilities;
  });

  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('manager_kanban_categories');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error('Erro ao ler categorias salvas', e);
      }
    }
    return defaultCategories;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [uploadFeedback, setUploadFeedback] = useState(null);
  const [selectedCollaboratorForAnalysis, setSelectedCollaboratorForAnalysis] = useState('');

  const [filters, setFilters] = useState({
    client: 'all',
    teams: [],
    categories: [],
    collaboratorId: 'all',
    collaborators: [],
    period: 'all'
  });

  // Carregar dados remotos do Supabase e garantir isolamento total por usuário
  useEffect(() => {
    if (user && isConfigured) {
      // Limpar dados na troca de usuário para isolamento completo
      setResponseTicketsRaw([]);
      setSolutionTicketsRaw([]);
      setResponsibilities(initialResponsibilities);
      setFilters({ client: 'all', teams: [], categories: [], collaboratorId: 'all', collaborators: [], period: 'all' });

      loadTicketsFromSupabase(user.id).then(tickets => {
        if (tickets && tickets.length > 0) {
          const resp = tickets.filter(t => t.hasResponseData);
          const sol = tickets.filter(t => t.hasSolutionData);
          setResponseTicketsRaw(resp);
          setSolutionTicketsRaw(sol);
        }
      });

      loadResponsibilitiesFromSupabase(user.id).then(respItems => {
        if (respItems && respItems.length > 0) {
          setResponsibilities(respItems);
        }
      });
    }
  }, [user?.id, isConfigured]);

  // Persistir no localStorage
  useEffect(() => {
    localStorage.setItem('grafana_response_tickets_raw', JSON.stringify(responseTicketsRaw));
  }, [responseTicketsRaw]);

  useEffect(() => {
    localStorage.setItem('grafana_solution_tickets_raw', JSON.stringify(solutionTicketsRaw));
  }, [solutionTicketsRaw]);

  useEffect(() => {
    localStorage.setItem('manager_responsibilities', JSON.stringify(responsibilities));
    if (user && isConfigured) {
      syncResponsibilitiesToSupabase(user.id, responsibilities);
    }
  }, [responsibilities, user, isConfigured]);

  useEffect(() => {
    localStorage.setItem('manager_kanban_categories', JSON.stringify(categories));
  }, [categories]);

  // Upload 1: SLA de Resposta
  const handleUploadResponseCSV = (csvText) => {
    const result = parseResponseTicketsCSV(csvText);
    
    if (result && result.items && result.items.length > 0) {
      setResponseTicketsRaw(result.items);
      setActiveTab('dashboard');
      setUploadFeedback({
        type: 'success',
        title: 'Planilha 1 (SLA de Resposta) Carregada!',
        message: `${result.items.length} tickets de resposta processados com sucesso.`,
        headers: result.rawHeaders
      });

      // Sincronizar com Supabase se logado
      if (user && isConfigured) {
        const merged = mergeTicketsData(result.items, solutionTicketsRaw);
        syncTicketsToSupabase(user.id, merged);
      }
    } else {
      setUploadFeedback({
        type: 'error',
        title: 'Atenção no Upload da Planilha de Resposta',
        message: result.error || 'Não foi possível extrair tickets desta planilha.',
        headers: result.rawHeaders || []
      });
    }
  };

  // Upload 2: SLA de Solução
  const handleUploadSolutionCSV = (csvText) => {
    const result = parseSolutionTicketsCSV(csvText);

    if (result && result.items && result.items.length > 0) {
      setSolutionTicketsRaw(result.items);
      setActiveTab('dashboard');
      setUploadFeedback({
        type: 'success',
        title: 'Planilha 2 (SLA de Solução) Carregada!',
        message: `${result.items.length} tickets de solução processados com sucesso.`,
        headers: result.rawHeaders
      });

      // Sincronizar com Supabase se logado
      if (user && isConfigured) {
        const merged = mergeTicketsData(responseTicketsRaw, result.items);
        syncTicketsToSupabase(user.id, merged);
      }
    } else {
      setUploadFeedback({
        type: 'error',
        title: 'Atenção no Upload da Planilha de Solução',
        message: result.error || 'Não foi possível extrair tickets desta planilha.',
        headers: result.rawHeaders || []
      });
    }
  };

  const handleClearData = () => {
    setResponseTicketsRaw([]);
    setSolutionTicketsRaw([]);
    localStorage.removeItem('grafana_response_tickets_raw');
    localStorage.removeItem('grafana_solution_tickets_raw');
    setFilters({ client: 'all', teams: [], categories: [], collaboratorId: 'all', collaborators: [], period: 'all' });
    setUploadFeedback(null);
  };

  const handleApplyRecommendation = (rec) => {
    const match = responsibilities.find(r => r.title === rec.responsibilityTitle || r.category === rec.linkedCategory);
    if (match) {
      setResponsibilities(prev => prev.map(r => r.id === match.id ? { ...r, status: 'em_andamento' } : r));
      setActiveTab('kanban');
    } else {
      setActiveTab('kanban');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080c14] flex flex-col justify-center items-center text-white font-sans">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
        <p className="text-xs text-slate-400 font-semibold">Carregando painel e autenticação...</p>
      </div>
    );
  }

  // Tela de Login Obrigatória: Se não houver usuário autenticado, exibe a tela de login
  if (!user) {
    return <AuthScreen />;
  }

  const mergedTickets = mergeTicketsData(responseTicketsRaw, solutionTicketsRaw);
  const metrics = computeMetrics(mergedTickets, filters);
  const smartRecommendations = generateSmartRecommendations(metrics, responsibilities);

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col font-sans">
      
      {/* Cabeçalho */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        responseCount={responseTicketsRaw.length}
        solutionCount={solutionTicketsRaw.length}
        onUploadResponseCSV={handleUploadResponseCSV}
        onUploadSolutionCSV={handleUploadSolutionCSV}
        onClearData={handleClearData}
        recommendationsCount={smartRecommendations.length}
        metrics={metrics}
        filteredTickets={metrics.filteredTickets}
        monthLabel={metrics.businessHoursStats?.monthLabel}
      />

      {/* BANNER / FEEDBACK DO UPLOAD */}
      {uploadFeedback && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 w-full">
          <div className={`p-4 rounded-2xl border flex items-center justify-between shadow-lg ${
            uploadFeedback.type === 'success' 
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' 
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}>
            <div>
              <h4 className="font-extrabold text-sm flex items-center gap-2">
                <span>{uploadFeedback.type === 'success' ? '✅' : '⚠️'}</span>
                <span>{uploadFeedback.title}</span>
              </h4>
              <p className="text-xs mt-0.5 opacity-90">{uploadFeedback.message}</p>
              {uploadFeedback.headers && uploadFeedback.headers.length > 0 && (
                <span className="text-[10px] opacity-75 mt-1 block">
                  Cabeçalhos lidos na planilha: <code>{uploadFeedback.headers.join(' | ')}</code>
                </span>
              )}
            </div>

            <button
              onClick={() => setUploadFeedback(null)}
              className="px-3 py-1 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-xs font-bold transition-all ml-4"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {metrics.totalTickets > 0 && (
          <GlobalFilterBar
            metrics={metrics}
            filters={filters}
            setFilters={setFilters}
          />
        )}

        {activeTab === 'dashboard' && (
          <ExecutiveDashboard
            metrics={metrics}
            filters={filters}
            setFilters={setFilters}
            onSelectTicket={setSelectedTicket}
            onUploadResponseCSV={handleUploadResponseCSV}
            onUploadSolutionCSV={handleUploadSolutionCSV}
          />
        )}

        {activeTab === 'ranking' && (
          <CollaboratorRanking
            stats={metrics.collaboratorStats}
            onSelectCollaborator={(col) => {
              setSelectedCollaboratorForAnalysis(col.id || col.name);
              setActiveTab('collaborator_analysis');
            }}
          />
        )}

        {activeTab === 'offenders' && (
          <TicketOffenders
            metrics={metrics}
            onSelectTicket={setSelectedTicket}
          />
        )}

        {activeTab === 'collaborator_analysis' && (
          <CollaboratorAnalysis
            metrics={metrics}
            selectedCollabId={selectedCollaboratorForAnalysis}
            onSelectCollabId={setSelectedCollaboratorForAnalysis}
          />
        )}

        {activeTab === 'kanban' && (
          <ManagerKanban
            responsibilities={responsibilities}
            setResponsibilities={setResponsibilities}
            categories={categories}
            setCategories={setCategories}
          />
        )}

        {activeTab === 'recommendations' && (
          <RecommendationsEngine
            metrics={metrics}
            responsibilities={responsibilities}
            onApplyRecommendation={handleApplyRecommendation}
          />
        )}

        {activeTab === 'users' && (
          <UserManagement />
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            © 2026 Grafana Ticket Metrics & Leadership Hub • Dual Upload System
          </span>
          <span className="text-slate-600">
            SLA de Resposta + SLA de Solução • Protegido via Supabase Auth & PostgreSQL
          </span>
        </div>
      </footer>

      {selectedTicket && (
        <ModalTicketDetail
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainDashboard />
    </AuthProvider>
  );
}
