import * as XLSX from 'xlsx';

export function exportDashboardToExcel(metrics, filename = 'relatorio_grafana.xlsx') {
  if (!metrics || !metrics.filteredTickets || metrics.filteredTickets.length === 0) return;

  const wb = XLSX.utils.book_new();

  // ABA 1: RESUMO GERENCIAL
  const resumoData = [
    ['Métrica', 'Valor'],
    ['Mês Base', metrics.businessHoursStats?.monthLabel || 'N/A'],
    ['Total de Tickets Unificados', metrics.totalTickets],
    ['SLA de Resposta Cumprido', `${metrics.slaResponsePercentage}% (${metrics.slaResponseMetCount} de ${metrics.responseTicketsCount})`],
    ['SLA de Solução Cumprido', `${metrics.slaSolutionPercentage}% (${metrics.slaSolutionMetCount} de ${metrics.solutionTicketsCount})`],
    ['Tickets Resolvidos', metrics.resolvedCount],
    ['Tickets Abertos/Pendentes', metrics.openCount],
    ['Volume em Horário Comercial (Seg-Sex)', metrics.businessHoursStats?.businessHoursCount || 0],
    ['Volume Fora do Expediente', metrics.businessHoursStats?.outsideBusinessHoursCount || 0],
    ['Tempo Médio de Fechamento (horas)', (metrics.businessHoursStats?.avgResolutionTimeMins / 60).toFixed(1)]
  ];
  const wsResumo = XLSX.utils.aoa_to_sheet(resumoData);
  XLSX.utils.book_append_sheet(wb, wsResumo, "Resumo Gerencial");

  // ABA 2: RANKING E ANÁLISE POR ATENDENTE
  if (metrics.collaboratorStats && metrics.collaboratorStats.length > 0) {
    const rankingData = metrics.collaboratorStats.map(c => ({
      'Atendente': c.name,
      'Total Atendido': c.total,
      'Resolvidos': c.resolved,
      'Solução no Prazo': c.solutionMet,
      'Solução Estourado': c.solutionBreached,
      'Sucesso Solução (%)': c.solutionPercentage,
      'Resposta no Prazo': c.responseMet,
      'Resposta Estourado': c.responseBreached,
      'Tempo Médio Solução (min)': c.avgSolutionMins,
      'Tempo Médio Resposta (min)': c.avgResponseMins
    }));
    const wsRanking = XLSX.utils.json_to_sheet(rankingData);
    XLSX.utils.book_append_sheet(wb, wsRanking, "Ranking Atendentes");
  }

  // ABA 3: BASE DE TICKETS (Para filtros detalhados)
  const ticketsData = metrics.filteredTickets.map(t => ({
    'Ticket ID': t.id,
    'Status Atual': t.status,
    'Cliente': t.client,
    'Equipe': t.team,
    'Atendente': t.collaboratorName,
    'Categoria': t.category,
    'Abertura': t.createdAt ? new Date(t.createdAt).toLocaleString('pt-BR') : '',
    'Previsão Resposta': t.targetResponseDate ? new Date(t.targetResponseDate).toLocaleString('pt-BR') : '',
    'Data Resposta': t.actualResponseDate ? new Date(t.actualResponseDate).toLocaleString('pt-BR') : '',
    'Previsão Solução': t.targetSolutionDate ? new Date(t.targetSolutionDate).toLocaleString('pt-BR') : '',
    'Data Solução': t.actualSolutionDate ? new Date(t.actualSolutionDate).toLocaleString('pt-BR') : '',
    'Tempo Resposta (min)': t.actualResponseMins || 0,
    'Tempo Solução (min)': t.actualSolutionMins || 0,
    'SLA Resposta': t.slaResponseMet ? 'No Prazo' : 'Estourado',
    'SLA Solução': t.slaSolutionMet ? 'No Prazo' : 'Estourado'
  }));
  const wsTickets = XLSX.utils.json_to_sheet(ticketsData);
  XLSX.utils.book_append_sheet(wb, wsTickets, "Base de Tickets");

  // Gerar e baixar arquivo
  XLSX.writeFile(wb, filename);
}

export function printDashboardReport() {
  window.print();
}
