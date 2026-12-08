/**
 * Banco de dados do "Laboratório de Atalhos 64"
 * Apenas atalhos 100% seguros para navegador: Ctrl + A, C, V, X, Z, B, I, S.
 */

export const SHORTCUT_MANUAL = [
  {
    key: 'a',
    combo: 'Ctrl + A',
    name: 'Selecionar Tudo',
    emoji: '🟦',
    desc: 'Marca todo o texto ou todos os itens da página de uma vez.',
    color: 'from-[#2563EB] to-[#0038A8]',
  },
  {
    key: 'c',
    combo: 'Ctrl + C',
    name: 'Copiar',
    emoji: '📋',
    desc: 'Guarda uma cópia do texto selecionado na Área de Transferência.',
    color: 'from-[#0EA5E9] to-[#0284C7]',
  },
  {
    key: 'v',
    combo: 'Ctrl + V',
    name: 'Colar',
    emoji: '📌',
    desc: 'Insere o conteúdo que foi copiado ou recortado no novo lugar.',
    color: 'from-[#00C968] to-[#008C45]',
  },
  {
    key: 'x',
    combo: 'Ctrl + X',
    name: 'Recortar',
    emoji: '✂️',
    desc: 'Remove o texto de onde está para mover e colar em outro lugar.',
    color: 'from-[#F97316] to-[#EA580C]',
  },
  {
    key: 'z',
    combo: 'Ctrl + Z',
    name: 'Desfazer',
    emoji: '↩️',
    desc: 'Volta atrás e corrige um erro ou apagão acidental na hora!',
    color: 'from-[#E60012] to-[#B91C1C]',
  },
  {
    key: 'b',
    combo: 'Ctrl + B',
    name: 'Negrito',
    emoji: '🅱️',
    desc: 'Deixa as letras mais grossas e fortes para destacar títulos.',
    color: 'from-[#7C3AED] to-[#5B21B6]',
  },
  {
    key: 'i',
    combo: 'Ctrl + I',
    name: 'Itálico',
    emoji: '✍️',
    desc: 'Inclina levemente as letras para destacar citações ou termos.',
    color: 'from-[#DB2777] to-[#9D174D]',
  },
  {
    key: 's',
    combo: 'Ctrl + S',
    name: 'Salvar Arquivo',
    emoji: '💾',
    desc: 'Salva imediatamente o trabalho para não perder nada se a luz cair!',
    color: 'from-[#D97706] to-[#92400E]',
  },
];

export const SHORTCUT_LEVELS = [
  {
    id: 'atalho-1',
    number: 1,
    title: 'Nível 1 — Treino Guiado',
    shortTitle: 'Treino Guiado',
    subtitle: 'Sem tempo! Pratique os 8 atalhos essenciais com guia na tela.',
    badge: 'SEM PRESSÃO',
    color: 'from-[#00C968] to-[#008C45]',
    xpBase: 85,
    timed: false,
    showAnswer: true,
    timePerMission: 0,
  },
  {
    id: 'atalho-2',
    number: 2,
    title: 'Nível 2 — Oficina de Texto',
    shortTitle: 'Oficina de Texto',
    subtitle: 'Missões encadeadas reais (copiar → colar, formatar e salvar)!',
    badge: 'ENCADEADO',
    color: 'from-[#3B82F6] to-[#0038A8]',
    xpBase: 120,
    timed: false,
    showAnswer: false,
    timePerMission: 0,
  },
  {
    id: 'atalho-3',
    number: 3,
    title: 'Nível 3 — Corrida dos Atalhos',
    shortTitle: 'Corrida Turbo',
    subtitle: 'Contra o relógio! 3 corações de vida e bônus de combo!',
    badge: 'CRONOMETRADO',
    color: 'from-[#FF4D5E] to-[#C40018]',
    xpBase: 160,
    timed: true,
    showAnswer: false,
    timePerMission: 11,
  },
];

export const SHORTCUT_MISSIONS = {
  // =========================================================
  // NÍVEL 1 — TREINO GUIADO (7 missões cobrindo todos os 8 atalhos)
  // =========================================================
  'atalho-1': [
    {
      id: 'm1-1',
      title: 'Selecionar o Texto Inteiro',
      story: 'Você quer marcar todo o parágrafo do trabalho de Ciências de uma vez só!',
      docTitle: 'trabalho_ciencias.txt',
      docText: 'Os planetas do Sistema Solar giram em torno do Sol.',
      steps: [{ key: 'a', label: 'Selecione todo o texto', hint: 'Segure Ctrl e aperte A (All = Tudo).' }],
    },
    {
      id: 'm1-2',
      title: 'Copiar a Senha do Laboratório',
      story: 'Copie o código da sala para levar até o formulário sem precisar redigitar!',
      docTitle: 'codigo_sala.txt',
      docText: 'CODIGO-TURMA-64',
      initialSelected: true,
      steps: [{ key: 'c', label: 'Copie o texto selecionado', hint: 'Segure Ctrl e aperte C (Copy = Copiar).' }],
    },
    {
      id: 'm1-3',
      title: 'Colar no Cofre Digital',
      story: 'O código já está na Área de Transferência 64! Cole-o na caixa de destino agora.',
      docTitle: 'cofre_digital.txt',
      docText: 'Aguardando código secreto...',
      initialClipboard: 'CODIGO-TURMA-64',
      hasTargetBox: true,
      steps: [{ key: 'v', label: 'Cole o código no cofre', hint: 'Segure Ctrl e aperte V para Colar.' }],
    },
    {
      id: 'm1-4',
      title: 'Recortar Frase Fora do Lugar',
      story: 'Esta frase ficou na pasta errada! Recorte-a para mover para o lugar certo.',
      docTitle: 'rascunho.txt',
      docText: 'Aviso importante: entrega da maquete na sexta-feira!',
      initialSelected: true,
      steps: [{ key: 'x', label: 'Recorte a frase selecionada', hint: 'Segure Ctrl e aperte X (parece uma tesoura ✂️).' }],
    },
    {
      id: 'm1-5',
      title: 'Socorro! Vírus Embaralhou Tudo!',
      story: 'Um vírus bagunçou seu texto! Desfaça a última alteração imediatamente!',
      docTitle: 'redacao_final.txt',
      docText: '### ERRO_VIRUS_999 ### texto_apagado!!!',
      restoredText: 'A informática ajuda a aprender, criar jogos e resolver problemas!',
      steps: [{ key: 'z', label: 'Desfaça o erro do vírus', hint: 'Segure Ctrl e aperte Z para Desfazer.' }],
    },
    {
      id: 'm1-6',
      title: 'Destacar Título em Negrito e Itálico',
      story: 'Deixe o título bem forte em Negrito e depois adicione um toque em Itálico!',
      docTitle: 'capa_trabalho.txt',
      docText: 'Aventura no Mundo dos Bytes 64',
      initialSelected: true,
      steps: [
        { key: 'b', label: 'Aplique Negrito no título', hint: 'Segure Ctrl e aperte B (Bold = Negrito).' },
        { key: 'i', label: 'Agora aplique Itálico', hint: 'Segure Ctrl e aperte I (Italic = Itálico).' },
      ],
    },
    {
      id: 'm1-7',
      title: 'A Energia Vai Cair! Salve Agora!',
      story: 'O céu escureceu! Salve seu arquivo antes que o computador desligue!',
      docTitle: 'projeto_final.txt',
      docText: 'Meu primeiro projeto completo no Laboratório Saber64!',
      steps: [{ key: 's', label: 'Salve o arquivo agora', hint: 'Segure Ctrl e aperte S (Save = Salvar).' }],
    },
  ],

  // =========================================================
  // NÍVEL 2 — OFICINA DE TEXTO (6 missões encadeadas reais)
  // =========================================================
  'atalho-2': [
    {
      id: 'm2-1',
      title: 'Combo Clássico: Selecionar, Copiar e Colar',
      story: 'Selecione o texto todo, copie para a Área de Transferência e cole no painel de destino!',
      docTitle: 'resumo_historia.txt',
      docText: 'A invenção dos computadores transformou a comunicação no mundo.',
      hasTargetBox: true,
      steps: [
        { key: 'a', label: '1. Selecionar tudo', hint: 'Use Ctrl + A para marcar todo o texto.' },
        { key: 'c', label: '2. Copiar o texto', hint: 'Use Ctrl + C para copiar.' },
        { key: 'v', label: '3. Colar no destino', hint: 'Use Ctrl + V para colar na caixa abaixo.' },
      ],
    },
    {
      id: 'm2-2',
      title: 'Mover Frase de Lugar',
      story: 'Recorte a frase selecionada e cole no quadro de destino sem deixar duplicada!',
      docTitle: 'agenda_semana.txt',
      docText: 'Quarta-feira: Oficina de Robótica 64 às 14h.',
      initialSelected: true,
      hasTargetBox: true,
      steps: [
        { key: 'x', label: '1. Recortar a frase', hint: 'Use Ctrl + X para recortar.' },
        { key: 'v', label: '2. Colar no destino', hint: 'Use Ctrl + V para colar no novo lugar.' },
      ],
    },
    {
      id: 'm2-3',
      title: 'Capa Caprichada e Salva',
      story: 'Selecione tudo, deixe o texto em Negrito e salve o arquivo para entregar à professora!',
      docTitle: 'capa_ciencias.txt',
      docText: 'FEIRA DE CIÊNCIAS E TECNOLOGIA — TURMA 64',
      steps: [
        { key: 'a', label: '1. Selecionar tudo', hint: 'Use Ctrl + A.' },
        { key: 'b', label: '2. Aplicar Negrito', hint: 'Use Ctrl + B.' },
        { key: 's', label: '3. Salvar o trabalho', hint: 'Use Ctrl + S.' },
      ],
    },
    {
      id: 'm2-4',
      title: 'Resgate Pós-Apagão',
      story: 'Ops! Você esbarrou no teclado e apagou o poema! Desfaça o erro e salve logo em seguida!',
      docTitle: 'poema_turma.txt',
      docText: '[Texto apagado acidentalmente...]',
      restoredText: 'Com lógica e criatividade, construímos o futuro digital!',
      steps: [
        { key: 'z', label: '1. Desfazer o apagão', hint: 'Use Ctrl + Z para recuperar o poema.' },
        { key: 's', label: '2. Salvar imediatamente', hint: 'Use Ctrl + S para guardar o arquivo.' },
      ],
    },
    {
      id: 'm2-5',
      title: 'Citação em Itálico',
      story: 'Selecione a frase famosa, aplique Itálico para destacá-la e salve o documento!',
      docTitle: 'citacao.txt',
      docText: '"Aprender a programar ensina você a pensar."',
      steps: [
        { key: 'a', label: '1. Selecionar tudo', hint: 'Use Ctrl + A.' },
        { key: 'i', label: '2. Aplicar Itálico', hint: 'Use Ctrl + I.' },
        { key: 's', label: '3. Salvar documento', hint: 'Use Ctrl + S.' },
      ],
    },
    {
      id: 'm2-6',
      title: 'Duplicar e Guardar Backup',
      story: 'Copie a chave selecionada, cole no cofre de backup e salve tudo!',
      docTitle: 'backup_chaves.txt',
      docText: 'BACKUP-SABER64-OK',
      initialSelected: true,
      hasTargetBox: true,
      steps: [
        { key: 'c', label: '1. Copiar chave', hint: 'Use Ctrl + C.' },
        { key: 'v', label: '2. Colar no cofre', hint: 'Use Ctrl + V.' },
        { key: 's', label: '3. Salvar backup', hint: 'Use Ctrl + S.' },
      ],
    },
  ],

  // =========================================================
  // NÍVEL 3 — CORRIDA DOS ATALHOS (7 missões cronometradas!)
  // =========================================================
  'atalho-3': [
    {
      id: 'm3-1',
      title: 'Alerta de Raio! Salve Rápido!',
      story: 'Faltam segundos para a queda de energia! Salve o arquivo agora!',
      docTitle: 'prova_online.txt',
      docText: 'Respostas completas da atividade de Informática.',
      steps: [{ key: 's', label: 'Salvar arquivo', hint: 'Ctrl + S' }],
    },
    {
      id: 'm3-2',
      title: 'Bug no Editor! Desfaça!',
      story: 'Um clique errado substituiu seu código inteiro! Recupere antes que o tempo acabe!',
      docTitle: 'algoritmo.txt',
      docText: 'ERROR 404 — CONTEÚDO CORROMPIDO',
      restoredText: 'INÍCIO -> AVANÇAR 3x -> VIRAR DIREITA -> ESTRELA 64!',
      steps: [{ key: 'z', label: 'Desfazer erro', hint: 'Ctrl + Z' }],
    },
    {
      id: 'm3-3',
      title: 'Cópia Relâmpago',
      story: 'Selecione tudo e copie o texto antes que o cronômetro zere!',
      docTitle: 'lista_pecas.txt',
      docText: 'CPU, Memória RAM, SSD, Placa-Mãe, GPU, Fonte e Cooler.',
      steps: [
        { key: 'a', label: 'Selecionar tudo', hint: 'Ctrl + A' },
        { key: 'c', label: 'Copiar', hint: 'Ctrl + C' },
      ],
    },
    {
      id: 'm3-4',
      title: 'Transferência Expressa',
      story: 'Recorte o aviso selecionado e cole no mural abaixo!',
      docTitle: 'mural_escola.txt',
      docText: 'Campeonato de Digitação hoje às 15h!',
      initialSelected: true,
      hasTargetBox: true,
      steps: [
        { key: 'x', label: 'Recortar', hint: 'Ctrl + X' },
        { key: 'v', label: 'Colar no mural', hint: 'Ctrl + V' },
      ],
    },
    {
      id: 'm3-5',
      title: 'Manchete em Negrito!',
      story: 'Deixe o título selecionado em Negrito e salve o jornal da escola!',
      docTitle: 'jornal_64.txt',
      docText: 'TURMA BATE RECORDE NO SABER64!',
      initialSelected: true,
      steps: [
        { key: 'b', label: 'Aplicar Negrito', hint: 'Ctrl + B' },
        { key: 's', label: 'Salvar jornal', hint: 'Ctrl + S' },
      ],
    },
    {
      id: 'm3-6',
      title: 'Legenda em Itálico!',
      story: 'Aplique Itálico na legenda selecionada para finalizar a apresentação!',
      docTitle: 'slides_turma.txt',
      docText: 'Foto tirada no Laboratório de Informática.',
      initialSelected: true,
      steps: [{ key: 'i', label: 'Aplicar Itálico', hint: 'Ctrl + I' }],
    },
    {
      id: 'm3-7',
      title: 'Super Combo Final!',
      story: 'Cole o troféu da Área de Transferência e salve seu recorde para vencer!',
      docTitle: 'trofeu_final.txt',
      docText: 'Espaço reservado para o Troféu:',
      initialClipboard: '🏆 MESTRE DOS ATALHOS 64!',
      hasTargetBox: true,
      steps: [
        { key: 'v', label: 'Colar troféu', hint: 'Ctrl + V' },
        { key: 's', label: 'Salvar recorde', hint: 'Ctrl + S' },
      ],
    },
  ],
};
