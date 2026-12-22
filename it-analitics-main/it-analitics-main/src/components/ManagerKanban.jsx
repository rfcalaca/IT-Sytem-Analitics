import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Filter, 
  Search, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight,
  MessageSquare,
  ListTodo,
  Edit3,
  SlidersHorizontal,
  X,
  FolderPlus,
  Settings2
} from 'lucide-react';
import ModalKanbanDetail from './ModalKanbanDetail';
import ModalCategoryManager from './ModalCategoryManager';

export default function ManagerKanban({ 
  responsibilities = [], 
  setResponsibilities,
  categories = [],
  setCategories
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Estado para formulário de rápida adição
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState(categories[0] || 'Gestão da Equipe');
  const [newTaskPriority, setNewTaskPriority] = useState('media');
  const [newTaskEstimatedTime, setNewTaskEstimatedTime] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Estado para modal de gestão de categorias (áreas)
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  // Estado para modal de edição detalhada da atribuição
  const [editingTask, setEditingTask] = useState(null);

  const handleCategoryRenamed = (oldName, newName) => {
    if (selectedCategory === oldName) {
      setSelectedCategory(newName);
    }
    if (newTaskCategory === oldName) {
      setNewTaskCategory(newName);
    }
  };

  const handleCategoryDeleted = (deletedCat, targetCat) => {
    if (selectedCategory === deletedCat) {
      setSelectedCategory('all');
    }
    if (newTaskCategory === deletedCat) {
      setNewTaskCategory(targetCat || categories[0] || '');
    }
  };

  // Alternar status da tarefa no Kanban
  const handleStatusChange = (id, newStatus) => {
    setResponsibilities(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
  };

  // Alternar subtask checklist diretamente no card
  const handleToggleSubtask = (respId, subId, e) => {
    e.stopPropagation(); // Evitar abrir modal ao clicar no checkbox
    setResponsibilities(prev => prev.map(r => {
      if (r.id === respId) {
        const updatedSubs = (r.subtasks || []).map(s => s.id === subId ? { ...s, completed: !s.completed } : s);
        return { ...r, subtasks: updatedSubs };
      }
      return r;
    }));
  };

  // Adicionar nova responsabilidade rápida
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask = {
      id: `resp-custom-${Date.now()}`,
      category: newTaskCategory,
      title: newTaskTitle.trim(),
      description: 'Demanda criada pelo gestor no workbench.',
      status: 'a_fazer',
      priority: newTaskPriority,
      estimatedTime: newTaskEstimatedTime,
      frequency: 'Semanal',
      subtasks: [],
      timeline: [
        {
          id: `tl-init-${Date.now()}`,
          timestamp: new Date().toISOString(),
          text: 'Atribuição criada no Workbench de Gestão.',
          author: 'Gestor'
        }
      ]
    };

    setResponsibilities(prev => [newTask, ...prev]);
    setNewTaskTitle('');
    setNewTaskEstimatedTime('');
    setShowAddForm(false);
  };

  // Salvar edições vindas do Modal
  const handleSaveTask = (updatedTask) => {
    setResponsibilities(prev => prev.map(r => r.id === updatedTask.id ? updatedTask : r));
  };

  // Excluir tarefa do Modal
  const handleDeleteTask = (taskId) => {
    setResponsibilities(prev => prev.filter(r => r.id !== taskId));
  };

  // Filtragem multi-critério (Categoria + Prioridade + Busca textual)
  const filteredTasks = responsibilities.filter(task => {
    // Filtro por Categoria
    if (selectedCategory !== 'all' && task.category !== selectedCategory) return false;
    
    // Filtro por Prioridade
    if (selectedPriorityFilter !== 'all' && task.priority !== selectedPriorityFilter) return false;
    
    // Filtro por Pesquisa Textual
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = task.description ? task.description.toLowerCase().includes(q) : false;
      const matchCategory = task.category.toLowerCase().includes(q);
      const matchTimeline = (task.timeline || []).some(item => item.text.toLowerCase().includes(q));
      
      if (!matchTitle && !matchDesc && !matchCategory && !matchTimeline) {
        return false;
      }
    }
    
    return true;
  });

  // Calcular progresso geral
  const totalTasks = responsibilities.length;
  const completedTasks = responsibilities.filter(r => r.status === 'concluido' || r.status === 'recorrente').length;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const columns = [
    { id: 'a_fazer', title: 'A Fazer', color: 'border-slate-700 bg-slate-900/40 text-slate-300' },
    { id: 'em_andamento', title: 'Em Andamento', color: 'border-indigo-500/40 bg-indigo-950/10 text-indigo-300' },
    { id: 'concluido', title: 'Concluído', color: 'border-emerald-500/40 bg-emerald-950/10 text-emerald-300' },
    { id: 'recorrente', title: 'Rotina Recorrente', color: 'border-purple-500/40 bg-purple-950/10 text-purple-300' }
  ];

  const priorityBadges = {
    critica: { label: 'CRÍTICA', style: 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-black' },
    alta: { label: 'ALTA', style: 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold' },
    media: { label: 'MÉDIA', style: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    baixa: { label: 'BAIXA', style: 'bg-slate-800 text-slate-400 border-slate-700' }
  };

  return (
    <div className="space-y-6">

      {/* CABEÇALHO DO WORKBENCH DO GESTOR */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-indigo-400" />
                Workbench de Gestão & Checklist de Responsabilidades
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {responsibilities.length} Atribuições
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Matriz Kanban para planejamento de rotina de liderança, acompanhamento de demandas e controle com timeline de evolução.
            </p>
          </div>

          {/* Barra de Progresso Geral */}
          <div className="flex items-center space-x-4 bg-slate-900/80 px-4 py-3 rounded-xl border border-slate-800 min-w-[280px]">
            <div className="flex-1">
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-400">Progresso do Planejamento</span>
                <span className="text-emerald-400">{progressPct}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Atribuição</span>
            </button>
          </div>
        </div>

        {/* BARRA DE PESQUISA E FILTROS DE CATEGORIA E CRITICIDADE */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-slate-800">
          
          {/* Categorias (Áreas) */}
          <div className="flex flex-wrap gap-1.5 flex-1 items-center">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === 'all'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Todas as Áreas ({responsibilities.length})
            </button>

            {categories.map(cat => {
              const count = responsibilities.filter(r => r.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}

            {/* BOTÃO PARA GERENCIAR (CRIAR, EDITAR, EXCLUIR) CATEGORIAS */}
            <button
              onClick={() => setShowCategoryManager(true)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 hover:border-indigo-500/60 transition-all flex items-center gap-1.5 shadow-sm active:scale-95 ml-1"
              title="Autonomia para criar, renomear e excluir áreas/categorias"
            >
              <FolderPlus className="w-3.5 h-3.5 text-indigo-400" />
              <span>Gerenciar Áreas</span>
            </button>
          </div>

          {/* Filtro de Criticidade + Input de Busca */}
          <div className="flex items-center gap-2">
            
            {/* Campo de Busca */}
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar em demandas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Filtro por Criticidade */}
            <select
              value={selectedPriorityFilter}
              onChange={(e) => setSelectedPriorityFilter(e.target.value)}
              className="bg-slate-900 text-slate-300 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">Todas Criticidades</option>
              <option value="critica">🔴 Crítica</option>
              <option value="alta">🟠 Alta</option>
              <option value="media">🟡 Média</option>
              <option value="baixa">⚪ Baixa</option>
            </select>

          </div>

        </div>

        {/* FORMULÁRIO RÁPIDO DE NOVA ATRIBUIÇÃO */}
        {showAddForm && (
          <form onSubmit={handleAddTask} className="p-4 rounded-xl bg-slate-900 border border-indigo-500/40 flex flex-col md:flex-row items-stretch md:items-center gap-3 animate-fadeIn">
            <input
              type="text"
              placeholder="Título da atribuição (ex: Treinamento em diagnóstico de VPN Fortinet...)"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="flex-1 bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs border border-slate-700 focus:outline-none focus:border-indigo-500"
              required
            />
            
            <div className="flex gap-2">
              <select
                value={newTaskCategory}
                onChange={(e) => setNewTaskCategory(e.target.value)}
                className="bg-slate-800 text-white px-3 py-2 rounded-xl text-xs border border-slate-700 focus:outline-none"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              <select
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value)}
                className="bg-slate-800 text-white px-3 py-2 rounded-xl text-xs border border-slate-700 focus:outline-none"
              >
                <option value="baixa">Prioridade Baixa</option>
                <option value="media">Prioridade Média</option>
                <option value="alta">Prioridade Alta</option>
                <option value="critica">Prioridade Crítica</option>
              </select>

              <input
                type="text"
                placeholder="Tempo (ex: 2h)"
                value={newTaskEstimatedTime}
                onChange={(e) => setNewTaskEstimatedTime(e.target.value)}
                className="w-24 bg-slate-800 text-white px-3 py-2 rounded-xl text-xs border border-slate-700 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shrink-0"
            >
              Salvar Atribuição
            </button>
          </form>
        )}
      </div>

      {/* QUADRO KANBAN DE 4 COLUNAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {columns.map(col => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);

          return (
            <div key={col.id} className={`glass-panel p-4 rounded-2xl border ${col.color} flex flex-col min-h-[500px]`}>
              
              {/* Título da Coluna */}
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <span>{col.title}</span>
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-slate-800 text-slate-300">
                  {colTasks.length}
                </span>
              </div>

              {/* Lista de Cards da Coluna */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[700px] pr-1">
                {colTasks.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-500 border border-dashed border-slate-800/80 rounded-xl px-4">
                    Nenhuma atribuição encontrada nesta coluna
                  </div>
                ) : (
                  colTasks.map(task => {
                    const subtaskCount = task.subtasks ? task.subtasks.length : 0;
                    const subtaskDone = task.subtasks ? task.subtasks.filter(s => s.completed).length : 0;
                    const timelineCount = task.timeline ? task.timeline.length : 0;
                    const badgeInfo = priorityBadges[task.priority] || priorityBadges.media;

                    return (
                      <div 
                        key={task.id}
                        onClick={() => setEditingTask(task)}
                        className="p-4 rounded-xl bg-slate-900/90 border border-slate-800/90 hover:border-indigo-500/60 hover:shadow-indigo-500/10 hover:shadow-lg transition-all space-y-3 shadow-md group cursor-pointer relative"
                      >
                        {/* Indicador sutil de clique para edição */}
                        <div className="absolute top-3 right-3 text-slate-600 group-hover:text-indigo-400 transition-colors">
                          <Edit3 className="w-3.5 h-3.5" />
                        </div>

                        {/* Tag de Categoria e Prioridade/Criticidade */}
                        <div className="flex items-center gap-2 pr-6 flex-wrap">
                          <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md border border-indigo-500/20">
                            {task.category}
                          </span>
                          
                          <span className={`text-[10px] px-2 py-0.5 rounded-md border ${badgeInfo.style}`}>
                            {badgeInfo.label}
                          </span>
                        </div>

                        {/* Título da Atribuição */}
                        <h4 className="font-bold text-white text-xs leading-snug group-hover:text-indigo-300 transition-colors">
                          {task.title}
                        </h4>

                        {/* Descrição curta */}
                        {task.description && (
                          <p className="text-[11px] text-slate-400 leading-normal line-clamp-2">
                            {task.description}
                          </p>
                        )}

                        {/* Indicadores Visuais: Tempo Estimado, Subtarefas e Timeline */}
                        <div className="flex items-center flex-wrap gap-2 pt-1">
                          
                          {/* Tempo Estimado */}
                          {task.estimatedTime && (
                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {task.estimatedTime}
                            </span>
                          )}

                          {/* Quantidade de Notas na Timeline */}
                          {timelineCount > 0 && (
                            <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded-md border border-sky-500/20 flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              {timelineCount} {timelineCount === 1 ? 'nota' : 'notas'}
                            </span>
                          )}

                          {/* Progresso do Checklist */}
                          {subtaskCount > 0 && (
                            <span className="text-[10px] font-bold text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20 flex items-center gap-1">
                              <ListTodo className="w-3 h-3" />
                              {subtaskDone}/{subtaskCount}
                            </span>
                          )}

                        </div>

                        {/* Checklist rápido no card (se houver subtarefas) */}
                        {subtaskCount > 0 && (
                          <div className="pt-2 border-t border-slate-800/80 space-y-1">
                            {task.subtasks.slice(0, 3).map(sub => (
                              <label 
                                key={sub.id} 
                                onClick={(e) => e.stopPropagation()} 
                                className="flex items-center space-x-2 text-[11px] text-slate-300 cursor-pointer"
                              >
                                <input 
                                  type="checkbox"
                                  checked={sub.completed}
                                  onChange={(e) => handleToggleSubtask(task.id, sub.id, e)}
                                  className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-800"
                                />
                                <span className={sub.completed ? 'line-through text-slate-500' : ''}>
                                  {sub.title}
                                </span>
                              </label>
                            ))}
                            {subtaskCount > 3 && (
                              <span className="text-[10px] text-slate-500 block pt-0.5">
                                + {subtaskCount - 3} mais itens (clique para ver tudo)...
                              </span>
                            )}
                          </div>
                        )}

                        {/* Seletor de Status / Frequência no Rodapé do Card */}
                        <div className="pt-2 flex items-center justify-between text-[11px] border-t border-slate-800/60">
                          <span className="text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" /> {task.frequency}
                          </span>
                          
                          <select
                            value={task.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleStatusChange(task.id, e.target.value);
                            }}
                            className="bg-slate-800 text-slate-300 px-2 py-1 rounded-md text-[10px] border border-slate-700 font-semibold focus:outline-none cursor-pointer hover:border-indigo-500"
                          >
                            <option value="a_fazer">A Fazer</option>
                            <option value="em_andamento">Em Andamento</option>
                            <option value="concluido">Concluído</option>
                            <option value="recorrente">Recorrente</option>
                          </select>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* MODAL DE EDIÇÃO DETALHADA DA ATRIBUIÇÃO */}
      {editingTask && (
        <ModalKanbanDetail
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
          categories={categories}
        />
      )}

      {/* MODAL DE GESTÃO DE CATEGORIAS / ÁREAS (CRIAR, EDITAR, EXCLUIR) */}
      <ModalCategoryManager
        isOpen={showCategoryManager}
        onClose={() => setShowCategoryManager(false)}
        categories={categories}
        setCategories={setCategories}
        responsibilities={responsibilities}
        setResponsibilities={setResponsibilities}
        onCategoryRenamed={handleCategoryRenamed}
        onCategoryDeleted={handleCategoryDeleted}
      />

    </div>
  );
}
