import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  FolderPlus, 
  Tag, 
  AlertTriangle,
  ArrowRight,
  Folder
} from 'lucide-react';

export default function ModalCategoryManager({
  isOpen,
  onClose,
  categories = [],
  setCategories,
  responsibilities = [],
  setResponsibilities,
  onCategoryRenamed,
  onCategoryDeleted
}) {
  if (!isOpen) return null;

  const [newCategoryName, setNewCategoryName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Estado de edição de nome (renomear)
  const [editingCategory, setEditingCategory] = useState(null); // nome antigo
  const [editNameValue, setEditNameValue] = useState('');

  // Estado de exclusão (confirmar / migrar demandas)
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [targetCategoryForMigration, setTargetCategoryForMigration] = useState('');

  // Criar Nova Categoria
  const handleAddCategory = (e) => {
    e.preventDefault();
    const name = newCategoryName.trim();
    if (!name) {
      setErrorMsg('Informe um nome para a nova área / categoria.');
      return;
    }

    if (categories.some(c => c.toLowerCase() === name.toLowerCase())) {
      setErrorMsg(`A categoria "${name}" já existe.`);
      return;
    }

    setErrorMsg('');
    const updated = [...categories, name];
    setCategories(updated);
    setNewCategoryName('');
  };

  // Iniciar Renomeação
  const startEditing = (cat) => {
    setEditingCategory(cat);
    setEditNameValue(cat);
    setErrorMsg('');
  };

  // Salvar Renomeação
  const handleSaveRename = (oldName) => {
    const newName = editNameValue.trim();
    if (!newName) {
      setErrorMsg('O nome da categoria não pode ser vazio.');
      return;
    }

    if (oldName.toLowerCase() !== newName.toLowerCase() && categories.some(c => c.toLowerCase() === newName.toLowerCase())) {
      setErrorMsg(`Já existe uma categoria chamada "${newName}".`);
      return;
    }

    setErrorMsg('');

    // Atualiza a lista de categorias
    const updatedCategories = categories.map(c => c === oldName ? newName : c);
    setCategories(updatedCategories);

    // Atualiza as responsabilidades que usavam o nome antigo
    setResponsibilities(prev => prev.map(r => r.category === oldName ? { ...r, category: newName } : r));

    if (onCategoryRenamed) {
      onCategoryRenamed(oldName, newName);
    }

    setEditingCategory(null);
    setEditNameValue('');
  };

  // Iniciar Exclusão
  const startDeleting = (cat) => {
    setDeletingCategory(cat);
    setErrorMsg('');
    const remaining = categories.filter(c => c !== cat);
    setTargetCategoryForMigration(remaining[0] || '');
  };

  // Confirmar Exclusão (e migrar demandas se necessário)
  const handleConfirmDelete = (catToDelete) => {
    const tasksCount = responsibilities.filter(r => r.category === catToDelete).length;

    if (tasksCount > 0 && !targetCategoryForMigration) {
      setErrorMsg('Selecione uma área de destino para migrar as atribuições existentes.');
      return;
    }

    // Se houver tarefas e uma categoria de destino válida, migra as tarefas
    if (tasksCount > 0 && targetCategoryForMigration) {
      setResponsibilities(prev => prev.map(r => r.category === catToDelete ? { ...r, category: targetCategoryForMigration } : r));
    }

    // Remove a categoria da lista
    const updatedCategories = categories.filter(c => c !== catToDelete);
    setCategories(updatedCategories);

    if (onCategoryDeleted) {
      onCategoryDeleted(catToDelete, targetCategoryForMigration);
    }

    setDeletingCategory(null);
    setTargetCategoryForMigration('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]">
        
        {/* CABEÇALHO */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Gerenciar Áreas & Categorias
              </h3>
              <p className="text-xs text-slate-400">
                Crie novas categorias, edite nomes ou exclua áreas do seu Kanban.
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

        {/* CONTEÚDO */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">

          {/* MENSAGEM DE ERRO */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between animate-fadeIn">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              <button 
                onClick={() => setErrorMsg('')}
                className="text-rose-400 hover:text-white ml-2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* FORMULÁRIO: CRIAR NOVA CATEGORIA */}
          <form onSubmit={handleAddCategory} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
            <label className="block text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-indigo-400" />
              Criar Nova Área / Categoria
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ex: Infraestrutura, Segurança, Projetos Especiais..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 shrink-0 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar</span>
              </button>
            </div>
          </form>

          {/* LISTA DE CATEGORIAS EXISTENTES */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Categorias Existentes ({categories.length})</span>
              <span className="text-[11px] text-slate-500 font-normal">Autonomia total para criar, editar e excluir</span>
            </h4>

            <div className="space-y-2.5">
              {categories.map(cat => {
                const tasksCount = responsibilities.filter(r => r.category === cat).length;
                const isEditing = editingCategory === cat;
                const isDeleting = deletingCategory === cat;
                const remainingOptions = categories.filter(c => c !== cat);

                return (
                  <div 
                    key={cat}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isDeleting 
                        ? 'bg-rose-950/20 border-rose-500/40 space-y-3' 
                        : isEditing 
                        ? 'bg-indigo-950/20 border-indigo-500/40' 
                        : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* MODO EDICÃO (RENOMEAR) */}
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editNameValue}
                          onChange={(e) => setEditNameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveRename(cat);
                            } else if (e.key === 'Escape') {
                              setEditingCategory(null);
                            }
                          }}
                          className="flex-1 bg-slate-900 border border-indigo-500/50 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRename(cat)}
                          className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                          title="Salvar novo nome"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 transition-colors"
                          title="Cancelar"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : isDeleting ? (
                      /* MODO CONFIRMAÇÃO DE EXCLUSÃO */
                      <div className="space-y-3">
                        <div className="flex items-start gap-2.5">
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <div className="text-xs">
                            <p className="font-bold text-rose-200">Excluir categoria "{cat}"?</p>
                            {tasksCount > 0 ? (
                              <p className="text-slate-400 mt-0.5">
                                Esta área possui <strong className="text-rose-400">{tasksCount} atribuições</strong> no Kanban. Selecione abaixo para qual área deseja migrá-las:
                              </p>
                            ) : (
                              <p className="text-slate-400 mt-0.5">Esta categoria não possui nenhuma atribuição vinculada.</p>
                            )}
                          </div>
                        </div>

                        {tasksCount > 0 && remainingOptions.length > 0 && (
                          <div className="flex items-center gap-2 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Migrar {tasksCount} demandas para:</span>
                            <select
                              value={targetCategoryForMigration}
                              onChange={(e) => setTargetCategoryForMigration(e.target.value)}
                              className="flex-1 bg-slate-950 border border-slate-700 rounded-md px-2.5 py-1 text-xs text-white focus:outline-none"
                            >
                              {remainingOptions.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setDeletingCategory(null)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(cat)}
                            className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Confirmar Exclusão</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* MODO VISUALIZAÇÃO NORMAL */
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            <Folder className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-bold text-xs text-white">{cat}</span>
                            <span className="ml-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                              {tasksCount} {tasksCount === 1 ? 'atribuição' : 'atribuições'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => startEditing(cat)}
                            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-indigo-600/20 text-slate-400 hover:text-indigo-300 border border-slate-700/60 hover:border-indigo-500/40 transition-colors"
                            title="Renomear / Editar nome da categoria"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          
                          {categories.length > 1 && (
                            <button
                              type="button"
                              onClick={() => startDeleting(cat)}
                              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 border border-slate-700/60 hover:border-rose-500/40 transition-colors"
                              title="Excluir categoria"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* RODAPÉ DO MODAL */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            As alterações são salvas automaticamente na sua sessão.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md"
          >
            Concluir & Fechar
          </button>
        </div>

      </div>
    </div>
  );
}
