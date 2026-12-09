import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clipboard,
  Flame,
  Heart,
  Keyboard,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react';
import {
  SHORTCUT_MANUAL,
  SHORTCUT_LEVELS,
  SHORTCUT_MISSIONS,
} from '../../data/shortcutsData';
import { ConfettiBurst, GoldCoin, PowerStar, RetroAvatar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

const MAX_HEARTS = 3;
const CAPTURED_KEYS = new Set(['a', 'c', 'v', 'x', 'z', 'b', 'i', 's']);
const EMPTY_MISSIONS = [];

export function ShortcutsLabView({ currentPlayer, onSaveShortcutsResult, onExit }) {
  const [mode, setMode] = useState('hub'); // 'hub' | 'playing' | 'result'
  const [levelId, setLevelId] = useState('atalho-1');
  const [missionIdx, setMissionIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);

  // Estado visual do mini editor "Bloco 64"
  const [docText, setDocText] = useState('');
  const [isSelected, setIsSelected] = useState(false);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isCut, setIsCut] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [clipboardText, setClipboardText] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [missionCompleteFlash, setMissionCompleteFlash] = useState(false);

  // Detector de teclas ao vivo
  const [ctrlHeld, setCtrlHeld] = useState(false);
  const [lastPressedKey, setLastPressedKey] = useState('');
  const [keyStatus, setKeyStatus] = useState('idle'); // 'idle' | 'ok' | 'err'
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showTouchBar, setShowTouchBar] = useState(false);

  // Pontuação, vidas e cronômetro
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [correctSteps, setCorrectSteps] = useState(0);
  const [wrongSteps, setWrongSteps] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(11000);
  const [resultSummary, setResultSummary] = useState(null);

  const advanceTimerRef = useRef(null);
  const finishedRef = useRef(false);

  // Refs para callbacks do teclado e timer sem reiniciar listeners
  const stateRef = useRef({});

  const atalhosProgress = currentPlayer?.progress?.atalhos || {};
  const totalStarsEarned = SHORTCUT_LEVELS.reduce(
    (sum, lvl) => sum + (atalhosProgress[lvl.id]?.stars || 0),
    0
  );

  const currentLevel =
    SHORTCUT_LEVELS.find((l) => l.id === levelId) || SHORTCUT_LEVELS[0];
  const missions = SHORTCUT_MISSIONS[currentLevel.id] || EMPTY_MISSIONS;
  const currentMission = missions[missionIdx] || null;
  const currentStep = currentMission?.steps?.[stepIdx] || null;

  const setupMissionVisuals = (mission, lvl) => {
    if (!mission) return;
    setDocText(mission.docText || '');
    setIsSelected(Boolean(mission.initialSelected));
    setIsBold(false);
    setIsItalic(false);
    setIsCut(false);
    setIsSaved(false);
    setClipboardText(mission.initialClipboard || '');
    setPastedText('');
    setMissionCompleteFlash(false);
    setShowHint(false);
    setLastPressedKey('');
    setKeyStatus('idle');
    setFeedbackMsg('');
    if (lvl.timed) {
      setTimeLeftMs(lvl.timePerMission * 1000);
    }
  };

  const startLevel = (id) => {
    const lvl = SHORTCUT_LEVELS.find((l) => l.id === id) || SHORTCUT_LEVELS[0];
    const list = SHORTCUT_MISSIONS[lvl.id] || [];
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    soundEngine.playClick();
    finishedRef.current = false;
    setLevelId(lvl.id);
    setMissionIdx(0);
    setStepIdx(0);
    setHearts(MAX_HEARTS);
    setCombo(0);
    setMaxCombo(0);
    setScore(0);
    setCorrectSteps(0);
    setWrongSteps(0);
    setPaused(false);
    setResultSummary(null);
    setupMissionVisuals(list[0], lvl);
    setMode('playing');
  };

  const finishLevel = (passed, finalScore, finalCorrect, finalWrong, finalMaxCombo, finalHearts) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);

    const totalAttempts = Math.max(1, finalCorrect + finalWrong);
    const accuracy = Math.round((finalCorrect / totalAttempts) * 100);

    let stars = 0;
    if (passed) {
      if (accuracy >= 90 && (!currentLevel.timed || finalHearts === MAX_HEARTS)) stars = 3;
      else if (accuracy >= 75) stars = 2;
      else stars = 1;
    }

    const xpEarned = passed
      ? currentLevel.xpBase + stars * 15 + Math.min(45, finalMaxCombo * 5)
      : Math.max(15, Math.round(currentLevel.xpBase * 0.25));

    if (passed) {
      soundEngine.playVictory();
    } else {
      soundEngine.playWrong();
    }

    const summary = {
      levelId: currentLevel.id,
      passed,
      stars,
      score: finalScore,
      accuracy,
      maxCombo: finalMaxCombo,
      heartsLeft: finalHearts,
      xpEarned,
    };

    setResultSummary(summary);
    onSaveShortcutsResult?.(summary);
    setMode('result');
  };

  const triggerStepAction = (key) => {
    const s = stateRef.current;
    if (
      !s.currentMission ||
      !s.currentStep ||
      s.missionCompleteFlash ||
      s.paused ||
      finishedRef.current
    ) {
      return;
    }

    const expected = s.currentStep.key;
    setLastPressedKey(key.toUpperCase());

    if (key === expected) {
      const nextCombo = s.combo + 1;
      const nextMaxCombo = Math.max(s.maxCombo, nextCombo);
      const speedBonus = s.currentLevel.timed ? Math.round(s.timeLeftMs / 250) : 0;
      const gained = 100 + (nextCombo - 1) * 20 + speedBonus;
      const nextScore = s.score + gained;
      const nextCorrect = s.correctSteps + 1;

      soundEngine.playCorrect(nextCombo);
      setKeyStatus('ok');
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setScore(nextScore);
      setCorrectSteps(nextCorrect);

      // Aplica o efeito real dentro do mini editor "Bloco 64"
      if (key === 'a') {
        setIsSelected(true);
        setFeedbackMsg('✅ Ctrl + A: Todo o texto foi selecionado!');
      } else if (key === 'c') {
        setClipboardText(s.docText);
        setFeedbackMsg('📋 Ctrl + C: Texto copiado para a Área de Transferência 64!');
      } else if (key === 'v') {
        setPastedText(s.clipboardText || s.docText);
        setFeedbackMsg('📌 Ctrl + V: Conteúdo colado no destino!');
      } else if (key === 'x') {
        setClipboardText(s.docText);
        setIsCut(true);
        setIsSelected(false);
        setFeedbackMsg('✂️ Ctrl + X: Texto recortado e enviado para a Área de Transferência!');
      } else if (key === 'z') {
        if (s.currentMission.restoredText) {
          setDocText(s.currentMission.restoredText);
        }
        setFeedbackMsg('↩️ Ctrl + Z: Alteração desfeita! Texto recuperado!');
      } else if (key === 'b') {
        setIsBold(true);
        setFeedbackMsg('🅱️ Ctrl + B: Negrito aplicado no texto!');
      } else if (key === 'i') {
        setIsItalic(true);
        setFeedbackMsg('✍️ Ctrl + I: Itálico aplicado no texto!');
      } else if (key === 's') {
        setIsSaved(true);
        setFeedbackMsg('💾 Ctrl + S: Arquivo salvo com segurança!');
      }

      // Avança para o próximo passo da missão ou próxima missão
      if (s.stepIdx + 1 < s.currentMission.steps.length) {
        setStepIdx(s.stepIdx + 1);
      } else {
        setMissionCompleteFlash(true);
        advanceTimerRef.current = setTimeout(() => {
          const nextMIdx = s.missionIdx + 1;
          if (nextMIdx >= s.missions.length) {
            finishLevel(true, nextScore, nextCorrect, s.wrongSteps, nextMaxCombo, s.hearts);
          } else {
            setMissionIdx(nextMIdx);
            setStepIdx(0);
            setupMissionVisuals(s.missions[nextMIdx], s.currentLevel);
          }
        }, 850);
      }
    } else {
      // Errou o atalho
      soundEngine.playWrong();
      setKeyStatus('err');
      setCombo(0);
      setWrongSteps((prev) => prev + 1);
      setShaking(true);
      setTimeout(() => setShaking(false), 420);

      if (s.currentLevel.showAnswer) {
        setShowHint(true);
      }
      setFeedbackMsg(
        `❌ Ops! Você apertou Ctrl + ${key.toUpperCase()}. ${
          s.currentLevel.showAnswer ? `Tente Ctrl + ${expected.toUpperCase()}!` : 'Clique em "Ver Dica" se precisar!'
        }`
      );
    }
  };

  useEffect(() => {
    stateRef.current = {
      currentLevel,
      missions,
      currentMission,
      currentStep,
      missionIdx,
      stepIdx,
      docText,
      clipboardText,
      missionCompleteFlash,
      combo,
      maxCombo,
      score,
      correctSteps,
      wrongSteps,
      hearts,
      timeLeftMs,
      paused,
    };
  }, [
    currentLevel,
    missions,
    currentMission,
    currentStep,
    missionIdx,
    stepIdx,
    docText,
    clipboardText,
    missionCompleteFlash,
    combo,
    maxCombo,
    score,
    correctSteps,
    wrongSteps,
    hearts,
    timeLeftMs,
    paused,
  ]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  // Captura global de atalhos enquanto a partida está ativa (com preventDefault!)
  useEffect(() => {
    if (mode !== 'playing') return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Control' || e.key === 'Meta') {
        setCtrlHeld(true);
        return;
      }

      if (e.ctrlKey || e.metaKey) {
        const lower = e.key.toLowerCase();
        if (CAPTURED_KEYS.has(lower)) {
          e.preventDefault();
          e.stopPropagation();
          if (e.repeat) return;
          setCtrlHeld(true);
          triggerStepAction(lower);
        }
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'Control' || e.key === 'Meta') {
        setCtrlHeld(false);
      }
    };

    const handleBlur = () => setCtrlHeld(false);

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Cronômetro suave para o Nível 3 (Corrida dos Atalhos)
  useEffect(() => {
    if (mode !== 'playing' || !currentLevel.timed || missionCompleteFlash || paused) return undefined;

    const interval = setInterval(() => {
      setTimeLeftMs((prev) => {
        if (prev <= 100) {
          const s = stateRef.current;
          soundEngine.playWrong();
          setCombo(0);
          setWrongSteps((w) => w + 1);
          setShaking(true);
          setTimeout(() => setShaking(false), 420);

          const nextHearts = Math.max(0, s.hearts - 1);
          setHearts(nextHearts);

          if (nextHearts <= 0) {
            clearInterval(interval);
            finishLevel(false, s.score, s.correctSteps, s.wrongSteps + 1, s.maxCombo, 0);
            return 0;
          }

          setFeedbackMsg('⏱️ Tempo esgotado! Perdeu 1 coração ❤️ — tente novamente!');
          return s.currentLevel.timePerMission * 1000;
        }
        return prev - 100;
      });
    }, 100);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, currentLevel.timed, missionCompleteFlash, missionIdx, paused]);

  // =========================================================
  // TELA 1: HUB + MANUAL VISUAL DE ATALHOS (TERMINAL ESCURO)
  // =========================================================
  if (mode === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10 space-y-4">
        {/* Banner principal */}
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#1E3A8A] to-[#0C1530] text-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#FFD700] border-3 border-[#0C1530] flex items-center justify-center shadow-[0_3px_0_#0C1530] shrink-0">
                <Zap className="w-8 h-8 text-[#0C1530] fill-[#E60012]" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  PRÁTICA REAL NO TECLADO FÍSICO
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  LABORATÓRIO DE ATALHOS 64
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Aperte os atalhos de verdade no teclado (Ctrl + C, V, Z, S...) e veja a mágica no Bloco 64!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/{SHORTCUT_LEVELS.length * 3}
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

        {/* Manual de Atalhos (Estilo Terminal Retrô Escuro) */}
        <div className="terminal-tips-box p-4">
          <div className="flex items-center gap-2 mb-3">
            <Keyboard className="w-5 h-5 text-[#38BDF8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              MANUAL DE ATALHOS — DICAS RÁPIDAS (SEGUROS NO NAVEGADOR)
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {SHORTCUT_MANUAL.map((item) => (
              <div key={item.key} className="terminal-tip-item p-3 space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="px-2 py-0.5 rounded-lg bg-[#0F172A] border border-[#38BDF8]/60 font-mono text-xs font-black text-[#FFD700]">
                    {item.combo}
                  </span>
                  <span className="text-lg leading-none">{item.emoji}</span>
                </div>
                <div className="font-extrabold text-xs sm:text-sm text-[#38BDF8]">
                  {item.name}
                </div>
                <p className="text-[11px] font-semibold text-slate-300 leading-snug">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Níveis Progressivos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {SHORTCUT_LEVELS.map((lvl) => {
            const saved = atalhosProgress[lvl.id] || {};
            const stars = saved.stars || 0;
            const missionsCount = (SHORTCUT_MISSIONS[lvl.id] || []).length;

            return (
              <div
                key={lvl.id}
                className="panel-n64 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`bg-gradient-to-r ${lvl.color} text-white p-3.5 border-b-4 border-[#0C1530]`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                        {lvl.badge}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((i) => (
                          <PowerStar key={i} size={16} filled={i < stars} />
                        ))}
                      </div>
                    </div>
                    <h3 className="font-arcade text-sm sm:text-base leading-snug text-n64-sm-shadow">
                      {lvl.title}
                    </h3>
                  </div>

                  <div className="p-3.5 space-y-2">
                    <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                      {lvl.subtitle}
                    </p>
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-700">
                        🎯 {missionsCount} missões
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E]">
                        ⭐ +{lvl.xpBase} XP base
                      </span>
                    </div>
                    {saved.bestScore > 0 && (
                      <div className="text-xs font-extrabold text-[#00A859]">
                        🏆 Recorde: {saved.bestScore} pts ({saved.bestAccuracy || 0}%)
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3.5 pt-0">
                  <button
                    type="button"
                    onClick={() => startLevel(lvl.id)}
                    className="btn-n64 btn-n64-yellow w-full py-2.5 text-xs sm:text-sm font-arcade justify-center"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    PRATICAR NÍVEL {lvl.number}!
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
  // TELA 3: RESULTADO FINAL
  // =========================================================
  if (mode === 'result' && resultSummary) {
    const nextLevel = SHORTCUT_LEVELS.find((l) => l.number === currentLevel.number + 1);

    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10">
        <ConfettiBurst active={Boolean(resultSummary.passed)} />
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
                ? 'MISSÕES CONCLUÍDAS! DEDOS TURBO! ⚡'
                : 'FIM DE JOGO — TENTE NOVAMENTE!'}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-white/95 mt-1">
              {currentLevel.title}
            </p>
            <div className="flex justify-center gap-2 mt-3">
              {[0, 1, 2].map((i) => (
                <PowerStar key={i} size={36} filled={i < resultSummary.stars} />
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl border-2 border-[#0C1530] bg-slate-50 p-3 text-center">
                <div className="text-[11px] font-extrabold text-slate-500">PRECISÃO</div>
                <div className="font-arcade text-lg text-[#0038A8]">
                  {resultSummary.accuracy}%
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#0C1530] bg-slate-50 p-3 text-center">
                <div className="text-[11px] font-extrabold text-slate-500">COMBO MÁX</div>
                <div className="font-arcade text-lg text-[#EA580C]">
                  {resultSummary.maxCombo}x 🔥
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#0C1530] bg-slate-50 p-3 text-center">
                <div className="text-[11px] font-extrabold text-slate-500">PONTOS</div>
                <div className="font-arcade text-lg text-[#00A859]">
                  {resultSummary.score}
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#0C1530] bg-[#FEF3C7] p-3 text-center">
                <div className="text-[11px] font-extrabold text-[#92400E]">XP GANHO</div>
                <div className="font-arcade text-lg text-[#D97706] flex items-center justify-center gap-1">
                  <GoldCoin size={18} />+{resultSummary.xpEarned}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => startLevel(currentLevel.id)}
                className="btn-n64 btn-n64-blue px-4 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <RotateCcw className="w-4 h-4" />
                JOGAR DE NOVO
              </button>

              {nextLevel && resultSummary.passed && (
                <button
                  type="button"
                  onClick={() => startLevel(nextLevel.id)}
                  className="btn-n64 btn-n64-green px-4 py-2.5 text-xs sm:text-sm font-arcade"
                >
                  PRÓXIMO NÍVEL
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
                PAINEL DE ATALHOS
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 2: PARTIDA ATIVA NO MINI EDITOR "BLOCO 64"
  // =========================================================
  if (!currentMission || !currentStep) return null;

  const timerPercent = currentLevel.timed
    ? Math.max(0, Math.min(100, (timeLeftMs / (currentLevel.timePerMission * 1000)) * 100))
    : 100;

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-10 space-y-3.5">
      {/* HUD Superior */}
      <div className="panel-n64 bg-[#0C1530] text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
              soundEngine.playTab();
              setMode('hub');
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            SAIR
          </button>
          <RetroAvatar avatarId={currentPlayer?.avatarId} size={28} />
          <div>
            <div className="font-arcade text-xs text-[#FFD700] leading-tight">
              {currentLevel.shortTitle.toUpperCase()}
            </div>
            <div className="text-[11px] font-bold text-sky-200">
              Missão {missionIdx + 1} de {missions.length}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {currentLevel.timed && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPaused((p) => !p);
              }}
              className={`btn-n64 px-2.5 py-1 text-[11px] font-arcade ${
                paused ? 'btn-n64-green' : 'btn-n64-yellow'
              }`}
              title={paused ? 'Continuar cronômetro' : 'Pausar cronômetro'}
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{paused ? 'CONTINUAR' : 'PAUSAR'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowTouchBar((v) => !v);
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
            title="Exibir ou ocultar botões clicáveis de atalho para celular/tablet"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#0038A8]" />
            <span className="hidden sm:inline">
              {showTouchBar ? 'OCULTAR BOTÕES' : 'BOTÕES NA TELA'}
            </span>
          </button>

          {currentLevel.timed && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 border border-white/20">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 ${
                    i < hearts
                      ? 'fill-[#FF3B5C] text-[#FF3B5C]'
                      : 'text-slate-500 opacity-40'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#EA580C]/25 border border-[#FB923C]/50 text-[#FDE047] font-arcade text-xs">
            <Flame className="w-3.5 h-3.5 fill-[#FB923C] text-[#FB923C]" />
            <span>{combo}x</span>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-[#FFD700] text-[#0C1530] font-arcade text-xs border-2 border-[#0C1530]">
            {score} PTS
          </div>
        </div>
      </div>

      {/* Barra de tempo no Nível 3 */}
      {currentLevel.timed && (
        <div className="panel-n64 bg-[#0C1530] px-3.5 py-2 flex items-center gap-3">
          <Timer className="w-4 h-4 text-[#FFD700] shrink-0" />
          <div className="n64-progress-track h-3.5 flex-1">
            <div
              className={`n64-progress-fill ${
                timerPercent <= 30
                  ? 'bg-gradient-to-r from-[#E60012] to-[#FF6B6B]'
                  : 'bg-gradient-to-r from-[#00A859] via-[#22E584] to-[#FFD700]'
              }`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
          <span className="font-arcade text-xs text-[#FFD700] w-16 text-right">
            {paused ? 'PAUSA' : `${(timeLeftMs / 1000).toFixed(1)}s`}
          </span>
        </div>
      )}

      {/* Barra opcional de botões clicáveis na tela (apoio para tablet/celular) */}
      {showTouchBar && (
        <div className="terminal-tips-box p-3 space-y-2">
          <div className="text-[11px] font-extrabold text-[#38BDF8]">
            📱 Botões de Atalho na Tela (toque para acionar se estiver sem teclado físico):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SHORTCUT_MANUAL.map((item) => (
              <button
                key={item.key}
                type="button"
                disabled={paused}
                onClick={() => triggerStepAction(item.key)}
                className="btn-n64 btn-n64-blue px-2.5 py-1.5 text-[11px] font-arcade"
              >
                <span>{item.emoji}</span>
                <span>{item.combo}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Painel de Missão Atual */}
      <div className="terminal-tips-box p-4 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-[#38BDF8]">
              MISSÃO ATUAL
            </div>
            <h2 className="font-arcade text-base sm:text-lg text-[#FFD700] leading-snug">
              {currentMission.title}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-200 mt-0.5">
              {currentMission.story}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentLevel.showAnswer ? (
              <span className="px-3 py-1.5 rounded-xl bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] font-arcade text-xs">
                APERTE: CTRL + {currentStep.key.toUpperCase()}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowHint((v) => !v);
                }}
                className="btn-n64 btn-n64-yellow px-3 py-1.5 text-xs font-arcade"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHint ? 'OCULTAR DICA' : 'VER DICA'}
              </button>
            )}
          </div>
        </div>

        {/* Checklist de passos da missão */}
        <div className="flex flex-wrap gap-2 pt-1">
          {currentMission.steps.map((st, idx) => {
            const done = idx < stepIdx || missionCompleteFlash;
            const active = idx === stepIdx && !missionCompleteFlash;
            return (
              <span
                key={`${currentMission.id}-${idx}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-extrabold border-2 ${
                  done
                    ? 'bg-[#00A859] border-[#22E584] text-white'
                    : active
                    ? 'bg-[#1E3A8A] border-[#FFD700] text-[#FFD700]'
                    : 'bg-[#1E293B] border-slate-600 text-slate-400'
                }`}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span>{idx + 1}.</span>}
                <span>{st.label}</span>
              </span>
            );
          })}
        </div>

        {showHint && (
          <div className="rounded-xl bg-[#1E293B] border border-[#FFD700]/60 px-3 py-2 text-xs font-bold text-[#FDE047]">
            💡 Dica: {currentStep.hint}
          </div>
        )}
      </div>

      {/* Mini Editor "Bloco 64" + Detector de Teclas ao Vivo */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 ${shaking ? 'animate-shake' : ''}`}>
        {/* Esquerda: Janela do Bloco 64 */}
        <div className="lg:col-span-8 panel-n64 bg-white overflow-hidden">
          {/* Barra superior da janela */}
          <div className="bg-[#1E293B] text-white px-4 py-2 flex items-center justify-between border-b-3 border-[#0C1530]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#EF4444]" />
              <span className="w-3 h-3 rounded-full bg-[#FACC15]" />
              <span className="w-3 h-3 rounded-full bg-[#22C55E]" />
              <span className="font-mono text-xs font-bold text-sky-200 ml-2">
                📝 Bloco 64 — {currentMission.docTitle}
              </span>
            </div>

            {isSaved ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00A859] text-white text-[10px] font-black animate-bounce">
                <Save className="w-3 h-3" />
                SALVO! 💾
              </span>
            ) : (
              <span className="text-[10px] font-bold text-slate-400">Editando...</span>
            )}
          </div>

          {/* Área de texto do documento */}
          <div className="p-4 sm:p-5 space-y-4">
            <div className="min-h-[110px] rounded-xl border-2 border-slate-300 bg-slate-50 p-4 flex items-center">
              {isCut ? (
                <span className="text-sm font-bold text-slate-400 italic">
                  ✂️ [Texto recortado e enviado para a Área de Transferência 64!]
                </span>
              ) : (
                <p
                  className={`text-base sm:text-lg leading-relaxed transition-all ${
                    isSelected
                      ? 'bg-[#2563EB] text-white px-2 py-1 rounded-lg shadow-sm'
                      : 'text-[#0C1530]'
                  } ${isBold ? 'font-black tracking-wide' : 'font-semibold'} ${
                    isItalic ? 'italic' : ''
                  }`}
                >
                  {docText}
                </p>
              )}
            </div>

            {/* Caixa de destino (para missões de Colar) */}
            {currentMission.hasTargetBox && (
              <div
                className={`rounded-xl border-3 border-dashed p-3.5 transition-all ${
                  pastedText
                    ? 'bg-[#DCFCE7] border-[#00A859] text-[#065F46]'
                    : 'bg-[#EFF6FF] border-[#3B82F6] text-[#1E3A8A]'
                }`}
              >
                <div className="text-[10px] font-black uppercase tracking-wider mb-1">
                  📥 CAIXA DE DESTINO / COFRE
                </div>
                <div className="font-arcade text-sm sm:text-base">
                  {pastedText || 'Aguardando você colar aqui com o atalho...'}
                </div>
              </div>
            )}

            {/* Barra de feedback */}
            <div
              className={`rounded-xl border-2 px-3.5 py-2.5 text-xs sm:text-sm font-extrabold min-h-[44px] flex items-center ${
                keyStatus === 'ok'
                  ? 'bg-[#DCFCE7] border-[#00A859] text-[#065F46]'
                  : keyStatus === 'err'
                  ? 'bg-[#FEE2E2] border-[#E60012] text-[#991B1B]'
                  : 'bg-slate-100 border-slate-300 text-slate-700'
              }`}
            >
              {feedbackMsg ||
                '⌨️ Use o seu teclado físico: segure CTRL (ou Cmd no Mac) e aperte a tecla do atalho!'}
            </div>
          </div>
        </div>

        {/* Direita: Detector de Teclas 3D + Área de Transferência 64 */}
        <div className="lg:col-span-4 space-y-3.5">
          {/* Detector de Teclas ao Vivo */}
          <div className="panel-n64 bg-[#0C1530] text-white p-4 text-center space-y-3">
            <div className="font-arcade text-xs text-[#FFD700]">
              ⌨️ DETECTOR DE TECLAS AO VIVO
            </div>

            <div className="flex items-center justify-center gap-2.5 py-2">
              <div
                className={`px-4 py-3 rounded-xl border-3 font-arcade text-sm transition-all ${
                  ctrlHeld
                    ? 'bg-[#FFD700] text-[#0C1530] border-white translate-y-1 shadow-none'
                    : 'bg-[#1E293B] text-white border-[#475569] shadow-[0_5px_0_#020617]'
                }`}
              >
                CTRL
              </div>
              <span className="font-arcade text-lg text-[#38BDF8]">+</span>
              <div
                className={`w-14 py-3 rounded-xl border-3 font-arcade text-base transition-all ${
                  keyStatus === 'ok'
                    ? 'bg-[#00A859] text-white border-[#22E584] translate-y-1'
                    : keyStatus === 'err'
                    ? 'bg-[#E60012] text-white border-[#FCA5A5] translate-y-1'
                    : 'bg-[#1E293B] text-[#FFD700] border-[#475569] shadow-[0_5px_0_#020617]'
                }`}
              >
                {lastPressedKey || '?'}
              </div>
            </div>

            <div className="text-[11px] font-bold text-sky-200">
              Funciona com <span className="text-[#FFD700]">Ctrl</span> (Windows) ou{' '}
              <span className="text-[#FFD700]">⌘ Cmd</span> (Mac)
            </div>
          </div>

          {/* Área de Transferência 64 */}
          <div className="panel-n64 bg-white p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 font-arcade text-xs text-[#0038A8]">
              <Clipboard className="w-4 h-4" />
              <span>ÁREA DE TRANSFERÊNCIA 64</span>
            </div>
            <div className="min-h-[64px] rounded-xl border-2 border-slate-300 bg-slate-50 p-2.5 text-xs font-bold text-slate-700 break-words">
              {clipboardText ? (
                <span className="text-[#065F46]">📋 “{clipboardText}”</span>
              ) : (
                <span className="text-slate-400 italic">Vazia — copie ou recorte algo!</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
