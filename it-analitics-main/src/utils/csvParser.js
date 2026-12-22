// Parser ultra-resistente para planilhas reais de chamados (Grafana, Excel CSV, GLPI, Zendesk)

export function parseResponseTicketsCSV(csvText) {
  return parseGenericTicketCSV(csvText, 'response');
}

export function parseSolutionTicketsCSV(csvText) {
  return parseGenericTicketCSV(csvText, 'solution');
}

function parseGenericTicketCSV(csvText, mode = 'response') {
  if (!csvText || typeof csvText !== 'string') {
    return { items: [], error: 'Arquivo vazio ou inválido.' };
  }

  // Sanitizar caracteres especiais e BOM
  const cleanText = csvText.replace(/^\uFEFF/, '').trim();
  if (!cleanText) return { items: [], error: 'Arquivo em branco.' };

  // Quebrar em linhas e filtrar linhas vazias ou de delimitadores puros
  const rawLines = cleanText.split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^;+$/.test(l) && !/^,+$/.test(l));
  if (rawLines.length < 2) {
    return { items: [], error: 'A planilha precisa conter um cabeçalho e pelo menos 1 linha de dados.' };
  }

  // Detectar delimitador (, ; ou tab) testando qual gera mais colunas no cabeçalho
  const headerLine = rawLines[0];
  const candidateDelimiters = [',', ';', '\t'];
  let delimiter = candidateDelimiters[0];
  let maxCols = 0;

  for (const d of candidateDelimiters) {
    const cols = splitCSVRow(headerLine, d).length;
    if (cols > maxCols) {
      maxCols = cols;
      delimiter = d;
    }
  }

  const rawHeaders = splitCSVRow(headerLine, delimiter).map(h => h.trim().replace(/^"|"$/g, ''));
  const normalizedHeaders = rawHeaders.map(h => removeAccents(h.toLowerCase().replace(/_/g, ' ')));

  // Mapeamento por Nome de Coluna
  let colTicket = findHeaderIndex(normalizedHeaders, ['cd chamado', 'ticket', 'chamado', 'numero', 'incidente', 'id', 'code', 'key']);
  
  let colSLA = mode === 'response'
    ? findHeaderIndex(normalizedHeaders, ['sla resposta', 'sla de resposta', 'status sla resposta', 'prazo de resposta', 'prazo resposta'])
    : findHeaderIndex(normalizedHeaders, ['sla solucao', 'sla de solucao', 'status sla solucao', 'prazo de solucao', 'prazo solucao']);
  
  if (colSLA === -1) {
    colSLA = findHeaderIndex(normalizedHeaders, ['sla', 'situacao', 'status sla', 'prazo']);
  }

  let colTargetDate = mode === 'response' 
    ? findHeaderIndex(normalizedHeaders, ['dt prev resposta', 'previsao de resposta', 'previsao resposta', 'meta resposta', 'target response', 'previsao'])
    : findHeaderIndex(normalizedHeaders, ['dt prev solucao', 'previsao de solucao', 'previsao solucao', 'meta solucao', 'target solution', 'previsao']);

  let colActualDate = mode === 'response'
    ? findHeaderIndex(normalizedHeaders, ['dt resposta', 'resposta', 'data resposta', 'response'])
    : findHeaderIndex(normalizedHeaders, ['dt solucao', 'solucao', 'data solucao', 'solution', 'encerramento']);

  let colClient = findHeaderIndex(normalizedHeaders, ['nm cliente', 'cliente', 'customer', 'empresa', 'organizacao']);
  let colTeam = findHeaderIndex(normalizedHeaders, ['nm equipe', 'equipe', 'time', 'team', 'grupo', 'fila', 'departamento']);
  let colAgent = findHeaderIndex(normalizedHeaders, ['nm atendente', 'atendente', 'analista', 'colaborador', 'tecnico', 'agente', 'assignee', 'responsavel']);
  let colCategory = findHeaderIndex(normalizedHeaders, ['categoria', 'tipo', 'classificacao', 'category', 'servico', 'item', 'tecnologia', 'tecnologias', 'modulo', 'produto', 'aplicacao', 'sistema', 'grupo de servico', 'linha de servico', 'subcategoria', 'especificacao']);
  let colCreation = findHeaderIndex(normalizedHeaders, ['dt chamado', 'abertura', 'criacao', 'criado em', 'data abertura', 'creation']);

  // FALLBACK POR POSIÇÃO FÍSICA (Mantendo compatibilidade APENAS se for uma planilha bem pequena)
  if (rawHeaders.length <= 4) {
    if (colTicket === -1 && rawHeaders.length >= 1) colTicket = 0;
    if (colSLA === -1 && rawHeaders.length >= 2) colSLA = 1;
  }

  const items = [];

  for (let i = 1; i < rawLines.length; i++) {
    const r = splitCSVRow(rawLines[i], delimiter);
    if (r.length < 2) continue;

    const getValue = (idx, fallback = '') => (idx !== -1 && r[idx] !== undefined && r[idx] !== null) ? r[idx].trim().replace(/^"|"$/g, '') : fallback;

    const ticketId = getValue(colTicket, `INC-${1000 + i}`);
    const slaRaw = getValue(colSLA, 'Dentro do Prazo');
    const targetDateStr = getValue(colTargetDate);
    const actualDateStr = getValue(colActualDate);
    const creationStr = getValue(colCreation);
    const client = getValue(colClient, 'Cliente Geral');
    const team = getValue(colTeam, 'Equipe de TI');
    const agent = getValue(colAgent, 'Atendente Não Atribuído');
    const category = getValue(colCategory, 'Geral');

    const targetDate = parseFlexibleDate(targetDateStr);
    const actualDate = parseFlexibleDate(actualDateStr);
    const creationDate = parseFlexibleDate(creationStr);

    let slaMet = true;
    const slaLower = removeAccents((slaRaw || '').trim().toLowerCase());

    if (
      slaLower === '0' ||
      slaLower === 'false' ||
      slaLower === 'nok' ||
      slaLower === 'no' ||
      slaLower.includes('violad') ||
      slaLower.includes('estourad') ||
      slaLower.includes('fora') ||
      slaLower.includes('atras') ||
      slaLower.includes('vencid') ||
      slaLower.includes('expirad') ||
      slaLower.includes('nao') ||
      slaLower.includes('breach') ||
      slaLower.includes('out') ||
      slaLower.includes('falha')
    ) {
      slaMet = false;
    } else if (
      slaLower === '1' ||
      slaLower === 'true' ||
      slaLower === 'ok' ||
      slaLower.includes('dentro') ||
      slaLower.includes('alcancad') ||
      slaLower.includes('cumprid') ||
      slaLower.includes('atingid') ||
      slaLower.includes('met')
    ) {
      slaMet = true;
    } else if (targetDate && actualDate) {
      slaMet = actualDate <= targetDate;
    }

    // Calcular diferença em minutos real entre Abertura (dt_chamado) e Atendimento/Solução
    let minsDiff = 0;
    if (creationDate && actualDate) {
      minsDiff = Math.max(0, Math.round((actualDate - creationDate) / 60000));
    } else if (targetDate && actualDate) {
      minsDiff = Math.max(0, Math.round((actualDate - targetDate) / 60000));
    }

    if (mode === 'response') {
      items.push({
        ticketId,
        type: 'response',
        slaResponseRaw: slaRaw,
        slaResponseMet: slaMet,
        targetResponseStr: targetDateStr,
        actualResponseStr: actualDateStr,
        creationStr: creationStr,
        targetResponseDate: targetDate ? targetDate.toISOString() : null,
        actualResponseDate: actualDate ? actualDate.toISOString() : null,
        creationDate: creationDate ? creationDate.toISOString() : null,
        actualResponseMins: minsDiff,
        client,
        team,
        agent,
        category,
        agentId: `agent-${agent.toLowerCase().trim().replace(/[^a-z0-9]/g, '-')}`
      });
    } else {
      items.push({
        ticketId,
        type: 'solution',
        slaSolutionRaw: slaRaw,
        slaSolutionMet: slaMet,
        targetSolutionStr: targetDateStr,
        actualSolutionStr: actualDateStr,
        creationStr: creationStr,
        targetSolutionDate: targetDate ? targetDate.toISOString() : null,
        actualSolutionDate: actualDate ? actualDate.toISOString() : null,
        creationDate: creationDate ? creationDate.toISOString() : null,
        actualSolutionMins: minsDiff,
        client,
        team,
        agent,
        category,
        agentId: `agent-${agent.toLowerCase().trim().replace(/[^a-z0-9]/g, '-')}`
      });
    }
  }

  return {
    items,
    totalLines: rawLines.length - 1,
    parsedCount: items.length,
    rawHeaders
  };
}

export function mergeTicketsData(responseTickets = [], solutionTickets = []) {
  const map = new Map();

  responseTickets.forEach(r => {
    let actualResponseMins = r.actualResponseMins;
    if (r.creationDate && r.actualResponseDate) {
      actualResponseMins = Math.max(0, Math.round((new Date(r.actualResponseDate) - new Date(r.creationDate)) / 60000));
    }

    map.set(r.ticketId, {
      id: r.ticketId,
      title: `Chamado #${r.ticketId}`,
      client: r.client,
      team: r.team,
      category: r.category,
      collaboratorName: r.agent,
      collaboratorId: r.agentId,
      hasResponseData: true,
      slaResponseRaw: r.slaResponseRaw,
      slaResponseMet: r.slaResponseMet,
      targetResponseStr: r.targetResponseStr,
      actualResponseStr: r.actualResponseStr,
      targetResponseDate: r.targetResponseDate,
      actualResponseDate: r.actualResponseDate,
      actualResponseMins: actualResponseMins,
      hasSolutionData: false,
      slaSolutionRaw: null,
      slaSolutionMet: null,
      targetSolutionStr: null,
      actualSolutionStr: null,
      actualSolutionMins: null,
      createdAt: r.creationDate || r.actualResponseDate || r.targetResponseDate || new Date().toISOString()
    });
  });

  solutionTickets.forEach(s => {
    if (map.has(s.ticketId)) {
      const existing = map.get(s.ticketId);
      existing.hasSolutionData = true;
      existing.slaSolutionRaw = s.slaSolutionRaw;
      existing.slaSolutionMet = s.slaSolutionMet;
      existing.targetSolutionStr = s.targetSolutionStr;
      existing.actualSolutionStr = s.actualSolutionStr;
      existing.targetSolutionDate = s.targetSolutionDate;
      existing.actualSolutionDate = s.actualSolutionDate;
      existing.actualSolutionMins = s.actualSolutionMins;
      existing.status = determineStatus(s.actualSolutionStr, s.slaSolutionRaw);
      
      // Update createdAt if we only found it in solution
      if (!existing.createdAt || existing.createdAt === existing.actualResponseDate) {
        existing.createdAt = s.creationDate || existing.createdAt;
      }

      if (!existing.client || existing.client === 'Cliente Geral') existing.client = s.client;
      if (!existing.team || existing.team === 'Equipe de TI') existing.team = s.team;
      if (!existing.category || existing.category === 'Geral') existing.category = s.category;
      if (!existing.collaboratorName || existing.collaboratorName === 'Atendente Não Atribuído') {
        existing.collaboratorName = s.agent;
        existing.collaboratorId = s.agentId;
      }
      
      // Calculate true resolution time from Creation to Solution
      if (existing.createdAt && existing.actualSolutionDate) {
        existing.actualSolutionMins = Math.max(0, Math.round((new Date(existing.actualSolutionDate) - new Date(existing.createdAt)) / 60000));
      }
    } else {
      let actualSolutionMins = s.actualSolutionMins;
      if (s.creationDate && s.actualSolutionDate) {
        actualSolutionMins = Math.max(0, Math.round((new Date(s.actualSolutionDate) - new Date(s.creationDate)) / 60000));
      }

      map.set(s.ticketId, {
        id: s.ticketId,
        title: `Chamado #${s.ticketId}`,
        client: s.client,
        team: s.team,
        category: s.category,
        collaboratorName: s.agent,
        collaboratorId: s.agentId,
        hasResponseData: false,
        slaResponseRaw: null,
        slaResponseMet: null,
        targetResponseStr: null,
        actualResponseStr: null,
        targetResponseDate: null,
        actualResponseDate: null,
        actualResponseMins: null,
        hasSolutionData: true,
        slaSolutionRaw: s.slaSolutionRaw,
        slaSolutionMet: s.slaSolutionMet,
        targetSolutionStr: s.targetSolutionStr,
        actualSolutionStr: s.actualSolutionStr,
        targetSolutionDate: s.targetSolutionDate,
        actualSolutionDate: s.actualSolutionDate,
        actualSolutionMins: actualSolutionMins,
        createdAt: s.creationDate || s.actualSolutionDate || s.targetSolutionDate || new Date().toISOString()
      });
    }
  });

  return Array.from(map.values()).map(ticket => {
    ticket.status = determineStatus(ticket.actualSolutionStr, ticket.slaSolutionRaw || ticket.slaResponseRaw || '');
    return ticket;
  });
}

function removeAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function findHeaderIndex(headers, candidates) {
  for (const candidate of candidates) {
    const candClean = removeAccents(candidate);
    const idx = headers.findIndex(h => h.includes(candClean));
    if (idx !== -1) return idx;
  }
  return -1;
}

function splitCSVRow(rowText, delimiter) {
  const result = [];
  let insideQuote = false;
  let currentToken = '';

  for (let i = 0; i < rowText.length; i++) {
    const char = rowText[i];
    if (char === '"') {
      insideQuote = !insideQuote;
    } else if (char === delimiter && !insideQuote) {
      result.push(currentToken);
      currentToken = '';
    } else {
      currentToken += char;
    }
  }
  result.push(currentToken);
  return result;
}

function parseFlexibleDate(dateStr) {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  const brMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[^\d]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (brMatch) {
    const day = parseInt(brMatch[1], 10);
    const month = parseInt(brMatch[2], 10) - 1;
    const year = parseInt(brMatch[3], 10);
    const hour = brMatch[4] ? parseInt(brMatch[4], 10) : 0;
    const min = brMatch[5] ? parseInt(brMatch[5], 10) : 0;
    const sec = brMatch[6] ? parseInt(brMatch[6], 10) : 0;
    const d = new Date(year, month, day, hour, min, sec);
    if (!isNaN(d.getTime())) return d;
  }

  // Handle YYYY-MM-DD HH:mm:ss directly by converting to ISO-like to ensure parsing
  if (/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}/.test(trimmed)) {
    const isoLike = trimmed.replace(' ', 'T');
    const d = new Date(isoLike);
    if (!isNaN(d.getTime())) return d;
  }

  let cleanStr = trimmed.replace(/ as | às | at | - /gi, ' ');
  const parsed = new Date(cleanStr);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function determineStatus(actualStr, rawValue) {
  if (actualStr) return 'Resolvido';
  if (!rawValue) return 'Aberto';
  const lowered = removeAccents(rawValue.toLowerCase());
  if (lowered.includes('suspenso') || lowered.includes('pausado') || lowered.includes('espera') || lowered.includes('hold')) {
    return 'Suspenso';
  }
  return 'Aberto';
}

