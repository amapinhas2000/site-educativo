/**
 * Dados, Papéis de Parede, Sistema de Arquivos Virtual, Sites Simulados
 * e 20 Missões Progressivas (3 Níveis) do Simulador Windows 7 — Saber64
 */

export const OS_BROWSER_MANUAL = [
  {
    id: 'start-bar',
    emoji: '🪟',
    title: 'Menu Iniciar e Barra de Tarefas',
    text: 'O botão redondo no canto esquerdo abre o Menu Iniciar com todos os programas. Na barra inferior ficam os programas abertos, o relógio e o volume.',
  },
  {
    id: 'windows-multi',
    emoji: '🗂️',
    title: 'Janelas & Multitarefa ( —  □  ✕ )',
    text: 'Arraste janelas pela barra superior, abra mais de um programa ao mesmo tempo, minimize (—), maximize (□) ou feche (✕).',
  },
  {
    id: 'explorer-save',
    emoji: '📁',
    title: 'Explorador e Salvar Como',
    text: 'Organize arquivos em Área de Trabalho, Documentos, Imagens, Downloads e Lixeira. No Bloco de Notas, use Arquivo → Salvar Como.',
  },
  {
    id: 'browser-dl',
    emoji: '🌐',
    title: 'Navegador 64 e Downloads',
    text: 'Use abas (+), Voltar (←), Recarregar (↻), Favoritos (⭐) e baixe arquivos que vão direto para a pasta Downloads!',
  },
];

export const WIN7_WALLPAPERS = [
  {
    id: 'aero-classic',
    name: 'Windows 7 Clássico',
    emoji: '🪟',
    style:
      'radial-gradient(circle at 65% 42%, rgba(96, 165, 250, 0.9) 0%, rgba(14, 116, 144, 0.92) 38%, rgba(12, 34, 84, 1) 100%)',
  },
  {
    id: 'aurora-blue',
    name: 'Aurora Azul',
    emoji: '🌌',
    style:
      'linear-gradient(135deg, #06183A 0%, #0EA5E9 45%, #38BDF8 68%, #1E3A8A 100%)',
  },
  {
    id: 'green-hills',
    name: 'Campo Verde',
    emoji: '🌿',
    style:
      'linear-gradient(180deg, #38BDF8 0%, #7DD3FC 48%, #22C55E 52%, #15803D 100%)',
  },
  {
    id: 'neon-64',
    name: 'Noite Neon 64',
    emoji: '✨',
    style:
      'radial-gradient(circle at 30% 25%, #7C3AED 0%, #1E1B4B 52%, #090D24 100%)',
  },
];

export function createInitialFS() {
  return [
    { id: 'f-rascunho', name: 'rascunho.txt', type: 'file', ext: 'txt', folder: 'desktop', content: 'Anotações rápidas da aula de informática.' },
    { id: 'f-virus', name: 'virus_teste.exe', type: 'file', ext: 'exe', folder: 'desktop', content: 'Arquivo suspeito de treino!' },
    { id: 'f-boasvindas', name: 'boas_vindas.txt', type: 'file', ext: 'txt', folder: 'documents', content: 'Bem-vindo à pasta Documentos do Windows 7!' },
    { id: 'f-foto-pc', name: 'meu_pc.jpg', type: 'file', ext: 'jpg', folder: 'images', content: 'Foto de hardware' },
    { id: 'f-manual-dl', name: 'guia_teclado.pdf', type: 'file', ext: 'pdf', folder: 'downloads', content: 'Manual de digitação ABNT2' },
    { id: 'f-antigo', name: 'desenho_antigo.jpg', type: 'file', ext: 'jpg', folder: 'trash', originalFolder: 'images', content: 'Desenho apagado por engano' },
  ];
}

export const SIMULATED_SITES = {
  'inicio': {
    url: 'inicio',
    title: 'Buscador 64',
    emoji: '🔎',
    isSearch: true,
  },
  'saber64.com': {
    url: 'saber64.com',
    title: 'Saber64 Oficial',
    emoji: '🎮',
    heading: 'Bem-vindo ao Portal Saber64!',
    desc: 'Aqui você encontra materiais educativos seguros e atividades para praticar informática.',
    downloadable: {
      name: 'apostila_saber64.pdf',
      ext: 'pdf',
      label: 'Apostila Saber64 (PDF)',
    },
  },
  'fotos64.com': {
    url: 'fotos64.com',
    title: 'Galeria Fotos 64',
    emoji: '🖼️',
    heading: 'Galeria de Papéis e Fotos Educativas',
    desc: 'Baixe a imagem oficial do Laboratório 64 e organize na sua pasta Imagens!',
    downloadable: {
      name: 'poster_robo64.jpg',
      ext: 'jpg',
      label: 'Pôster Robô 64 (JPG)',
    },
  },
  'escola64.edu': {
    url: 'escola64.edu',
    title: 'Portal da Escola',
    emoji: '🏫',
    heading: 'Portal da Escola Digital',
    desc: 'Calendário de aulas, dicas de segurança digital e lista de tarefas da turma.',
    downloadable: {
      name: 'calendario_turma.txt',
      ext: 'txt',
      label: 'Calendário da Turma (TXT)',
    },
  },
};

export const WIN7_LEVELS = [
  {
    id: 'win-1',
    number: 1,
    title: 'Nível 1 — Primeiros Passos no Windows 7',
    shortTitle: 'Primeiros Passos',
    subtitle: 'Menu Iniciar, clique duplo, janelas (— □ ✕), Papel de Parede, Calculadora e Volume!',
    badge: '7 MISSÕES',
    color: 'from-[#0EA5E9] to-[#0038A8]',
    xpBase: 120,
  },
  {
    id: 'win-2',
    number: 2,
    title: 'Nível 2 — Arquivos, Pastas e Bloco de Notas',
    shortTitle: 'Arquivos e Pastas',
    subtitle: 'Criar pasta em Documentos, Salvar Como no Bloco de Notas, renomear, mover e Lixeira!',
    badge: '7 MISSÕES',
    color: 'from-[#00C968] to-[#008C45]',
    xpBase: 150,
  },
  {
    id: 'win-3',
    number: 3,
    title: 'Nível 3 — Mestre do Navegador e Multitarefa',
    shortTitle: 'Web & Multitarefa',
    subtitle: 'Endereços, abas, Favoritos, busca, baixar arquivo → mover de Downloads e 2 janelas juntas!',
    badge: '6 MISSÕES',
    color: 'from-[#7C3AED] to-[#4C1D95]',
    xpBase: 180,
  },
];

export const WIN7_MISSIONS = {
  'win-1': [
    {
      id: 'w1-1',
      title: 'Missão 1: Abrir o Bloco de Notas pelo Menu Iniciar',
      instruction: 'Clique no botão redondo do MENU INICIAR (canto inferior esquerdo) e abra o "📝 Bloco de Notas"!',
      hint: 'Clique na bolinha azul brilhante lá embaixo à esquerda e clique em Bloco de Notas.',
    },
    {
      id: 'w1-2',
      title: 'Missão 2: Clique Duplo na Área de Trabalho',
      instruction: 'Dê CLIQUE DUPLO (2 cliques rápidos) no ícone "📁 Explorador" na Área de Trabalho!',
      hint: 'Clique 2 vezes bem rápido em cima do ícone da pasta amarela Explorador.',
    },
    {
      id: 'w1-3',
      title: 'Missão 3: Minimizar ( — ) e Restaurar na Barra',
      instruction: 'Minimize qualquer janela clicando em "—" e depois restaure clicando no ícone dela na Barra de Tarefas!',
      hint: 'Clique no tracinho (—) no topo da janela e depois clique no botão do programa lá embaixo.',
    },
    {
      id: 'w1-4',
      title: 'Missão 4: Maximizar ( □ ) e Fechar ( ✕ )',
      instruction: 'Clique em "□" para deixar uma janela grande e depois clique no botão vermelho "✕" para fechá-la!',
      hint: 'Primeiro clique no quadradinho (□), depois no X vermelho (✕) no canto direito da janela.',
    },
    {
      id: 'w1-5',
      title: 'Missão 5: Trocar o Papel de Parede (Botão Direito)',
      instruction: 'Clique com o BOTÃO DIREITO no fundo da Área de Trabalho, escolha "Personalizar" e troque o Papel de Parede!',
      hint: 'Clique com o botão direito numa área vazia do fundo azul, clique em Personalizar e escolha outro tema.',
    },
    {
      id: 'w1-6',
      title: 'Missão 6: Usar a Calculadora 7',
      instruction: 'Abra a "🧮 Calculadora 7" pelo Menu Iniciar e faça a conta: 5 + 3 = 8!',
      hint: 'Menu Iniciar → Calculadora 7 → clique em 5, +, 3 e depois =.',
    },
    {
      id: 'w1-7',
      title: 'Missão 7: Conferir o Volume na Bandeja',
      instruction: 'Clique no ícone de alto-falante (🔊) na Bandeja do Sistema no canto inferior direito!',
      hint: 'Olhe ao lado do relógio no canto direito da barra de tarefas e clique no ícone de som.',
    },
  ],

  'win-2': [
    {
      id: 'w2-1',
      title: 'Missão 1: Criar Pasta "Escola" em Documentos',
      instruction: 'Abra o Explorador, clique na pasta "Documentos" à esquerda e crie uma Nova Pasta chamada Escola!',
      hint: 'Abra o Explorador → clique em Documentos → clique em "+ Nova Pasta", digite Escola e confirme.',
    },
    {
      id: 'w2-2',
      title: 'Missão 2: Salvar Como no Bloco de Notas',
      instruction: 'Abra o Bloco de Notas, escreva uma frase e vá em Arquivo → Salvar Como... salvando "resumo.txt" em Documentos!',
      hint: 'No Bloco de Notas, digite algo, clique em "Arquivo" lá em cima, escolha "Salvar Como...", digite resumo.txt e escolha Documentos.',
    },
    {
      id: 'w2-3',
      title: 'Missão 3: Renomear Arquivo',
      instruction: 'No Explorador (em Área de Trabalho), selecione "rascunho.txt" e renomeie para "trabalho.txt"!',
      hint: 'Vá em Área de Trabalho no Explorador, clique em rascunho.txt, clique em Renomear e digite trabalho.txt.',
    },
    {
      id: 'w2-4',
      title: 'Missão 4: Mover Arquivo para Outra Pasta',
      instruction: 'Selecione um arquivo no Explorador e use "Mover para..." para enviá-lo para Documentos ou Imagens!',
      hint: 'Clique em um arquivo no Explorador e escolha a pasta de destino no botão "Mover para".',
    },
    {
      id: 'w2-5',
      title: 'Missão 5: Enviar Arquivo Suspeito para a Lixeira',
      instruction: 'Encontre "virus_teste.exe" em Área de Trabalho no Explorador e clique em "Excluir" para jogar na Lixeira!',
      hint: 'Selecione virus_teste.exe e clique no botão vermelho Excluir.',
    },
    {
      id: 'w2-6',
      title: 'Missão 6: Restaurar da Lixeira',
      instruction: 'Clique em "Lixeira" no menu esquerdo do Explorador, selecione um arquivo e clique em "Restaurar"!',
      hint: 'No Explorador, clique em 🗑️ Lixeira, selecione um item e aperte o botão verde Restaurar.',
    },
    {
      id: 'w2-7',
      title: 'Missão 7: Nova Pasta com Botão Direito no Desktop',
      instruction: 'Clique com o BOTÃO DIREITO no fundo da Área de Trabalho e clique em "Nova Pasta"!',
      hint: 'Clique com o botão direito fora das janelas (no papel de parede) e clique em Nova Pasta.',
    },
  ],

  'win-3': [
    {
      id: 'w3-1',
      title: 'Missão 1: Visitar um Site pela Barra de Endereço',
      instruction: 'Abra o "🌐 Navegador 64", digite "saber64.com" na barra de endereço e aperte Enter!',
      hint: 'Abra o Navegador 64, clique na barra de endereço, digite saber64.com e pressione Enter.',
    },
    {
      id: 'w3-2',
      title: 'Missão 2: Abrir Nova Aba (+) e Alternar',
      instruction: 'Clique no botão "+" para abrir uma segunda aba e depois clique na primeira aba para alternar!',
      hint: 'Clique em "+" ao lado da aba atual e depois clique de volta na primeira aba.',
    },
    {
      id: 'w3-3',
      title: 'Missão 3: Salvar nos Favoritos (⭐)',
      instruction: 'Com um site aberto no Navegador 64, clique na estrelinha "⭐" para salvar nos Favoritos!',
      hint: 'Clique no botão de estrela ⭐ ao lado da barra de endereço.',
    },
    {
      id: 'w3-4',
      title: 'Missão 4: Fazer uma Pesquisa no Buscador 64',
      instruction: 'Vá para a página inicial do Buscador 64 (ou abra uma Nova Aba), digite uma palavra e clique em Pesquisar!',
      hint: 'Abra uma aba nova (Buscador 64), digite por exemplo "hardware" e clique em Pesquisar.',
    },
    {
      id: 'w3-5',
      title: 'Missão 5: Baixar Arquivo e Mover de Downloads!',
      instruction: 'Visite "saber64.com" ou "fotos64.com", clique em "⬇️ Baixar Arquivo", abra "Downloads" no Explorador e mova o arquivo baixado para Imagens ou Documentos!',
      hint: '1) No Navegador em saber64.com ou fotos64.com, clique em ⬇️ Baixar Arquivo. 2) Abra o Explorador → Downloads → selecione o arquivo baixado e mova para Imagens ou Documentos!',
    },
    {
      id: 'w3-6',
      title: 'Missão 6: Multitarefa (2 Janelas Abertas)',
      instruction: 'Deixe pelo menos 2 programas abertos e visíveis ao mesmo tempo (ex.: Navegador 64 + Bloco de Notas ou Calculadora)!',
      hint: 'Abra outro programa pelo Menu Iniciar sem fechar o Navegador — os dois ficam abertos juntos!',
    },
  ],
};
