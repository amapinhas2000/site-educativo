/**
 * Sistema de Conquistas / Troféus 64-bit do Saber64
 */

import { computePlayerStats } from './levelSystem';

export function getPlayerAchievements(player) {
  const progress = player?.progress || {};
  const stats = computePlayerStats(player);

  let hasPerfectStage = false;
  let worldsPlayed = 0;
  let informaticaCompleted = 0;

  Object.entries(progress).forEach(([worldId, worldMap]) => {
    if (!worldMap) return;
    const stages = Object.values(worldMap);
    const completedInWorld = stages.filter((s) => s?.completed).length;
    if (completedInWorld > 0) worldsPlayed += 1;
    if (worldId === 'informatica') informaticaCompleted = completedInWorld;
    if (stages.some((s) => (s?.bestScore || 0) >= 100)) {
      hasPerfectStage = true;
    }
  });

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
      desc: 'Acertou 100% em uma fase',
      unlocked: hasPerfectStage,
      color: '#00A859',
    },
    {
      id: 'bytes-master',
      icon: '💻',
      title: 'Mestre dos Bytes',
      desc: 'Zerou as 4 fases de Informática',
      unlocked: informaticaCompleted >= 4,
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
  ];

  return {
    list,
    unlockedCount: list.filter((a) => a.unlocked).length,
    totalCount: list.length,
  };
}
