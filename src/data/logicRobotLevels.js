/**
 * 8 Fases Progressivas do jogo "Robô Lógico 64"
 * Direções: 0 = Norte (cima), 1 = Leste (direita), 2 = Sul (baixo), 3 = Oeste (esquerda)
 */

export const DIRECTION_VECTORS = {
  0: { dr: -1, dc: 0, label: 'Cima (Norte)', deg: 0 },
  1: { dr: 0, dc: 1, label: 'Direita (Leste)', deg: 90 },
  2: { dr: 1, dc: 0, label: 'Baixo (Sul)', deg: 180 },
  3: { dr: 0, dc: -1, label: 'Esquerda (Oeste)', deg: 270 },
};

export const ROBOT_TIPS = [
  {
    emoji: '🎮',
    title: 'Setinhas ou Blocos!',
    text: 'Escolha "Controle Direto" para guiar o robô ao vivo com as setinhas do teclado (⬆️ ⬇️ ⬅️ ➡️) ou "Modo Programação" para montar com blocos!',
  },
  {
    emoji: '🧩',
    title: 'O que é um Algoritmo?',
    text: 'É uma sequência ordenada de passos para resolver um desafio — igual a uma receita de bolo!',
  },
  {
    emoji: '⬆️',
    title: 'Avançar e Virar',
    text: 'O bloco Avançar anda 1 quadrado na direção que a seta do robô aponta. Virar Direita/Esquerda gira o robô no lugar.',
  },
  {
    emoji: '🔁',
    title: 'Blocos de Repetição (Fase 4+)',
    text: 'Coloque "Repetir 2x" ou "Repetir 3x" antes de um comando para repeti-lo várias vezes economizando blocos!',
  },
  {
    emoji: '🐞',
    title: 'Achou um Bug?',
    text: 'Se o robô bater na parede ou no vírus, use o botão "Passo a Passo" para ver exatamente onde corrigir!',
  },
];

export const LOGIC_ROBOT_LEVELS = [
  {
    id: 'robo-1',
    number: 1,
    title: 'Fase 1 — Primeiros Passos',
    subtitle: 'Ande em linha reta até a Estrela 64!',
    gridSize: 5,
    start: { r: 2, c: 0, dir: 1 },
    goal: { r: 2, c: 3 },
    walls: [
      { r: 1, c: 1 },
      { r: 1, c: 2 },
      { r: 3, c: 1 },
      { r: 3, c: 2 },
    ],
    viruses: [],
    allowRepeat: false,
    idealBlocks: 3,
    xpBase: 70,
    hint: 'O robô já está olhando para a direita. Quantos passos de "Avançar" faltam até a Estrela?',
  },
  {
    id: 'robo-2',
    number: 2,
    title: 'Fase 2 — Primeira Curva',
    subtitle: 'Avance, vire para a esquerda e suba até a Estrela!',
    gridSize: 5,
    start: { r: 3, c: 1, dir: 1 },
    goal: { r: 1, c: 3 },
    walls: [
      { r: 2, c: 1 },
      { r: 2, c: 2 },
    ],
    viruses: [{ r: 3, c: 4 }],
    allowRepeat: false,
    idealBlocks: 5,
    xpBase: 85,
    hint: 'Avance 2 vezes, use "Virar Esquerda" para olhar para cima e avance mais 2 vezes!',
  },
  {
    id: 'robo-3',
    number: 3,
    title: 'Fase 3 — Desvio do Vírus',
    subtitle: 'Contorne o vírus roxo sem encostar nele!',
    gridSize: 5,
    start: { r: 3, c: 0, dir: 1 },
    goal: { r: 1, c: 3 },
    walls: [
      { r: 2, c: 0 },
      { r: 1, c: 1 },
    ],
    viruses: [{ r: 3, c: 2 }],
    allowRepeat: false,
    idealBlocks: 8,
    xpBase: 100,
    hint: 'Avance 1, suba para desviar do vírus, depois siga para a direita e suba até a Estrela.',
  },
  {
    id: 'robo-4',
    number: 4,
    title: 'Fase 4 — Poder do Repetir!',
    subtitle: 'Desbloqueado: use "Repetir 3x" para economizar blocos!',
    gridSize: 5,
    start: { r: 4, c: 0, dir: 1 },
    goal: { r: 1, c: 3 },
    walls: [
      { r: 3, c: 0 },
      { r: 3, c: 1 },
      { r: 3, c: 2 },
      { r: 2, c: 1 },
    ],
    viruses: [
      { r: 4, c: 4 },
      { r: 0, c: 3 },
    ],
    allowRepeat: true,
    idealBlocks: 5,
    xpBase: 115,
    hint: 'Tente: [Repetir 3x] [Avançar] [Virar Esquerda] [Repetir 3x] [Avançar] — apenas 5 blocos!',
  },
  {
    id: 'robo-5',
    number: 5,
    title: 'Fase 5 — Avenida 64',
    subtitle: 'Tabuleiro 6×6! Combine repetição com curvas precisas.',
    gridSize: 6,
    start: { r: 0, c: 0, dir: 1 },
    goal: { r: 4, c: 3 },
    walls: [
      { r: 1, c: 0 },
      { r: 1, c: 1 },
      { r: 1, c: 2 },
      { r: 3, c: 2 },
      { r: 3, c: 4 },
    ],
    viruses: [
      { r: 0, c: 4 },
      { r: 2, c: 2 },
      { r: 5, c: 3 },
    ],
    allowRepeat: true,
    idealBlocks: 6,
    xpBase: 130,
    hint: 'Use [Repetir 3x] [Avançar], vire à direita e desça 4 casas usando [Repetir 3x] [Avançar] + [Avançar]!',
  },
  {
    id: 'robo-6',
    number: 6,
    title: 'Fase 6 — Curva em U',
    subtitle: 'Contorne o muro central usando blocos de repetição!',
    gridSize: 6,
    start: { r: 5, c: 0, dir: 0 },
    goal: { r: 5, c: 3 },
    walls: [
      { r: 5, c: 1 },
      { r: 4, c: 1 },
      { r: 3, c: 1 },
      { r: 4, c: 2 },
      { r: 3, c: 2 },
    ],
    viruses: [
      { r: 1, c: 0 },
      { r: 2, c: 4 },
      { r: 5, c: 2 },
    ],
    allowRepeat: true,
    idealBlocks: 8,
    xpBase: 145,
    hint: 'São 3 trechos retos de 3 passos! Suba 3, vire à direita, avance 3, vire à direita e desça 3.',
  },
  {
    id: 'robo-7',
    number: 7,
    title: 'Fase 7 — Labirinto da Nuvem',
    subtitle: 'Atenção à direção inicial: o robô começa olhando para a esquerda!',
    gridSize: 6,
    start: { r: 0, c: 5, dir: 3 },
    goal: { r: 3, c: 5 },
    walls: [
      { r: 1, c: 5 },
      { r: 1, c: 4 },
      { r: 1, c: 3 },
      { r: 2, c: 3 },
      { r: 2, c: 4 },
    ],
    viruses: [
      { r: 0, c: 1 },
      { r: 4, c: 2 },
      { r: 2, c: 5 },
    ],
    allowRepeat: true,
    idealBlocks: 8,
    xpBase: 160,
    hint: 'Avance 3 para a esquerda, vire à esquerda (para baixo), desça 3, vire à esquerda (para direita) e avance 3!',
  },
  {
    id: 'robo-8',
    number: 8,
    title: 'Fase 8 — Espiral do Mestre',
    subtitle: 'Desafio final! Entre na espiral e alcance a Estrela no centro!',
    gridSize: 6,
    start: { r: 5, c: 1, dir: 1 },
    goal: { r: 3, c: 2 },
    walls: [
      { r: 4, c: 1 },
      { r: 4, c: 2 },
      { r: 4, c: 3 },
      { r: 3, c: 3 },
    ],
    viruses: [
      { r: 5, c: 5 },
      { r: 1, c: 4 },
      { r: 2, c: 0 },
      { r: 4, c: 0 },
    ],
    allowRepeat: true,
    idealBlocks: 12,
    xpBase: 190,
    hint: 'Faça a espiral pela borda: 3 à direita, 3 para cima, 3 à esquerda, 1 para baixo e 1 à direita!',
  },
];

/**
 * Expande a fila de blocos do editor em passos executáveis,
 * preservando qual índice de bloco original está rodando.
 */
export function compileProgram(blocks) {
  const steps = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];
    if (block.type === 'repeat2' || block.type === 'repeat3') {
      const times = block.type === 'repeat3' ? 3 : 2;
      const nextBlock = blocks[i + 1];
      if (!nextBlock || nextBlock.type === 'repeat2' || nextBlock.type === 'repeat3') {
        return {
          ok: false,
          errorBlockIndex: i,
          errorMessage:
            'O bloco "Repetir" precisa ter um comando (Avançar ou Virar) logo depois dele!',
        };
      }
      for (let t = 0; t < times; t += 1) {
        steps.push({
          action: nextBlock.type,
          sourceBlockIndex: i + 1,
          repeatBlockIndex: i,
          repeatIteration: t + 1,
          repeatTotal: times,
        });
      }
      i += 2;
    } else {
      steps.push({
        action: block.type,
        sourceBlockIndex: i,
        repeatBlockIndex: null,
      });
      i += 1;
    }
  }

  return { ok: true, steps };
}

/**
 * Calcula o menor número de movimentos (em 4 direções) do início até a Estrela 64
 * para definir a meta de 3 estrelas no Modo Controle Direto.
 */
export function getIdealDirectMoves(level) {
  if (!level) return 5;
  const blocked = new Set([
    ...level.walls.map((w) => `${w.r}-${w.c}`),
    ...level.viruses.map((v) => `${v.r}-${v.c}`),
  ]);
  const visited = new Set([`${level.start.r}-${level.start.c}`]);
  const queue = [{ r: level.start.r, c: level.start.c, dist: 0 }];

  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur.r === level.goal.r && cur.c === level.goal.c) {
      return cur.dist;
    }
    for (let d = 0; d < 4; d += 1) {
      const vec = DIRECTION_VECTORS[d];
      const nr = cur.r + vec.dr;
      const nc = cur.c + vec.dc;
      const key = `${nr}-${nc}`;
      if (
        nr >= 0 &&
        nr < level.gridSize &&
        nc >= 0 &&
        nc < level.gridSize &&
        !blocked.has(key) &&
        !visited.has(key)
      ) {
        visited.add(key);
        queue.push({ r: nr, c: nc, dist: cur.dist + 1 });
      }
    }
  }
  return level.idealBlocks || 6;
}
