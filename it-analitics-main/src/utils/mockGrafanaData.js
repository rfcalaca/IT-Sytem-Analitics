// Gerador de dados realistas simulando exportação de métricas do Grafana / ITSM

export const COLLABORATORS = [
  { id: 'col-1', name: 'Gabriel Silva', team: 'N1 - Service Desk', avatar: '👨‍💻' },
  { id: 'col-2', name: 'Lucas Oliveira', team: 'N1 - Service Desk', avatar: '👨‍💼' },
  { id: 'col-3', name: 'Mariana Costa', team: 'N2 - Sistemas & ERP', avatar: '👩‍💻' },
  { id: 'col-4', name: 'Rafaela Mendes', team: 'N2 - Sistemas & ERP', avatar: '👩‍🔬' },
  { id: 'col-5', name: 'Thiago Santos', team: 'N2 - Infraestrutura', avatar: '👨‍🔧' },
  { id: 'col-6', name: 'Amanda Rocha', team: 'N2 - Infraestrutura', avatar: '👩‍🔧' },
  { id: 'col-7', name: 'Bruno Lima', team: 'N1 - Service Desk', avatar: '👨‍💼' },
  { id: 'col-8', name: 'Fernando Souza', team: 'DevOps & Cloud', avatar: '👨‍🚀' }
];

export const TEAMS = [
  'N1 - Service Desk',
  'N2 - Sistemas & ERP',
  'N2 - Infraestrutura',
  'DevOps & Cloud'
];

export const CATEGORIES = [
  { name: 'VPN & Acesso Remoto', offenderScore: 85, icon: '🔒' },
  { name: 'Active Directory & Senhas', offenderScore: 40, icon: '🔑' },
  { name: 'E-mail & Office 365', offenderScore: 60, icon: '✉️' },
  { name: 'Servidores & Cloud', offenderScore: 90, icon: '🖥️' },
  { name: 'Redes & Conectividade', offenderScore: 75, icon: '🌐' },
  { name: 'ERP & Sistemas Internos', offenderScore: 80, icon: '📊' },
  { name: 'Hardware & Periféricos', offenderScore: 30, icon: '💻' },
  { name: 'Impressoras & Scanners', offenderScore: 25, icon: '🖨️' },
  { name: 'Banco de Dados', offenderScore: 70, icon: '🗄️' }
];

export function generateMockGrafanaTickets() {
  const tickets = [];
  const now = new Date('2026-07-31T15:00:00');
  
  // Criar 180 chamados cobrindo os últimos 30 dias
  const priorities = ['P1 - Crítico', 'P2 - Alto', 'P3 - Médio', 'P4 - Baixo'];
  const statuses = ['Resolvido', 'Resolvido', 'Resolvido', 'Resolvido', 'Aberto', 'Em Andamento', 'Cancelado'];

  for (let i = 1; i <= 185; i++) {
    // Distribuir datas nos últimos 30 dias
    const daysAgo = Math.floor(Math.random() * 30);
    const hour = 8 + Math.floor(Math.random() * 11); // entre 8h e 19h
    const minute = Math.floor(Math.random() * 60);
    
    const createdAt = new Date(now);
    createdAt.setDate(createdAt.getDate() - daysAgo);
    createdAt.setHours(hour, minute, 0);

    const collaborator = COLLABORATORS[Math.floor(Math.random() * COLLABORATORS.length)];
    const categoryObj = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const priority = priorities[Math.floor(Math.random() * priorities.length)];
    
    // SLA targets em minutos baseados na prioridade
    let slaResponseTargetMins = 30; // 30min padrão
    let slaSolutionTargetMins = 240; // 4h padrão

    if (priority === 'P1 - Crítico') {
      slaResponseTargetMins = 15;
      slaSolutionTargetMins = 60;
    } else if (priority === 'P2 - Alto') {
      slaResponseTargetMins = 30;
      slaSolutionTargetMins = 120;
    } else if (priority === 'P4 - Baixo') {
      slaResponseTargetMins = 60;
      slaSolutionTargetMins = 480;
    }

    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    // Simular tempo real de resposta (em minutos)
    // Alguns ultrapassam para gerar alertas reais de SLA
    const responseBreach = Math.random() < 0.18; // 18% estouro
    const actualResponseMins = responseBreach 
      ? Math.floor(slaResponseTargetMins * (1.2 + Math.random() * 1.5))
      : Math.floor(slaResponseTargetMins * (0.2 + Math.random() * 0.7));
    
    const firstResponseAt = new Date(createdAt.getTime() + actualResponseMins * 60000);

    // Simular tempo real de solução
    const solutionBreach = Math.random() < 0.22; // 22% estouro
    const actualSolutionMins = solutionBreach
      ? Math.floor(slaSolutionTargetMins * (1.15 + Math.random() * 2.0))
      : Math.floor(slaSolutionTargetMins * (0.3 + Math.random() * 0.65));

    let resolvedAt = null;
    if (status === 'Resolvido' || status === 'Cancelado') {
      resolvedAt = new Date(createdAt.getTime() + actualSolutionMins * 60000);
    }

    // Determinar se cumpriu SLA
    const slaResponseMet = actualResponseMins <= slaResponseTargetMins;
    const slaSolutionMet = status === 'Resolvido' ? (actualSolutionMins <= slaSolutionTargetMins) : null;

    tickets.push({
      id: `INC-${1000 + i}`,
      title: `${categoryObj.name} - ${getSampleTitle(categoryObj.name, i)}`,
      category: categoryObj.name,
      collaboratorId: collaborator.id,
      collaboratorName: collaborator.name,
      team: collaborator.team,
      priority,
      status,
      createdAt: createdAt.toISOString(),
      firstResponseAt: firstResponseAt.toISOString(),
      resolvedAt: resolvedAt ? resolvedAt.toISOString() : null,
      actualResponseMins,
      actualSolutionMins: status === 'Resolvido' ? actualSolutionMins : null,
      slaResponseTargetMins,
      slaSolutionTargetMins,
      slaResponseMet,
      slaSolutionMet,
      satisfactionScore: status === 'Resolvido' ? (Math.random() > 0.15 ? (4 + Math.floor(Math.random() * 2)) : 3) : null
    });
  }

  return tickets;
}

function getSampleTitle(category, index) {
  const titlesMap = {
    'VPN & Acesso Remoto': ['Queda de conexão VPN Fortinet', 'Erro de autenticação MFA', 'Lentidão em túnel IPsec', 'Certificado expirado no FortiClient'],
    'Active Directory & Senhas': ['Bloqueio de conta AD após tentativas', 'Reset de senha de usuário VIP', 'Novo colaborador - criação de credenciais', 'Permissão em pasta compartilhada'],
    'E-mail & Office 365': ['Caixa postal cheia no Outlook', 'Falha no envio de e-mail com anexo', 'Spam reportado por diretoria', 'Licença M365 não atribuída'],
    'Servidores & Cloud': ['Uso alto de CPU em Server-PROD-01', 'Disco cheio em Server-DB-02', 'Falha em Job de Backup Noturno', 'Reboot programado de instância AWS'],
    'Redes & Conectividade': ['Oscilação de Link Principal no escritório', 'Wi-Fi Visitantes inoperante no 3º andar', 'Porta de Switch inativa', 'Lentidão de navegação DNS'],
    'ERP & Sistemas Internos': ['Erro ao emitir Nota Fiscal no ERP', 'Timeout em relatório financeiro', 'Lentidão na tela de faturamento', 'Atualização de módulo fiscal'],
    'Hardware & Periféricos': ['Notebook não liga após atualização', 'Tela azul (BSOD) frequente', 'Troca de bateria de Nobreak', 'Substituição de teclado e mouse'],
    'Impressoras & Scanners': ['Atolamento de papel em Impressora 02', 'Scanner de rede desconectado', 'Substituição de cartucho de Toner'],
    'Banco de Dados': ['Lock em tabela de vendas', 'Query lenta em relatório gerencial', 'Espaço em disco PostgreSQL']
  };

  const list = titlesMap[category] || ['Solicitação de suporte técnico TI'];
  return list[index % list.length];
}
