/**
 * Sistema de Conquistas / Troféus 64-bit do Saber64
 */

import { computePlayerStats } from './levelSystem';

const NON_WORLD_KEYS = new Set([
  'digitacao',
  'montepc',
  'detetive',
  'mouse',
  'robologico',
  'hardware',
  'atalhos',
  'kids',
  'sistema',
  'wordlab',
  'paint',
  'interdisciplinar',
  '_classroom',
]);

export function getPlayerAchievements(player) {
  const progress = player?.progress || {};
  const stats = computePlayerStats(player);

  let hasPerfectStage = false;
  let worldsPlayed = 0;
  let informaticaCompleted = 0;

  Object.entries(progress).forEach(([worldId, worldMap]) => {
    if (!worldMap || NON_WORLD_KEYS.has(worldId)) return;
    const stages = Object.values(worldMap);
    const completedInWorld = stages.filter((s) => s?.completed).length;
    if (completedInWorld > 0) worldsPlayed += 1;
    if (worldId === 'informatica') informaticaCompleted = completedInWorld;
    if (stages.some((s) => (s?.bestScore || 0) >= 100)) {
      hasPerfectStage = true;
    }
  });

  const typingCompleted = Object.entries(progress.digitacao || {}).some(
    ([k, v]) => k !== 'bestWpm' && typeof v === 'object' && v?.completed
  );
  const pcCompleted = Object.values(progress.montepc || {}).some((v) => v?.completed);
  const detectiveCompleted = Object.values(progress.detetive || {}).some((v) => v?.completed);
  const mouseCompletedCount = Object.values(progress.mouse || {}).filter((v) => v?.completed).length;
  const robotCompletedCount = Object.values(progress.robologico || {}).filter(
    (v) => v?.completed
  ).length;
  const shortcutsCompleted = Object.values(progress.atalhos || {}).some((v) => v?.completed);
  const wordLabCompleted = Object.values(progress.wordlab || {}).some((v) => v?.completed);
  const paintCompleted = Object.values(progress.paint || {}).some((v) => v?.completed);
  const interCompleted = Object.values(progress.interdisciplinar || {}).some((v) => v?.completed);
  const season2CompletedCount = [6, 7, 8, 9, 10].filter(
    (n) => Boolean(progress.informatica?.[n]?.completed)
  ).length;

  const list = [
    {
      id: 'first-star',
      icon: '⭐',
      title: 'Primeira Estrela',
      desc: 'Concluiu sua primeira fase',
      unlocked: stats.completedStages >= 1,
      color: '#FFD700',
    },
    {
      id: 'perfect-100',
      icon: '💯',
      title: 'Perfeição 64',
      desc: 'Acertou 100% em uma fase de mundo',
      unlocked: hasPerfectStage,
      color: '#00A859',
    },
    {
      id: 'bytes-master',
      icon: '💻',
      title: 'Mestre dos Bytes',
      desc: 'Zerou as 5 fases de Informática',
      unlocked: informaticaCompleted >= 5,
      color: '#0038A8',
    },
    {
      id: 'world-explorer',
      icon: '🌎',
      title: 'Explorador Global',
      desc: 'Venceu fases em 3+ mundos',
      unlocked: worldsPlayed >= 3,
      color: '#7C3AED',
    },
    {
      id: 'xp-legend',
      icon: '⚡',
      title: 'Lenda do XP',
      desc: 'Ultrapassou 500 XP acumulados',
      unlocked: (player?.xp || 0) >= 500,
      color: '#E60012',
    },
    {
      id: 'star-collector',
      icon: '👑',
      title: 'Colecionador 64',
      desc: 'Conquistou 15+ estrelas totais',
      unlocked: stats.totalStars >= 15,
      color: '#EA580C',
    },
    {
      id: 'typing-flash',
      icon: '⌨️',
      title: 'Dedos Relâmpago',
      desc: 'Concluiu um desafio no Turbo Teclas 64',
      unlocked: typingCompleted,
      color: '#2563EB',
    },
    {
      id: 'pc-tech',
      icon: '🖥️',
      title: 'Técnico 64',
      desc: 'Montou um PC completo no Monte seu PC',
      unlocked: pcCompleted,
      color: '#059669',
    },
    {
      id: 'scam-shield',
      icon: '🛡️',
      title: 'Escudo Digital',
      desc: 'Concluiu um nível no Detetive de Golpes',
      unlocked: detectiveCompleted,
      color: '#DC2626',
    },
    {
      id: 'mouse-master',
      icon: '🖱️',
      title: 'Mestre do Mouse',
      desc: 'Concluiu 3+ fases na Academia do Mouse',
      unlocked: mouseCompletedCount >= 3,
      color: '#0284C7',
    },
    {
      id: 'robot-coder',
      icon: '🤖',
      title: 'Programador 64',
      desc: 'Concluiu 3+ fases no Robô Lógico',
      unlocked: robotCompletedCount >= 3,
      color: '#7C3AED',
    },
    {
      id: 'shortcuts-master',
      icon: '⚡',
      title: 'Mestre dos Atalhos',
      desc: 'Concluiu um nível no Laboratório de Atalhos 64',
      unlocked: shortcutsCompleted,
      color: '#D97706',
    },
    {
      id: 'word-writer',
      icon: '📄',
      title: 'Escritor 64',
      desc: 'Concluiu um nível de formatação no Mini Word 64',
      unlocked: wordLabCompleted,
      color: '#1D4ED8',
    },
    {
      id: 'digital-artist',
      icon: '🎨',
      title: 'Artista Digital 64',
      desc: 'Concluiu um desafio criativo no Estúdio Paint 64',
      unlocked: paintCompleted,
      color: '#DB2777',
    },
    {
      id: 'season2-legend',
      icon: '🚀',
      title: 'Lenda da Temporada 2',
      desc: 'Zerou todas as Fases 6 a 10 do Mundo dos Bytes',
      unlocked: season2CompletedCount >= 5,
      color: '#7C3AED',
    },
    {
      id: 'interdisciplinary-explorer',
      icon: '🧭',
      title: 'Explorador Completo 64',
      desc: 'Concluiu uma trilha prática nas Missões 3 em 1',
      unlocked: interCompleted,
      color: '#EA580C',
    },
  ];

  return {
    list,
    unlockedCount: list.filter((a) => a.unlocked).length,
    totalCount: list.length,
  };
}
