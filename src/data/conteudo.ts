// Textos usados em mais de uma página. Trocar aqui muda em todas.

export const cobre = [
  ['Caixa', [
    'Saldo de todas as contas e de todas as empresas do grupo em um só lugar.',
    'Fluxo de caixa projetado: quanto vai entrar e sair nas próximas semanas e meses.',
    'Alertas de vencimento e agenda de pagamentos.',
    'Alçadas de pagamento (o valor que cada pessoa pode aprovar), com dupla aprovação acima do limite e trilha de auditoria (o registro de quem aprovou o quê e quando).',
  ]],
  ['Planejamento', [
    'Orçamento anual e comparação mensal entre o orçado e o realizado.',
    'Cenários para decisões de preço, contratação, compras relevantes e dívida.',
  ]],
  ['Fechamento', [
    'Calendário de fechamento com data combinada.',
    'DRE gerencial (o relatório que mostra se a empresa teve lucro ou prejuízo e por quê) e painel de indicadores, com cada número ligado à sua fonte.',
    'Relação com o seu contador para fechar no prazo.',
  ]],
  ['Decisões', [
    'Reunião mensal de resultados com o dono ou o CEO.',
    'Relação com bancos: crédito, financiamentos e renegociação de dívidas.',
    'Contratos e fornecedores: renovações, reajustes e renegociações.',
    'Políticas de crédito a clientes, cobrança, compras e pagamentos.',
  ]],
  ['Prestação de contas', [
    'Material para reuniões de sócios e de conselho.',
    'Preparação para auditoria externa, quando houver.',
  ]],
  ['Economia e equipe', [
    'Relatório mensal da economia realizada contra a projetada, com o efeito no caixa e no DRE, quando houver reestruturação.',
    'Orientação do time financeiro e capacitação no uso de IA, com regras claras.',
  ]],
] as const;

export const etapas = [
  ['Mapear e medir.', 'Quem faz cada tarefa, quanto tempo leva, em qual sistema e quanto custa. Esse retrato é a linha de base, o ponto de partida para medir a economia. Você valida o retrato.'],
  ['Redesenhar.', 'Sai a etapa que não agrega, a aprovação duplicada e a planilha paralela. Automatizar um processo ruim só faz o erro acontecer mais rápido.'],
  ['Decidir sobre cada sistema.', 'Manter, ajustar, integrar, trocar ou desligar. Trocar é a última opção. Quando um sistema novo for necessário, comparamos as opções com custo e prazo, e você decide.'],
  ['Automatizar com IA, começando por um piloto.', 'Um processo que se repete, tem dados organizados e resultado fácil de conferir. O piloto está pronto quando a sua equipe opera sozinha e a taxa de erro fica abaixo do limite combinado.'],
  ['Medir e expandir.', 'Comparamos o depois com a linha de base. O que funcionou vai para os próximos processos.'],
] as const;

export const tarefas = [
  ['Caixa e conciliação', 'Junta os saldos de todas as contas, cruza cada movimento do banco com o sistema e devolve só as exceções, com o motivo', 'O financeiro resolve as exceções. Nenhum valor muda sem essa pessoa'],
  ['Contas a pagar', 'Lê boletos e notas recebidos por e-mail ou WhatsApp, preenche o lançamento, confere com o pedido ou o contrato e aponta duplicidades', 'Quem tem alçada aprova o lote. Acima do limite, duas pessoas aprovam'],
  ['Cobrança', 'Envia os lembretes da régua de cobrança que você aprovou (quando lembrar, por qual canal e com qual mensagem) e separa quem pagou, quem prometeu pagar e quem precisa de contato', 'Negociação, desconto e protesto ficam com uma pessoa'],
  ['Contratos', 'Extrai prazo, reajuste, multa e aviso prévio, avisa antes da renovação e compara o contratado com o cobrado', 'Você decide renovar, renegociar ou encerrar'],
  ['Compras', 'Organiza as requisições, junta as cotações e avisa quem precisa aprovar', 'Quem tem alçada escolhe o fornecedor e aprova'],
  ['Fechamento', 'Compara o mês com o orçamento e aponta as variações, cada uma ligada ao lançamento de origem', 'O executivo de finanças revisa, explica e leva as decisões para você'],
  ['Software e nuvem', 'Atualiza o painel de custos todo dia e aponta desvios', 'O gestor decide o que cortar'],
];
