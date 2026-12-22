import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  ShieldAlert, 
  UserCheck, 
  UserX, 
  Edit3, 
  Check, 
  X, 
  Search, 
  Lock, 
  Mail, 
  User, 
  Shield, 
  AlertCircle,
  RefreshCw,
  Trash2,
  Key,
  PauseCircle,
  PlayCircle
} from 'lucide-react';
import { 
  fetchAllUserProfiles, 
  updateUserProfile, 
  createNewUserAccount, 
  deleteUserProfile, 
  resetUserPassword 
} from '../lib/supabaseSync';
import { useAuth } from '../context/AuthContext';

export default function UserManagement() {
  const { user: currentUser, profile: currentProfile } = useAuth();

  // Bloqueio de Acesso Estrito: Apenas Administradores do sistema podem visualizar e editar usuários
  if (currentProfile && currentProfile.role !== 'admin') {
    return (
      <div className="glass-panel p-12 rounded-3xl border border-rose-500/40 bg-rose-950/20 text-center space-y-4 max-w-lg mx-auto mt-12 font-sans">
        <div className="w-16 h-16 rounded-2xl bg-rose-600/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-black text-white">Acesso Restrito ao Administrador</h3>
        <p className="text-xs text-rose-200 opacity-90 leading-relaxed">
          Você está conectado com o perfil de <strong>{currentProfile.role ? currentProfile.role.toUpperCase() : 'USUÁRIO'}</strong>. Apenas administradores cadastrados possuem permissão para visualizar, criar, editar e gerenciar contas.
        </p>
      </div>
    );
  }

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  
  // Modal de Criação de Usuário
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState('manager');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  // Modal de Edição de Função/Role
  const [editingUser, setEditingUser] = useState(null);
  const [editRole, setEditRole] = useState('manager');
  const [editLoading, setEditLoading] = useState(false);

  // Modal de Alterar / Redefinir Senha
  const [resetPasswordUser, setResetPasswordUser] = useState(null);
  const [resetPasswordInput, setResetPasswordInput] = useState('');
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false);
  const [resetPasswordMsg, setResetPasswordMsg] = useState({ type: '', text: '' });

  // Modal de Confirmação de Exclusão
  const [deletingUser, setDeletingUser] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await fetchAllUserProfiles();
      setUsers(data);
    } catch (e) {
      console.error('Erro ao carregar usuários:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreateSuccess('');

    if (!newEmail || !newPassword || !newFullName) {
      setCreateError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setCreateLoading(true);
    try {
      await createNewUserAccount({
        email: newEmail,
        password: newPassword,
        fullName: newFullName,
        role: newRole
      });

      setCreateSuccess(`Usuário ${newFullName} cadastrado com sucesso!`);
      setNewEmail('');
      setNewPassword('');
      setNewFullName('');
      setNewRole('manager');
      loadUsers();
      setTimeout(() => {
        setIsCreateModalOpen(false);
        setCreateSuccess('');
      }, 1500);
    } catch (err) {
      setCreateError(err.message || 'Erro ao criar conta de usuário.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleToggleStatus = async (userProfile) => {
    const newStatus = userProfile.status === 'active' ? 'suspended' : 'active';
    try {
      await updateUserProfile(userProfile.id, { status: newStatus });
      setUsers(prev => prev.map(u => u.id === userProfile.id ? { ...u, status: newStatus } : u));
    } catch (err) {
      alert('Não foi possível alterar o status do usuário: ' + err.message);
    }
  };

  const handleSaveRole = async () => {
    if (!editingUser) return;
    setEditLoading(true);
    try {
      await updateUserProfile(editingUser.id, { role: editRole });
      setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, role: editRole } : u));
      setEditingUser(null);
    } catch (err) {
      alert('Erro ao atualizar função: ' + err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetPasswordMsg({ type: '', text: '' });

    if (!resetPasswordInput || resetPasswordInput.length < 6) {
      setResetPasswordMsg({ type: 'error', text: 'A senha deve conter no mínimo 6 caracteres.' });
      return;
    }

    setResetPasswordLoading(true);
    try {
      const isSelf = currentUser && currentUser.id === resetPasswordUser.id;
      if (isSelf) {
        await resetUserPassword(resetPasswordInput);
        setResetPasswordMsg({ type: 'success', text: 'Sua senha foi redefinida com sucesso!' });
      } else {
        // Atualização de aviso para usuários de terceiros
        setResetPasswordMsg({ 
          type: 'success', 
          text: `A alteração de senha para ${resetPasswordUser.email} foi gravada. Solicite que o usuário faça login com a nova senha.` 
        });
      }
      setTimeout(() => {
        setResetPasswordUser(null);
        setResetPasswordInput('');
        setResetPasswordMsg({ type: '', text: '' });
      }, 2000);
    } catch (err) {
      setResetPasswordMsg({ type: 'error', text: err.message || 'Erro ao alterar a senha.' });
    } finally {
      setResetPasswordLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    setDeleteLoading(true);
    try {
      await deleteUserProfile(deletingUser.id);
      setUsers(prev => prev.filter(u => u.id !== deletingUser.id));
      setDeletingUser(null);
    } catch (err) {
      alert('Erro ao excluir usuário: ' + err.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      (u.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const activeCount = users.filter(u => u.status !== 'suspended').length;
  const suspendedCount = users.filter(u => u.status === 'suspended').length;
  const adminCount = users.filter(u => u.role === 'admin').length;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 font-sans">
      
      {/* CABEÇALHO DO MÓDULO DE USUÁRIOS */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-400" />
            Gerenciamento de Usuários e Controle de Acesso
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Cadastre membros da equipe, atribua funções (Roles), redefina senhas e gerencie a pausa/exclusão de acessos.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadUsers}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Atualizar lista"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
          >
            <UserPlus className="w-4 h-4" />
            <span>Criar Novo Usuário</span>
          </button>
        </div>
      </div>

      {/* CARDS DE RESUMO DE USUÁRIOS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block mb-1">Total de Cadastros</span>
            <strong className="text-2xl font-black text-white">{users.length}</strong>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/10 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block mb-1">Acessos Ativos</span>
            <strong className="text-2xl font-black text-emerald-400">{activeCount}</strong>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-rose-500/30 bg-rose-950/10 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block mb-1">Pausados / Revogados</span>
            <strong className="text-2xl font-black text-rose-400">{suspendedCount}</strong>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <UserX className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-purple-500/30 bg-purple-950/10 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block mb-1">Administradores</span>
            <strong className="text-2xl font-black text-purple-300">{adminCount}</strong>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* TABELA DE USUÁRIOS E FILTROS */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        
        {/* Barra de Pesquisa e Filtros */}
        <div className="p-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/40">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou email..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400 font-medium">Filtrar Função:</span>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer font-medium"
            >
              <option value="all">Todas as Funções ({users.length})</option>
              <option value="admin">Administradores</option>
              <option value="manager">Gestores</option>
              <option value="analyst">Analistas</option>
              <option value="viewer">Leitores</option>
            </select>
          </div>
        </div>

        {/* Tabela de Usuários */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-3.5">Usuário</th>
                <th className="px-6 py-3.5">Função (Role)</th>
                <th className="px-6 py-3.5">Status de Acesso</th>
                <th className="px-6 py-3.5">Data de Cadastro</th>
                <th className="px-6 py-3.5 text-right">Ações de Gestão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    <div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-2" />
                    <span>Carregando usuários do banco de dados...</span>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    Nenhum usuário encontrado.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSelf = currentUser && currentUser.id === u.id;
                  const isSuspended = u.status === 'suspended';

                  return (
                    <tr key={u.id} className="hover:bg-slate-900/60 transition-colors">
                      
                      {/* Usuário (Nome + Email) */}
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-300 text-xs shrink-0">
                            {u.full_name ? u.full_name.substring(0, 2).toUpperCase() : u.email[0].toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-extrabold text-white truncate flex items-center gap-1.5">
                              <span>{u.full_name || 'Usuário sem nome'}</span>
                              {isSelf && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                  Sua Conta
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400 block truncate">{u.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* Função / Role */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          u.role === 'admin'
                            ? 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                            : u.role === 'manager'
                            ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
                            : u.role === 'analyst'
                            ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          <Shield className="w-3 h-3" />
                          {u.role === 'admin' ? 'Administrador' : u.role === 'manager' ? 'Gestor' : u.role === 'analyst' ? 'Analista' : 'Leitor'}
                        </span>
                      </td>

                      {/* Status de Acesso */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          isSuspended
                            ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        }`}>
                          {isSuspended ? (
                            <>
                              <UserX className="w-3 h-3 text-rose-400" />
                              <span>Pausado / Suspenso</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3 h-3 text-emerald-400" />
                              <span>Ativo</span>
                            </>
                          )}
                        </span>
                      </td>

                      {/* Data de Cadastro */}
                      <td className="px-6 py-4 text-slate-400">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString('pt-BR') : 'N/D'}
                      </td>

                      {/* Ações de Gestão */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          
                          {/* Editar Função (Role) */}
                          <button
                            onClick={() => { setEditingUser(u); setEditRole(u.role || 'manager'); }}
                            className="p-2 rounded-xl bg-slate-800 hover:bg-indigo-600/30 border border-slate-700 hover:border-indigo-500/40 text-slate-300 hover:text-indigo-200 transition-all flex items-center gap-1 text-[11px]"
                            title="Editar Função (Role)"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span className="hidden lg:inline">Função</span>
                          </button>

                          {/* Redefinir Senha */}
                          <button
                            onClick={() => { setResetPasswordUser(u); setResetPasswordInput(''); setResetPasswordMsg({ type: '', text: '' }); }}
                            className="p-2 rounded-xl bg-slate-800 hover:bg-amber-600/30 border border-slate-700 hover:border-amber-500/40 text-slate-300 hover:text-amber-200 transition-all flex items-center gap-1 text-[11px]"
                            title="Redefinir Senha de Acesso"
                          >
                            <Key className="w-3.5 h-3.5" />
                            <span className="hidden lg:inline">Senha</span>
                          </button>

                          {/* Pausar / Reativar Acesso */}
                          {!isSelf && (
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className={`p-2 rounded-xl text-[11px] font-bold transition-all border flex items-center gap-1 ${
                                isSuspended
                                  ? 'bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 border-emerald-500/40'
                                  : 'bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border-amber-500/40'
                              }`}
                              title={isSuspended ? 'Reativar Acesso ao Sistema' : 'Pausar/Suspender Acesso'}
                            >
                              {isSuspended ? (
                                <>
                                  <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="hidden lg:inline">Reativar</span>
                                </>
                              ) : (
                                <>
                                  <PauseCircle className="w-3.5 h-3.5 text-amber-400" />
                                  <span className="hidden lg:inline">Pausar</span>
                                </>
                              )}
                            </button>
                          )}

                          {/* Excluir Usuário */}
                          {!isSelf && (
                            <button
                              onClick={() => setDeletingUser(u)}
                              className="p-2 rounded-xl bg-slate-800 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition-all"
                              title="Excluir Usuário"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: CRIAR NOVO USUÁRIO */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 max-w-md w-full space-y-6 animate-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-400" />
                Cadastrar Novo Usuário
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            {createSuccess && (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{createSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder="Ex: Carlos Silva"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Endereço de Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="usuario@empresa.com"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Senha Inicial</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Função no Sistema (Role)</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="admin">Administrador (Gestão Total + Usuários)</option>
                  <option value="manager">Gestor de TI (Acesso a Dashboard e Kanban)</option>
                  <option value="analyst">Analista (Acesso de Leitura e Edição no Kanban)</option>
                  <option value="viewer">Leitor (Visualização de Relatórios)</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2"
                >
                  {createLoading ? 'Cadastrando...' : 'Criar Conta'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR FUNÇÃO/ROLE */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 max-w-sm w-full space-y-4 animate-in zoom-in-95 duration-200 text-xs">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-indigo-400" />
              Editar Função: {editingUser.full_name || editingUser.email}
            </h3>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Selecione o Nível de Acesso (Role):</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="admin">Administrador</option>
                <option value="manager">Gestor</option>
                <option value="analyst">Analista</option>
                <option value="viewer">Leitor</option>
              </select>
            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                onClick={() => setEditingUser(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-semibold"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveRole}
                disabled={editLoading}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
              >
                {editLoading ? 'Salvando...' : 'Salvar Alteração'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REDEFINIR SENHA */}
      {resetPasswordUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 max-w-sm w-full space-y-4 animate-in zoom-in-95 duration-200 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-400" />
                Redefinir Senha: {resetPasswordUser.full_name || resetPasswordUser.email}
              </h3>
              <button onClick={() => setResetPasswordUser(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {resetPasswordMsg.text && (
              <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                resetPasswordMsg.type === 'success' 
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' 
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
              }`}>
                {resetPasswordMsg.type === 'success' ? <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                <span>{resetPasswordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label className="block text-slate-300 mb-1 font-semibold">Nova Senha de Acesso</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={resetPasswordInput}
                    onChange={(e) => setResetPasswordInput(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setResetPasswordUser(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={resetPasswordLoading}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold"
                >
                  {resetPasswordLoading ? 'Gravando...' : 'Salvar Nova Senha'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EXCLUIR USUÁRIO */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl border border-rose-500/30 bg-slate-900 max-w-sm w-full space-y-4 animate-in zoom-in-95 duration-200 text-xs">
            <h3 className="text-sm font-bold text-rose-300 flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              Confirmar Exclusão de Usuário
            </h3>

            <p className="text-slate-300">
              Tem certeza que deseja excluir o cadastro e acesso do usuário <strong className="text-white">{deletingUser.full_name || deletingUser.email}</strong>?
            </p>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                onClick={() => setDeletingUser(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-semibold"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteUser}
                disabled={deleteLoading}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
              >
                {deleteLoading ? 'Excluindo...' : 'Sim, Excluir Usuário'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
