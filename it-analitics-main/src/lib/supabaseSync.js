import { supabase } from './supabaseClient';

// Carregar tickets do Supabase para o usuário logado
export async function loadTicketsFromSupabase(userId) {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    if (!data) return [];

    // Mapear colunas do Supabase para a estrutura interna da aplicação
    return data.map(t => ({
      id: t.ticket_code || t.id,
      ticketId: t.ticket_code,
      title: t.title || `Chamado #${t.ticket_code}`,
      client: t.client,
      team: t.team,
      category: t.category,
      collaboratorName: t.collaborator_name,
      collaboratorId: t.collaborator_id,
      hasResponseData: t.has_response_data,
      slaResponseRaw: t.sla_response_raw,
      slaResponseMet: t.sla_response_met,
      targetResponseStr: t.target_response_str,
      actualResponseStr: t.actual_response_str,
      targetResponseDate: t.target_response_date,
      actualResponseDate: t.actual_response_date,
      actualResponseMins: t.actual_response_mins,
      hasSolutionData: t.has_solution_data,
      slaSolutionRaw: t.sla_solution_raw,
      slaSolutionMet: t.sla_solution_met,
      targetSolutionStr: t.target_solution_str,
      actualSolutionStr: t.actual_solution_str,
      targetSolutionDate: t.target_solution_date,
      actualSolutionDate: t.actual_solution_date,
      actualSolutionMins: t.actual_solution_mins,
      status: t.status,
      createdAt: t.created_at
    }));
  } catch (err) {
    console.error('Erro ao carregar tickets do Supabase:', err);
    return null;
  }
}

// Salvar tickets em lote no Supabase
export async function syncTicketsToSupabase(userId, mergedTickets) {
  if (!supabase || !userId || !mergedTickets || mergedTickets.length === 0) return;
  try {
    const records = mergedTickets.map(t => ({
      user_id: userId,
      ticket_code: t.id || t.ticketId,
      title: t.title,
      client: t.client || 'Cliente Geral',
      team: t.team || 'Equipe de TI',
      category: t.category || 'Geral',
      collaborator_name: t.collaboratorName || 'Atendente Não Atribuído',
      collaborator_id: t.collaboratorId,
      has_response_data: Boolean(t.hasResponseData),
      sla_response_raw: t.slaResponseRaw,
      sla_response_met: t.slaResponseMet,
      target_response_str: t.targetResponseStr,
      actual_response_str: t.actualResponseStr,
      target_response_date: t.targetResponseDate,
      actual_response_date: t.actualResponseDate,
      actual_response_mins: t.actualResponseMins,
      has_solution_data: Boolean(t.hasSolutionData),
      sla_solution_raw: t.slaSolutionRaw,
      sla_solution_met: t.slaSolutionMet,
      target_solution_str: t.targetSolutionStr,
      actual_solution_str: t.actualSolutionStr,
      target_solution_date: t.targetSolutionDate,
      actual_solution_date: t.actualSolutionDate,
      actual_solution_mins: t.actualSolutionMins,
      status: t.status || 'Resolvido',
      created_at: t.createdAt || new Date().toISOString()
    }));

    const { error } = await supabase
      .from('tickets')
      .upsert(records, { onConflict: 'user_id,ticket_code' });

    if (error) throw error;
  } catch (err) {
    console.error('Erro ao sincronizar tickets com Supabase:', err);
  }
}

// Carregar responsabilidades Kanban
export async function loadResponsibilitiesFromSupabase(userId) {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('kanban_responsibilities')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    if (!data) return [];

    return data.map(r => ({
      id: r.id,
      title: r.title,
      category: r.category,
      assignee: r.assignee,
      status: r.status,
      impact: r.impact,
      dueDate: r.due_date,
      notes: r.notes
    }));
  } catch (err) {
    console.error('Erro ao carregar responsabilidades do Supabase:', err);
    return null;
  }
}

// Sincronizar responsabilidades Kanban
export async function syncResponsibilitiesToSupabase(userId, items) {
  if (!supabase || !userId || !items) return;
  try {
    const records = items.map(r => ({
      id: r.id && r.id.length === 36 ? r.id : undefined, // UUID
      user_id: userId,
      title: r.title,
      category: r.category || 'Geral',
      assignee: r.assignee || 'Gestão',
      status: r.status || 'pendente',
      impact: r.impact || 'medio',
      due_date: r.dueDate || null,
      notes: r.notes || ''
    }));

    const { error } = await supabase
      .from('kanban_responsibilities')
      .upsert(records, { onConflict: 'id' });

    if (error) throw error;
  } catch (err) {
    console.error('Erro ao sincronizar responsabilidades com Supabase:', err);
  }
}

// ----------------------------------------------------
// GESTÃO DE USUÁRIOS E PERFIS
// ----------------------------------------------------

// Buscar o perfil do usuário logado
export async function fetchUserProfile(userId) {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Erro ao carregar perfil do usuário:', err);
    return null;
  }
}

// Carregar lista de todos os usuários do sistema (Gestão de Usuários)
export async function fetchAllUserProfiles() {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Erro ao carregar lista de usuários:', err);
    return [];
  }
}

// Atualizar função ou status de um usuário (Admin)
export async function updateUserProfile(profileId, updates) {
  if (!supabase || !profileId) return false;
  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', profileId);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Erro ao atualizar perfil do usuário:', err);
    throw err;
  }
}

// Criar um novo usuário no sistema (Admin)
export async function createNewUserAccount({ email, password, fullName, role = 'manager' }) {
  if (!supabase) throw new Error('Supabase não configurado');
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role
        }
      }
    });

    if (error) throw error;

    // Se o perfil não foi criado via trigger por algum motivo, garantir o upsert
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email,
        full_name: fullName,
        role: role,
        status: 'active'
      });
    }

    return data;
  } catch (err) {
    console.error('Erro ao criar nova conta de usuário:', err);
    throw err;
  }
}

// Excluir perfil de usuário do sistema (Admin)
export async function deleteUserProfile(profileId) {
  if (!supabase || !profileId) return false;
  try {
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', profileId);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error('Erro ao excluir usuário:', err);
    throw err;
  }
}

// Redefinir senha da própria conta logada ou solicitar alteração de senha
export async function resetUserPassword(newPassword) {
  if (!supabase) throw new Error('Supabase não conectado');
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Erro ao redefinir senha:', err);
    throw err;
  }
}


