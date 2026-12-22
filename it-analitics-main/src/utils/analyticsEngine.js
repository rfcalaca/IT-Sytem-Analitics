// Motor de Analytics com Métricas Avançadas de Ofensores e Tempos de Solução por Atendente

export function extractDynamicOptions(tickets = [], filters = {}) {
  // Chamados filtrados ignorando o próprio filtro de atendentes para listar apenas atendentes que atuam nas tecnologias/clientes/equipes selecionadas
  const ticketsForCollaborators = filterTickets(tickets, { ...filters, collaborators: [], collaboratorId: 'all' });
  
  // Chamados filtrados ignorando o filtro de equipes
  const ticketsForTeams = filterTickets(tickets, { ...filters, teams: [] });

  // Chamados filtrados ignorando o filtro de clientes
  const ticketsForClients = filterTickets(tickets, { ...filters, client: 'all' });

  const clients = new Set();
  const teams = new Set();
  const categories = new Set();
  const collaborators = new Map();

  ticketsForClients.forEach(t => { if (t.client) clients.add(t.client); });
  ticketsForTeams.forEach(t => { if (t.team) teams.add(t.team); });
  
  // Manter todas as categorias disponíveis no dataset para alternância livre
  tickets.forEach(t => { if (t.category) categories.add(t.category); });
  
  ticketsForCollaborators.forEach(t => {
    if (t.collaboratorName) {
      collaborators.set(t.collaboratorId || t.collaboratorName, {
        id: t.collaboratorId || t.collaboratorName,
        name: t.collaboratorName,
        team: t.team || 'Geral'
      });
    }
  });

  return {
    clients: Array.from(clients).sort(),
    teams: Array.from(teams).sort(),
    categories: Array.from(categories).sort(),
    collaborators: Array.from(collaborators.values()).sort((a, b) => a.name.localeCompare(b.name))
  };
}

export function computeMetrics(tickets = [], filters = {}) {
  const filteredTickets = filterTickets(tickets, filters);

  const totalTickets = filteredTickets.length;
  if (totalTickets === 0) {
    return getEmptyMetrics(tickets, filters);
  }

  // Tickets de Resposta e Solução
  const responseTickets = filteredTickets.filter(t => t.hasResponseData);
  const responseMetCount = responseTickets.filter(t => t.slaResponseMet).length;
  const slaResponsePercentage = responseTickets.length > 0
    ? Number(((responseMetCount / responseTickets.length) * 100).toFixed(1))
    : 100;

  const solutionTickets = filteredTickets.filter(t => t.hasSolutionData);
  const solutionMetCount = solutionTickets.filter(t => t.slaSolutionMet).length;
  const slaSolutionPercentage = solutionTickets.length > 0
    ? Number(((solutionMetCount / solutionTickets.length) * 100).toFixed(1))
    : 100;

  const resolvedCount = filteredTickets.filter(t => t.status === 'Resolvido').length;
  const openCount = filteredTickets.filter(t => t.status === 'Aberto' || t.status === 'Em Andamento').length;

  const collaboratorStats = computeCollaboratorRanking(filteredTickets);
  const clientStats = computeClientStats(filteredTickets);
  const dayFlow = computeDayFlow(filteredTickets);
  const hourlyFlow = computeHourlyFlow(filteredTickets);
  const businessHoursStats = computeBusinessHoursStats(filteredTickets);

  const dynamicOptions = extractDynamicOptions(tickets, filters);

  return {
    totalTickets,
    responseTicketsCount: responseTickets.length,
    solutionTicketsCount: solutionTickets.length,
    resolvedCount,
    openCount,
    slaResponsePercentage,
    slaResponseMetCount: responseMetCount,
    slaResponseBreachedCount: responseTickets.length - responseMetCount,
    slaSolutionPercentage,
    slaSolutionMetCount: solutionMetCount,
    slaSolutionBreachedCount: solutionTickets.length - solutionMetCount,
    collaboratorStats,
    clientStats,
    dayFlow,
    hourlyFlow,
    businessHoursStats,
    filteredTickets,
    dynamicOptions
  };
}

function removeAccents(str) {
  if (!str || typeof str !== 'string') return '';
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function filterTickets(tickets, filters) {
  let list = [...tickets];

  if (filters.client && filters.client !== 'all') {
    const normClient = removeAccents(filters.client.toLowerCase().trim());
    list = list.filter(t => t.client && removeAccents(t.client.toLowerCase().trim()) === normClient);
  }

  // Suporte a seleção múltipla de tecnologias / categorias com correspondência robusta (sem acentos e case-insensitive)
  if (filters.categories && filters.categories.length > 0) {
    const normCategories = filters.categories.map(c => removeAccents(String(c).toLowerCase().trim()));
    list = list.filter(t => {
      if (!t.category) return false;
      const ticketCatNorm = removeAccents(String(t.category).toLowerCase().trim());
      return normCategories.some(catNorm => 
        ticketCatNorm === catNorm || 
        ticketCatNorm.includes(catNorm) || 
        catNorm.includes(ticketCatNorm)
      );
    });
  } else if (filters.category && filters.category !== 'all') {
    const targetCatNorm = removeAccents(String(filters.category).toLowerCase().trim());
    list = list.filter(t => {
      if (!t.category) return false;
      const ticketCatNorm = removeAccents(String(t.category).toLowerCase().trim());
      return ticketCatNorm === targetCatNorm || ticketCatNorm.includes(targetCatNorm);
    });
  }

  // Suporte a seleção múltipla de atendentes com correspondência robusta
  if (filters.collaborators && filters.collaborators.length > 0) {
    const normCollaborators = filters.collaborators.map(c => removeAccents(String(c).toLowerCase().trim()));
    list = list.filter(t => {
      const colIdNorm = removeAccents(String(t.collaboratorId || '').toLowerCase().trim());
      const colNameNorm = removeAccents(String(t.collaboratorName || '').toLowerCase().trim());
      return normCollaborators.some(cNorm => cNorm === colIdNorm || cNorm === colNameNorm);
    });
  } else if (filters.collaboratorId && filters.collaboratorId !== 'all') {
    const targetColNorm = removeAccents(String(filters.collaboratorId).toLowerCase().trim());
    list = list.filter(t => {
      const colIdNorm = removeAccents(String(t.collaboratorId || '').toLowerCase().trim());
      const colNameNorm = removeAccents(String(t.collaboratorName || '').toLowerCase().trim());
      return colIdNorm === targetColNorm || colNameNorm === targetColNorm;
    });
  }

  // Suporte a seleção múltipla de equipes com correspondência robusta
  if (filters.teams && filters.teams.length > 0) {
    const normTeams = filters.teams.map(t => removeAccents(String(t).toLowerCase().trim()));
    list = list.filter(t => t.team && normTeams.includes(removeAccents(String(t.team).toLowerCase().trim())));
  }

  if (filters.period && filters.period !== 'all') {
    const now = new Date();
    let cutoff = new Date(now);

    if (filters.period === '7d') cutoff.setDate(cutoff.getDate() - 7);
    else if (filters.period === '15d') cutoff.setDate(cutoff.getDate() - 15);
    else if (filters.period === '30d') cutoff.setDate(cutoff.getDate() - 30);
    else if (filters.period === 'today') cutoff.setHours(0, 0, 0, 0);

    list = list.filter(t => new Date(t.createdAt) >= cutoff);
  }

  return list;
}

export function computeCollaboratorRanking(tickets) {
  const map = {};

  tickets.forEach(t => {
    const key = (t.collaboratorName || 'Não Atribuído').trim();
    if (!map[key]) {
      map[key] = {
        id: t.collaboratorId || key,
        name: key,
        team: t.team || 'Geral',
        totalTickets: 0,
        resolvedCount: 0,
        openQueueCount: 0,
        responseTotal: 0,
        responseMet: 0,
        responseBreached: 0,
        solutionTotal: 0,
        solutionMet: 0,
        solutionBreached: 0,
        totalSolutionMinsAcc: 0,
        maxSolutionMins: 0,
        solutionTimeCount: 0
      };
    }

    const c = map[key];
    c.totalTickets++;

    if (t.status === 'Resolvido') {
      c.resolvedCount++;
    } else {
      c.openQueueCount++;
    }

    if (t.hasResponseData) {
      c.responseTotal++;
      if (t.slaResponseMet) c.responseMet++;
      else c.responseBreached++;
    }

    if (t.hasSolutionData) {
      c.solutionTotal++;
      if (t.slaSolutionMet) c.solutionMet++;
      else c.solutionBreached++;

      if (t.actualSolutionMins && !isNaN(t.actualSolutionMins)) {
        c.totalSolutionMinsAcc += t.actualSolutionMins;
        c.solutionTimeCount++;
        if (t.actualSolutionMins > c.maxSolutionMins) {
          c.maxSolutionMins = t.actualSolutionMins;
        }
      }
    }
  });

  const list = Object.values(map).map(c => {
    const slaResponsePct = c.responseTotal > 0 ? Number(((c.responseMet / c.responseTotal) * 100).toFixed(1)) : 100;
    const slaSolutionPct = c.solutionTotal > 0 ? Number(((c.solutionMet / c.solutionTotal) * 100).toFixed(1)) : 100;
    const totalBreached = c.responseBreached + c.solutionBreached;

    const avgSolutionMins = c.solutionTimeCount > 0 ? Math.round(c.totalSolutionMinsAcc / c.solutionTimeCount) : 0;
    const maxSolutionMins = c.maxSolutionMins || 0;

    const volumeScore = Math.min(100, c.totalTickets * 5);
    const score = Math.round((slaSolutionPct * 0.45) + (slaResponsePct * 0.35) + (volumeScore * 0.20));

    return {
      ...c,
      slaResponsePct,
      slaSolutionPct,
      totalBreached,
      avgSolutionMins,
      formatAvgSolution: formatMinsToHours(avgSolutionMins),
      maxSolutionMins,
      formatMaxSolution: formatMinsToHours(maxSolutionMins),
      score
    };
  });

  list.sort((a, b) => b.score - a.score || b.totalTickets - a.totalTickets);

  return list.map((item, index) => {
    let rankBadge = null;
    let badgeColor = 'bg-slate-800 text-slate-300';

    if (index === 0) {
      rankBadge = '🥇 1º Lugar';
      badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    } else if (index === 1) {
      rankBadge = '🥈 2º Lugar';
      badgeColor = 'bg-slate-300/20 text-slate-200 border-slate-300/40';
    } else if (index === 2) {
      rankBadge = '🥉 3º Lugar';
      badgeColor = 'bg-orange-700/30 text-orange-300 border-orange-600/40';
    }

    const tags = [];
    if (item.slaSolutionPct >= 95 && item.slaResponsePct >= 95) tags.push({ label: 'SLA Champion', color: 'emerald' });
    if (item.resolvedCount >= 10) tags.push({ label: 'Alta Produtividade', color: 'cyan' });
    if (item.slaSolutionPct < 75 || item.slaResponsePct < 75) tags.push({ label: 'Ofensor SLA', color: 'rose' });
    if (item.openQueueCount >= 5) tags.push({ label: 'Fila Alta', color: 'amber' });

    return {
      ...item,
      rank: index + 1,
      rankBadge,
      badgeColor,
      tags
    };
  });
}

export function computeClientStats(tickets) {
  const map = {};
  const total = tickets.length || 1;

  tickets.forEach(t => {
    const client = t.client || 'Cliente Geral';
    if (!map[client]) {
      map[client] = {
        name: client,
        total: 0,
        responseBreached: 0,
        solutionBreached: 0,
        businessHoursCount: 0,
        outsideBusinessHoursCount: 0
      };
    }
    const c = map[client];
    c.total++;
    if (t.slaResponseMet === false) c.responseBreached++;
    if (t.slaSolutionMet === false) c.solutionBreached++;

    if (t.createdAt) {
      const d = new Date(t.createdAt);
      if (!isNaN(d.getTime())) {
        const hour = d.getHours();
        const day = d.getDay();
        if (day >= 1 && day <= 5 && hour >= 8 && hour < 18) {
          c.businessHoursCount++;
        } else {
          c.outsideBusinessHoursCount++;
        }
      }
    }
  });

  return Object.values(map)
    .map(c => ({
      ...c,
      percentage: Math.round((c.total / total) * 100),
      totalBreaches: c.responseBreached + c.solutionBreached
    }))
    .sort((a, b) => b.total - a.total);
}

export function computeCategoryStats(tickets) {
  const map = {};
  let validTicketsWithSLA = 0;

  tickets.forEach(t => {
    const cat = t.category || 'Geral';
    if (!map[cat]) {
      map[cat] = {
        name: cat,
        total: 0,
        slaMet: 0,
        slaBreached: 0
      };
    }
    const c = map[cat];
    c.total++;
    
    // Check SLA (Resolution prefered, fallback to Response)
    if (t.hasSolutionData || t.hasResponseData) {
      validTicketsWithSLA++;
      const met = t.hasSolutionData ? t.slaSolutionMet : t.slaResponseMet;
      if (met) c.slaMet++;
      else c.slaBreached++;
    }
  });

  return Object.values(map)
    .map(c => {
      const slaTotal = c.slaMet + c.slaBreached;
      const slaPercentage = slaTotal > 0 ? Math.round((c.slaMet / slaTotal) * 100) : 100;
      return {
        ...c,
        slaTotal,
        slaPercentage
      };
    })
    .sort((a, b) => b.total - a.total);
}

export function computeHourlyFlow(tickets) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const map = {};
  hours.forEach(h => map[h] = 0);

  tickets.forEach(t => {
    if (t.createdAt) {
      const d = new Date(t.createdAt);
      if (!isNaN(d.getTime())) {
        map[d.getHours()]++;
      }
    }
  });

  return hours.map(h => ({
    hour: String(h).padStart(2, '0'),
    count: map[h]
  }));
}

export function computeBusinessHoursStats(tickets) {
  let businessHoursCount = 0;
  let outsideBusinessHoursCount = 0;
  let thisMonthCount = 0;
  let unresolvedCount = 0;
  let totalResolutionMins = 0;
  let resolvedWithTimeCount = 0;
  
  let latestDate = 0;
  let earliestDate = Infinity;

  tickets.forEach(t => {
    if (t.createdAt) {
      const d = new Date(t.createdAt).getTime();
      if (!isNaN(d)) {
        if (d > latestDate) latestDate = d;
        if (d < earliestDate) earliestDate = d;
      }
    }
  });
  
  const referenceDate = latestDate > 0 ? new Date(latestDate) : new Date();
  const currentMonth = referenceDate.getMonth();
  const currentYear = referenceDate.getFullYear();

  let minDateStr = null;
  let maxDateStr = null;
  let monthLabel = null;

  if (latestDate > 0 && earliestDate !== Infinity) {
    const minD = new Date(earliestDate);
    const maxD = new Date(latestDate);
    const formatBR = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    minDateStr = formatBR(minD);
    maxDateStr = formatBR(maxD);
    
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    monthLabel = monthNames[maxD.getMonth()];
  }

  tickets.forEach(t => {
    if (t.createdAt) {
      const d = new Date(t.createdAt);
      if (!isNaN(d.getTime())) {
        const hour = d.getHours();
        const day = d.getDay();
        // Horário comercial: Seg a Sex, 08:00 às 17:59
        if (day >= 1 && day <= 5 && hour >= 8 && hour < 18) {
          businessHoursCount++;
        } else {
          outsideBusinessHoursCount++;
        }

        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
          thisMonthCount++;
        }
      }
    }

    if (t.status !== 'Resolvido' && t.status !== 'Fechado') {
      unresolvedCount++;
    }

    if (t.hasSolutionData && t.actualSolutionMins && !isNaN(t.actualSolutionMins)) {
      totalResolutionMins += t.actualSolutionMins;
      resolvedWithTimeCount++;
    }
  });

  const avgResolutionTimeMins = resolvedWithTimeCount > 0 ? Math.round(totalResolutionMins / resolvedWithTimeCount) : 0;

  return {
    businessHoursCount,
    outsideBusinessHoursCount,
    thisMonthCount,
    unresolvedCount,
    avgResolutionTimeMins,
    referenceMonth: currentMonth,
    referenceYear: currentYear,
    minDateStr,
    maxDateStr,
    monthLabel
  };
}

export function computeMonthDaysFlow(tickets) {
  const daysMap = {};
  for (let i = 1; i <= 31; i++) {
    daysMap[i] = 0;
  }

  tickets.forEach(t => {
    if (t.createdAt) {
      const d = new Date(t.createdAt);
      if (!isNaN(d.getTime())) {
        daysMap[d.getDate()]++;
      }
    }
  });

  return Object.keys(daysMap).map(d => ({
    day: String(d).padStart(2, '0'),
    count: daysMap[d]
  }));
}

export function computeDayFlow(tickets) {
  const daysMap = {
    0: { name: 'Domingo', total: 0 },
    1: { name: 'Segunda-feira', total: 0 },
    2: { name: 'Terça-feira', total: 0 },
    3: { name: 'Quarta-feira', total: 0 },
    4: { name: 'Quinta-feira', total: 0 },
    5: { name: 'Sexta-feira', total: 0 },
    6: { name: 'Sábado', total: 0 }
  };

  tickets.forEach(t => {
    if (t.createdAt) {
      const date = new Date(t.createdAt);
      if (!isNaN(date.getTime())) {
        const day = date.getDay();
        if (daysMap[day]) daysMap[day].total++;
      }
    }
  });

  const list = Object.values(daysMap);
  const sortedByVolume = [...list].sort((a, b) => b.total - a.total);
  const peakDay = sortedByVolume[0]?.total > 0 ? sortedByVolume[0] : null;
  const lowestDay = sortedByVolume.filter(d => d.total > 0).pop() || null;

  return { list, peakDay, lowestDay };
}



export function generateSmartRecommendations(metrics, responsibilities) {
  const recommendations = [];
  if (metrics.totalTickets === 0) return recommendations;

  if (metrics.slaResponsePercentage < 85) {
    recommendations.push({
      id: 'rec-resp',
      type: 'Operação & Atendimento',
      title: `Alerta: SLA de Resposta em ${metrics.slaResponsePercentage}%`,
      description: `Foram identificados ${metrics.slaResponseBreachedCount} chamados com primeira resposta fora do prazo. Recomendado alinhar prioridades com os atendentes.`,
      linkedCategory: 'Operação',
      responsibilityTitle: 'Alinhamento das atividades operacionais',
      impact: 'Crítico',
      badgeColor: 'rose'
    });
  }

  if (metrics.slaSolutionPercentage < 85) {
    recommendations.push({
      id: 'rec-sol',
      type: 'Qualidade & Solução',
      title: `Alerta: SLA de Solução em ${metrics.slaSolutionPercentage}%`,
      description: `Foram identificados ${metrics.slaSolutionBreachedCount} chamados encerrados em atraso. Recomendado verificar gargalos técnicos e apoiar analistas.`,
      linkedCategory: 'Qualidade',
      responsibilityTitle: 'Revisão das soluções aplicadas',
      impact: 'Crítico',
      badgeColor: 'amber'
    });
  }

  return recommendations;
}

export function formatMinsToHours(mins) {
  if (!mins || mins <= 0) return '0 min';
  if (mins < 60) return `${mins} min`;
  
  const totalHours = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  
  if (totalHours < 24) {
    return `${totalHours}h ${remainingMins}m`;
  }
  
  const days = Math.floor(totalHours / 24);
  const remainingHrs = totalHours % 24;
  
  if (remainingHrs === 0) {
    return `${days} dias e ${remainingMins} min`;
  }
  return `${days} dias, ${remainingHrs}h e ${remainingMins}m`;
}

function getEmptyMetrics(allTickets = [], filters = {}) {
  const dynamicOptions = extractDynamicOptions(allTickets, filters);
  return {
    totalTickets: 0,
    responseTicketsCount: 0,
    solutionTicketsCount: 0,
    resolvedCount: 0,
    openCount: 0,
    slaResponsePercentage: 0,
    slaResponseMetCount: 0,
    slaResponseBreachedCount: 0,
    slaSolutionPercentage: 0,
    slaSolutionMetCount: 0,
    slaSolutionBreachedCount: 0,
    collaboratorStats: [],
    clientStats: [],
    dayFlow: { list: [], peakDay: null, lowestDay: null },
    hourlyFlow: [],
    businessHoursStats: { businessHoursCount: 0, outsideBusinessHoursCount: 0, thisMonthCount: 0 },
    filteredTickets: [],
    dynamicOptions
  };
}

export function computeCollaboratorDetailedStats(tickets, collaboratorId) {
  if (!collaboratorId || collaboratorId === 'all') return null;

  const colTickets = tickets.filter(t => t.collaboratorId === collaboratorId || t.collaboratorName === collaboratorId);
  if (colTickets.length === 0) return null;

  let activeCount = 0;
  let suspendedCount = 0;
  let resolvedCount = 0;
  let totalSolutionMins = 0;
  let solutionTimeCount = 0;

  let responseTotal = 0;
  let responseMet = 0;
  let responseBreached = 0;

  let solutionTotal = 0;
  let solutionMet = 0;
  let solutionBreached = 0;

  let businessHoursCount = 0;
  let outsideBusinessHoursCount = 0;

  const monthlyVolume = {};
  
  // Define o "Hoje" (now) baseado no ticket mais recente do atendente
  let referenceDate = new Date();
  const allDates = colTickets
    .map(t => {
      const d = new Date(t.createdAt || t.actualSolutionDate || t.targetResponseDate);
      return !isNaN(d.getTime()) ? d.getTime() : 0;
    })
    .filter(time => time > 0);

  if (allDates.length > 0) {
    referenceDate = new Date(Math.max(...allDates));
  }

  const now = new Date(referenceDate);
  now.setHours(0,0,0,0);
  
  const startOfWeek = new Date(now);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const periods = {
    daily: { attended: 0, resolved: 0 },
    weekly: { attended: 0, resolved: 0 },
    monthly: { attended: 0, resolved: 0 },
  };

  colTickets.forEach(t => {
    if (t.status === 'Resolvido') resolvedCount++;
    else if (t.status === 'Suspenso') suspendedCount++;
    else activeCount++;

    if (t.hasResponseData) {
      responseTotal++;
      if (t.slaResponseMet) responseMet++;
      else responseBreached++;
    }

    if (t.hasSolutionData) {
      solutionTotal++;
      if (t.slaSolutionMet) solutionMet++;
      else solutionBreached++;
    }

    if (t.hasSolutionData && t.actualSolutionMins && !isNaN(t.actualSolutionMins)) {
      totalSolutionMins += t.actualSolutionMins;
      solutionTimeCount++;
    }

    if (t.createdAt) {
      const d = new Date(t.createdAt);
      if (!isNaN(d.getTime())) {
        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (!monthlyVolume[monthKey]) monthlyVolume[monthKey] = 0;
        monthlyVolume[monthKey]++;

        const dZero = new Date(d);
        dZero.setHours(0,0,0,0);

        if (dZero.getTime() === now.getTime()) periods.daily.attended++;
        if (dZero >= startOfWeek) periods.weekly.attended++;
        if (dZero >= startOfMonth) periods.monthly.attended++;

        // Calcula horário comercial (Seg a Sex, 08h às 18h)
        const hour = d.getHours();
        const day = d.getDay();
        if (day >= 1 && day <= 5 && hour >= 8 && hour < 18) {
          businessHoursCount++;
        } else {
          outsideBusinessHoursCount++;
        }
      }
    }

    if (t.status === 'Resolvido') {
      const resDateStr = t.actualSolutionDate || t.actualResponseDate || t.createdAt;
      if (resDateStr) {
        const rDate = new Date(resDateStr);
        if (!isNaN(rDate.getTime())) {
          rDate.setHours(0,0,0,0);
          if (rDate.getTime() === now.getTime()) periods.daily.resolved++;
          if (rDate >= startOfWeek) periods.weekly.resolved++;
          if (rDate >= startOfMonth) periods.monthly.resolved++;
        }
      }
    }
  });

  const avgSolutionMins = solutionTimeCount > 0 ? Math.round(totalSolutionMins / solutionTimeCount) : 0;
  const slaResponsePct = responseTotal > 0 ? Number(((responseMet / responseTotal) * 100).toFixed(1)) : 100;
  const slaSolutionPct = solutionTotal > 0 ? Number(((solutionMet / solutionTotal) * 100).toFixed(1)) : 100;

  const ticketsList = colTickets.map(t => ({
    id: t.id,
    client: t.client || 'Cliente Geral',
    slaResponseMet: t.slaResponseMet,
    slaSolutionMet: t.slaSolutionMet,
    hasResponseData: t.hasResponseData,
    hasSolutionData: t.hasSolutionData,
    actualSolutionMins: t.actualSolutionMins || 0,
    formatSolutionTime: formatMinsToHours(t.actualSolutionMins || 0),
    status: t.status || 'Resolvido'
  }));

  const monthlyHistory = Object.keys(monthlyVolume).sort().map(key => {
    const [y, m] = key.split('-');
    const monthName = new Date(y, parseInt(m)-1, 1).toLocaleString('pt-BR', { month: 'short' });
    return {
      key,
      label: `${monthName.charAt(0).toUpperCase() + monthName.slice(1)}/${y.slice(2)}`,
      count: monthlyVolume[key]
    };
  });

  return {
    total: colTickets.length,
    activeCount,
    suspendedCount,
    resolvedCount,
    avgSolutionMins,
    formatAvgSolution: formatMinsToHours(avgSolutionMins),
    responseTotal,
    responseMet,
    responseBreached,
    slaResponsePct,
    solutionTotal,
    solutionMet,
    solutionBreached,
    slaSolutionPct,
    businessHoursCount,
    outsideBusinessHoursCount,
    periods,
    monthlyHistory,
    ticketsList,
    collaboratorName: colTickets[0].collaboratorName
  };
}
