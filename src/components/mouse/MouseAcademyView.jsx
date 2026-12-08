import React, { useState, useEffect, useRef } from 'react';
import {
  MousePointer2,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  ShieldCheck,
  FolderOpen,
  Lock,
} from 'lucide-react';
import {
  MOUSE_STAGES,
  DESKTOP_FOLDERS,
  DESKTOP_FILES,
  TOWER_FLOORS_COUNT,
  TOWER_FLOOR_THEMES,
} from '../../data/mouseAcademyData';
import { PowerStar, RetroAvatar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

function shuffleList(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function randomTargetPos(prev = null) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const x = 10 + Math.floor(Math.random() * 78);
    const y = 14 + Math.floor(Math.random() * 68);
    if (!prev || Math.hypot(x - prev.x, y - prev.y) > 20) {
      return { x, y };
    }
  }
  return { x: 48, y: 45 };
}

const VIRUS_POSITIONS = [
  { x: 14, y: 20 },
  { x: 46, y: 18 },
  { x: 76, y: 22 },
  { x: 26, y: 52 },
  { x: 60, y: 50 },
  { x: 18, y: 76 },
  { x: 72, y: 75 },
];

const CHEST_ITEMS = [
  { id: 'ch1', label: 'Baú Estelar', kind: 'chest' },
  { id: 'ch2', label: 'Pasta Jogos', kind: 'folder' },
  { id: 'ch3', label: 'Baú Dourado', kind: 'chest' },
  { id: 'ch4', label: 'Pasta Fotos', kind: 'folder' },
  { id: 'ch5', label: 'Baú Turbo', kind: 'chest' },
  { id: 'ch6', label: 'Pasta Escola', kind: 'folder' },
  { id: 'ch7', label: 'Baú Secreto', kind: 'chest' },
  { id: 'ch8', label: 'Pasta 64-Bit', kind: 'folder' },
];

/**
 * Ilustração SVG retrô do Mouse destacando botão esquerdo, direito, arrastar ou rodinha
 */
function MouseIllustrationSVG({ highlight = 'left', size = 110 }) {
  const leftActive = highlight === 'left' || highlight === 'double-left' || highlight === 'drag';
  const rightActive = highlight === 'right';
  const scrollActive = highlight === 'scroll';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_4px_0_rgba(12,21,48,0.85)]"
    >
      {/* Fio do mouse */}
      <path
        d="M60 12 C60 4, 72 4, 74 10"
        stroke="#0C1530"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Corpo principal */}
      <rect
        x="26"
        y="14"
        width="68"
        height="94"
        rx="34"
        fill="#F8FAFC"
        stroke="#0C1530"
        strokeWidth="4"
      />
      {/* Botão Esquerdo */}
      <path
        d="M28 48 V46 C28 29 41 16 58 16 H58 V48 H28 Z"
        fill={leftActive ? '#FFD700' : '#E2E8F0'}
        stroke="#0C1530"
        strokeWidth="3.5"
      />
      {/* Botão Direito */}
      <path
        d="M62 16 H62 C79 16 92 29 92 46 V48 H62 V16 Z"
        fill={rightActive ? '#A855F7' : '#E2E8F0'}
        stroke="#0C1530"
        strokeWidth="3.5"
      />
      {/* Rodinha (Scroll) */}
      <rect
        x="55"
        y="24"
        width="10"
        height="20"
        rx="5"
        fill={scrollActive ? '#E60012' : '#64748B'}
        stroke="#0C1530"
        strokeWidth="3"
      />
      {/* Indicador de destaque */}
      {highlight === 'left' && (
        <text
          x="42"
          y="40"
          textAnchor="middle"
          fill="#0C1530"
          fontSize="13"
          fontWeight="900"
        >
          1x
        </text>
      )}
      {highlight === 'double-left' && (
        <text
          x="42"
          y="40"
          textAnchor="middle"
          fill="#E60012"
          fontSize="13"
          fontWeight="900"
        >
          2x!
        </text>
      )}
      {highlight === 'right' && (
        <text
          x="78"
          y="40"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10"
          fontWeight="900"
        >
          DIR
        </text>
      )}
      {highlight === 'drag' && (
        <>
          <path
            d="M12 66 C12 46, 20 40, 24 40"
            stroke="#EA580C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M96 58 L112 58 M106 51 L113 58 L106 65"
            stroke="#EA580C"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {highlight === 'scroll' && (
        <>
          <path
            d="M60 17 L56 22 M60 17 L64 22"
            stroke="#FFD700"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M60 51 L56 46 M60 51 L64 46"
            stroke="#FFD700"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}
      {/* Logo 64 na base do mouse */}
      <circle cx="60" cy="78" r="13" fill="#0038A8" stroke="#0C1530" strokeWidth="2.5" />
      <text
        x="60"
        y="83"
        textAnchor="middle"
        fill="#FFD700"
        fontSize="11"
        fontFamily="Bungee, sans-serif"
      >
        64
      </text>
    </svg>
  );
}

/**
 * Vírus retrô em SVG para a Fase 3 (Menu Secreto)
 */
function RetroVirusSVG({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <line x1="24" y1="3" x2="24" y2="11" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="24" y1="37" x2="24" y2="45" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="3" y1="24" x2="11" y2="24" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="37" y1="24" x2="45" y2="24" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="9" y1="9" x2="15" y2="15" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="33" y1="33" x2="39" y2="39" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="39" y1="9" x2="33" y2="15" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="15" y1="33" x2="9" y2="39" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="24" cy="24" r="14" fill="#A855F7" stroke="#0C1530" strokeWidth="3.5" />
      <circle cx="19" cy="22" r="2.8" fill="#FFD700" stroke="#0C1530" strokeWidth="1.5" />
      <circle cx="29" cy="22" r="2.8" fill="#FFD700" stroke="#0C1530" strokeWidth="1.5" />
      <path d="M18 30 Q24 26 30 30" stroke="#0C1530" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function MouseAcademyView({ currentPlayer, onSaveMouseResult, onExit }) {
  const [mode, setMode] = useState('hub'); // 'hub' | 'briefing' | 'playing' | 'result'
  const [stageId, setStageId] = useState('mouse-1');

  // Estado comum da fase ativa
  const [timeLeft, setTimeLeft] = useState(35);
  const [mistakes, setMistakes] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [resultSummary, setResultSummary] = useState(null);

  // Fase 1 — Mira Rápida
  const [targetHits, setTargetHits] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 46 });
  const [burstPos, setBurstPos] = useState(null);

  // Fase 2 — Caçador de Baús
  const [openedChests, setOpenedChests] = useState([]);

  // Fase 3 — Menu Secreto
  const [viruses, setViruses] = useState([]);
  const [contextMenu, setContextMenu] = useState(null); // { virusId, x, y }

  // Fase 4 — Faxina Digital
  const [desktopFiles, setDesktopFiles] = useState([]);
  const [sortedFileIds, setSortedFileIds] = useState([]);
  const [selectedFileId, setSelectedFileId] = useState(null);
  const [dragOverFolderId, setDragOverFolderId] = useState(null);

  // Fase 5 — Elevador 64
  const [keyFloors, setKeyFloors] = useState([]); // array of floor numbers (1..16)
  const [foundKeyFloors, setFoundKeyFloors] = useState([]);
  const [currentFloor, setCurrentFloor] = useState(TOWER_FLOORS_COUNT);
  const towerScrollRef = useRef(null);

  const stageRef = useRef(null);
  const mistakesRef = useRef(0);
  const timeLeftRef = useRef(35);
  const progressCountRef = useRef(0);

  const mouseProgress = currentPlayer?.progress?.mouse || {};
  const totalStarsEarned = MOUSE_STAGES.reduce(
    (sum, s) => sum + (mouseProgress[s.id]?.stars || 0),
    0
  );

  const currentStage =
    MOUSE_STAGES.find((s) => s.id === stageId) || MOUSE_STAGES[0];

  const currentProgressCount =
    currentStage.id === 'mouse-1'
      ? targetHits
      : currentStage.id === 'mouse-2'
      ? openedChests.length
      : currentStage.id === 'mouse-3'
      ? viruses.filter((v) => v.disarmed).length
      : currentStage.id === 'mouse-4'
      ? sortedFileIds.length
      : foundKeyFloors.length;

  useEffect(() => {
    stageRef.current = currentStage;
    mistakesRef.current = mistakes;
    timeLeftRef.current = timeLeft;
    progressCountRef.current = currentProgressCount;
  }, [currentStage, mistakes, timeLeft, currentProgressCount]);

  const completeStage = (passed, finalTimeLeft, finalMistakes, finalProgressCount) => {
    const st = stageRef.current;
    const elapsedSec = Math.max(1, st.timeLimitSec - finalTimeLeft);
    const totalActions = Math.max(1, finalProgressCount + finalMistakes);
    const accuracy = Math.round((finalProgressCount / totalActions) * 100);

    let stars = 0;
    if (passed) {
      if (accuracy >= 90 && finalTimeLeft >= Math.round(st.timeLimitSec * 0.35)) {
        stars = 3;
      } else if (accuracy >= 75) {
        stars = 2;
      } else {
        stars = 1;
      }
    }

    const speedBonus = passed ? Math.round(finalTimeLeft * 1.5) : 0;
    const xpEarned = passed
      ? st.xpBase + speedBonus + stars * 15
      : Math.max(10, Math.round(st.xpBase * 0.2));

    if (passed) {
      soundEngine.playVictory();
    } else {
      soundEngine.playWrong();
    }

    const summary = {
      stageId: st.id,
      passed,
      stars,
      accuracy,
      elapsedSec,
      mistakes: finalMistakes,
      xpEarned,
    };

    setResultSummary(summary);
    onSaveMouseResult?.(summary);
    setMode('result');
  };

  // Cronômetro regressivo durante o jogo
  useEffect(() => {
    if (mode !== 'playing') return undefined;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          completeStage(false, 0, mistakesRef.current, progressCountRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, stageId]);

  const openBriefing = (id) => {
    soundEngine.playClick();
    setStageId(id);
    setMode('briefing');
  };

  const startStage = (id) => {
    const st = MOUSE_STAGES.find((s) => s.id === id) || MOUSE_STAGES[0];
    soundEngine.playClick();
    setStageId(st.id);
    setTimeLeft(st.timeLimitSec);
    setMistakes(0);
    setFeedbackMsg('');
    setResultSummary(null);

    if (st.id === 'mouse-1') {
      setTargetHits(0);
      setTargetPos(randomTargetPos());
      setBurstPos(null);
    } else if (st.id === 'mouse-2') {
      setOpenedChests([]);
    } else if (st.id === 'mouse-3') {
      const shuffledCoords = shuffleList(VIRUS_POSITIONS);
      setViruses(
        shuffledCoords.map((pos, idx) => ({
          id: `v-${idx + 1}`,
          name: `Vírus #${idx + 1}`,
          x: pos.x,
          y: pos.y,
          disarmed: false,
        }))
      );
      setContextMenu(null);
    } else if (st.id === 'mouse-4') {
      setDesktopFiles(shuffleList(DESKTOP_FILES));
      setSortedFileIds([]);
      setSelectedFileId(null);
      setDragOverFolderId(null);
    } else if (st.id === 'mouse-5') {
      // Escolhe 5 andares espalhados (garantindo variedade entre topo, meio e fundo)
      const candidates = [2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 16];
      const chosen = shuffleList(candidates).slice(0, 5);
      setKeyFloors(chosen);
      setFoundKeyFloors([]);
      setCurrentFloor(TOWER_FLOORS_COUNT);
      setTimeout(() => {
        if (towerScrollRef.current) {
          towerScrollRef.current.scrollTop = 0;
        }
      }, 30);
    }

    setMode('playing');
  };

  // --- Handlers Fase 1 ---
  const handleHitTarget = (e) => {
    e.stopPropagation();
    const nextHits = targetHits + 1;
    soundEngine.playCorrect(nextHits);
    setTargetHits(nextHits);
    setBurstPos({ x: targetPos.x, y: targetPos.y, id: Date.now() });
    setTimeout(() => {
      setBurstPos(null);
    }, 360);
    setFeedbackMsg(`⭐ Boa mira! (${nextHits}/${currentStage.targetCount})`);
    if (nextHits >= currentStage.targetCount) {
      completeStage(true, timeLeftRef.current, mistakesRef.current, nextHits);
      return;
    }
    setTargetPos((prev) => randomTargetPos(prev));
  };

  const handleMissTarget = () => {
    soundEngine.playWrong();
    setMistakes((prev) => prev + 1);
    setFeedbackMsg('❌ Errou o alvo! Mire bem no centro da estrela.');
  };

  // --- Handlers Fase 2 ---
  const handleSingleClickChest = (chest) => {
    if (openedChests.includes(chest.id)) return;
    soundEngine.playClick();
    setFeedbackMsg('👆 Clique 2 vezes RÁPIDO (clic-clic) para abrir o baú!');
  };

  const handleDoubleClickChest = (chest) => {
    if (openedChests.includes(chest.id)) return;
    const nextOpened = [...openedChests, chest.id];
    soundEngine.playCorrect(nextOpened.length);
    setOpenedChests(nextOpened);
    setFeedbackMsg(`🔓 ${chest.label} aberto! (${nextOpened.length}/${CHEST_ITEMS.length})`);
    if (nextOpened.length >= CHEST_ITEMS.length) {
      completeStage(true, timeLeftRef.current, mistakesRef.current, nextOpened.length);
    }
  };

  // --- Handlers Fase 3 ---
  const handleVirusLeftClick = (e, virus) => {
    e.stopPropagation();
    if (virus.disarmed) return;
    soundEngine.playClick();
    setContextMenu(null);
    setFeedbackMsg('🖱️ Use o BOTÃO DIREITO do mouse (ou toque com 2 dedos no touchpad)!');
  };

  const handleVirusContextMenu = (e, virus) => {
    e.preventDefault();
    e.stopPropagation();
    if (virus.disarmed) return;
    soundEngine.playTab();
    const menuX = Math.min(68, Math.max(8, virus.x));
    const menuY = Math.min(62, Math.max(10, virus.y));
    setContextMenu({ virusId: virus.id, x: menuX, y: menuY });
    setFeedbackMsg('Menu secreto aberto! Escolha "Desarmar Vírus".');
  };

  const handleDisarmVirus = (virusId) => {
    const nextViruses = viruses.map((v) =>
      v.id === virusId ? { ...v, disarmed: true } : v
    );
    const disarmedCount = nextViruses.filter((v) => v.disarmed).length;
    soundEngine.playCorrect(disarmedCount);
    setViruses(nextViruses);
    setContextMenu(null);
    setFeedbackMsg(`🛡️ Vírus desarmado! (${disarmedCount}/${viruses.length})`);
    if (disarmedCount >= viruses.length) {
      completeStage(true, timeLeftRef.current, mistakesRef.current, disarmedCount);
    }
  };

  const handleWrongMenuAction = () => {
    soundEngine.playWrong();
    setMistakes((prev) => prev + 1);
    setContextMenu(null);
    setFeedbackMsg('⚠️ Cuidado! Nunca execute um vírus! Clique com o botão direito e escolha "Desarmar Vírus".');
  };

  // --- Handlers Fase 4 ---
  const placeFileInFolder = (fileId, folderId) => {
    const file = desktopFiles.find((f) => f.id === fileId);
    if (!file || sortedFileIds.includes(fileId)) return;

    if (file.folderId === folderId) {
      const nextSorted = [...sortedFileIds, fileId];
      soundEngine.playCorrect(nextSorted.length);
      setSortedFileIds(nextSorted);
      setSelectedFileId(null);
      setDragOverFolderId(null);
      setFeedbackMsg(`✅ ${file.name} guardado na pasta certa! (${nextSorted.length}/${desktopFiles.length})`);
      if (nextSorted.length >= desktopFiles.length) {
        completeStage(true, timeLeftRef.current, mistakesRef.current, nextSorted.length);
      }
    } else {
      soundEngine.playWrong();
      setMistakes((prev) => prev + 1);
      setDragOverFolderId(null);
      const rightFolder = DESKTOP_FOLDERS.find((f) => f.id === file.folderId);
      setFeedbackMsg(
        `❌ Pasta errada! Dica: ${file.name} (${file.badge}) combina com "${rightFolder?.name}".`
      );
    }
  };

  // --- Handlers Fase 5 ---
  const handleCollectKey = (floorNum) => {
    if (foundKeyFloors.includes(floorNum)) return;
    const nextFound = [...foundKeyFloors, floorNum];
    soundEngine.playCorrect(nextFound.length);
    setFoundKeyFloors(nextFound);
    setFeedbackMsg(`🔑 Chave encontrada no ${floorNum}º Andar! (${nextFound.length}/${keyFloors.length})`);
    if (nextFound.length >= keyFloors.length) {
      completeStage(true, timeLeftRef.current, mistakesRef.current, nextFound.length);
    }
  };

  // =========================================================
  // TELA 1: HUB DA ACADEMIA DO MOUSE
  // =========================================================
  if (mode === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-8 space-y-4">
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#0F4C81] to-[#0C1530] text-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <MouseIllustrationSVG highlight="left" size={62} />
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  COORDENAÇÃO E DOMÍNIO DO MOUSE
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  ACADEMIA DO MOUSE 64
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Domine clique simples, clique duplo, botão direito, arrastar e rolagem em 5 mini-fases!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/15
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

        {/* Grade das 5 mini-fases */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {MOUSE_STAGES.map((st) => {
            const saved = mouseProgress[st.id] || {};
            const stars = saved.stars || 0;
            const completed = Boolean(saved.completed);

            return (
              <div
                key={st.id}
                className="panel-n64 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`bg-gradient-to-r ${st.color} text-white p-3.5 border-b-4 border-[#0C1530]`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                        {st.badge}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((i) => (
                          <PowerStar key={i} size={16} filled={i < stars} />
                        ))}
                      </div>
                    </div>
                    <h2 className="font-arcade text-sm sm:text-base leading-snug text-n64-sm-shadow">
                      {st.title}
                    </h2>
                  </div>

                  <div className="p-3.5 flex items-center gap-3">
                    <MouseIllustrationSVG highlight={st.mouseHighlight} size={74} />
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="text-xs font-black text-[#0038A8]">
                        {st.actionLabel}
                      </div>
                      <p className="text-xs font-semibold text-slate-600 leading-snug">
                        {st.briefingText}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="px-2 py-0.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-[10px] font-black">
                          +{st.xpBase} XP base
                        </span>
                        {completed && (
                          <span className="px-2 py-0.5 rounded-lg bg-[#DCFCE7] border border-[#16A34A] text-[#14532D] text-[10px] font-black">
                            ✅ Concluída
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 pt-0">
                  <button
                    type="button"
                    onClick={() => openBriefing(st.id)}
                    className="btn-n64 btn-n64-yellow w-full py-2 text-xs sm:text-sm font-arcade justify-center"
                  >
                    <MousePointer2 className="w-4 h-4" />
                    TREINAR FASE {st.number}!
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
  // TELA 2: CARTÃO DE DICAS ANTES DA FASE (BRIEFING)
  // =========================================================
  if (mode === 'briefing') {
    return (
      <section className="max-w-2xl mx-auto px-3 sm:px-5 pb-10">
        <div className="panel-n64 bg-white overflow-hidden">
          <div
            className={`bg-gradient-to-r ${currentStage.color} text-white p-4 border-b-4 border-[#0C1530] flex items-center justify-between`}
          >
            <div>
              <span className="px-2 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                PREPARAÇÃO • FASE {currentStage.number} DE 5
              </span>
              <h2 className="font-arcade text-lg sm:text-xl mt-1 text-[#FFD700] text-n64-sm-shadow">
                {currentStage.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                setMode('hub');
              }}
              className="btn-n64 btn-n64-white px-3 py-1.5 text-xs font-arcade"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              VOLTAR
            </button>
          </div>

          <div className="p-5 flex flex-col sm:flex-row items-center gap-5 bg-[#0F172A] text-slate-100">
            <div className="p-3 rounded-2xl bg-[#1E293B] border-2 border-[#334155]">
              <MouseIllustrationSVG highlight={currentStage.mouseHighlight} size={115} />
            </div>

            <div className="space-y-3 text-center sm:text-left flex-1">
              <div className="inline-block px-3 py-1 rounded-full bg-[#1E293B] border border-[#38BDF8]/60 text-[#FFD700] font-arcade text-xs">
                {currentStage.actionLabel}
              </div>
              <h3 className="font-extrabold text-base text-[#38BDF8]">
                {currentStage.briefingTitle}
              </h3>
              <p className="text-sm font-bold text-slate-200 leading-relaxed">
                {currentStage.briefingText}
              </p>
              <div className="p-2.5 rounded-xl bg-[#1E293B] border border-[#334155] text-xs font-bold text-sky-200">
                💻 <strong>Dica para Notebook:</strong> {currentStage.touchpadTip}
              </div>
              <div className="text-xs font-extrabold text-slate-400">
                ⏱️ Tempo limite: {currentStage.timeLimitSec} segundos
              </div>
            </div>
          </div>

          <div className="p-4 bg-white border-t-2 border-slate-200 flex justify-center">
            <button
              type="button"
              onClick={() => startStage(currentStage.id)}
              className="btn-n64 btn-n64-green px-8 py-3 text-sm sm:text-base font-arcade"
            >
              COMEÇAR AGORA!
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 4: RESULTADO DA MINI-FASE
  // =========================================================
  if (mode === 'result' && resultSummary) {
    const nextStage = MOUSE_STAGES.find((s) => s.number === currentStage.number + 1);

    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10">
        <div className="panel-n64 bg-white overflow-hidden">
          <div
            className={`p-5 text-center border-b-4 border-[#0C1530] text-white ${
              resultSummary.passed
                ? 'bg-gradient-to-r from-[#00A859] via-[#059669] to-[#0038A8]'
                : 'bg-gradient-to-r from-[#E60012] to-[#991B1B]'
            }`}
          >
            <h2 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow">
              {resultSummary.passed
                ? 'FASE CONCLUÍDA! MANDOU BEM!'
                : 'TEMPO ESGOTADO — TENTE NOVAMENTE!'}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-white/95 mt-1">
              {currentStage.title} ({currentStage.shortTitle})
            </p>
            <div className="flex justify-center gap-2 mt-3">
              {[0, 1, 2].map((i) => (
                <PowerStar key={i} size={34} filled={i < resultSummary.stars} />
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border-2 border-[#0C1530] bg-slate-50 p-3 text-center">
                <div className="text-[11px] font-extrabold text-slate-500">PRECISÃO</div>
                <div className="font-arcade text-lg text-[#0038A8]">
                  {resultSummary.accuracy}%
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#0C1530] bg-slate-50 p-3 text-center">
                <div className="text-[11px] font-extrabold text-slate-500">TEMPO</div>
                <div className="font-arcade text-lg text-[#EA580C]">
                  {resultSummary.elapsedSec}s
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#0C1530] bg-[#FEF3C7] p-3 text-center">
                <div className="text-[11px] font-extrabold text-[#92400E]">XP GANHO</div>
                <div className="font-arcade text-lg text-[#D97706]">
                  +{resultSummary.xpEarned} XP
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => startStage(currentStage.id)}
                className="btn-n64 btn-n64-blue px-4 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <RotateCcw className="w-4 h-4" />
                REINICIAR
              </button>

              {nextStage && resultSummary.passed && (
                <button
                  type="button"
                  onClick={() => openBriefing(nextStage.id)}
                  className="btn-n64 btn-n64-green px-4 py-2.5 text-xs sm:text-sm font-arcade"
                >
                  PRÓXIMA FASE
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  setMode('hub');
                }}
                className="btn-n64 btn-n64-white px-4 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <ArrowLeft className="w-4 h-4" />
                VOLTAR À ACADEMIA
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 3: JOGABILIDADE ATIVA DAS 5 MINI-FASES
  // =========================================================
  const progressText =
    currentStage.id === 'mouse-1'
      ? `⭐ ${targetHits}/${currentStage.targetCount}`
      : currentStage.id === 'mouse-2'
      ? `🔓 ${openedChests.length}/${CHEST_ITEMS.length}`
      : currentStage.id === 'mouse-3'
      ? `🛡️ ${viruses.filter((v) => v.disarmed).length}/${viruses.length}`
      : currentStage.id === 'mouse-4'
      ? `📁 ${sortedFileIds.length}/${desktopFiles.length}`
      : `🔑 ${foundKeyFloors.length}/${keyFloors.length}`;

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-8 space-y-3">
      {/* Barra superior da fase */}
      <div className="panel-n64 bg-[#0C1530] text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              setMode('hub');
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            VOLTAR
          </button>
          <button
            type="button"
            onClick={() => startStage(currentStage.id)}
            className="btn-n64 btn-n64-blue px-2.5 py-1 text-[11px] font-arcade"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            REINICIAR
          </button>
          <div className="hidden sm:flex items-center gap-2 ml-1">
            <RetroAvatar avatarId={currentPlayer?.avatarId} size={28} />
            <span className="font-arcade text-xs text-[#FFD700]">
              {currentStage.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/25 font-arcade text-xs text-[#FFD700]">
            {progressText}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border-2 font-arcade text-xs ${
              timeLeft <= 10
                ? 'bg-[#E60012] border-[#FFD700] text-white animate-pulse'
                : 'bg-[#FFD700] border-[#0C1530] text-[#0C1530]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Faixa de feedback dinâmico */}
      <div className="panel-n64 bg-[#FFFDF4] px-3.5 py-2 flex items-center justify-between gap-2 min-h-[42px]">
        <span className="text-xs sm:text-sm font-extrabold text-[#0C1530]">
          {feedbackMsg || currentStage.briefingText}
        </span>
        <span className="shrink-0 text-[11px] font-black px-2 py-0.5 rounded-full bg-[#0C1530] text-[#FFD700]">
          {currentStage.actionLabel}
        </span>
      </div>

      {/* ---------- FASE 1: MIRA RÁPIDA (CLIQUE SIMPLES) ---------- */}
      {currentStage.id === 'mouse-1' && (
        <div
          onClick={handleMissTarget}
          className="panel-n64 relative h-[350px] sm:h-[380px] bg-gradient-to-b from-[#0F172A] via-[#1E3A8A] to-[#0C1530] overflow-hidden cursor-crosshair select-none"
        >
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle, #FFD700 1.5px, transparent 1.5px)',
              backgroundSize: '28px 28px',
            }}
          />

          <button
            type="button"
            onClick={handleHitTarget}
            style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FFD700]/20 border-4 border-[#FFD700] flex items-center justify-center hover:scale-110 active:scale-95 transition-transform shadow-[0_0_24px_rgba(255,215,0,0.6)] cursor-pointer"
            aria-label="Alvo estrela"
          >
            <PowerStar size={44} filled />
          </button>

          {burstPos && (
            <div
              key={burstPos.id}
              style={{ left: `${burstPos.x}%`, top: `${burstPos.y}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-4 border-[#22E584] bg-[#FFD700]/25 animate-ping"
              aria-hidden="true"
            />
          )}
        </div>
      )}

      {/* ---------- FASE 2: CAÇADOR DE BAÚS (CLIQUE DUPLO) ---------- */}
      {currentStage.id === 'mouse-2' && (
        <div className="panel-n64 p-4 sm:p-5 bg-gradient-to-b from-[#EEF4FF] to-[#DBEAFE] select-none">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CHEST_ITEMS.map((chest) => {
              const isOpen = openedChests.includes(chest.id);
              return (
                <button
                  key={chest.id}
                  type="button"
                  onClick={() => handleSingleClickChest(chest)}
                  onDoubleClick={() => handleDoubleClickChest(chest)}
                  className={`rounded-2xl border-4 p-4 flex flex-col items-center justify-center gap-2 transition-all min-h-[126px] ${
                    isOpen
                      ? 'bg-[#DCFCE7] border-[#00A859] shadow-[0_4px_0_#00A859] scale-[0.98]'
                      : 'bg-white border-[#0C1530] shadow-[0_5px_0_#0C1530] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                  }`}
                >
                  <div className="text-3xl leading-none">
                    {isOpen ? '✨' : chest.kind === 'chest' ? '🧰' : '📁'}
                  </div>
                  <div className="font-arcade text-xs text-[#0C1530] text-center">
                    {chest.label}
                  </div>
                  {isOpen ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00A859] text-white text-[10px] font-black">
                      <CheckCircle2 className="w-3 h-3" />
                      ABERTO!
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-[10px] font-black">
                      <Lock className="w-3 h-3" />
                      2x CLIQUES
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------- FASE 3: MENU SECRETO (BOTÃO DIREITO) ---------- */}
      {currentStage.id === 'mouse-3' && (
        <div
          onClick={() => setContextMenu(null)}
          onContextMenu={(e) => e.preventDefault()}
          className="panel-n64 relative h-[360px] sm:h-[390px] bg-gradient-to-b from-[#1E1B4B] via-[#312E81] to-[#0C1530] overflow-hidden select-none"
        >
          {viruses.map((virus) => (
            <button
              key={virus.id}
              type="button"
              onClick={(e) => handleVirusLeftClick(e, virus)}
              onContextMenu={(e) => handleVirusContextMenu(e, virus)}
              style={{ left: `${virus.x}%`, top: `${virus.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border-3 p-2 flex flex-col items-center transition-all ${
                virus.disarmed
                  ? 'bg-[#00A859]/25 border-[#00A859] opacity-65 cursor-default'
                  : 'bg-[#0C1530]/80 border-[#A855F7] hover:border-[#FFD700] hover:scale-105 cursor-context-menu shadow-[0_4px_0_#0C1530]'
              }`}
            >
              {virus.disarmed ? (
                <ShieldCheck className="w-10 h-10 text-[#22E584]" />
              ) : (
                <RetroVirusSVG size={44} />
              )}
              <span className="text-[10px] font-arcade text-white mt-0.5">
                {virus.disarmed ? 'LIMPO!' : virus.name}
              </span>
            </button>
          ))}

          {/* Menu de contexto customizado retrô */}
          {contextMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              style={{ left: `${contextMenu.x}%`, top: `${contextMenu.y}%` }}
              className="absolute z-20 w-52 rounded-xl border-4 border-[#0C1530] bg-white shadow-[0_6px_0_#0C1530] overflow-hidden"
            >
              <div className="bg-[#0038A8] text-[#FFD700] px-3 py-1.5 font-arcade text-[10px] border-b-2 border-[#0C1530]">
                🖱️ MENU SECRETO
              </div>
              <button
                type="button"
                onClick={() => handleDisarmVirus(contextMenu.virusId)}
                className="w-full text-left px-3 py-2 text-xs font-extrabold text-[#065F46] hover:bg-[#DCFCE7] flex items-center gap-2 border-b border-slate-200 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#00A859]" />
                Desarmar Vírus
              </button>
              <button
                type="button"
                onClick={handleWrongMenuAction}
                className="w-full text-left px-3 py-2 text-xs font-extrabold text-[#991B1B] hover:bg-[#FEE2E2] flex items-center gap-2 border-b border-slate-200 cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4 text-[#E60012]" />
                Executar Vírus
              </button>
              <button
                type="button"
                onClick={() => setContextMenu(null)}
                className="w-full text-left px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                ✖️ Cancelar
              </button>
            </div>
          )}
        </div>
      )}

      {/* ---------- FASE 4: FAXINA DIGITAL (ARRASTAR E SOLTAR) ---------- */}
      {currentStage.id === 'mouse-4' && (
        <div className="panel-n64 p-4 bg-gradient-to-b from-[#0EA5E9]/20 to-[#1E3A8A]/20 space-y-4 select-none">
          {/* 4 Pastas de destino */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {DESKTOP_FOLDERS.map((folder) => {
              const countInFolder = desktopFiles.filter(
                (f) => f.folderId === folder.id && sortedFileIds.includes(f.id)
              ).length;
              const totalForFolder = desktopFiles.filter(
                (f) => f.folderId === folder.id
              ).length;
              const isOver = dragOverFolderId === folder.id;

              return (
                <div
                  key={folder.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverFolderId(folder.id);
                  }}
                  onDragLeave={() => setDragOverFolderId(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    const draggedId = e.dataTransfer.getData('text/plain');
                    if (draggedId) placeFileInFolder(draggedId, folder.id);
                  }}
                  onClick={() => {
                    if (selectedFileId) {
                      placeFileInFolder(selectedFileId, folder.id);
                    }
                  }}
                  className={`rounded-2xl border-4 p-3 text-center transition-all cursor-pointer ${folder.color} ${
                    isOver
                      ? 'scale-105 ring-4 ring-[#FFD700] shadow-lg'
                      : selectedFileId
                      ? 'ring-2 ring-[#FFD700]/80 hover:scale-[1.02]'
                      : 'shadow-[0_4px_0_#0C1530]'
                  }`}
                >
                  <div className="text-3xl leading-none">{folder.emoji}</div>
                  <div className="font-arcade text-xs sm:text-sm mt-1">
                    {folder.name}
                  </div>
                  <div className="text-[11px] font-bold opacity-80">
                    {folder.subtitle}
                  </div>
                  <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/80 text-[#0C1530] text-[10px] font-black border border-[#0C1530]/20">
                    <FolderOpen className="w-3 h-3" />
                    {countInFolder}/{totalForFolder}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Arquivos soltos na Área de Trabalho */}
          <div className="rounded-2xl border-3 border-[#0C1530] bg-white/90 p-3.5">
            <div className="text-xs font-extrabold text-slate-600 mb-2.5">
              📂 Arraste cada arquivo abaixo para a pasta correta (ou clique no arquivo e depois na pasta):
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {desktopFiles.map((file) => {
                const isSorted = sortedFileIds.includes(file.id);
                const isSelected = selectedFileId === file.id;

                if (isSorted) {
                  return (
                    <div
                      key={file.id}
                      className="rounded-xl border-2 border-dashed border-[#00A859] bg-[#ECFDF5] p-3 text-center opacity-70"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#00A859] mx-auto" />
                      <div className="text-[11px] font-extrabold text-[#065F46] mt-1 truncate">
                        {file.name}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={file.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', file.id);
                      setSelectedFileId(file.id);
                    }}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedFileId((prev) => (prev === file.id ? null : file.id));
                    }}
                    className={`rounded-xl border-3 p-3 text-center cursor-grab active:cursor-grabbing transition-all ${
                      isSelected
                        ? 'bg-[#FEF3C7] border-[#F59E0B] ring-3 ring-[#FFD700] -translate-y-0.5'
                        : 'bg-slate-50 border-[#0C1530] hover:bg-sky-50 shadow-[0_3px_0_#0C1530]'
                    }`}
                  >
                    <div className="text-2xl leading-none">{file.emoji}</div>
                    <div className="text-xs font-extrabold text-[#0C1530] mt-1 truncate">
                      {file.name}
                    </div>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#0C1530] text-[#FFD700] text-[10px] font-black">
                      {file.badge}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ---------- FASE 5: ELEVADOR 64 (ROLAGEM / SCROLL) ---------- */}
      {currentStage.id === 'mouse-5' && (
        <div className="panel-n64 bg-[#0C1530] p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-sky-200 px-1">
            <span>⬇️ Use a RODINHA do mouse (ou 2 dedos no touchpad) para explorar os 16 andares!</span>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#1E3A8A] border border-[#38BDF8] text-white font-arcade text-[11px]">
                🏢 ANDAR: {currentFloor}º / {TOWER_FLOORS_COUNT}º
              </span>
              <span className="text-[#FFD700]">
                🔑 {foundKeyFloors.length}/{keyFloors.length} chaves
              </span>
            </div>
          </div>

          <div
            ref={towerScrollRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
              const ratio = Math.min(1, Math.max(0, el.scrollTop / maxScroll));
              const floor = Math.max(
                1,
                Math.min(
                  TOWER_FLOORS_COUNT,
                  TOWER_FLOORS_COUNT - Math.round(ratio * (TOWER_FLOORS_COUNT - 1))
                )
              );
              setCurrentFloor(floor);
            }}
            className="h-[340px] sm:h-[370px] overflow-y-auto rounded-xl border-4 border-[#FFD700] bg-gradient-to-b from-[#1E3A8A] via-[#312E81] to-[#0F172A] p-3 space-y-3"
          >
            {Array.from({ length: TOWER_FLOORS_COUNT }, (_, idx) => {
              const floorNum = TOWER_FLOORS_COUNT - idx;
              const hasKey = keyFloors.includes(floorNum);
              const collected = foundKeyFloors.includes(floorNum);
              const theme = TOWER_FLOOR_THEMES[idx % TOWER_FLOOR_THEMES.length];

              return (
                <div
                  key={floorNum}
                  className={`rounded-xl border-3 p-3.5 flex items-center justify-between gap-3 min-h-[84px] ${
                    hasKey && !collected
                      ? 'bg-[#FEF3C7]/95 border-[#FFD700] shadow-[0_4px_0_#0C1530]'
                      : 'bg-white/10 border-white/20 text-white'
                  }`}
                >
                  <div>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-arcade mb-1 ${
                        hasKey && !collected
                          ? 'bg-[#0C1530] text-[#FFD700]'
                          : 'bg-white/15 text-sky-200'
                      }`}
                    >
                      {floorNum}º ANDAR
                    </span>
                    <div
                      className={`font-extrabold text-sm ${
                        hasKey && !collected ? 'text-[#0C1530]' : 'text-white'
                      }`}
                    >
                      🏢 {theme}
                    </div>
                  </div>

                  {hasKey ? (
                    collected ? (
                      <span className="px-3 py-1.5 rounded-xl bg-[#00A859] text-white font-arcade text-xs border-2 border-[#0C1530]">
                        ✅ COLETADA!
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCollectKey(floorNum)}
                        className="btn-n64 btn-n64-yellow px-3.5 py-2 text-xs font-arcade animate-bounce"
                      >
                        <KeyRound className="w-4 h-4 text-[#0C1530]" />
                        PEGAR CHAVE!
                      </button>
                    )
                  ) : (
                    <span className="text-xs font-bold text-white/50">
                      Nenhuma chave aqui... continue rolando!
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
