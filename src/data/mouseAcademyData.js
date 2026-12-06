/**
 * Dados das 5 mini-fases práticas da "Academia do Mouse 64"
 */

export const MOUSE_STAGES = [
  {
    id: 'mouse-1',
    number: 1,
    title: 'Fase 1 — Mira Rápida',
    shortTitle: 'Clique Simples',
    actionLabel: 'CLIQUE ESQUERDO (1x)',
    mouseHighlight: 'left',
    badge: 'BOTÃO ESQUERDO',
    color: 'from-[#00C968] to-[#008C45]',
    xpBase: 75,
    timeLimitSec: 35,
    targetCount: 12,
    briefingTitle: 'Treino de Clique Simples (Botão Esquerdo)',
    briefingText:
      'Use o dedo indicador no botão ESQUERDO do mouse (ou dê 1 toque leve no touchpad). Acerte 12 estrelas douradas antes do tempo acabar!',
    touchpadTip: 'No touchpad: toque 1 vez com um dedo sobre cada estrela.',
  },
  {
    id: 'mouse-2',
    number: 2,
    title: 'Fase 2 — Caçador de Baús',
    shortTitle: 'Clique Duplo',
    actionLabel: 'CLIQUE DUPLO (2x RÁPIDO)',
    mouseHighlight: 'double-left',
    badge: 'CLIQUE DUPLO',
    color: 'from-[#3B82F6] to-[#0038A8]',
    xpBase: 90,
    timeLimitSec: 40,
    targetCount: 8,
    briefingTitle: 'Treino de Clique Duplo (2 Cliques Rápidos)',
    briefingText:
      'Para abrir pastas e baús trancados, aperte o botão ESQUERDO duas vezes bem rápido ("clic-clic") sem mexer o mouse!',
    touchpadTip: 'No touchpad: dê 2 toques bem rápidos com um dedo no mesmo lugar.',
  },
  {
    id: 'mouse-3',
    number: 3,
    title: 'Fase 3 — Menu Secreto',
    shortTitle: 'Botão Direito',
    actionLabel: 'BOTÃO DIREITO (MENU)',
    mouseHighlight: 'right',
    badge: 'BOTÃO DIREITO',
    color: 'from-[#A855F7] to-[#6B21A8]',
    xpBase: 105,
    timeLimitSec: 45,
    targetCount: 7,
    briefingTitle: 'Treino de Botão Direito (Menu de Contexto)',
    briefingText:
      'Clique com o botão DIREITO do mouse em cima de cada vírus retrô para abrir o menu secreto e escolha "Desarmar Vírus"!',
    touchpadTip: 'No touchpad: toque com 2 dedos juntos (ou clique no canto inferior direito).',
  },
  {
    id: 'mouse-4',
    number: 4,
    title: 'Fase 4 — Faxina Digital',
    shortTitle: 'Arrastar e Soltar',
    actionLabel: 'SEGURAR E ARRASTAR',
    mouseHighlight: 'drag',
    badge: 'ARRASTAR E SOLTAR',
    color: 'from-[#F59E0B] to-[#D97706]',
    xpBase: 120,
    timeLimitSec: 55,
    targetCount: 8,
    briefingTitle: 'Treino de Arrastar e Soltar (Drag & Drop)',
    briefingText:
      'Segure o botão ESQUERDO sobre cada arquivo, arraste até a pasta correta (Imagens, Músicas, Documentos ou Lixeira) e solte!',
    touchpadTip: 'No touchpad: você também pode clicar no arquivo e depois clicar na pasta certa.',
  },
  {
    id: 'mouse-5',
    number: 5,
    title: 'Fase 5 — Elevador 64',
    shortTitle: 'Rolagem (Scroll)',
    actionLabel: 'RODINHA DO MOUSE',
    mouseHighlight: 'scroll',
    badge: 'RODINHA / SCROLL',
    color: 'from-[#FF4D5E] to-[#C40018]',
    xpBase: 135,
    timeLimitSec: 45,
    targetCount: 5,
    briefingTitle: 'Treino de Rolagem (Rodinha / Scroll)',
    briefingText:
      'Gire a RODINHA central do mouse para descer e subir os andares da Torre 64. Encontre e clique nas 5 chaves douradas escondidas!',
    touchpadTip: 'No touchpad: deslize 2 dedos para cima ou para baixo para rolar a torre.',
  },
];

export const DESKTOP_FOLDERS = [
  {
    id: 'imagens',
    name: 'Imagens',
    subtitle: 'Fotos (.jpg / .png)',
    emoji: '🖼️',
    color: 'bg-[#DBEAFE] border-[#2563EB] text-[#1E3A8A]',
  },
  {
    id: 'musicas',
    name: 'Músicas',
    subtitle: 'Áudios (.mp3)',
    emoji: '🎵',
    color: 'bg-[#F3E8FF] border-[#7C3AED] text-[#4C1D95]',
  },
  {
    id: 'documentos',
    name: 'Documentos',
    subtitle: 'Textos (.docx / .pdf)',
    emoji: '📄',
    color: 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]',
  },
  {
    id: 'lixeira',
    name: 'Lixeira',
    subtitle: 'Suspeitos (.exe)',
    emoji: '🗑️',
    color: 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]',
  },
];

export const DESKTOP_FILES = [
  { id: 'f1', name: 'foto_turma.jpg', folderId: 'imagens', emoji: '📸', badge: '.JPG' },
  { id: 'f2', name: 'trilha_n64.mp3', folderId: 'musicas', emoji: '🎧', badge: '.MP3' },
  { id: 'f3', name: 'trabalho_ciencias.docx', folderId: 'documentos', emoji: '📝', badge: '.DOCX' },
  { id: 'f4', name: 'premio_gratis.exe', folderId: 'lixeira', emoji: '👾', badge: '.EXE ⚠️' },
  { id: 'f5', name: 'desenho_castelo.png', folderId: 'imagens', emoji: '🎨', badge: '.PNG' },
  { id: 'f6', name: 'musica_fase1.mp3', folderId: 'musicas', emoji: '🎶', badge: '.MP3' },
  { id: 'f7', name: 'resumo_prova.pdf', folderId: 'documentos', emoji: '📑', badge: '.PDF' },
  { id: 'f8', name: 'virus_trojan.exe', folderId: 'lixeira', emoji: '🦠', badge: '.EXE ⚠️' },
];

export const TOWER_FLOORS_COUNT = 16;
export const TOWER_FLOOR_THEMES = [
  'Terraço das Estrelas',
  'Sala dos Controle 64',
  'Laboratório de Pixels',
  'Biblioteca Digital',
  'Oficina de Hardware',
  'Estúdio de Som 8-Bit',
  'Galeria dos Cartuchos',
  'Sala de Servidores',
  'Corredor Neon',
  'Arquivo Secreto',
  'Sala de Redes Wi-Fi',
  'Depósito de Cabos',
  'Central de Energia',
  'Oficina de Robôs',
  'Garagem dos Karts',
  'Subsolo do Castelo',
];
