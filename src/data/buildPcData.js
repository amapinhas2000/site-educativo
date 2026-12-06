/**
 * Banco de Dados do "Monte seu PC 64" (Jogo Prático de Montagem de Computador)
 */

export const PC_PARTS = [
  {
    id: 'placa-mae',
    name: 'Placa-Mãe',
    shortName: 'Placa-Mãe',
    roleSummary: 'Conecta e integra todas as peças do PC',
    slotClue: 'Base que liga todos os componentes?',
    successExplain: 'A Placa-Mãe é o circuito principal que interliga CPU, RAM, SSD, GPU e energia!',
    wrongHint: 'Dica: A Placa-Mãe é a grande base principal que fica no fundo do gabinete.',
    color: '#0D9488',
    slotBox: { left: '5%', top: '8%', width: '68%', height: '62%' },
    isBaseLayer: true,
  },
  {
    id: 'cpu',
    name: 'Processador (CPU)',
    shortName: 'CPU',
    roleSummary: 'O "cérebro" que executa cálculos e comandos',
    slotClue: 'Onde vai o "cérebro" que faz cálculos?',
    successExplain: 'A CPU encaixa no soquete central e processa bilhões de instruções por segundo!',
    wrongHint: 'Dica: O Processador (CPU) é o chip quadrado que vai no soquete central da placa-mãe.',
    color: '#2563EB',
    slotBox: { left: '25%', top: '16%', width: '20%', height: '24%' },
  },
  {
    id: 'cooler',
    name: 'Cooler (Ventoinha)',
    shortName: 'Cooler',
    roleSummary: 'Resfria a CPU para evitar superaquecimento',
    slotClue: 'Qual peça resfria o processador?',
    successExplain: 'O Cooler dissipa o calor do processador mantendo a temperatura segura!',
    wrongHint: 'Dica: O Cooler fica bem ao lado/topo do processador para resfriar o gabinete.',
    color: '#0284C7',
    slotBox: { left: '8%', top: '16%', width: '15%', height: '24%' },
  },
  {
    id: 'ram',
    name: 'Memória RAM',
    shortName: 'RAM',
    roleSummary: 'Memória temporária rápida para apps abertos',
    slotClue: 'Onde vai a memória temporária rápida?',
    successExplain: 'A Memória RAM encaixa nos slots verticais e acelera os programas abertos!',
    wrongHint: 'Dica: A Memória RAM é o pente comprido e vertical à direita do processador.',
    color: '#00A859',
    slotBox: { left: '49%', top: '14%', width: '19%', height: '30%' },
  },
  {
    id: 'ssd',
    name: 'SSD (Armazenamento)',
    shortName: 'SSD',
    roleSummary: 'Guarda sistema e arquivos em alta velocidade',
    slotClue: 'Onde ficam salvos seus arquivos e o Windows?',
    successExplain: 'O SSD guarda seus arquivos permanentemente e inicia o PC super rápido!',
    wrongHint: 'Dica: O SSD fica na baia de armazenamento à direita do gabinete.',
    color: '#7C3AED',
    slotBox: { left: '76%', top: '14%', width: '19%', height: '28%' },
  },
  {
    id: 'gpu',
    name: 'Placa de Vídeo (GPU)',
    shortName: 'Placa de Vídeo',
    roleSummary: 'Processa gráficos, vídeos e jogos 3D',
    slotClue: 'Qual peça gera os gráficos e jogos 3D?',
    successExplain: 'A Placa de Vídeo (GPU) entra no slot PCIe horizontal para rodar gráficos 3D!',
    wrongHint: 'Dica: A Placa de Vídeo é longa e horizontal, encaixada abaixo da CPU.',
    color: '#E60012',
    slotBox: { left: '12%', top: '47%', width: '54%', height: '20%' },
  },
  {
    id: 'fonte',
    name: 'Fonte de Alimentação',
    shortName: 'Fonte',
    roleSummary: 'Fornece energia elétrica segura às peças',
    slotClue: 'Qual peça leva energia da tomada ao PC?',
    successExplain: 'A Fonte fica na base do gabinete e distribui energia estável para cada peça!',
    wrongHint: 'Dica: A Fonte de Alimentação fica no compartimento inferior esquerdo do gabinete.',
    color: '#D97706',
    slotBox: { left: '6%', top: '74%', width: '38%', height: '20%' },
  },
];

export const BUILD_PC_LEVELS = [
  {
    id: 'pc-1',
    number: 1,
    title: 'Nível 1 — Montagem Guiada',
    subtitle: 'Encaixes com o nome visível e destaque brilhante ao selecionar a peça',
    badge: 'TREINO',
    icon: '🟢',
    mode: 'guided', // mostra nome + pisca o encaixe certo ao selecionar
    timeLimit: null,
    xpBase: 60,
  },
  {
    id: 'pc-2',
    number: 2,
    title: 'Nível 2 — Técnico Júnior',
    subtitle: 'Encaixes mostram apenas pistas sobre a função de cada componente',
    badge: 'DESAFIO',
    icon: '🔧',
    mode: 'clues', // mostra apenas a pista de função
    timeLimit: null,
    xpBase: 85,
  },
  {
    id: 'pc-3',
    number: 3,
    title: 'Nível 3 — Desafio do Técnico',
    subtitle: 'Monte o PC inteiro em 60 segundos com bônus de combo sem errar!',
    badge: 'CRONÔMETRO ⚡',
    icon: '🔥',
    mode: 'timed', // apenas pistas + cronômetro 60s + bônus de combo
    timeLimit: 60,
    xpBase: 115,
  },
];

export function shuffleParts(parts = PC_PARTS) {
  const arr = [...parts];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
