import { informaticaStages } from './informaticaData';
import { geografiaStages } from './geografiaData';
import { cienciasStages } from './cienciasData';
import { generateMathStage } from './matematicaData';
import { portuguesStages } from './portuguesData';

export { WORLDS, getWorldById } from './worldsMeta';
export { HABITATS_META } from './cienciasData';

/**
 * Retorna a lista de desafios jogáveis para qualquer Mundo e Fase (1 a 4)
 */
export function getStageQuestions(worldId, stageNumber) {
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
