/**
 * Dados e 12 Missões Práticas Acessíveis do módulo "Missões 3 em 1"
 * Nível básico, concreto e visual para crianças de 6 a 12 anos iniciantes no PC.
 */

export const INTERDISCIPLINARY_MANUAL = [
  {
    id: 'port',
    emoji: '📖',
    title: 'Português Bem Fácil',
    text: 'Completar letras que faltam, achar as vogais (A, E, I, O, U), letra maiúscula e ordem A, B, C!',
  },
  {
    id: 'mat',
    emoji: '🧮',
    title: 'Matemática com Desenhos',
    text: 'Contar figuras na tela, somar com maçãs e estrelas, achar números vizinhos e ver quem tem MAIS!',
  },
  {
    id: 'geo',
    emoji: '🗺️',
    title: 'Geografia do Dia a Dia',
    text: 'Esquerda e Direita, guiar o carrinho com as setinhas até a Escola, Cidade vs. Campo e transportes!',
  },
  {
    id: 'voice',
    emoji: '🔊',
    title: 'Botão Ouvir Sempre Disponível',
    text: 'Clique em 🔊 OUVIR em qualquer missão para escutar em voz alta. Errou? Tente de novo sem medo!',
  },
];

export const INTERDISCIPLINARY_TRACKS = [
  {
    id: 'port-pc',
    number: 1,
    title: 'Português na Prática',
    shortTitle: 'Português',
    emoji: '📖',
    subtitle: 'Letras que faltam, Vogais (A E I O U), Maiúscula + ponto final e ordem A-B-C!',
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
    subtitle: 'Contar estrelas, contas com desenhos, número vizinho e comparar MAIS ou MENOS!',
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
    subtitle: 'Esquerda/Direita, carrinho com setinhas até a Escola, Cidade vs. Campo e transportes!',
    badge: '4 MISSÕES',
    color: 'from-[#F97316] to-[#C2410C]',
    xpBase: 120,
  },
];

export const INTERDISCIPLINARY_MISSIONS = {
  // =========================================================================
  // TRILHA 1: PORTUGUÊS (ALFABETIZAÇÃO / BÁSICO — 4 missões)
  // =========================================================================
  'port-pc': [
    {
      id: 'ip-1',
      type: 'missing-letter',
      title: 'Missão 1: Qual letra está faltando?',
      instruction: 'Olhe o desenho e complete cada palavra clicando na letra certa ou apertando no teclado!',
      words: [
        { emoji: '🖱️', before: 'M', after: 'USE', answer: 'O', choices: ['O', 'A', 'E', 'I'] },
        { emoji: '🏠', before: 'CA', after: 'A', answer: 'S', choices: ['S', 'M', 'P', 'T'] },
        { emoji: '⚽', before: 'BO', after: 'A', answer: 'L', choices: ['L', 'R', 'N', 'D'] },
      ],
      hint: 'Fale a palavra devagar: MOU-SE (letra O), CA-SA (letra S) e BO-LA (letra L)!',
    },
    {
      id: 'ip-2',
      type: 'vowels-pick',
      title: 'Missão 2: Achar todas as VOGAIS!',
      instruction: 'Clique (ou aperte no teclado) apenas nas VOGAIS (A, E, I, O, U) abaixo!',
      letters: ['A', 'B', 'E', 'M', 'I', 'T', 'O', 'P', 'U'],
      vowels: ['A', 'E', 'I', 'O', 'U'],
      hint: 'As 5 vogais são: A, E, I, O e U! Clique só nessas 5 letras.',
    },
    {
      id: 'ip-3',
      type: 'cap-punct',
      title: 'Missão 3: Letra Maiúscula e Ponto Final',
      instruction: 'Coloque a primeira letra do nome em MAIÚSCULA e coloque o ponto final (.) no fim da frase!',
      lowerStart: 'a',
      upperStart: 'A',
      restOfSentence: 'na gosta de jogar',
      expectedPunct: '.',
      punctOptions: ['.', '?', '!'],
      hint: 'Clique no botão "A (Maiúscula)" para escrever "Ana" e depois clique no ponto final (.).',
    },
    {
      id: 'ip-4',
      type: 'alpha-sort',
      title: 'Missão 4: Ordem do Alfabeto (A, B, C)',
      instruction: 'Clique nas 3 palavras na ordem do alfabeto: primeiro A, depois B, depois C!',
      items: [
        { word: 'Bola', emoji: '⚽' },
        { word: 'Casa', emoji: '🏠' },
        { word: 'Abelha', emoji: '🐝' },
      ],
      expectedOrder: ['Abelha', 'Bola', 'Casa'],
      hint: 'Comece pela letra A (Abelha), depois letra B (Bola) e por último letra C (Casa)!',
    },
  ],

  // =========================================================================
  // TRILHA 2: MATEMÁTICA (CONTAGEM E CONTAS VISUAIS — 4 missões)
  // =========================================================================
  'mat-pc': [
    {
      id: 'im-1',
      type: 'visual-count',
      title: 'Missão 1: Contar as Estrelas',
      instruction: 'Conte quantas estrelas aparecem na tela e digite ou clique no número certo!',
      emoji: '⭐',
      count: 8,
      choices: [6, 7, 8, 9, 10],
      hint: 'Conte uma por uma apontando com o dedo na tela: são 8 estrelas!',
    },
    {
      id: 'im-2',
      type: 'visual-math',
      title: 'Missão 2: Somar e Tirar com Desenhos',
      instruction: 'Conte os desenhos para resolver as duas continhas bem fáceis!',
      problems: [
        {
          label: '2 maçãs + 3 maçãs = ?',
          leftEmoji: '🍎',
          leftCount: 2,
          operator: '+',
          rightEmoji: '🍎',
          rightCount: 3,
          answer: 5,
          choices: [4, 5, 6, 7],
        },
        {
          label: '7 estrelas − 2 estrelas = ?',
          leftEmoji: '⭐',
          leftCount: 7,
          operator: '−',
          rightEmoji: '⭐',
          rightCount: 2,
          answer: 5,
          choices: [3, 4, 5, 6],
        },
      ],
      hint: 'Junte as 2 maçãs com as 3 maçãs (dá 5). Depois, de 7 estrelas tire 2 (sobram 5)!',
    },
    {
      id: 'im-3',
      type: 'neighbor-num',
      title: 'Missão 3: Quem são os Vizinhos do 9?',
      instruction: 'Escolha o número que vem ANTES do 9 e o número que vem DEPOIS do 9!',
      center: 9,
      beforeAnswer: 8,
      afterAnswer: 10,
      beforeChoices: [6, 7, 8, 11],
      afterChoices: [7, 10, 11, 12],
      hint: 'Conte em voz alta: 7, 8, 9, 10! Antes do 9 vem o 8; depois do 9 vem o 10.',
    },
    {
      id: 'im-4',
      type: 'compare-groups',
      title: 'Missão 4: Qual caixa tem MAIS?',
      instruction: 'Olhe as duas caixas de balões e clique na caixa que tem MAIS balões!',
      leftGroup: { id: 'left', label: 'Caixa Azul', emoji: '🎈', count: 6 },
      rightGroup: { id: 'right', label: 'Caixa Verde', emoji: '🎈', count: 3 },
      correctSide: 'left',
      hint: 'A Caixa Azul tem 6 balões e a Caixa Verde tem 3. O número 6 é maior que 3!',
    },
  ],

  // =========================================================================
  // TRILHA 3: GEOGRAFIA (ORIENTAÇÃO E COTIDIANO — 4 missões)
  // =========================================================================
  'geo-pc': [
    {
      id: 'ig-1',
      type: 'screen-dir',
      title: 'Missão 1: Esquerda, Direita, Em cima e Embaixo',
      instruction: 'Olhe os 4 desenhos na tela! Clique no desenho que está à DIREITA (ou aperte a seta ➡️)!',
      top: { emoji: '☀️', label: 'Sol (Em cima)', key: 'ArrowUp' },
      bottom: { emoji: '🌱', label: 'Planta (Embaixo)', key: 'ArrowDown' },
      left: { emoji: '🏠', label: 'Casa (Esquerda)', key: 'ArrowLeft' },
      right: { emoji: '🏫', label: 'Escola (Direita)', key: 'ArrowRight' },
      targetPos: 'right',
      hint: 'A Escola (🏫) está do lado DIREITO da tela! Clique nela ou aperte ➡️.',
    },
    {
      id: 'ig-2',
      type: 'arrow-grid',
      title: 'Missão 2: Levar o Carrinho até a Escola',
      instruction: 'Use as SETINHAS do teclado (ou os botões ⬆️ ⬇️ ⬅️ ➡️) para levar o carrinho (🚗) até a Escola (🏫)!',
      gridSize: 4,
      start: { r: 3, c: 0 },
      goal: { r: 1, c: 2, emoji: '🏫', label: 'Escola' },
      obstacles: [{ r: 2, c: 0 }, { r: 2, c: 1 }],
      hint: 'Aperte ➡️ duas vezes para ir à direita e depois ⬆️ duas vezes para subir até a Escola!',
    },
    {
      id: 'ig-3',
      type: 'folder-geo',
      title: 'Missão 3: O que é da Cidade e o que é do Campo?',
      instruction: 'Clique em cada figura e guarde na caixa certa: 🏙️ Cidade ou 🚜 Campo (Fazenda)!',
      folders: [
        { id: 'cidade', label: '🏙️ Cidade' },
        { id: 'campo', label: '🚜 Campo (Fazenda)' },
      ],
      cards: [
        { id: 'c1', label: '🏢 Prédio Alto', target: 'cidade' },
        { id: 'c2', label: '🐄 Vaquinha', target: 'campo' },
        { id: 'c3', label: '🚦 Semáforo', target: 'cidade' },
        { id: 'c4', label: '🚜 Trator', target: 'campo' },
      ],
      hint: 'Prédio e Semáforo ficam na Cidade; Vaquinha e Trator ficam no Campo (Fazenda)!',
    },
    {
      id: 'ig-4',
      type: 'choice-task',
      title: 'Missão 4: Qual Transporte Usar?',
      instruction: 'Para atravessar o MAR e viajar sobre a água, qual transporte a gente usa?',
      previewBox: '🌊 Viagem pelo MAR — escolha o transporte certo!',
      options: ['⛵ Barco / Navio', '🚲 Bicicleta', '🚗 Carro', '🚌 Ônibus'],
      correctIndex: 0,
      hint: 'Barcos e navios navegam na água do mar; bicicletas, carros e ônibus andam na rua!',
    },
  ],
};
