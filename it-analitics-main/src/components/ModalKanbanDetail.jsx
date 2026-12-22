import React, { useState } from 'react';
import { 
  X, 
  Clock, 
  AlertCircle, 
  CheckSquare, 
  Plus, 
  Trash2, 
  Calendar, 
  MessageSquare, 
  Send, 
  Edit3, 
  Save, 
  Tag, 
  ListTodo
} from 'lucide-react';

export default function ModalKanbanDetail({ 
  task, 
  onClose, 
  onSave, 
  onDelete, 
  categories = [] 
}) {
  if (!task) return null;

  const [title, setTitle] = useState(task.title || '');
  const [category, setCategory] = useState(task.category || categories[0] || 'Gestão da Equipe');
  const [status, setStatus] = useState(task.status || 'a_fazer');
  const [priority, setPriority] = useState(task.priority || 'media');
  const [estimatedTime, setEstimatedTime] = useState(task.estimatedTime || '');
  const [frequency, setFrequency] = useState(task.frequency || 'Semanal');
  const [description, setDescription] = useState(task.description || '');
  
  // Checklist e Subtarefas
  const [subtasks, setSubtasks] = useState(task.subtasks || []);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Timeline / Histórico
  const [timeline, setTimeline] = useState(task.timeline || []);
  const [newTimelineText, setNewTimelineText] = useState('');

  const priorities = [
    { value: 'baixa', label: 'Baixa', color: 'bg-slate-800 text-slate-300 border-slate-700' },
    { value: 'media', label: 'Média', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    { value: 'alta', label: 'Alta', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
    { value: 'critica', label: 'Crítica', color: 'bg-rose-500/20 text-rose-300 border-rose-500/30' }
  ];

  const frequencies = ['Diário', 'Semanal', 'Quinzenal', 'Mensal', 'Contínuo', 'Imediato', 'Pontual'];

  // Adicionar item na Timeline
  const handleAddTimeline = (e) => {
    e.preventDefault();
    if (!newTimelineText.trim()) return;

    const entry = {
      id: `tl-${Date.now()}`,
      timestamp: new Date().toISOString(),
      text: newTimelineText.trim(),
      author: 'Gestor'
    };

    setTimeline(prev => [entry, ...prev]);
    setNewTimelineText('');
  };

  // Remover item da Timeline
  const handleRemoveTimeline = (id) => {
    setTimeline(prev => prev.filter(t => t.id !== id));
  };

  // Adicionar subtarefa
  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const newSub = {
      id: `sub-${Date.now()}`,
      title: newSubtaskTitle.trim(),
      completed: false
    };

    setSubtasks(prev => [...prev, newSub]);
    setNewSubtaskTitle('');
  };

  // Alternar subtarefa
  const handleToggleSubtask = (id) => {
    setSubtasks(prev => prev.map(s => s.id === id ? { ...s, completed: !s.completed } : s));
  };

  // Remover subtarefa
  const handleRemoveSubtask = (id) => {
    setSubtasks(prev => prev.filter(s => s.id !== id));
  };

  // Salvar alterações
  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...task,
      title,
      category,
      status,
      priority,
      estimatedTime,
      frequency,
      description,
      subtasks,
      timeline
    });
    onClose();
  };

  // Formatação de data/hora amigável
  const formatTimestamp = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        
        {/* CABEÇALHO DO MODAL */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Editar Atribuição de Gestão
              </h3>
              <p className="text-xs text-slate-400">
                Gerencie criticidade, estimativa de tempo, checklist e histórico da demanda.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CORPO DO MODAL (DUAS COLUNAS EM TELAS GRANDES) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* COLUNA ESQUERDA: DADOS PRINCIPAIS */}
          <div className="lg:col-span-7 space-y-5">
            
            {/* Título da Demanda */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Título da Atribuição <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="Ex: Treinamento da equipe N1 em diagnóstico de rede..."
              />
            </div>

            {/* Categoria & Prioridade/Criticidade */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-indigo-400" />
                  Área / Categoria
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  Criticidade / Prioridade
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {priorities.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status e Tempo / Frequência */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Coluna / Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="a_fazer">A Fazer</option>
                  <option value="em_andamento">Em Andamento</option>
                  <option value="concluido">Concluído</option>
                  <option value="recorrente">Rotina Recorrente</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  Tempo Estimado
                </label>
                <input
                  type="text"
                  value={estimatedTime}
                  onChange={(e) => setEstimatedTime(e.target.value)}
                  placeholder="Ex: 4h, 2 dias, 30 min"
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-purple-400" />
                  Frequência / Prazo
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                >
                  {frequencies.map(f => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Descrição & Notas */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Descrição & Orientação da Demanda
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detalhes, escopo da atribuição, metas de SLA e observações de apoio para o time..."
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            {/* CHECKLIST DE SUBTAREFAS */}
            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <ListTodo className="w-4 h-4 text-indigo-400" />
                  Checklist de Etapas ({subtasks.filter(s => s.completed).length}/{subtasks.length})
                </label>
              </div>

              {/* Input de Adicionar Subtarefa */}
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  placeholder="Nova subtarefa..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtask(e);
                    }
                  }}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-300 hover:text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar</span>
                </button>
              </div>

              {/* Lista de Subtarefas */}
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {subtasks.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-1">Nenhum item no checklist ainda.</p>
                ) : (
                  subtasks.map(sub => (
                    <div key={sub.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-950/40 border border-slate-800/80 group">
                      <label className="flex items-center space-x-2.5 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={sub.completed}
                          onChange={() => handleToggleSubtask(sub.id)}
                          className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 bg-slate-800"
                        />
                        <span className={`text-xs ${sub.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                          {sub.title}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubtask(sub.id)}
                        className="text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                        title="Remover item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* COLUNA DIREITA: TIMELINE DO QUE JÁ FOI FEITO (COM DATAS) */}
          <div className="lg:col-span-5 bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                <h4 className="text-xs font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  Timeline de Progresso (Com Datas)
                </h4>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {timeline.length} Registros
                </span>
              </div>

              {/* Form de Adicionar Novo Registro na Timeline */}
              <div className="space-y-2 mb-4">
                <textarea
                  rows={3}
                  value={newTimelineText}
                  onChange={(e) => setNewTimelineText(e.target.value)}
                  placeholder="Registre o que foi feito nesta demanda com data marcada (ex: Realizado alinhamento com N2 sobre VPN)..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 resize-none"
                />
                <button
                  type="button"
                  onClick={handleAddTimeline}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Adicionar Registro com Data</span>
                </button>
              </div>

              {/* Feed Cronológico de Registros */}
              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                {timeline.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-500 border border-dashed border-slate-800/80 rounded-xl p-4">
                    Nenhuma anotação de progresso gravada ainda. Adicione acima para iniciar o histórico com data e hora.
                  </div>
                ) : (
                  timeline.map((item, idx) => (
                    <div key={item.id || idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800/90 relative group space-y-1.5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-emerald-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-emerald-400" />
                          {formatTimestamp(item.timestamp)}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-semibold">{item.author || 'Gestor'}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTimeline(item.id)}
                            className="text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Excluir nota"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {item.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* AÇÕES DE RODAPÉ (EXCLUIR / SALVAR) */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (confirm('Tem certeza que deseja excluir esta atribuição?')) {
                    onDelete(task.id);
                    onClose();
                  }
                }}
                className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
}
