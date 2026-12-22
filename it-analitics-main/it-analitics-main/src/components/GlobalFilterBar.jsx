import React, { useEffect } from 'react';
import { Calendar, Building2, Users, UserCheck, Tags } from 'lucide-react';
import MultiSelectDropdown from './MultiSelectDropdown';

export default function GlobalFilterBar({ metrics, filters, setFilters }) {
  const dynamicClients = metrics.dynamicOptions?.clients || [];
  const dynamicTeams = metrics.dynamicOptions?.teams || [];
  const dynamicCategories = metrics.dynamicOptions?.categories || [];
  const dynamicCollaborators = metrics.dynamicOptions?.collaborators || [];

  // Auto-ajustar seleções ativas se deixarem de existir nas opções dinâmicas da tecnologia selecionada
  useEffect(() => {
    if (!setFilters) return;
    let needsUpdate = false;
    let nextCollaborators = filters.collaborators || [];
    let nextTeams = filters.teams || [];
    let nextClient = filters.client || 'all';

    if (nextCollaborators.length > 0 && dynamicCollaborators.length > 0) {
      const validCollabSet = new Set(dynamicCollaborators.map(c => c.id));
      const filteredCols = nextCollaborators.filter(id => validCollabSet.has(id));
      if (filteredCols.length !== nextCollaborators.length) {
        nextCollaborators = filteredCols;
        needsUpdate = true;
      }
    }

    if (nextTeams.length > 0 && dynamicTeams.length > 0) {
      const validTeamSet = new Set(dynamicTeams);
      const filteredTeams = nextTeams.filter(t => validTeamSet.has(t));
      if (filteredTeams.length !== nextTeams.length) {
        nextTeams = filteredTeams;
        needsUpdate = true;
      }
    }

    if (nextClient !== 'all' && dynamicClients.length > 0 && !dynamicClients.includes(nextClient)) {
      nextClient = 'all';
      needsUpdate = true;
    }

    if (needsUpdate) {
      setFilters(prev => ({
        ...prev,
        collaborators: nextCollaborators,
        teams: nextTeams,
        client: nextClient
      }));
    }
  }, [filters.categories, dynamicCollaborators, dynamicTeams, dynamicClients]);

  const hasActiveFilters = 
    filters.client !== 'all' || 
    (filters.teams && filters.teams.length > 0) || 
    (filters.categories && filters.categories.length > 0) || 
    (filters.collaborators && filters.collaborators.length > 0);

  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 border border-slate-800 relative z-40 mb-6">
      <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300">
        <Calendar className="w-4 h-4 text-indigo-400" />
        <span>Filtros Específicos:</span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Filtro por Cliente */}
        {dynamicClients.length > 0 && (
          <div className="flex items-center space-x-1.5 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-slate-400">Cliente:</span>
            <select
              value={filters.client || 'all'}
              onChange={(e) => setFilters({ ...filters, client: e.target.value })}
              className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-slate-900">Todos os Clientes ({dynamicClients.length})</option>
              {dynamicClients.map(c => (
                <option key={c} value={c} className="bg-slate-900">{c}</option>
              ))}
            </select>
          </div>
        )}

        {/* Filtro por Equipe (MultiSelect) */}
        {dynamicTeams.length > 0 && (
          <MultiSelectDropdown
            icon={Users}
            colorClass="text-cyan-400"
            placeholder="Equipes"
            options={dynamicTeams.map(t => ({ value: t, label: t }))}
            selectedValues={filters.teams || []}
            onChange={(newTeams) => setFilters({ ...filters, teams: newTeams })}
          />
        )}

        {/* Filtro por Tecnologia / Categoria (MultiSelect) */}
        {dynamicCategories.length > 0 && (
          <MultiSelectDropdown
            icon={Tags}
            colorClass="text-purple-400"
            placeholder="Tecnologias / Categorias"
            options={dynamicCategories.map(c => ({ value: c, label: c }))}
            selectedValues={filters.categories || []}
            onChange={(newCategories) => setFilters({ ...filters, categories: newCategories })}
          />
        )}

        {/* Filtro por Atendente (MultiSelect) */}
        {dynamicCollaborators.length > 0 && (
          <MultiSelectDropdown
            icon={UserCheck}
            colorClass="text-emerald-400"
            placeholder="Atendentes"
            options={dynamicCollaborators.map(c => ({ value: c.id, label: c.name }))}
            selectedValues={filters.collaborators || []}
            onChange={(newCollabs) => setFilters({ ...filters, collaborators: newCollabs })}
          />
        )}

        {hasActiveFilters && (
          <button
            onClick={() => setFilters({ client: 'all', teams: [], categories: [], collaboratorId: 'all', collaborators: [], period: 'all' })}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all"
          >
            Limpar Filtros
          </button>
        )}
      </div>
    </div>
  );
}
