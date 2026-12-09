/**
 * Dados, Ferramentas, Paleta de 14 Cores e 8 Desafios Guiados do "Estúdio Paint 64"
 */

export const PAINT_TOOLS = [
  { id: 'pencil', label: 'Lápis', emoji: '✏️', desc: 'Traço fino e preciso' },
  { id: 'brush', label: 'Pincel', emoji: '🖌️', desc: 'Traço macio para colorir' },
  { id: 'eraser', label: 'Borracha', emoji: '🧽', desc: 'Apaga partes do desenho' },
  { id: 'bucket', label: 'Balde', emoji: '🪣', desc: 'Preenche áreas fechadas de cor' },
  { id: 'line', label: 'Linha', emoji: '📏', desc: 'Arraste para fazer linha reta' },
  { id: 'rect', label: 'Quadrado', emoji: '⬜', desc: 'Arraste para criar retângulo' },
  { id: 'circle', label: 'Círculo', emoji: '⭕', desc: 'Arraste para criar círculo' },
];

export const PAINT_STROKES = [
  { id: 'thin', label: 'Fino', size: 3 },
  { id: 'medium', label: 'Médio', size: 8 },
  { id: 'thick', label: 'Grosso', size: 16 },
];

export const PAINT_COLORS = [
  { id: 'black', name: 'Preto', hex: '#0F172A' },
  { id: 'white', name: 'Branco', hex: '#FFFFFF' },
  { id: 'gray', name: 'Cinza', hex: '#64748B' },
  { id: 'brown', name: 'Marrom', hex: '#92400E' },
  { id: 'red', name: 'Vermelho', hex: '#EF4444' },
  { id: 'orange', name: 'Laranja', hex: '#F97316' },
  { id: 'yellow', name: 'Amarelo', hex: '#FACC15' },
  { id: 'lime', name: 'Verde Limão', hex: '#84CC16' },
  { id: 'green', name: 'Verde', hex: '#16A34A' },
  { id: 'cyan', name: 'Ciano', hex: '#06B6D4' },
  { id: 'blue', name: 'Azul', hex: '#2563EB' },
  { id: 'indigo', name: 'Azul Escuro', hex: '#1E3A8A' },
  { id: 'purple', name: 'Roxo', hex: '#9333EA' },
  { id: 'pink', name: 'Rosa', hex: '#EC4899' },
];

export const PAINT_MANUAL_TIPS = [
  {
    id: 'draw',
    emoji: '✏️',
    title: 'Lápis, Pincel e Borracha',
    text: 'Use Lápis para contornos, Pincel para traços mais largos e Borracha para corrigir detalhes.',
  },
  {
    id: 'shapes',
    emoji: '⬜',
    title: 'Formas Geométricas (📏 ⬜ ⭕)',
    text: 'Clique e arraste na tela para desenhar linhas retas, quadrados e círculos perfeitos com preview ao vivo!',
  },
  {
    id: 'bucket',
    emoji: '🪣',
    title: 'Balde de Tinta',
    text: 'Clique dentro de um quadrado ou círculo fechado para pintar toda a área de uma vez só!',
  },
  {
    id: 'undo',
    emoji: '↩️',
    title: 'Desfazer (Ctrl+Z) e Salvar PNG',
    text: 'Errou um traço? Aperte Ctrl+Z ou clique em Desfazer. Quando terminar, baixe sua arte em PNG!',
  },
];

export const PAINT_CHALLENGES = [
  {
    id: 'paint-1',
    number: 1,
    title: 'Desenhe uma Casinha',
    emoji: '🏠',
    subtitle: 'Faça a parede com Quadrado, o telhado com Linhas e pinte com o Balde!',
    xpBase: 90,
    requirements: [
      { id: 'r1', label: 'Usar a ferramenta Quadrado (⬜)', check: (t) => t.tools.has('rect') },
      { id: 'r2', label: 'Usar Linha (📏) ou Lápis (✏️)', check: (t) => t.tools.has('line') || t.tools.has('pencil') },
      { id: 'r3', label: 'Pintar com o Balde de Tinta (🪣)', check: (t) => t.tools.has('bucket') },
      { id: 'r4', label: 'Usar pelo menos 3 cores', check: (t) => t.colors.size >= 3 },
    ],
  },
  {
    id: 'paint-2',
    number: 2,
    title: 'Bandeira do Brasil',
    emoji: '🇧🇷',
    subtitle: 'Retângulo verde, losango amarelo com linhas e círculo azul no centro!',
    xpBase: 100,
    requirements: [
      { id: 'r1', label: 'Usar Quadrado (⬜) para a base', check: (t) => t.tools.has('rect') },
      { id: 'r2', label: 'Usar Círculo (⭕) no meio', check: (t) => t.tools.has('circle') },
      { id: 'r3', label: 'Usar Balde de Tinta (🪣)', check: (t) => t.tools.has('bucket') },
      { id: 'r4', label: 'Usar Verde, Amarelo e Azul (3+ cores)', check: (t) => t.colors.size >= 3 },
    ],
  },
  {
    id: 'paint-3',
    number: 3,
    title: 'Computador / Monitor',
    emoji: '🖥️',
    subtitle: 'Desenhe a tela do monitor com Quadrado, a base e pinte a tela!',
    xpBase: 100,
    requirements: [
      { id: 'r1', label: 'Usar Quadrado (⬜) para tela e suporte', check: (t) => t.tools.has('rect') },
      { id: 'r2', label: 'Usar Pincel (🖌️) ou Lápis (✏️)', check: (t) => t.tools.has('brush') || t.tools.has('pencil') },
      { id: 'r3', label: 'Usar Balde de Tinta (🪣)', check: (t) => t.tools.has('bucket') },
      { id: 'r4', label: 'Usar pelo menos 3 cores', check: (t) => t.colors.size >= 3 },
    ],
  },
  {
    id: 'paint-4',
    number: 4,
    title: 'Robô Geométrico',
    emoji: '🤖',
    subtitle: 'Combine Quadrados, Círculos para os olhos e Linhas para antenas!',
    xpBase: 110,
    requirements: [
      { id: 'r1', label: 'Usar Quadrado (⬜) no corpo/cabeça', check: (t) => t.tools.has('rect') },
      { id: 'r2', label: 'Usar Círculo (⭕) nos olhos ou botões', check: (t) => t.tools.has('circle') },
      { id: 'r3', label: 'Usar Linha (📏) nas antenas ou braços', check: (t) => t.tools.has('line') },
      { id: 'r4', label: 'Usar pelo menos 3 cores', check: (t) => t.colors.size >= 3 },
    ],
  },
  {
    id: 'paint-5',
    number: 5,
    title: 'Sol e Nuvens no Céu',
    emoji: '☀️',
    subtitle: 'Crie um sol redondo com raios, nuvens fofinhas e céu colorido!',
    xpBase: 105,
    requirements: [
      { id: 'r1', label: 'Usar Círculo (⭕) para o Sol', check: (t) => t.tools.has('circle') },
      { id: 'r2', label: 'Usar Linha (📏) ou Pincel (🖌️) para os raios', check: (t) => t.tools.has('line') || t.tools.has('brush') },
      { id: 'r3', label: 'Usar Balde (🪣) ou Pincel (🖌️) para colorir', check: (t) => t.tools.has('bucket') || t.tools.has('brush') },
      { id: 'r4', label: 'Usar pelo menos 3 cores', check: (t) => t.colors.size >= 3 },
    ],
  },
  {
    id: 'paint-6',
    number: 6,
    title: 'Semáforo de Trânsito',
    emoji: '🚦',
    subtitle: 'Faça o retângulo do semáforo e 3 círculos: Vermelho, Amarelo e Verde!',
    xpBase: 110,
    requirements: [
      { id: 'r1', label: 'Usar Quadrado (⬜) para a caixa', check: (t) => t.tools.has('rect') },
      { id: 'r2', label: 'Usar Círculo (⭕) para as 3 luzes', check: (t) => t.tools.has('circle') },
      { id: 'r3', label: 'Usar Balde de Tinta (🪣)', check: (t) => t.tools.has('bucket') },
      { id: 'r4', label: 'Usar 4+ cores (Preto, Vermelho, Amarelo, Verde)', check: (t) => t.colors.size >= 4 },
    ],
  },
  {
    id: 'paint-7',
    number: 7,
    title: 'Controle Retrô 64',
    emoji: '🎮',
    subtitle: 'Desenhe um controle de videogame com botões coloridos e direcional!',
    xpBase: 120,
    requirements: [
      { id: 'r1', label: 'Usar Quadrado (⬜) ou Lápis (✏️)', check: (t) => t.tools.has('rect') || t.tools.has('pencil') },
      { id: 'r2', label: 'Usar Círculo (⭕) para os botões', check: (t) => t.tools.has('circle') },
      { id: 'r3', label: 'Usar pelo menos 4 cores vibrantes', check: (t) => t.colors.size >= 4 },
      { id: 'r4', label: 'Fazer pelo menos 5 traços/formas', check: (t) => t.actions >= 5 },
    ],
  },
  {
    id: 'paint-8',
    number: 8,
    title: 'Crie seu Avatar 64',
    emoji: '🦸',
    subtitle: 'Capriche no seu próprio personagem usando formas, pincel e muitas cores!',
    xpBase: 130,
    requirements: [
      { id: 'r1', label: 'Usar Círculo (⭕) ou Quadrado (⬜)', check: (t) => t.tools.has('circle') || t.tools.has('rect') },
      { id: 'r2', label: 'Usar Pincel (🖌️) ou Lápis (✏️)', check: (t) => t.tools.has('brush') || t.tools.has('pencil') },
      { id: 'r3', label: 'Usar pelo menos 4 cores', check: (t) => t.colors.size >= 4 },
      { id: 'r4', label: 'Fazer pelo menos 6 traços/formas', check: (t) => t.actions >= 6 },
    ],
  },
];
