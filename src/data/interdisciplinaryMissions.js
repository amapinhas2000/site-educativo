/**
 * Dados e 12 Missões Práticas do módulo "Missões 3 em 1 (Interdisciplinar no PC)"
 * Integra Português, Matemática e Geografia como ferramentas reais de informática.
 */

export const INTERDISCIPLINARY_MANUAL = [
  {
    id: 'port',
    emoji: '📖',
    title: 'Português no Computador',
    text: 'Escrever com acentos, organizar listas em ordem alfabética, revisar palavras e formatar recados no editor.',
  },
  {
    id: 'mat',
    emoji: '🧮',
    title: 'Matemática na Prática',
    text: 'Usar a calculadora do PC, comparar tamanhos de arquivos (MB), tempos de download e sequências de repetição.',
  },
  {
    id: 'geo',
    emoji: '🗺️',
    title: 'Geografia & Mapas Digitais',
    text: 'Usar a Rosa dos Ventos (Norte, Sul, Leste, Oeste), guiar rotas em mapas e organizar pastas temáticas.',
  },
  {
    id: 'voice',
    emoji: '🔊',
    title: 'Botão Ouvir e Sem Pressão',
    text: 'Clique em 🔊 Ouvir sempre que quiser escutar a missão. Se errar, recebe uma dica amigável na hora!',
  },
];

export const INTERDISCIPLINARY_TRACKS = [
  {
    id: 'port-pc',
    number: 1,
    title: 'Português na Prática',
    shortTitle: 'Português',
    emoji: '📖',
    subtitle: 'Corrigir títulos no teclado, ordem alfabética de pastas, negrito + pontuação e revisão!',
    badge: '4 MISSÕES',
    color: 'from-[#2563EB] to-[#0038A8]',
    xpBase: 120,
  },
  {
    id: 'mat-pc',
    number: 2,
    title: 'Matemática na Prática',
    shortTitle: 'Matemática',
    emoji: '🧮',
    subtitle: 'Mini calculadora de pedidos, espaço em MB, tempo de download e lógica de repetição!',
    badge: '4 MISSÕES',
    color: 'from-[#00C968] to-[#008C45]',
    xpBase: 120,
  },
  {
    id: 'geo-pc',
    number: 3,
    title: 'Geografia na Prática',
    shortTitle: 'Geografia',
    emoji: '🗺️',
    subtitle: 'Rosa dos Ventos (N/S/L/O), entregas no mapa grade, pastas geográficas e orientação!',
    badge: '4 MISSÕES',
    color: 'from-[#F97316] to-[#C2410C]',
    xpBase: 120,
  },
];

export const INTERDISCIPLINARY_MISSIONS = {
  // =========================================================================
  // TRILHA 1: PORTUGUÊS NA PRÁTICA (4 missões)
  // =========================================================================
  'port-pc': [
    {
      id: 'ip-1',
      type: 'type-fix',
      title: 'Missão 1: Corrigir Título no Teclado',
      instruction: 'O título abaixo ficou sem acento e sem maiúsculas! Digite corretamente: Informática Básica',
      originalText: 'informatica basica',
      expectedText: 'Informática Básica',
      quickChars: ['Á', 'á', 'É', 'é', 'Í', 'í', 'Ó', 'ó', 'Ú', 'ú', 'Ç', 'ç'],
      hint: 'Use I e B maiúsculos, e coloque acento agudo em "á" nas duas palavras: Informática Básica.',
    },
    {
      id: 'ip-2',
      type: 'alpha-sort',
      title: 'Missão 2: Organizar Pastas em Ordem Alfabética',
      instruction: 'Clique nos 4 arquivos na ordem alfabética (de A até Z) para organizar a pasta do computador!',
      items: ['Teclado', 'Cabo', 'Mouse', 'Audio'],
      expectedOrder: ['Audio', 'Cabo', 'Mouse', 'Teclado'],
      hint: 'Olhe a primeira letra de cada palavra: A (Audio) → C (Cabo) → M (Mouse) → T (Teclado).',
    },
    {
      id: 'ip-3',
      type: 'format-note',
      title: 'Missão 3: Destacar Recado com Negrito e Pontuação',
      instruction: 'Deixe o recado em NEGRITO (N) e escolha o ponto de exclamação (!) para dar destaque!',
      baseText: 'ATENÇÃO: Salve seu trabalho antes de sair',
      requireBold: true,
      expectedPunctuation: '!',
      punctOptions: ['.', '?', '!'],
      hint: 'Clique no botão "N (Negrito)" e depois clique no ponto de exclamação (!).',
    },
    {
      id: 'ip-4',
      type: 'choice-task',
      title: 'Missão 4: Revisar Recado da Turma',
      instruction: 'Leia o aviso digitado na tela: "O aluno esqueceu o tecladu ligado". Qual palavra está escrita errada e como corrigir?',
      previewBox: '📝 "O aluno esqueceu o tecladu ligado no laboratório."',
      options: [
        'Trocar "tecladu" por "teclado"',
        'Trocar "aluno" por "alunu"',
        'Trocar "ligado" por "ligadu"',
        'Não há nenhum erro no texto',
      ],
      correctIndex: 0,
      hint: 'A palavra "teclado" termina com a letra O, não com U!',
    },
  ],

  // =========================================================================
  // TRILHA 2: MATEMÁTICA NA PRÁTICA (4 missões)
  // =========================================================================
  'mat-pc': [
    {
      id: 'im-1',
      type: 'calc-input',
      title: 'Missão 1: Calcular Pedido do Laboratório',
      instruction: 'A escola vai comprar 4 mouses de R$ 15 cada e 1 teclado de R$ 40. Use a mini calculadora e digite o total (em reais)!',
      formulaTip: '4 × 15 + 40',
      expectedAnswer: '100',
      unit: 'reais',
      hint: 'Primeiro faça 4 × 15 = 60. Depois some 60 + 40 = 100!',
    },
    {
      id: 'im-2',
      type: 'choice-task',
      title: 'Missão 2: Espaço no Pen Drive (100 MB)',
      instruction: 'Você tem um pen drive com 100 MB livres. Qual pasta abaixo é grande demais e NÃO cabe nele?',
      previewBox: '💾 Pen Drive Livre: 100 MB  |  📁 Jogos: 120 MB  •  📁 Fotos: 85 MB  •  📁 Trabalhos: 45 MB',
      options: [
        '📁 Jogos (120 MB)',
        '📁 Fotos (85 MB)',
        '📁 Trabalhos (45 MB)',
        'Todas cabem juntas',
      ],
      correctIndex: 0,
      hint: 'Compare os números com 100: qual número é MAIOR que 100?',
    },
    {
      id: 'im-3',
      type: 'calc-input',
      title: 'Missão 3: Comparar Tempo de Download',
      instruction: 'Um Vídeo leva 45 segundos para baixar e uma Foto leva 8 segundos. Quantos segundos a Foto é mais rápida que o Vídeo?',
      formulaTip: '45 - 8',
      expectedAnswer: '37',
      unit: 'segundos',
      hint: 'Faça a subtração na mini calculadora: 45 - 8 = 37 segundos!',
    },
    {
      id: 'im-4',
      type: 'choice-task',
      title: 'Missão 4: Sequência Lógica de Repetição',
      instruction: 'No jogo do Robô, cada bloco "Repetir" soma +3 pontos: 3, 6, 9, 12, ___. Qual é o próximo número da sequência?',
      previewBox: '🤖 Sequência:  3  ➔  6  ➔  9  ➔  12  ➔  ❓',
      options: ['15', '13', '14', '18'],
      correctIndex: 0,
      hint: 'A sequência sobe de 3 em 3! Quanto é 12 + 3?',
    },
  ],

  // =========================================================================
  // TRILHA 3: GEOGRAFIA NA PRÁTICA (4 missões)
  // =========================================================================
  'geo-pc': [
    {
      id: 'ig-1',
      type: 'compass-grid',
      title: 'Missão 1: Entrega até a Escola (Norte / Leste)',
      instruction: 'Guie o drone de entrega até a Escola (🏫) usando a Rosa dos Ventos: Norte (⬆️), Sul (⬇️), Leste (➡️) e Oeste (⬅️)!',
      gridSize: 4,
      start: { r: 3, c: 0 },
      goal: { r: 1, c: 2, emoji: '🏫', label: 'Escola' },
      obstacles: [{ r: 2, c: 0 }, { r: 2, c: 1 }],
      hint: 'Vá para Leste (➡️) duas vezes e depois suba para Norte (⬆️) duas vezes!',
    },
    {
      id: 'ig-2',
      type: 'compass-grid',
      title: 'Missão 2: Contornar o Rio até o Parque',
      instruction: 'Desvie do rio (🌊) e leve o drone até o Parque Digital (🌳) usando os pontos cardeais!',
      gridSize: 4,
      start: { r: 0, c: 3 },
      goal: { r: 3, c: 1, emoji: '🌳', label: 'Parque' },
      obstacles: [{ r: 1, c: 3 }, { r: 1, c: 2 }, { r: 2, c: 2 }],
      hint: 'Vá para Oeste (⬅️) duas vezes até a coluna do Parque e depois desça para o Sul (⬇️)!',
    },
    {
      id: 'ig-3',
      type: 'folder-geo',
      title: 'Missão 3: Organizar Pastas de Geografia',
      instruction: 'Clique em cada cartão e guarde na pasta geográfica certa (Brasil, Continentes ou Oceanos)!',
      folders: [
        { id: 'brasil', label: '🇧🇷 Brasil' },
        { id: 'continentes', label: '🌎 Continentes' },
        { id: 'oceanos', label: '🌊 Oceanos' },
      ],
      cards: [
        { id: 'g1', label: 'Floresta Amazônica', target: 'brasil' },
        { id: 'g2', label: 'África', target: 'continentes' },
        { id: 'g3', label: 'Oceano Atlântico', target: 'oceanos' },
        { id: 'g4', label: 'Pantanal', target: 'brasil' },
      ],
      hint: 'Amazônia e Pantanal ficam no Brasil; África é um Continente; Atlântico é um Oceano!',
    },
    {
      id: 'ig-4',
      type: 'choice-task',
      title: 'Missão 4: Rosa dos Ventos no Mapa',
      instruction: 'Olhando para um mapa com o NORTE em cima (⬆️), qual direção fica à sua DIREITA (➡️)?',
      previewBox: '🧭  ⬆️ Norte  |  ⬇️ Sul  |  ⬅️ Oeste  |  ➡️ ???',
      options: ['Leste', 'Oeste', 'Sul', 'Norte'],
      correctIndex: 0,
      hint: 'Com o Norte em cima, o Leste fica sempre à direita e o Oeste fica à esquerda!',
    },
  ],
};
