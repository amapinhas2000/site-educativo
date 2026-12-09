import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  StepForward,
  Undo2,
  Trash2,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Lightbulb,
  Bug,
  CheckCircle2,
  Repeat,
  Bot,
  Gamepad2,
  Puzzle,
} from 'lucide-react';
import {
  DIRECTION_VECTORS,
  ROBOT_TIPS,
  LOGIC_ROBOT_LEVELS,
  compileProgram,
  getIdealDirectMoves,
} from '../../data/logicRobotLevels';
import { ConfettiBurst, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

const COMMAND_META = {
  forward: {
    label: 'Avançar',
    short: '⬆️ Avançar',
    icon: '⬆️',
    chipClass: 'bg-[#2563EB] text-white border-[#0C1530]',
  },
  right: {
    label: 'Virar Direita',
    short: '↪️ Direita',
    icon: '↪️',
    chipClass: 'bg-[#F59E0B] text-[#0C1530] border-[#0C1530]',
  },
  left: {
    label: 'Virar Esquerda',
    short: '↩️ Esquerda',
    icon: '↩️',
    chipClass: 'bg-[#0EA5E9] text-white border-[#0C1530]',
  },
  repeat2: {
    label: 'Repetir 2x',
    short: '🔁 Repetir 2x',
    icon: '🔁',
    chipClass: 'bg-[#7C3AED] text-white border-[#0C1530]',
  },
  repeat3: {
    label: 'Repetir 3x',
    short: '🔁 Repetir 3x',
    icon: '🔁',
    chipClass: 'bg-[#9333EA] text-white border-[#0C1530]',
  },
};

/**
 * Robô retrô N64 em SVG com seta direcional clara apontando para cima (rotacionado conforme dir)
 */
function RobotSpriteSVG({ dir = 1, crashed = false, size = 44 }) {
  const deg = DIRECTION_VECTORS[dir]?.deg || 0;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      style={{
        transform: `rotate(${deg}deg)`,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="drop-shadow-[0_3px_0_rgba(12,21,48,0.85)]"
      aria-label={`Robô olhando para ${DIRECTION_VECTORS[dir]?.label}`}
    >
      {/* Seta amarela bem visível na frente do robô */}
      <path
        d="M32 3 L43 16 H36 V21 H28 V16 H21 L32 3 Z"
        fill={crashed ? '#EF4444' : '#FFD700'}
        stroke="#0C1530"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Corpo do robô */}
      <rect
        x="15"
        y="21"
        width="34"
        height="32"
        rx="9"
        fill={crashed ? '#FCA5A5' : '#38BDF8'}
        stroke="#0C1530"
        strokeWidth="3.5"
      />
      {/* Visor */}
      <rect
        x="21"
        y="28"
        width="22"
        height="12"
        rx="4"
        fill="#0C1530"
      />
      {/* Olhos */}
      <circle cx="27" cy="34" r="3" fill={crashed ? '#EF4444' : '#22E584'} />
      <circle cx="37" cy="34" r="3" fill={crashed ? '#EF4444' : '#22E584'} />
      {/* Detalhe frontal */}
      <rect x="26" y="44" width="12" height="4" rx="2" fill="#FFD700" />
    </svg>
  );
}

/**
 * Parede retrô N64 em SVG
 */
function WallBlockSVG() {
  return (
    <svg viewBox="0 0 48 48" className="w-full h-full p-0.5" aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="7"
        fill="#475569"
        stroke="#0C1530"
        strokeWidth="3.5"
      />
      <line x1="5" y1="18" x2="43" y2="18" stroke="#0C1530" strokeWidth="2.5" />
      <line x1="5" y1="32" x2="43" y2="32" stroke="#0C1530" strokeWidth="2.5" />
      <line x1="24" y1="5" x2="24" y2="18" stroke="#0C1530" strokeWidth="2.5" />
      <line x1="15" y1="18" x2="15" y2="32" stroke="#0C1530" strokeWidth="2.5" />
      <line x1="33" y1="18" x2="33" y2="32" stroke="#0C1530" strokeWidth="2.5" />
      <line x1="24" y1="32" x2="24" y2="43" stroke="#0C1530" strokeWidth="2.5" />
    </svg>
  );
}

/**
 * Vírus/Perigo retrô em SVG
 */
function HazardVirusSVG() {
  return (
    <svg viewBox="0 0 48 48" className="w-4/5 h-4/5" aria-hidden="true">
      <circle cx="24" cy="24" r="14" fill="#9333EA" stroke="#0C1530" strokeWidth="3.5" />
      <line x1="24" y1="3" x2="24" y2="10" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="24" y1="38" x2="24" y2="45" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="3" y1="24" x2="10" y2="24" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="38" y1="24" x2="45" y2="24" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="19" cy="22" r="2.6" fill="#FFD700" />
      <circle cx="29" cy="22" r="2.6" fill="#FFD700" />
      <path d="M18 30 Q24 26 30 30" stroke="#FFD700" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function LogicRobotView({ currentPlayer, onSaveRobotResult, onExit }) {
  const [mode, setMode] = useState('hub'); // 'hub' | 'playing'
  const [controlMode, setControlMode] = useState('direct'); // 'direct' | 'blocks'
  const [levelId, setLevelId] = useState('robo-1');

  // Fila de blocos programados pelo aluno
  const [blocks, setBlocks] = useState([]);
  // Estado visual do robô no tabuleiro
  const [robot, setRobot] = useState({ r: 2, c: 0, dir: 1 });
  const [visitedCells, setVisitedCells] = useState(['2-0']);
  const [execState, setExecState] = useState('idle'); // 'idle' | 'running' | 'stepping' | 'won' | 'bug'
  const [activeBlockIndex, setActiveBlockIndex] = useState(null);
  const [activeRepeatIndex, setActiveRepeatIndex] = useState(null);
  const [bugBlockIndex, setBugBlockIndex] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [winSummary, setWinSummary] = useState(null);

  // Estado específico do Modo Controle Direto (Setinhas)
  const [directMoves, setDirectMoves] = useState(0);
  const [activeKeyDir, setActiveKeyDir] = useState(null);
  const [boardShake, setBoardShake] = useState(false);
  const [virusResetting, setVirusResetting] = useState(false);

  // Estado interno para execução passo a passo
  const [stepCursor, setStepCursor] = useState(0);
  const [compiledSteps, setCompiledSteps] = useState([]);

  const timerRef = useRef(null);
  const virusTimerRef = useRef(null);
  const keyFlashTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);
  const directStateRef = useRef({});

  const robotProgress = currentPlayer?.progress?.robologico || {};
  const totalStarsEarned = LOGIC_ROBOT_LEVELS.reduce(
    (acc, lvl) => acc + (robotProgress[lvl.id]?.stars || 0),
    0
  );

  const currentLevel =
    LOGIC_ROBOT_LEVELS.find((l) => l.id === levelId) || LOGIC_ROBOT_LEVELS[0];
  const idealDirectMoves = getIdealDirectMoves(currentLevel);

  const clearRunTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (virusTimerRef.current) {
      clearTimeout(virusTimerRef.current);
      virusTimerRef.current = null;
    }
    if (keyFlashTimerRef.current) {
      clearTimeout(keyFlashTimerRef.current);
      keyFlashTimerRef.current = null;
    }
    if (shakeTimerRef.current) {
      clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearRunTimer();
  }, []);

  const resetRobotToStart = (lvl = currentLevel) => {
    clearRunTimer();
    setRobot({ ...lvl.start });
    setVisitedCells([`${lvl.start.r}-${lvl.start.c}`]);
    setExecState('idle');
    setActiveBlockIndex(null);
    setActiveRepeatIndex(null);
    setBugBlockIndex(null);
    setStepCursor(0);
    setCompiledSteps([]);
    setWinSummary(null);
    setStatusMessage('');
    setDirectMoves(0);
    setActiveKeyDir(null);
    setBoardShake(false);
    setVirusResetting(false);
  };

  const switchControlMode = (nextMode) => {
    if (nextMode === controlMode) return;
    soundEngine.playTab();
    setControlMode(nextMode);
    if (mode === 'playing') {
      resetRobotToStart();
    }
  };

  const openLevel = (id) => {
    const lvl = LOGIC_ROBOT_LEVELS.find((l) => l.id === id) || LOGIC_ROBOT_LEVELS[0];
    soundEngine.playClick();
    setLevelId(lvl.id);
    setBlocks([]);
    setShowHint(false);
    resetRobotToStart(lvl);
    setMode('playing');
  };

  const addBlock = (type) => {
    if (execState === 'running') return;
    if (execState !== 'idle') {
      resetRobotToStart();
    }
    if (blocks.length >= 24) {
      soundEngine.playWrong();
      setStatusMessage('Limite máximo de 24 blocos atingido! Tente simplificar o algoritmo.');
      return;
    }
    soundEngine.playClick();
    setBlocks((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, type }]);
  };

  const removeBlockAt = (index) => {
    if (execState === 'running') return;
    if (execState !== 'idle') resetRobotToStart();
    soundEngine.playClick();
    setBlocks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUndo = () => {
    if (execState === 'running' || blocks.length === 0) return;
    if (execState !== 'idle') resetRobotToStart();
    soundEngine.playClick();
    setBlocks((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (execState === 'running') return;
    soundEngine.playClick();
    setBlocks([]);
    resetRobotToStart();
  };

  /**
   * Executa 1 passo a partir de `pos` e retorna o novo estado + resultado ('ok' | 'won' | 'bug')
   */
  const simulateOneStep = (pos, step, lvl) => {
    if (step.action === 'right') {
      return {
        nextPos: { ...pos, dir: (pos.dir + 1) % 4 },
        outcome: 'ok',
        message: '↪️ Virou à direita!',
      };
    }
    if (step.action === 'left') {
      return {
        nextPos: { ...pos, dir: (pos.dir + 3) % 4 },
        outcome: 'ok',
        message: '↩️ Virou à esquerda!',
      };
    }

    // Avançar
    const vec = DIRECTION_VECTORS[pos.dir];
    const nr = pos.r + vec.dr;
    const nc = pos.c + vec.dc;

    if (nr < 0 || nr >= lvl.gridSize || nc < 0 || nc >= lvl.gridSize) {
      return {
        nextPos: pos,
        outcome: 'bug',
        message: `🐞 BUG no bloco #${step.sourceBlockIndex + 1}: o robô saiu da borda do tabuleiro!`,
      };
    }

    const hitWall = lvl.walls.some((w) => w.r === nr && w.c === nc);
    if (hitWall) {
      return {
        nextPos: pos,
        outcome: 'bug',
        message: `🐞 BUG no bloco #${step.sourceBlockIndex + 1}: o robô bateu na parede!`,
      };
    }

    const hitVirus = lvl.viruses.some((v) => v.r === nr && v.c === nc);
    if (hitVirus) {
      return {
        nextPos: { r: nr, c: nc, dir: pos.dir },
        outcome: 'bug',
        message: `🐞 BUG no bloco #${step.sourceBlockIndex + 1}: o robô encostou no vírus roxo!`,
      };
    }

    const reachedGoal = lvl.goal.r === nr && lvl.goal.c === nc;
    return {
      nextPos: { r: nr, c: nc, dir: pos.dir },
      outcome: reachedGoal ? 'won' : 'ok',
      message: reachedGoal ? '⭐ ESTRELA 64 ALCANÇADA!' : '⬆️ Avançou 1 casa!',
    };
  };

  const handleVictory = (blocksUsed) => {
    const isOptimal = blocksUsed <= currentLevel.idealBlocks;
    const stars = isOptimal ? 3 : 2;
    const xpEarned = currentLevel.xpBase + (isOptimal ? 35 : 10);

    soundEngine.playVictory();
    setExecState('won');
    setActiveBlockIndex(null);
    setActiveRepeatIndex(null);
    setStatusMessage(
      isOptimal
        ? `🏆 PERFEITO! Você resolveu com ${blocksUsed} blocos (3 estrelas)!`
        : `🎉 Muito bem! Chegou à Estrela com ${blocksUsed} blocos! Tente usar até ${currentLevel.idealBlocks} blocos para ganhar 3 estrelas.`
    );

    const summary = {
      levelId: currentLevel.id,
      blocksUsed,
      idealBlocks: currentLevel.idealBlocks,
      stars,
      xpEarned,
      passed: true,
    };
    setWinSummary(summary);
    onSaveRobotResult?.(summary);
  };

  const handleRunAll = () => {
    if (execState === 'running') return;
    if (blocks.length === 0) {
      soundEngine.playWrong();
      setStatusMessage('Adicione pelo menos um bloco no editor antes de executar!');
      return;
    }

    const compiled = compileProgram(blocks);
    if (!compiled.ok) {
      soundEngine.playWrong();
      setExecState('bug');
      setBugBlockIndex(compiled.errorBlockIndex);
      setStatusMessage(`🐞 ${compiled.errorMessage}`);
      return;
    }

    clearRunTimer();
    const startPos = { ...currentLevel.start };
    setRobot(startPos);
    setVisitedCells([`${startPos.r}-${startPos.c}`]);
    setExecState('running');
    setBugBlockIndex(null);
    setWinSummary(null);

    let currentPos = startPos;
    const steps = compiled.steps;

    const runStepAt = (idx) => {
      if (idx >= steps.length) {
        soundEngine.playWrong();
        setExecState('bug');
        setActiveBlockIndex(null);
        setActiveRepeatIndex(null);
        setStatusMessage(
          '🤔 O algoritmo terminou antes da Estrela 64! Adicione mais blocos ou ajuste as curvas.'
        );
        return;
      }

      const step = steps[idx];
      setActiveBlockIndex(step.sourceBlockIndex);
      setActiveRepeatIndex(step.repeatBlockIndex);

      const res = simulateOneStep(currentPos, step, currentLevel);
      currentPos = res.nextPos;
      setRobot(currentPos);
      setVisitedCells((prev) => {
        const key = `${currentPos.r}-${currentPos.c}`;
        return prev.includes(key) ? prev : [...prev, key];
      });
      setStatusMessage(res.message);

      if (res.outcome === 'bug') {
        soundEngine.playWrong();
        setExecState('bug');
        setBugBlockIndex(step.sourceBlockIndex);
        return;
      }

      if (res.outcome === 'won') {
        handleVictory(blocks.length);
        return;
      }

      soundEngine.playClick();
      timerRef.current = setTimeout(() => {
        runStepAt(idx + 1);
      }, 400);
    };

    timerRef.current = setTimeout(() => {
      runStepAt(0);
    }, 180);
  };

  const handleStepByStep = () => {
    if (execState === 'running') return;
    if (blocks.length === 0) {
      soundEngine.playWrong();
      setStatusMessage('Adicione blocos no editor para testar Passo a Passo!');
      return;
    }

    let stepsToUse = compiledSteps;
    let cursor = stepCursor;
    let pos = robot;

    if (execState !== 'stepping') {
      const compiled = compileProgram(blocks);
      if (!compiled.ok) {
        soundEngine.playWrong();
        setExecState('bug');
        setBugBlockIndex(compiled.errorBlockIndex);
        setStatusMessage(`🐞 ${compiled.errorMessage}`);
        return;
      }
      stepsToUse = compiled.steps;
      cursor = 0;
      pos = { ...currentLevel.start };
      setCompiledSteps(stepsToUse);
      setRobot(pos);
      setVisitedCells([`${pos.r}-${pos.c}`]);
      setBugBlockIndex(null);
      setWinSummary(null);
      setExecState('stepping');
    }

    if (cursor >= stepsToUse.length) {
      soundEngine.playWrong();
      setExecState('bug');
      setActiveBlockIndex(null);
      setActiveRepeatIndex(null);
      setStatusMessage('Fim dos passos — o robô ainda não chegou na Estrela 64!');
      return;
    }

    const step = stepsToUse[cursor];
    setActiveBlockIndex(step.sourceBlockIndex);
    setActiveRepeatIndex(step.repeatBlockIndex);

    const res = simulateOneStep(pos, step, currentLevel);
    setRobot(res.nextPos);
    setVisitedCells((prev) => {
      const key = `${res.nextPos.r}-${res.nextPos.c}`;
      return prev.includes(key) ? prev : [...prev, key];
    });
    setStatusMessage(`Passo ${cursor + 1}/${stepsToUse.length}: ${res.message}`);

    if (res.outcome === 'bug') {
      soundEngine.playWrong();
      setExecState('bug');
      setBugBlockIndex(step.sourceBlockIndex);
      return;
    }

    if (res.outcome === 'won') {
      handleVictory(blocks.length);
      return;
    }

    soundEngine.playClick();
    setStepCursor(cursor + 1);
  };

  // =========================================================
  // MODO CONTROLE DIRETO (SETINHAS / WASD EM TEMPO REAL)
  // =========================================================
  const triggerBoardShake = () => {
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    setBoardShake(true);
    shakeTimerRef.current = setTimeout(() => setBoardShake(false), 320);
  };

  const handleDirectVictory = (movesUsed, lvl, idealMoves) => {
    const isOptimal = movesUsed <= idealMoves;
    const stars = isOptimal ? 3 : 2;
    const xpEarned = lvl.xpBase + (isOptimal ? 35 : 10);

    soundEngine.playVictory();
    setExecState('won');
    setStatusMessage(
      isOptimal
        ? `🏆 PERFEITO! Você chegou à Estrela 64 em ${movesUsed} movimentos (3 estrelas)!`
        : `🎉 Muito bem! Chegou à Estrela em ${movesUsed} movimentos! Tente fazer em até ${idealMoves} para 3 estrelas.`
    );

    const summary = {
      levelId: lvl.id,
      blocksUsed: movesUsed,
      idealBlocks: idealMoves,
      stars,
      xpEarned,
      passed: true,
      modeUsed: 'direct',
    };
    setWinSummary(summary);
    onSaveRobotResult?.(summary);
  };

  const handleDirectMove = (dir) => {
    const s = directStateRef.current;
    if (s.execState === 'won' || s.virusResetting) return;

    if (keyFlashTimerRef.current) clearTimeout(keyFlashTimerRef.current);
    setActiveKeyDir(dir);
    keyFlashTimerRef.current = setTimeout(() => setActiveKeyDir(null), 180);

    const lvl = s.currentLevel;
    const vec = DIRECTION_VECTORS[dir];
    const nr = s.robot.r + vec.dr;
    const nc = s.robot.c + vec.dc;

    const outOfBounds = nr < 0 || nr >= lvl.gridSize || nc < 0 || nc >= lvl.gridSize;
    const hitWall = !outOfBounds && lvl.walls.some((w) => w.r === nr && w.c === nc);

    if (outOfBounds || hitWall) {
      setRobot((prev) => ({ ...prev, dir }));
      soundEngine.playWrong();
      triggerBoardShake();
      setStatusMessage(
        outOfBounds
          ? '🚧 Ops! Fim do tabuleiro! Tente outra direção.'
          : '🧱 Ops! Parede! Tente contornar por outro caminho.'
      );
      return;
    }

    const hitVirus = lvl.viruses.some((v) => v.r === nr && v.c === nc);
    if (hitVirus) {
      setRobot({ r: nr, c: nc, dir });
      setExecState('bug');
      setVirusResetting(true);
      soundEngine.playWrong();
      triggerBoardShake();
      setStatusMessage('👾 Cuidado com o vírus! Voltando ao início para tentar de novo...');

      if (virusTimerRef.current) clearTimeout(virusTimerRef.current);
      virusTimerRef.current = setTimeout(() => {
        setRobot({ ...lvl.start });
        setVisitedCells([`${lvl.start.r}-${lvl.start.c}`]);
        setDirectMoves(0);
        setExecState('idle');
        setVirusResetting(false);
        setStatusMessage('🤖 Robô pronto no início! Use as setinhas para desviar do vírus.');
      }, 650);
      return;
    }

    const nextMoves = s.directMoves + 1;
    const nextPos = { r: nr, c: nc, dir };
    setRobot(nextPos);
    setDirectMoves(nextMoves);
    setExecState('idle');
    setVisitedCells((prev) => {
      const key = `${nr}-${nc}`;
      return prev.includes(key) ? prev : [...prev, key];
    });

    const reachedGoal = lvl.goal.r === nr && lvl.goal.c === nc;
    if (reachedGoal) {
      handleDirectVictory(nextMoves, lvl, s.idealDirectMoves);
      return;
    }

    soundEngine.playClick();
    setStatusMessage(`🤖 Moveu para ${vec.label} (${nextMoves} ${nextMoves === 1 ? 'movimento' : 'movimentos'})`);
  };

  useEffect(() => {
    directStateRef.current = {
      robot,
      execState,
      virusResetting,
      directMoves,
      currentLevel,
      idealDirectMoves,
    };
  }, [robot, execState, virusResetting, directMoves, currentLevel, idealDirectMoves]);

  useEffect(() => {
    if (mode !== 'playing' || controlMode !== 'direct') return undefined;

    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      const key = e.key;
      if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
        e.preventDefault();
      }

      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        handleDirectMove(0);
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        handleDirectMove(1);
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        handleDirectMove(2);
      } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        handleDirectMove(3);
      } else if (key === 'Enter' && directStateRef.current.execState === 'won') {
        const curLvl = directStateRef.current.currentLevel;
        const nxt = LOGIC_ROBOT_LEVELS.find((l) => l.number === curLvl.number + 1);
        if (nxt) {
          e.preventDefault();
          openLevel(nxt.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, controlMode]);

  const renderModeSwitcher = (compact = false) => (
    <div
      className={`flex flex-wrap items-center justify-center gap-2 ${
        compact ? '' : 'panel-n64 bg-[#0C1530] p-2.5'
      }`}
    >
      <button
        type="button"
        onClick={() => switchControlMode('direct')}
        className={`btn-n64 ${
          compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs sm:text-sm'
        } font-arcade ${
          controlMode === 'direct'
            ? 'btn-n64-green ring-3 ring-[#FFD700]'
            : 'btn-n64-white opacity-90'
        }`}
      >
        <Gamepad2 className="w-4 h-4 shrink-0" />
        <span>🎮 CONTROLE DIRETO (SETINHAS)</span>
        {!compact && (
          <span className="px-1.5 py-0.5 rounded bg-[#FFD700] text-[#0C1530] text-[9px] font-black">
            INICIANTES
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => switchControlMode('blocks')}
        className={`btn-n64 ${
          compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs sm:text-sm'
        } font-arcade ${
          controlMode === 'blocks'
            ? 'btn-n64-purple ring-3 ring-[#FFD700]'
            : 'btn-n64-white opacity-90'
        }`}
      >
        <Puzzle className="w-4 h-4 shrink-0" />
        <span>🧩 MODO PROGRAMAÇÃO (BLOCOS)</span>
      </button>
    </div>
  );

  // =========================================================
  // TELA 1: HUB DO ROBÔ LÓGICO 64 (DICAS + 8 FASES)
  // =========================================================
  if (mode === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-8 space-y-4">
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#1E3A8A] to-[#0C1530] text-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#0C1530] border-3 border-[#FFD700] flex items-center justify-center">
                <RobotSpriteSVG dir={1} size={46} />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  LÓGICA DE PROGRAMAÇÃO EM BLOCOS
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  ROBÔ LÓGICO 64
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Guie o robô até a Estrela 64 com as setinhas do teclado ou programando blocos de comandos!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/24
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  onExit?.();
                }}
                className="btn-n64 btn-n64-white px-3 py-1.5 text-xs font-arcade"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                MUNDOS
              </button>
            </div>
          </div>
        </div>

        {/* Seletor dos 2 Modos de Controle */}
        {renderModeSwitcher(false)}

        {/* Cartão de Dicas — O que é um Algoritmo (Estilo Terminal Retrô Escuro) */}
        <div className="terminal-tips-box p-4">
          <div className="flex items-center gap-2 mb-3">
            <Bot className="w-5 h-5 text-[#38BDF8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              MANUAL DO PROGRAMADOR — DICAS ANTES DA FASE 1
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {ROBOT_TIPS.map((tip) => (
              <div
                key={tip.title}
                className="terminal-tip-item p-3"
              >
                <div className="text-xl leading-none mb-1.5">{tip.emoji}</div>
                <h3 className="font-extrabold text-xs sm:text-sm text-[#38BDF8]">
                  {tip.title}
                </h3>
                <p className="text-xs font-semibold text-slate-300 mt-1 leading-relaxed">
                  {tip.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Grade das 8 Fases Progressivas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LOGIC_ROBOT_LEVELS.map((lvl) => {
            const saved = robotProgress[lvl.id] || {};
            const stars = saved.stars || 0;
            const completed = Boolean(saved.completed);

            return (
              <div
                key={lvl.id}
                className="panel-n64 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`p-3 border-b-4 border-[#0C1530] text-white ${
                      lvl.allowRepeat
                        ? 'bg-gradient-to-r from-[#7C3AED] to-[#0038A8]'
                        : 'bg-gradient-to-r from-[#00A859] to-[#0F766E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="px-2 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                        {lvl.gridSize}×{lvl.gridSize} {lvl.allowRepeat ? '• 🔁 REPETIR' : ''}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((i) => (
                          <PowerStar key={i} size={15} filled={i < stars} />
                        ))}
                      </div>
                    </div>
                    <h3 className="font-arcade text-xs sm:text-sm leading-snug text-n64-sm-shadow">
                      {lvl.title}
                    </h3>
                  </div>

                  <div className="p-3 space-y-2">
                    <p className="text-xs font-bold text-slate-700 leading-snug">
                      {lvl.subtitle}
                    </p>
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-black">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700">
                        🎯 Meta 3★:{' '}
                        {controlMode === 'direct'
                          ? `≤ ${getIdealDirectMoves(lvl)} mov.`
                          : `≤ ${lvl.idealBlocks} blocos`}
                      </span>
                      {completed && (
                        <span className="px-2 py-0.5 rounded bg-[#DCFCE7] border border-[#16A34A] text-[#14532D]">
                          ✅ Feita
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-3 pt-0">
                  <button
                    type="button"
                    onClick={() => openLevel(lvl.id)}
                    className="btn-n64 btn-n64-yellow w-full py-2 text-xs font-arcade justify-center"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    JOGAR FASE {lvl.number}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 2: TABULEIRO + EDITOR DE ALGORITMO
  // =========================================================
  const nextLevel = LOGIC_ROBOT_LEVELS.find(
    (l) => l.number === currentLevel.number + 1
  );

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-8 space-y-3">
      <ConfettiBurst active={execState === 'won'} />
      {/* Barra superior da fase */}
      <div className="panel-n64 bg-[#0C1530] text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              clearRunTimer();
              soundEngine.playTab();
              setMode('hub');
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            FASES
          </button>
          <div>
            <div className="font-arcade text-xs sm:text-sm text-[#FFD700] leading-tight">
              {currentLevel.title}
            </div>
            <div className="text-[11px] font-bold text-sky-200">
              {currentLevel.subtitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/25 text-xs font-extrabold text-[#FFD700]">
            🎯 Meta 3★:{' '}
            {controlMode === 'direct'
              ? `≤ ${idealDirectMoves} movimentos`
              : `≤ ${currentLevel.idealBlocks} blocos`}
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowHint((prev) => !prev);
            }}
            className="btn-n64 btn-n64-yellow px-2.5 py-1 text-[11px] font-arcade"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            DICA
          </button>
        </div>
      </div>

      {/* Alternador rápido de modo dentro da fase */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        {renderModeSwitcher(true)}
        {controlMode === 'direct' && (
          <span className="px-3 py-1 rounded-xl bg-[#0C1530] border-2 border-[#38BDF8] text-[#38BDF8] text-xs font-extrabold">
            ⌨️ Setinhas (⬆️ ⬇️ ⬅️ ➡️) ou W A S D ativos!
          </span>
        )}
      </div>

      {showHint && (
        <div className="panel-n64 bg-[#FEF3C7] border-[#F59E0B] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#92400E]">
          💡 <strong>Dica da Fase {currentLevel.number}:</strong> {currentLevel.hint}
        </div>
      )}

      {/* Dois painéis: Esquerda (Tabuleiro) | Direita (Editor de Algoritmo) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* PAINEL ESQUERDO: TABULEIRO N64 */}
        <div className="lg:col-span-6 panel-n64 bg-[#0C1530] p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold text-sky-200">
            <span>🤖 Direção: {DIRECTION_VECTORS[robot.dir]?.label}</span>
            <span>Tabuleiro {currentLevel.gridSize}×{currentLevel.gridSize}</span>
          </div>

          <div
            className={`grid gap-1.5 p-2 rounded-2xl border-4 transition-colors ${
              boardShake ? 'animate-shake' : ''
            } ${
              execState === 'bug'
                ? 'border-[#E60012] bg-[#450A0A]/60'
                : execState === 'won'
                ? 'border-[#22E584] bg-[#064E3B]/50'
                : 'border-[#38BDF8]/60 bg-[#0F172A]'
            }`}
            style={{
              gridTemplateColumns: `repeat(${currentLevel.gridSize}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: currentLevel.gridSize * currentLevel.gridSize }, (_, idx) => {
              const r = Math.floor(idx / currentLevel.gridSize);
              const c = idx % currentLevel.gridSize;
              const isRobot = robot.r === r && robot.c === c;
              const isGoal = currentLevel.goal.r === r && currentLevel.goal.c === c;
              const isWall = currentLevel.walls.some((w) => w.r === r && w.c === c);
              const isVirus = currentLevel.viruses.some((v) => v.r === r && v.c === c);
              const isVisited = visitedCells.includes(`${r}-${c}`);

              return (
                <div
                  key={`${r}-${c}`}
                  className={`aspect-square rounded-xl border-2 flex items-center justify-center relative ${
                    isWall
                      ? 'bg-[#334155] border-[#0C1530]'
                      : isVirus
                      ? 'bg-[#3B0764]/80 border-[#A855F7]'
                      : isGoal
                      ? 'bg-[#FEF3C7]/20 border-[#FFD700]'
                      : isVisited
                      ? 'bg-[#1E3A8A]/70 border-[#38BDF8]/70'
                      : 'bg-[#1E293B] border-[#334155]'
                  }`}
                >
                  {isVisited && !isRobot && !isGoal && !isWall && !isVirus && (
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]"
                      aria-hidden="true"
                    />
                  )}
                  {isWall && <WallBlockSVG />}
                  {isVirus && !isRobot && <HazardVirusSVG />}
                  {isGoal && !isRobot && (
                    <div className="animate-pulse">
                      <PowerStar size={currentLevel.gridSize === 6 ? 34 : 42} filled />
                    </div>
                  )}
                  {isRobot && (
                    <RobotSpriteSVG
                      dir={robot.dir}
                      crashed={execState === 'bug'}
                      size={currentLevel.gridSize === 6 ? 40 : 48}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Barra de status / bug / vitória */}
          <div
            className={`rounded-xl border-2 px-3 py-2 text-xs sm:text-sm font-extrabold min-h-[42px] flex items-center gap-2 ${
              execState === 'bug'
                ? 'bg-[#FEE2E2] border-[#E60012] text-[#991B1B]'
                : execState === 'won'
                ? 'bg-[#DCFCE7] border-[#00A859] text-[#065F46]'
                : 'bg-white/10 border-white/20 text-sky-100'
            }`}
          >
            {execState === 'bug' && <Bug className="w-4 h-4 shrink-0" />}
            {execState === 'won' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>
              {statusMessage ||
                (controlMode === 'direct'
                  ? 'Aperte as setinhas do teclado (⬆️ ⬇️ ⬅️ ➡️) ou clique no controle ao lado!'
                  : 'Monte os comandos ao lado e clique em ▶ EXECUTAR para mover o robô!')}
            </span>
          </div>
        </div>

        {/* PAINEL DIREITO: CONTROLE DIRETO (D-PAD) OU EDITOR DE ALGORITMO */}
        {controlMode === 'direct' ? (
          <div className="lg:col-span-6 panel-n64 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-arcade text-sm sm:text-base text-[#0C1530]">
                  🎮 CONTROLE DIRETO 64
                </h2>
                <p className="text-xs font-bold text-slate-600">
                  Use as <strong>setinhas do teclado</strong> (ou W, A, S, D) ou clique nos botões abaixo!
                </p>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#EFF6FF] border-2 border-[#0C1530] text-center">
                <div className="text-[10px] font-black text-slate-500 uppercase">Movimentos</div>
                <div className="font-arcade text-lg text-[#0038A8]">
                  {directMoves}{' '}
                  <span className="text-xs text-slate-500">/ {idealDirectMoves}</span>
                </div>
              </div>
            </div>

            {/* D-Pad Retrô N64 */}
            <div className="rounded-2xl border-4 border-[#0C1530] bg-gradient-to-b from-[#0F172A] to-[#1E293B] p-5 flex flex-col items-center justify-center gap-3">
              <div className="grid grid-cols-3 gap-2.5 w-full max-w-[260px]">
                <div />
                <button
                  type="button"
                  disabled={execState === 'won' || virusResetting}
                  onClick={() => handleDirectMove(0)}
                  aria-label="Mover para cima"
                  className={`btn-n64 h-16 sm:h-18 flex-col !gap-0.5 justify-center font-arcade transition-transform ${
                    activeKeyDir === 0
                      ? 'btn-n64-yellow scale-95 ring-4 ring-[#38BDF8]'
                      : 'btn-n64-blue'
                  }`}
                >
                  <span className="text-2xl leading-none">⬆️</span>
                  <span className="text-[10px] opacity-90">W / CIMA</span>
                </button>
                <div />

                <button
                  type="button"
                  disabled={execState === 'won' || virusResetting}
                  onClick={() => handleDirectMove(3)}
                  aria-label="Mover para esquerda"
                  className={`btn-n64 h-16 sm:h-18 flex-col !gap-0.5 justify-center font-arcade transition-transform ${
                    activeKeyDir === 3
                      ? 'btn-n64-yellow scale-95 ring-4 ring-[#38BDF8]'
                      : 'btn-n64-blue'
                  }`}
                >
                  <span className="text-2xl leading-none">⬅️</span>
                  <span className="text-[10px] opacity-90">A / ESQ</span>
                </button>

                <div className="h-16 sm:h-18 rounded-2xl bg-[#0C1530] border-2 border-[#334155] flex items-center justify-center">
                  <RobotSpriteSVG dir={robot.dir} crashed={execState === 'bug'} size={36} />
                </div>

                <button
                  type="button"
                  disabled={execState === 'won' || virusResetting}
                  onClick={() => handleDirectMove(1)}
                  aria-label="Mover para direita"
                  className={`btn-n64 h-16 sm:h-18 flex-col !gap-0.5 justify-center font-arcade transition-transform ${
                    activeKeyDir === 1
                      ? 'btn-n64-yellow scale-95 ring-4 ring-[#38BDF8]'
                      : 'btn-n64-blue'
                  }`}
                >
                  <span className="text-2xl leading-none">➡️</span>
                  <span className="text-[10px] opacity-90">D / DIR</span>
                </button>

                <div />
                <button
                  type="button"
                  disabled={execState === 'won' || virusResetting}
                  onClick={() => handleDirectMove(2)}
                  aria-label="Mover para baixo"
                  className={`btn-n64 h-16 sm:h-18 flex-col !gap-0.5 justify-center font-arcade transition-transform ${
                    activeKeyDir === 2
                      ? 'btn-n64-yellow scale-95 ring-4 ring-[#38BDF8]'
                      : 'btn-n64-blue'
                  }`}
                >
                  <span className="text-2xl leading-none">⬇️</span>
                  <span className="text-[10px] opacity-90">S / BAIXO</span>
                </button>
                <div />
              </div>

              <div className="text-[11px] font-bold text-slate-300 text-center">
                Cada seta gira o robô e anda 1 casa na hora • Desvie dos vírus roxos 👾!
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  resetRobotToStart();
                }}
                className="btn-n64 btn-n64-white px-3.5 py-2 text-xs font-arcade"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                REINICIAR FASE
              </button>

              <button
                type="button"
                onClick={() => switchControlMode('blocks')}
                className="btn-n64 btn-n64-purple px-3.5 py-2 text-xs font-arcade"
              >
                <Puzzle className="w-3.5 h-3.5" />
                TENTAR COM BLOCOS
              </button>
            </div>

            {/* Cartão de Celebração ao vencer a fase no Modo Controle Direto */}
            {winSummary && (
              <div className="rounded-2xl border-4 border-[#00A859] bg-[#ECFDF5] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2].map((i) => (
                      <PowerStar key={i} size={24} filled={i < winSummary.stars} />
                    ))}
                    <span className="font-arcade text-sm text-[#065F46] ml-1">
                      +{winSummary.xpEarned} XP!
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-[#065F46]">
                    Movimentos: {winSummary.blocksUsed} (ideal: ≤ {winSummary.idealBlocks})
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {nextLevel && (
                    <button
                      type="button"
                      onClick={() => openLevel(nextLevel.id)}
                      className="btn-n64 btn-n64-green px-4 py-2 text-xs font-arcade"
                    >
                      PRÓXIMA FASE ({nextLevel.number}) • ENTER
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => resetRobotToStart()}
                    className="btn-n64 btn-n64-blue px-3.5 py-2 text-xs font-arcade"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    JOGAR DE NOVO
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
        <div className="lg:col-span-6 panel-n64 bg-white p-4 space-y-3.5">
          {/* Paleta de comandos */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-arcade text-xs sm:text-sm text-[#0C1530]">
                1. ESCOLHA OS BLOCOS DE COMANDO
              </h2>
              <span className="text-[11px] font-extrabold text-slate-500">
                Usados: {blocks.length}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={execState === 'running'}
                onClick={() => addBlock('forward')}
                className="btn-n64 btn-n64-blue py-2.5 px-2 text-xs font-arcade justify-center"
              >
                ⬆️ AVANÇAR
              </button>
              <button
                type="button"
                disabled={execState === 'running'}
                onClick={() => addBlock('right')}
                className="btn-n64 btn-n64-yellow py-2.5 px-2 text-xs font-arcade justify-center"
              >
                ↪️ DIREITA
              </button>
              <button
                type="button"
                disabled={execState === 'running'}
                onClick={() => addBlock('left')}
                className="btn-n64 btn-n64-white py-2.5 px-2 text-xs font-arcade justify-center"
              >
                ↩️ ESQUERDA
              </button>
            </div>

            {currentLevel.allowRepeat ? (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  type="button"
                  disabled={execState === 'running'}
                  onClick={() => addBlock('repeat2')}
                  className="btn-n64 btn-n64-purple py-2 px-2 text-xs font-arcade justify-center"
                  title="Repete o próximo bloco 2 vezes"
                >
                  <Repeat className="w-3.5 h-3.5" />
                  REPETIR 2x
                </button>
                <button
                  type="button"
                  disabled={execState === 'running'}
                  onClick={() => addBlock('repeat3')}
                  className="btn-n64 btn-n64-purple py-2 px-2 text-xs font-arcade justify-center"
                  title="Repete o próximo bloco 3 vezes"
                >
                  <Repeat className="w-3.5 h-3.5" />
                  REPETIR 3x
                </button>
              </div>
            ) : (
              <div className="mt-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-500">
                🔒 Blocos <strong>Repetir 2x / 3x</strong> serão desbloqueados a partir da Fase 4!
              </div>
            )}
          </div>

          {/* Fila de passos (Algoritmo) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <h3 className="font-arcade text-xs text-[#0C1530]">
                2. SEU ALGORITMO (CLIQUE EM UM BLOCO PARA REMOVER)
              </h3>
            </div>

            <div className="min-h-[140px] max-h-[210px] overflow-y-auto rounded-2xl border-3 border-[#0C1530] bg-[#F8FAFC] p-2.5 flex flex-wrap content-start gap-1.5">
              {blocks.length === 0 ? (
                <div className="w-full text-center py-8 text-xs font-bold text-slate-400">
                  Nenhum bloco adicionado ainda. Clique nos comandos acima para montar sua sequência!
                </div>
              ) : (
                blocks.map((block, idx) => {
                  const meta = COMMAND_META[block.type];
                  const isRunningThis =
                    activeBlockIndex === idx || activeRepeatIndex === idx;
                  const isBugThis = bugBlockIndex === idx;
                  const isRepeat = block.type === 'repeat2' || block.type === 'repeat3';
                  const nextBlock = blocks[idx + 1];
                  const prevBlock = blocks[idx - 1];
                  const connectsToNext =
                    isRepeat &&
                    nextBlock &&
                    nextBlock.type !== 'repeat2' &&
                    nextBlock.type !== 'repeat3';
                  const repeatedByPrev =
                    !isRepeat &&
                    prevBlock &&
                    (prevBlock.type === 'repeat2' || prevBlock.type === 'repeat3');

                  return (
                    <React.Fragment key={block.id}>
                      <button
                        type="button"
                        disabled={execState === 'running'}
                        onClick={() => removeBlockAt(idx)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold transition-all ${
                          meta.chipClass
                        } ${
                          repeatedByPrev ? 'ring-2 ring-[#9333EA]' : ''
                        } ${
                          isBugThis
                            ? 'ring-4 ring-[#E60012] scale-105 bg-[#E60012] text-white'
                            : isRunningThis
                            ? 'ring-4 ring-[#FFD700] scale-105 shadow-md'
                            : 'hover:opacity-85 cursor-pointer'
                        }`}
                      >
                        <span className="opacity-75 text-[10px]">{idx + 1}.</span>
                        <span>{meta.short}</span>
                        {isBugThis && <span className="ml-0.5 text-[10px]">🐞</span>}
                      </button>
                      {connectsToNext && (
                        <span
                          className="self-center text-xs font-black text-[#7C3AED] -mx-0.5 select-none"
                          aria-hidden="true"
                        >
                          ➔
                        </span>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </div>
          </div>

          {/* Controles de execução */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              disabled={execState === 'running'}
              onClick={handleRunAll}
              className="btn-n64 btn-n64-green py-2.5 px-3 text-xs font-arcade justify-center col-span-2 sm:col-span-2"
            >
              <Play className="w-4 h-4 fill-current" />
              EXECUTAR
            </button>
            <button
              type="button"
              disabled={execState === 'running'}
              onClick={handleStepByStep}
              className="btn-n64 btn-n64-yellow py-2.5 px-2 text-xs font-arcade justify-center"
              title="Executa 1 passo por vez para achar bugs"
            >
              <StepForward className="w-4 h-4" />
              PASSO
            </button>
            <button
              type="button"
              disabled={execState === 'running'}
              onClick={() => resetRobotToStart()}
              className="btn-n64 btn-n64-white py-2.5 px-2 text-xs font-arcade justify-center"
              title="Volta o robô ao início mantendo os blocos"
            >
              <RotateCcw className="w-4 h-4" />
              INÍCIO
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200">
            <button
              type="button"
              disabled={execState === 'running' || blocks.length === 0}
              onClick={handleUndo}
              className="btn-n64 btn-n64-white px-3 py-1.5 text-xs font-arcade"
            >
              <Undo2 className="w-3.5 h-3.5" />
              DESFAZER
            </button>
            <button
              type="button"
              disabled={execState === 'running' || blocks.length === 0}
              onClick={handleClear}
              className="btn-n64 btn-n64-red px-3 py-1.5 text-xs font-arcade"
            >
              <Trash2 className="w-3.5 h-3.5" />
              LIMPAR
            </button>
          </div>

          {/* Cartão de Celebração ao vencer a fase */}
          {winSummary && (
            <div className="rounded-2xl border-4 border-[#00A859] bg-[#ECFDF5] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <PowerStar key={i} size={24} filled={i < winSummary.stars} />
                  ))}
                  <span className="font-arcade text-sm text-[#065F46] ml-1">
                    +{winSummary.xpEarned} XP!
                  </span>
                </div>
                <span className="text-xs font-extrabold text-[#065F46]">
                  Blocos: {winSummary.blocksUsed} (ideal: ≤ {winSummary.idealBlocks})
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {nextLevel && (
                  <button
                    type="button"
                    onClick={() => openLevel(nextLevel.id)}
                    className="btn-n64 btn-n64-green px-4 py-2 text-xs font-arcade"
                  >
                    PRÓXIMA FASE ({nextLevel.number})
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => resetRobotToStart()}
                  className="btn-n64 btn-n64-blue px-3.5 py-2 text-xs font-arcade"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  OTIMIZAR / REPETIR
                </button>
              </div>
            </div>
          )}
        </div>
        )}
      </div>
    </section>
  );
}
