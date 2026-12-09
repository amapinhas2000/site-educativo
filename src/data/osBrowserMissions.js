/**
 * Dados e 13 Missões Guiadas do "Mestre do PC 64 (Windows & Navegador)"
 */

export const OS_BROWSER_MANUAL = [
  {
    id: 'win-btns',
    emoji: '🪟',
    title: 'Botões da Janela ( —  □  ✕ )',
    text: '— Minimiza (esconde na barra de baixo), □ Maximiza (tela cheia) e ✕ Fecha o programa.',
  },
  {
    id: 'folders',
    emoji: '📁',
    title: 'Pastas e Lixeira',
    text: 'Pastas guardam e organizam arquivos. Se apagar algo sem querer, dá para abrir a Lixeira e Restaurar!',
  },
  {
    id: 'browser-nav',
    emoji: '🌐',
    title: 'Voltar (←), Recarregar (↻) e Abas (+)',
    text: '← volta à página anterior, ↻ recarrega se travar e + abre uma nova aba sem fechar a atual.',
  },
  {
    id: 'browser-url',
    emoji: '⭐',
    title: 'Barra de Endereço e Favoritos',
    text: 'Digite o site na barra superior e aperte Enter. Clique em ⭐ para salvar nos Favoritos!',
  },
];

export const OS_MODULES = [
  {
    id: 'mod-windows',
    number: 1,
    title: 'Módulo 1 — Área de Trabalho (Windows)',
    shortTitle: 'Simulador Windows',
    subtitle: 'Clique duplo, janelas (— □ ✕), criar pasta, renomear, mover e Lixeira!',
    badge: '7 MISSÕES',
    color: 'from-[#2563EB] to-[#0038A8]',
    xpBase: 120,
  },
  {
    id: 'mod-browser',
    number: 2,
    title: 'Módulo 2 — Navegador 64 (Internet)',
    shortTitle: 'Simulador Navegador',
    subtitle: 'Barra de endereço, abas (+ / ×), Voltar (←), Recarregar (↻), Favoritos (⭐) e busca!',
    badge: '6 MISSÕES',
    color: 'from-[#00C968] to-[#008C45]',
    xpBase: 120,
  },
];

export const WINDOWS_MISSIONS = [
  {
    id: 'w1',
    title: 'Missão 1: Abrir o Bloco de Notas',
    instruction: 'Dê CLIQUE DUPLO (2 cliques rápidos) no ícone "📝 Bloco de Notas" na Área de Trabalho!',
    hint: 'Clique 2 vezes bem rápido em cima do ícone azul do Bloco de Notas.',
  },
  {
    id: 'w2',
    title: 'Missão 2: Maximizar a Janela ( □ )',
    instruction: 'Clique no botão de quadradinho ( □ ) no canto superior direito da janela para deixá-la grande!',
    hint: 'Olhe no canto superior direito da barra azul da janela: é o botão do meio (□).',
  },
  {
    id: 'w3',
    title: 'Missão 3: Minimizar ( — ) e Restaurar',
    instruction: 'Clique em "—" para minimizar a janela e depois clique no botão dela lá na Barra de Tarefas embaixo!',
    hint: 'Primeiro clique no tracinho (—), depois clique no botão "📝 Bloco de Notas" na barra preta lá embaixo.',
  },
  {
    id: 'w4',
    title: 'Missão 4: Fechar a Janela ( ✕ )',
    instruction: 'Agora clique no botão vermelho "✕" no canto superior direito para fechar o Bloco de Notas!',
    hint: 'É o último botão à direita na barra da janela (✕).',
  },
  {
    id: 'w5',
    title: 'Missão 5: Criar a Pasta "Escola"',
    instruction: 'Clique em "+ Nova Pasta", digite o nome Escola e aperte Enter (ou clique em Criar)!',
    hint: 'Use o botão "+ Nova Pasta" na barra superior da Área de Trabalho e escreva Escola.',
  },
  {
    id: 'w6',
    title: 'Missão 6: Renomear e Mover Arquivo',
    instruction: 'Renomeie "sem_nome.txt" para "tarefa.txt" e arraste (ou clique em Mover) para dentro da pasta 📁 Escola!',
    hint: 'Clique em "Renomear" no arquivo sem_nome.txt, digite tarefa.txt e depois arraste ou clique em "Mover para Escola".',
  },
  {
    id: 'w7',
    title: 'Missão 7: Lixeira e Restaurar',
    instruction: 'Jogue "foto_antiga.jpg" na 🗑️ Lixeira, abra a Lixeira (clique duplo) e clique em "♻️ Restaurar"!',
    hint: 'Clique em "Enviar p/ Lixeira" na foto, depois dê clique duplo no ícone 🗑️ Lixeira e aperte Restaurar.',
  },
];

export const BROWSER_MISSIONS = [
  {
    id: 'b1',
    title: 'Missão 1: Digitar um Site na Barra de Endereço',
    instruction: 'Clique na Barra de Endereço lá em cima, digite saber64.com e aperte Enter!',
    hint: 'Apague o que estiver na barra de endereço, escreva saber64.com e aperte Enter (ou Ir).',
  },
  {
    id: 'b2',
    title: 'Missão 2: Abrir Nova Aba (+) e Alternar',
    instruction: 'Clique no botão "+" para abrir uma Nova Aba e depois clique na Aba 1 para voltar para ela!',
    hint: 'Aperte o botão "+" ao lado da primeira aba; quando a Aba 2 abrir, clique na Aba 1.',
  },
  {
    id: 'b3',
    title: 'Missão 3: Fechar Apenas a Aba 2',
    instruction: 'Clique no pequeno "×" dentro da Aba 2 para fechar somente ela (sem fechar o navegador)!',
    hint: 'Clique no "×" que fica do lado direito da segunda aba.',
  },
  {
    id: 'b4',
    title: 'Missão 4: Entrar num Link e Usar Voltar ( ← )',
    instruction: 'Clique no link "🎮 Jogos Educativos" dentro da página e depois clique no botão Voltar (←)!',
    hint: 'Primeiro clique no cartão azul "🎮 Jogos Educativos", depois aperte a setinha ← lá em cima.',
  },
  {
    id: 'b5',
    title: 'Missão 5: Página Travou! Use Recarregar ( ↻ )',
    instruction: 'Ops! A página simulada travou no carregamento. Clique no botão Recarregar (↻) para consertar!',
    hint: 'É o botão de setinha redonda (↻) ao lado da barra de endereço.',
  },
  {
    id: 'b6',
    title: 'Missão 6: Favoritar ( ⭐ ) e Fazer uma Busca',
    instruction: 'Clique na estrelinha ⭐ para salvar nos Favoritos e pesquise qualquer tema na barra de busca da página!',
    hint: 'Clique no botão ⭐ na barra de endereço, digite algo (ex: planetas) na busca e clique em Pesquisar.',
  },
];
