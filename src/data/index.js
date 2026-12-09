import { informaticaStages } from './informaticaData';
import { geografiaStages } from './geografiaData';
import { cienciasStages } from './cienciasData';
import { generateMathStage } from './matematicaData';
import { portuguesStages } from './portuguesData';
import { WORLDS } from './worldsMeta';

export { WORLDS, getWorldById } from './worldsMeta';
export { HABITATS_META } from './cienciasData';

/**
 * Retorna a lista de desafios jogáveis para qualquer Mundo e Fase (1 a 5)
 */
export function getStageQuestions(worldId, stageNumber) {
  if (worldId === 'relampago') {
    return generateLightningChallenge(5);
  }
  switch (worldId) {
    case 'informatica':
      return informaticaStages[stageNumber] || informaticaStages[1];
    case 'geografia':
      return geografiaStages[stageNumber] || geografiaStages[1];
    case 'ciencias':
      return cienciasStages[stageNumber] || cienciasStages[1];
    case 'matematica':
      return generateMathStage(stageNumber);
    case 'portugues':
      return portuguesStages[stageNumber] || portuguesStages[1];
    default:
      return informaticaStages[1];
  }
}

/**
 * Desafio Relâmpago (5 perguntas misturadas de todos os mundos valendo 2x XP!)
 */
export function generateLightningChallenge(count = 5) {
  const pool = [];
  WORLDS.forEach((w) => {
    for (let s = 1; s <= w.stages.length; s += 1) {
      const qs = getStageQuestions(w.id, s);
      qs.forEach((q) => {
        pool.push({
          ...q,
          id: `flash-${w.id}-${q.id}-${Math.random().toString(36).slice(2, 5)}`,
          badge: `⚡ 2x XP • ${w.subject.toUpperCase()}`,
          timeLimit: 18,
        });
      });
    }
  });

  // Embaralhar
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export const LIGHTNING_WORLD_META = {
  id: 'relampago',
  name: 'Desafio Relâmpago 2x',
  subject: 'Todos os Mundos',
  emoji: '⚡',
  color: '#E60012',
  gradient: 'from-[#E60012] via-[#EA580C] to-[#FFD700]',
  stages: [
    {
      number: 1,
      title: 'Missão Relâmpago 2x XP',
      subtitle: '5 perguntas misturadas de todos os mundos — 18s cada!',
      icon: '⚡',
      isBoss: true,
      timeLimit: 18,
      xpPerCorrect: 40,
    },
  ],
};
