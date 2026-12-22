export const defaultCategories = [
  'Gestão da Equipe',
  'Operação',
  'Desenvolvimento Técnico',
  'Qualidade',
  'Comunicação'
];

export const initialResponsibilities = [
  // Gestão da Equipe
  {
    id: 'resp-1',
    category: 'Gestão da Equipe',
    title: 'Gestão da produtividade',
    description: 'Monitorar volume diário de chamados e throughput por analista.',
    status: 'em_andamento', // 'a_fazer', 'em_andamento', 'concluido', 'recorrente'
    priority: 'alta',
    frequency: 'Diário',
    subtasks: [
      { id: 'sub-1-1', title: 'Verificar alocação das filas individuais', completed: true },
      { id: 'sub-1-2', title: 'Identificar gargalos de capacidade do time', completed: false }
    ]
  },
  {
    id: 'resp-2',
    category: 'Gestão da Equipe',
    title: 'Distribuição das atividades',
    description: 'Balancear carga de trabalho entre N1, N2 e especialistas.',
    status: 'recorrente',
    priority: 'alta',
    frequency: 'Diário',
    subtasks: [
      { id: 'sub-2-1', title: 'Reatribuir chamados parados há mais de 4h', completed: true }
    ]
  },
  {
    id: 'resp-3',
    category: 'Gestão da Equipe',
    title: 'Acompanhamento das entregas',
    description: 'Acompanhar metas semanais de SLA de solução e resposta.',
    status: 'em_andamento',
    priority: 'media',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-4',
    category: 'Gestão da Equipe',
    title: 'Apoio técnico aos analistas',
    description: 'Dar suporte em incidentes complexos e bloqueios operacionais.',
    status: 'recorrente',
    priority: 'alta',
    frequency: 'Contínuo',
    subtasks: []
  },
  {
    id: 'resp-5',
    category: 'Gestão da Equipe',
    title: 'Cobertura operacional',
    description: 'Garantir escala de atendimento em horários de pico e almoço.',
    status: 'concluido',
    priority: 'media',
    frequency: 'Semanal',
    subtasks: []
  },

  // Operação
  {
    id: 'resp-6',
    category: 'Operação',
    title: 'Alinhamento das atividades operacionais',
    description: 'Passagem de bastão diária e comunicação de mudanças de infraestrutura.',
    status: 'recorrente',
    priority: 'alta',
    frequency: 'Diário',
    subtasks: []
  },
  {
    id: 'resp-7',
    category: 'Operação',
    title: 'Acompanhamento dos plantões',
    description: 'Validar acionamentos de sobreaviso e resoluções fora do horário comercial.',
    status: 'concluido',
    priority: 'media',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-8',
    category: 'Operação',
    title: 'Garantia da execução dos procedimentos',
    description: 'Auditar se os chamados possuem descrições de solução detalhadas.',
    status: 'em_andamento',
    priority: 'alta',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-9',
    category: 'Operação',
    title: 'Tratamento de incidentes críticos',
    description: 'Gerenciamento de crise em chamados P1 (outages, redes, servidores).',
    status: 'recorrente',
    priority: 'critica',
    frequency: 'Imediato',
    subtasks: []
  },
  {
    id: 'resp-10',
    category: 'Operação',
    title: 'Gestão das prioridades',
    description: 'Reordenar chamados críticos do negócio de acordo com VIPs e áreas chave.',
    status: 'a_fazer',
    priority: 'alta',
    frequency: 'Diário',
    subtasks: []
  },

  // Desenvolvimento Técnico
  {
    id: 'resp-11',
    category: 'Desenvolvimento Técnico',
    title: 'Treinamento da equipe',
    description: 'Capacitar analistas nos sistemas com maior número de ofensores.',
    status: 'a_fazer',
    priority: 'media',
    frequency: 'Mensal',
    subtasks: []
  },
  {
    id: 'resp-12',
    category: 'Desenvolvimento Técnico',
    title: 'Compartilhamento de conhecimento',
    description: 'Fomentar artigos de Base de Conhecimento (KB) a partir de incidentes resolvidos.',
    status: 'em_andamento',
    priority: 'media',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-13',
    category: 'Desenvolvimento Técnico',
    title: 'Padronização técnica',
    description: 'Definir scripts e checklists de atendimento para diagnósticos mais rápidos.',
    status: 'a_fazer',
    priority: 'media',
    frequency: 'Quinzenal',
    subtasks: []
  },
  {
    id: 'resp-14',
    category: 'Desenvolvimento Técnico',
    title: 'Revisão de procedimentos',
    description: 'Atualizar documentações de suporte com base nas novas soluções aplicadas.',
    status: 'concluido',
    priority: 'baixa',
    frequency: 'Mensal',
    subtasks: []
  },

  // Qualidade
  {
    id: 'resp-15',
    category: 'Qualidade',
    title: 'Revisão das soluções aplicadas',
    description: 'Amostragem de chamados fechados para validar qualidade e ausência de reabertura.',
    status: 'em_andamento',
    priority: 'alta',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-16',
    category: 'Qualidade',
    title: 'Validação de mudanças',
    description: 'Acompanhar janelas de GMUD para evitar incidentes pós-implantação.',
    status: 'recorrente',
    priority: 'critica',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-17',
    category: 'Qualidade',
    title: 'Identificação de problemas recorrentes',
    description: 'Análise de causas raiz (Problem Management) para categorias ofensoras.',
    status: 'em_andamento',
    priority: 'alta',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-18',
    category: 'Qualidade',
    title: 'Proposição de melhorias técnicas',
    description: 'Elaborar propostas de automação e melhorias estruturais para TI.',
    status: 'a_fazer',
    priority: 'media',
    frequency: 'Mensal',
    subtasks: []
  },

  // Comunicação
  {
    id: 'resp-19',
    category: 'Comunicação',
    title: 'Agendas recorrentes com a equipe',
    description: 'Reuniões 1-on-1 e alinhamentos de time para feedbacks e acompanhamento.',
    status: 'recorrente',
    priority: 'media',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-20',
    category: 'Comunicação',
    title: 'Report periódico ao Coordenador',
    description: 'Consolidação de relatórios executivos de SLAs, Ranking e Ofensores.',
    status: 'em_andamento',
    priority: 'alta',
    frequency: 'Semanal',
    subtasks: []
  },
  {
    id: 'resp-21',
    category: 'Comunicação',
    title: 'Interface com o Ticket Manager',
    description: 'Alinhamento de regras de negócio, SLA e fluxos no sistema de chamados.',
    status: 'concluido',
    priority: 'media',
    frequency: 'Mensal',
    subtasks: []
  }
];
