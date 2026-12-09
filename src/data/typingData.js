/**
 * Banco de Dados do Turbo Teclas 64 (Treino de Digitação Gamificado ABNT2)
 */

export const FINGER_INFO = {
  pinkyL: { label: 'Mindinho Esq.', color: '#EC4899' },
  ringL: { label: 'Anelar Esq.', color: '#F59E0B' },
  middleL: { label: 'Médio Esq.', color: '#00A859' },
  indexL: { label: 'Indicador Esq.', color: '#2563EB' },
  indexR: { label: 'Indicador Dir.', color: '#7C3AED' },
  middleR: { label: 'Médio Dir.', color: '#10B981' },
  ringR: { label: 'Anelar Dir.', color: '#EA580C' },
  pinkyR: { label: 'Mindinho Dir.', color: '#DB2777' },
  thumb: { label: 'Polegar', color: '#0284C7' },
};

export const KEY_TO_FINGER = {
  q: 'pinkyL', a: 'pinkyL', z: 'pinkyL', shift: 'pinkyL',
  w: 'ringL', s: 'ringL', x: 'ringL',
  e: 'middleL', d: 'middleL', c: 'middleL',
  r: 'indexL', f: 'indexL', v: 'indexL', t: 'indexL', g: 'indexL', b: 'indexL',
  y: 'indexR', h: 'indexR', n: 'indexR', u: 'indexR', j: 'indexR', m: 'indexR',
  i: 'middleR', k: 'middleR', ',': 'middleR',
  o: 'ringR', l: 'ringR', '.': 'ringR',
  p: 'pinkyR', 'ç': 'pinkyR', '´': 'pinkyR', '~': 'pinkyR',
  ' ': 'thumb',
};

const ACCENT_MAP = {
  á: { deadKey: '´', base: 'a' },
  é: { deadKey: '´', base: 'e' },
  í: { deadKey: '´', base: 'i' },
  ó: { deadKey: '´', base: 'o' },
  ú: { deadKey: '´', base: 'u' },
  ã: { deadKey: '~', base: 'a' },
  õ: { deadKey: '~', base: 'o' },
  â: { deadKey: '~', base: 'a', label: '^ (Shift + ~)' },
  ê: { deadKey: '~', base: 'e', label: '^ (Shift + ~)' },
  ô: { deadKey: '~', base: 'o', label: '^ (Shift + ~)' },
};

/**
 * Retorna a tecla principal e instrução de dedo/acento para qualquer caractere PT-BR
 */
export function getKeyGuideForChar(char) {
  if (!char) return null;
  if (char === ' ') {
    return {
      key: ' ',
      displayKey: 'ESPAÇO',
      finger: FINGER_INFO.thumb,
      note: 'Use o polegar na Barra de Espaço',
    };
  }

  const lower = char.toLowerCase();
  const isUpper = char !== lower && /[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(char);
  const accent = ACCENT_MAP[lower];

  if (accent) {
    const baseFinger = FINGER_INFO[KEY_TO_FINGER[accent.base] || 'indexL'];
    return {
      key: accent.base,
      deadKey: accent.deadKey,
      needsShift: isUpper,
      displayKey: `${accent.label || accent.deadKey} + ${accent.base.toUpperCase()}`,
      finger: baseFinger,
      note: `Aperte ${accent.label || accent.deadKey}, solte, depois aperte ${accent.base.toUpperCase()}`,
    };
  }

  const fingerKey = KEY_TO_FINGER[lower] || 'indexR';
  const finger = FINGER_INFO[fingerKey];

  return {
    key: lower,
    deadKey: null,
    needsShift: isUpper,
    displayKey: isUpper ? `SHIFT + ${lower.toUpperCase()}` : lower.toUpperCase(),
    finger,
    note: isUpper
      ? `Segure Shift e aperte ${lower.toUpperCase()} (${finger.label})`
      : `Aperte ${lower.toUpperCase()} com o ${finger.label}`,
  };
}

export const TYPING_LEVELS = [
  {
    id: 'dojo',
    number: 0,
    title: 'Dojo de Treino',
    subtitle: 'Sem tempo e sem dano — aprenda a posição dos dedos com calma!',
    badge: 'RECOMENDADO',
    icon: '🥋',
    isDojo: true,
    defaultKeyboardOn: true,
    targetCount: 10,
    timePerWord: null,
    xpRewardBase: 40,
    briefing: {
      title: 'Posição Base das Mãos (Fileira Guia)',
      bullets: [
        'Sinta os relevos nas teclas F e J com os dedos indicadores (esquerdo no F, direito no J).',
        'Apoie os outros dedos em A-S-D-F (mão esquerda) e J-K-L-Ç (mão direita).',
        'Deixe os polegares descansando na Barra de Espaço e tente olhar para a tela!',
        'Aqui não há cronômetro nem dano: acerte as 10 sequências para ganhar +40 XP de aquecimento.',
      ],
    },
    words: [
      'fj jf fjj jff',
      'asdf jklç',
      'fala sala cada',
      'tela rede casa',
      'mouse pasta site',
      'cabo nuvem jogo',
      'teclado monitor',
      'código lógica',
      'computação memória',
      'Eu domino o teclado',
    ],
  },
  {
    id: 'nivel-1',
    number: 1,
    title: 'Nível 1 — Aquecimento',
    subtitle: 'Fileira guia (ASDF JKLÇ) e palavras curtas sem acento',
    badge: 'INICIANTE',
    icon: '🟢',
    defaultKeyboardOn: true,
    targetCount: 10,
    timePerWord: 13,
    xpRewardBase: 55,
    briefing: {
      title: 'Dicas para o Aquecimento',
      bullets: [
        'Mantenha os indicadores nos relevos das teclas F e J (fileira guia ASDF / JKLÇ).',
        'Apoie os polegares na Barra de Espaço e tente olhar para a palavra na tela.',
        'Você tem tempo generoso — foque em acertar cada letra antes que o vírus chegue!',
      ],
    },
    words: [
      'fala', 'sala', 'fada', 'cada', 'lado', 'dado', 'casa', 'faca',
      'lago', 'gala', 'saco', 'fato', 'data', 'alfa', 'fase', 'base',
      'mapa', 'bola', 'gato', 'pato', 'vida', 'nota', 'roda', 'cabo',
      'foco', 'dica', 'lama', 'rosa',
    ],
  },
  {
    id: 'nivel-2',
    number: 2,
    title: 'Nível 2 — Mundo Tech',
    subtitle: 'Palavras de informática do dia a dia (sem acento)',
    badge: 'INTERMEDIÁRIO',
    icon: '💻',
    defaultKeyboardOn: false,
    targetCount: 12,
    timePerWord: 11,
    xpRewardBase: 75,
    briefing: {
      title: 'Dicas para o Mundo Tech',
      bullets: [
        'Mantenha um ritmo constante em vez de correr muito rápido e errar teclas.',
        'O teclado guia começa oculto para você evoluir — se precisar, clique em "Mostrar Teclado Guia".',
        'Acertos seguidos sem errar ativam multiplicador de combo e dão muito mais pontos!',
      ],
    },
    words: [
      'mouse', 'teclado', 'tela', 'cabo', 'rede', 'pasta', 'nuvem', 'senha',
      'jogo', 'site', 'chip', 'dados', 'disco', 'fonte', 'pixel', 'icone',
      'linux', 'email', 'drive', 'turbo', 'bytes', 'gamer', 'monitor', 'scanner',
      'webcam', 'backup', 'cursor', 'script',
    ],
  },
  {
    id: 'nivel-3',
    number: 3,
    title: 'Nível 3 — Mestre dos Acentos',
    subtitle: 'Palavras com acentos agudo, circunflexo, til e cedilha (Ç)',
    badge: 'AVANÇADO',
    icon: '👑',
    defaultKeyboardOn: false,
    targetCount: 12,
    timePerWord: 12,
    xpRewardBase: 95,
    briefing: {
      title: 'Como Acentuar no Teclado Brasileiro (ABNT2)',
      bullets: [
        'Acento agudo (á, é, í, ó, ú): aperte e solte a tecla ´ (ao lado do P) e depois aperte a vogal.',
        'Til (ã, õ): aperte e solte a tecla ~ (ao lado do Ç) e depois aperte a vogal.',
        'Circunflexo (â, ê, ô): segure Shift + ~, solte, e depois aperte a vogal.',
        'Cedilha (Ç): tem tecla própria logo à direita da letra L!',
      ],
    },
    words: [
      'computação', 'memória', 'código', 'vírus', 'proteção', 'página', 'lógica',
      'informática', 'conexão', 'segurança', 'botão', 'função', 'operação',
      'gráfico', 'célula', 'estação', 'módulo', 'vídeo', 'áudio', 'atenção',
      'solução', 'criação', 'versão', 'questão', 'precisão', 'educação', 'rápido',
      'números',
    ],
  },
  {
    id: 'nivel-4',
    number: 4,
    title: 'Nível 4 — Chefe da Velocidade',
    subtitle: 'Frases curtas de informática com temporizador mais rápido',
    badge: 'CHEFE 🔥',
    icon: '🔥',
    defaultKeyboardOn: false,
    targetCount: 10,
    timePerWord: 14,
    xpRewardBase: 120,
    briefing: {
      title: 'Dicas para o Chefe da Velocidade',
      bullets: [
        'Use a tecla Shift com o dedo mindinho para fazer letras maiúsculas sem quebrar o ritmo.',
        'Leia a frase inteira com os olhos um pouco à frente do dedo que está digitando.',
        'Precisão mantém seu combo vivo e destrói os obstáculos muito mais rápido!',
      ],
    },
    words: [
      'Salve seu arquivo na nuvem',
      'Use senhas fortes e seguras',
      'Ctrl mais Z desfaz o erro',
      'A CPU funciona como o cérebro',
      'O SSD deixa o PC mais rápido',
      'Nunca compartilhe sua senha',
      'Faça logout no PC da escola',
      'A memória RAM é temporária',
      'Desconfie de links estranhos',
      'Ative a verificação em etapas',
      'O mouse é um hardware físico',
      'O navegador é um software',
      'Confira a fonte da notícia',
      'A placa mãe liga as peças',
      'PDF mantém o visual igual',
      'Planilhas usam a função SOMA',
      'Um byte possui oito bits',
      'F5 recarrega a página web',
      'Alt mais Tab troca a janela',
      'Backup protege seus dados',
      'Wi-Fi público exige cuidado',
      'Algoritmo é um passo a passo',
      'Binário usa zero e um',
      'Sempre revise textos de IA',
      'Teclado e mouse são entrada',
      'Monitor e som são saída',
    ],
  },
  {
    id: 'nivel-simbolos',
    number: 5,
    title: 'Nível 4B — Números e Símbolos',
    subtitle: 'Palavras com números, @, ?, ! e pontuação para e-mails e senhas',
    badge: 'E-MAIL & SENHA',
    icon: '🔢',
    defaultKeyboardOn: false,
    targetCount: 12,
    timePerWord: 13,
    xpRewardBase: 110,
    briefing: {
      title: 'Dicas para Números, @ e Pontuação',
      bullets: [
        'Use a fileira de números no topo do teclado (ou o teclado numérico à direita) para digitar 0 a 9.',
        'Para digitar @ (arroba), segure Shift e aperte o número 2! Para ! (exclamação), segure Shift + 1.',
        'Ponto (.), vírgula (,) e interrogação (?) ficam na parte direita do teclado — digite com calma!',
      ],
    },
    words: [
      'saber64',
      'nota10!',
      'ola?',
      'ok!',
      'pc2026',
      'turma64',
      'sala04',
      'vai!',
      'top10!',
      'nivel5!',
      'web@br',
      'wifi@64',
      'byte@64',
      'user@pc',
      'jogo10!',
      'tecla#1',
      'cpu-64',
      'link?ok',
      'mouse2.0',
      'disco500',
      'aula@2026',
      'senha123!',
      'foto01.jpg',
      'soma(2+2)',
      'tudo bem?',
      'aluno@escola',
      'oi, tudo bem?',
      'email@site.com',
    ],
  },
  {
    id: 'chuva-palavras',
    number: 6,
    title: 'Chuva de Palavras',
    subtitle: 'Palavras caem do céu — digite antes que encostem no chão!',
    badge: 'ARCADE 🌧️',
    icon: '🌧️',
    isRain: true,
    defaultKeyboardOn: false,
    targetCount: 999,
    timePerWord: null,
    xpRewardBase: 75,
    briefing: {
      title: 'Como Jogar a Chuva de Palavras',
      bullets: [
        'Palavras curtas caem devagar do topo da tela em direção à sua base!',
        'Comece a digitar qualquer palavra da tela para travar a mira nela e destruí-la antes que toque o chão.',
        'Você tem 3 corações (❤️ ❤️ ❤️) e a velocidade aumenta aos poucos — tente bater seu recorde!',
      ],
    },
    words: [
      'sol', 'lua', 'rede', 'cabo', 'site', 'tela', 'jogo', 'dado',
      'chip', 'foto', 'som', 'web', 'link', 'wifi', 'byte', 'foco',
      'base', 'mapa', 'casa', 'vida', 'nota', 'lago', 'fato', 'data',
      'mouse', 'pasta', 'nuvem', 'senha', 'pixel', 'disco', 'fonte',
      'tecla', 'email', 'drive', 'turbo', 'gamer', 'linux', 'virus',
      'icone', 'cursor', 'backup',
    ],
  },
  {
    id: 'infinito',
    number: 7,
    title: 'Modo Infinito (Recorde)',
    subtitle: 'Velocidade sobe a cada palavra — até onde você aguenta?',
    badge: 'RECORDE ⚡',
    icon: '⚡',
    isInfinite: true,
    defaultKeyboardOn: false,
    targetCount: 999,
    timePerWord: 11,
    xpRewardBase: 60,
    briefing: {
      title: 'Regras do Modo Infinito',
      bullets: [
        'A cada palavra destruída, o tempo do próximo vírus diminui um pouco!',
        'Foque na precisão para manter o combo e bater o recorde de PPM da turma.',
        'Use Shift para maiúsculas quando aparecerem frases e defenda seus 3 corações!',
      ],
    },
    words: [], // preenchido dinamicamente misturando os níveis 1, 2, 3 e 4
  },
];

export function getTypingLevelById(id) {
  return TYPING_LEVELS.find((l) => l.id === id) || TYPING_LEVELS[0];
}

export function buildTypingQueue(levelId) {
  const level = getTypingLevelById(levelId);
  if (level.isDojo) {
    return level.words.slice(0, level.targetCount);
  }

  let pool = [];
  if (level.isInfinite) {
    TYPING_LEVELS.filter((l) => !l.isDojo && !l.isInfinite && !l.isRain).forEach((l) => {
      pool = pool.concat(l.words);
    });
  } else {
    pool = [...level.words];
  }

  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  if (level.isInfinite || level.isRain) {
    // No modo infinito ou chuva, ordena gradualmente das palavras mais curtas para mais longas
    return pool.sort((a, b) => a.length - b.length + (Math.random() * 6 - 3));
  }

  // Nos níveis reais, sorteia e organiza em dificuldade crescente (mais curtas -> mais longas)
  return pool
    .slice(0, level.targetCount)
    .sort((a, b) => a.length - b.length);
}
