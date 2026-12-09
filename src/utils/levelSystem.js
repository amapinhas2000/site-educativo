/**
 * Sistema de Níveis, Títulos, Combos e Estrelas do Saber64
 */

import { WORLDS } from '../data/worldsMeta';

export const TOTAL_WORLD_STAGES = WORLDS.reduce((sum, w) => sum + w.stages.length, 0);

export const LEVELS = [
  { level: 1, minXp: 0, title: 'Novato 64', color: '#00A859' },
  { level: 2, minXp: 180, title: 'Caçador de Moedas', color: '#2563EB' },
  { level: 3, minXp: 420, title: 'Explorador de Bytes', color: '#0038A8' },
  { level: 4, minXp: 750, title: 'Piloto Poligonal', color: '#7C3AED' },
  { level: 5, minXp: 1180, title: 'Guardião do Cartucho', color: '#EA580C' },
  { level: 6, minXp: 1700, title: 'Campeão Arcade', color: '#E60012' },
  { level: 7, minXp: 2350, title: 'Lenda do Controle', color: '#D97706' },
  { level: 8, minXp: 3100, title: 'Mestre dos Mundos', color: '#FFD700' },
];

export function getLevelInfo(totalXp = 0) {
  let current = LEVELS[0];
  let next = LEVELS[1] || null;

  for (let i = 0; i < LEVELS.length; i += 1) {
    if (totalXp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }

  if (!next) {
    return {
      ...current,
      currentXp: totalXp,
      xpIntoLevel: totalXp - current.minXp,
      xpForNextLevel: 0,
      progressPercent: 100,
      isMaxLevel: true,
    };
  }

  const span = next.minXp - current.minXp;
  const into = totalXp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((into / span) * 100)));

  return {
    ...current,
    currentXp: totalXp,
    nextLevel: next.level,
    nextTitle: next.title,
    nextMinXp: next.minXp,
    xpIntoLevel: into,
    xpForNextLevel: span,
    progressPercent,
    isMaxLevel: false,
  };
}

export function getComboMultiplier(streak) {
  if (streak >= 5) return 3.0;
  if (streak === 4) return 2.5;
  if (streak === 3) return 2.0;
  if (streak === 2) return 1.5;
  return 1.0;
}

/**
 * Calcula aprovação (mínimo 70%, ex: 6 de 8) e estrelas (1 a 3) com base na taxa de acerto
 */
export function evaluateStagePerformance(correctCount, totalCount) {
  const ratio = totalCount > 0 ? correctCount / totalCount : 0;
  const percent = Math.round(ratio * 100);

  if (percent < 70) {
    return { passed: false, stars: 0, percent, completionBonusXp: 0 };
  }
  if (percent >= 90) {
    return { passed: true, stars: 3, percent, completionBonusXp: 90 };
  }
  if (percent >= 80) {
    return { passed: true, stars: 2, percent, completionBonusXp: 60 };
  }
  return { passed: true, stars: 1, percent, completionBonusXp: 35 };
}

export function computePlayerStats(player) {
  const progress = player?.progress || {};
  let totalStars = 0;
  let completedStages = 0;

  Object.entries(progress).forEach(([worldKey, worldMap]) => {
    if (
      !worldMap ||
      worldKey === 'digitacao' ||
      worldKey === 'montepc' ||
      worldKey === 'detetive' ||
      worldKey === 'mouse' ||
      worldKey === 'robologico' ||
      worldKey === 'hardware' ||
      worldKey === 'atalhos' ||
      worldKey === 'kids' ||
      worldKey === 'sistema' ||
      worldKey === 'wordlab' ||
      worldKey === 'paint' ||
      worldKey === 'interdisciplinar' ||
      worldKey === '_classroom'
    ) {
      return;
    }
    Object.values(worldMap).forEach((stageData) => {
      if (stageData?.completed) {
        completedStages += 1;
        totalStars += stageData.stars || 0;
      }
    });
  });

  return {
    totalStars,
    completedStages,
    levelInfo: getLevelInfo(player?.xp || 0),
  };
}
