import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  Heart,
  Keyboard,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  Zap,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  TYPING_LEVELS,
  buildTypingQueue,
} from '../../data/typingData';
import { VirtualKeyboardGuide } from './VirtualKeyboardGuide';
import { ConfettiBurst, GoldCoin, PowerStar, RetroAvatar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

/**
 * Obstáculo Retrô 64-bit (Vírus Cibernético animado em SVG leve)
 */
function CyberVirusSVG({ blasted = false }) {
  return (
    <svg
      width="62"
      height="62"
      viewBox="0 0 64 64"
      className={`transition-transform duration-200 ${blasted ? 'scale-150 opacity-0 rotate-45' : 'animate-bounce-gentle'}`}
      aria-hidden="true"
    >
      <g stroke="#0C1530" strokeWidth="3" strokeLinejoin="round">
        <line x1="32" y1="4" x2="32" y2="14" stroke="#E60012" strokeWidth="4" />
        <line x1="32" y1="50" x2="32" y2="60" stroke="#E60012" strokeWidth="4" />
        <line x1="4" y1="32" x2="14" y2="32" stroke="#E60012" strokeWidth="4" />
        <line x1="50" y1="32" x2="60" y2="32" stroke="#E60012" strokeWidth="4" />
        <line x1="12" y1="12" x2="20" y2="20" stroke="#FFD700" strokeWidth="3.5" />
        <line x1="52" y1="12" x2="44" y2="20" stroke="#FFD700" strokeWidth="3.5" />
        <line x1="12" y1="52" x2="20" y2="44" stroke="#FFD700" strokeWidth="3.5" />
        <line x1="52" y1="52" x2="44" y2="44" stroke="#FFD700" strokeWidth="3.5" />
        <circle cx="32" cy="32" r="20" fill="#E60012" />
        <circle cx="32" cy="32" r="14" fill="#991B1B" />
      </g>
      {/* Olhos malvados arcade */}
      <polygon points="21,26 29,30 22,33" fill="#FFD700" />
      <polygon points="43,26 35,30 42,33" fill="#FFD700" />
      <path d="M23 40 L27 37 L32 41 L37 37 L41 40" stroke="#FFFFFF" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const RAIN_LANES = [18, 40, 62, 82];

export function TypingGameView({
  currentPlayer,
  onSaveTypingResult,
  onExit,
}) {
  // 'hub' | 'briefing' | 'playing' | 'result'
  const [phase, setPhase] = useState('hub');
  const [activeLevel, setActiveLevel] = useState(TYPING_LEVELS[0]);

  // Estado da partida
  const [queue, setQueue] = useState([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [composingText, setComposingText] = useState('');
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [wrongChars, setWrongChars] = useState(0);
  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);

  // Temporizador e animações da arena
  const [wordTimeLimit, setWordTimeLimit] = useState(12);
  const [wordTimeLeftMs, setWordTimeLeftMs] = useState(12000);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [wrongKey, setWrongKey] = useState('');
  const [avatarAction, setAvatarAction] = useState('idle'); // 'idle' | 'attack' | 'hurt'
  const [damageBanner, setDamageBanner] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [liveWpm, setLiveWpm] = useState(0);

  // Estado específico do Modo Chuva de Palavras (Arcade)
  const [rainDrops, setRainDrops] = useState([]);
  const [rainLockedId, setRainLockedId] = useState(null);
  const [rainTyped, setRainTyped] = useState('');
  const [rainPopped, setRainPopped] = useState(null);

  const inputRef = useRef(null);
  const startedAtRef = useRef(0);
  const finishedRef = useRef(false);
  const correctCharsRef = useRef(0);
  const rainPoolRef = useRef([]);
  const rainPoolIdxRef = useRef(0);
  const rainNextIdRef = useRef(1);
  const statsRef = useRef({
    wordsCompleted: 0,
    correctChars: 0,
    wrongChars: 0,
    maxCombo: 0,
    score: 0,
    rainLockedId: null,
  });

  useEffect(() => {
    correctCharsRef.current = correctChars;
    statsRef.current = {
      wordsCompleted,
      correctChars,
      wrongChars,
      maxCombo,
      score,
      rainLockedId,
    };
  }, [wordsCompleted, correctChars, wrongChars, maxCombo, score, rainLockedId]);

  useEffect(() => {
    if (phase !== 'playing' || paused || activeLevel.isDojo) return undefined;
    const interval = setInterval(() => {
      const elapsedMin = Math.max(0.05, (Date.now() - startedAtRef.current) / 60000);
      setLiveWpm(Math.round(correctCharsRef.current / 5 / elapsedMin));
    }, 500);
    return () => clearInterval(interval);
  }, [phase, paused, activeLevel.isDojo]);

  const typingProgress = currentPlayer?.progress?.digitacao || {};
  const bestOverallWpm = typingProgress.bestWpm || 0;

  const currentWord = queue[wordIndex] || '';

  const focusInput = () => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
  };

  const openBriefing = (level) => {
    soundEngine.playTab();
    setActiveLevel(level);
    setPhase('briefing');
  };

  const startLevelNow = (levelObj) => {
    const lvl = levelObj || activeLevel;
    const words = buildTypingQueue(lvl.id);
    const initialLimit = lvl.timePerWord || 12;

    soundEngine.playClick();
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    setActiveLevel(lvl);
    setQueue(words);
    setWordIndex(0);
    setTyped('');
    setComposingText('');
    setHearts(3);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectChars(0);
    setWrongChars(0);
    setWordsCompleted(0);
    setPaused(false);
    setShowKeyboard(Boolean(lvl.isDojo || lvl.defaultKeyboardOn));
    setWordTimeLimit(initialLimit);
    setWordTimeLeftMs(initialLimit * 1000);
    setWrongFlash(false);
    setWrongKey('');
    setAvatarAction('idle');
    setDamageBanner(false);
    setResultData(null);
    setLiveWpm(0);

    if (lvl.isRain) {
      rainPoolRef.current = words;
      rainPoolIdxRef.current = 2;
      rainNextIdRef.current = 3;
      const firstWord = words[0] || 'sol';
      const secondWord = words.find((w, i) => i > 0 && w[0] !== firstWord[0]) || words[1] || 'rede';
      setRainDrops([
        { id: 1, word: firstWord, x: 26, y: 4, speed: 1.05 },
        { id: 2, word: secondWord, x: 72, y: -18, speed: 1.05 },
      ]);
      setRainLockedId(null);
      setRainTyped('');
      setRainPopped(null);
    } else {
      setRainDrops([]);
      setRainLockedId(null);
      setRainTyped('');
      setRainPopped(null);
    }

    setPhase('playing');
    focusInput();
  };

  const finishSession = ({
    won,
    finalWordsCompleted,
    finalCorrectChars,
    finalWrongChars,
    finalMaxCombo,
    finalScore,
  }) => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const elapsedMin = Math.max(0.08, (Date.now() - startedAtRef.current) / 60000);
    const wpm = Math.round(finalCorrectChars / 5 / elapsedMin);
    const totalAttempts = finalCorrectChars + finalWrongChars;
    const accuracy = totalAttempts > 0 ? Math.round((finalCorrectChars / totalAttempts) * 100) : 100;

    let stars = 0;
    let xpEarned = 0;

    if (activeLevel.isDojo) {
      stars = won ? 3 : 0;
      xpEarned = won ? activeLevel.xpRewardBase : 0;
    } else if (activeLevel.isInfinite || activeLevel.isRain) {
      stars = finalWordsCompleted >= 15 ? 3 : finalWordsCompleted >= 8 ? 2 : finalWordsCompleted >= 3 ? 1 : 0;
      xpEarned = Math.min(180, finalWordsCompleted * 10 + Math.round(wpm * 0.5));
    } else {
      if (won) {
        stars = accuracy >= 92 && wpm >= 20 ? 3 : accuracy >= 80 ? 2 : 1;
        xpEarned = activeLevel.xpRewardBase + stars * 15 + Math.min(40, finalMaxCombo * 4);
      } else {
        xpEarned = Math.max(10, finalWordsCompleted * 4);
      }
    }

    const isArcadePass = (activeLevel.isInfinite || activeLevel.isRain) && finalWordsCompleted >= 3;
    if (won || isArcadePass) {
      soundEngine.playVictory();
    } else {
      soundEngine.playDefeat();
    }

    const isNewWpmRecord = !activeLevel.isDojo && wpm > bestOverallWpm && wpm > 0;

    if (onSaveTypingResult) {
      onSaveTypingResult({
        levelId: activeLevel.id,
        wpm,
        accuracy,
        score: finalScore,
        stars,
        xpEarned,
        passed: won || isArcadePass,
      });
    }

    setResultData({
      won,
      wpm,
      accuracy,
      maxCombo: finalMaxCombo,
      score: finalScore,
      wordsCompleted: finalWordsCompleted,
      stars,
      xpEarned,
      isNewWpmRecord,
    });
    setPhase('result');
  };

  // Cronômetro suave de 100ms para mover o vírus e detectar dano (apenas nos Testes Reais horizontais)
  useEffect(() => {
    if (phase !== 'playing' || paused || activeLevel.isDojo || activeLevel.isRain || !currentWord) {
      return undefined;
    }

    const interval = setInterval(() => {
      setWordTimeLeftMs((prev) => {
        if (prev <= 100) {
          // Tempo esgotado — obstáculo encostou no avatar!
          soundEngine.playWrong();
          setAvatarAction('hurt');
          setDamageBanner(true);
          setCombo(0);
          setTyped('');
          setComposingText('');
          setTimeout(() => setAvatarAction('idle'), 520);
          setTimeout(() => setDamageBanner(false), 1200);

          setHearts((h) => {
            const nextH = h - 1;
            if (nextH <= 0) {
              clearInterval(interval);
              finishSession({
                won: false,
                finalWordsCompleted: wordsCompleted,
                finalCorrectChars: correctChars,
                finalWrongChars: wrongChars,
                finalMaxCombo: maxCombo,
                finalScore: score,
              });
            }
            return Math.max(0, nextH);
          });

          // Avança para a próxima palavra (ou recicla no modo infinito)
          setWordIndex((idx) => {
            if (idx + 1 < queue.length) return idx + 1;
            if (activeLevel.isInfinite) return 0;
            return idx;
          });

          return wordTimeLimit * 1000;
        }
        return prev - 100;
      });
    }, 100);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, paused, activeLevel, currentWord, wordTimeLimit, wordIndex, queue.length]);

  // Motor Arcade do Modo "Chuva de Palavras" (palavras caem do topo e aceleram gradualmente)
  useEffect(() => {
    if (phase !== 'playing' || paused || !activeLevel.isRain) {
      return undefined;
    }

    const pickNextRainWord = (activeDrops) => {
      const pool = rainPoolRef.current;
      if (!pool.length) return 'saber';
      const usedFirstLetters = new Set(activeDrops.map((d) => d.word[0]));
      for (let tries = 0; tries < pool.length; tries += 1) {
        const candidate = pool[rainPoolIdxRef.current % pool.length];
        rainPoolIdxRef.current += 1;
        if (!usedFirstLetters.has(candidate[0])) {
          return candidate;
        }
      }
      const fallback = pool[rainPoolIdxRef.current % pool.length];
      rainPoolIdxRef.current += 1;
      return fallback;
    };

    const interval = setInterval(() => {
      if (finishedRef.current) return;

      setRainDrops((prevDrops) => {
        const destroyedCount = statsRef.current.wordsCompleted;
        const speedNow = Math.min(2.45, 1.05 + destroyedCount * 0.045);
        const maxActive = destroyedCount >= 14 ? 4 : destroyedCount >= 6 ? 3 : 2;

        const moved = prevDrops.map((d) => ({
          ...d,
          y: d.y + speedNow,
        }));

        const hitFloor = moved.filter((d) => d.y >= 85);
        const alive = moved.filter((d) => d.y < 85);

        if (hitFloor.length > 0) {
          soundEngine.playWrong();
          setAvatarAction('hurt');
          setDamageBanner(true);
          setCombo(0);
          setTimeout(() => setAvatarAction('idle'), 480);
          setTimeout(() => setDamageBanner(false), 1100);

          if (hitFloor.some((d) => d.id === statsRef.current.rainLockedId)) {
            setRainLockedId(null);
            setRainTyped('');
          }

          setHearts((h) => {
            const nextH = Math.max(0, h - hitFloor.length);
            if (nextH <= 0) {
              clearInterval(interval);
              finishSession({
                won: false,
                finalWordsCompleted: statsRef.current.wordsCompleted,
                finalCorrectChars: statsRef.current.correctChars,
                finalWrongChars: statsRef.current.wrongChars,
                finalMaxCombo: statsRef.current.maxCombo,
                finalScore: statsRef.current.score,
              });
            }
            return nextH;
          });
        }

        const highestY = alive.length > 0 ? Math.min(...alive.map((d) => d.y)) : 100;
        if (alive.length < maxActive && (alive.length === 0 || highestY > 18)) {
          const busyLanes = new Set(alive.filter((d) => d.y < 32).map((d) => d.x));
          const freeLanes = RAIN_LANES.filter((lane) => !busyLanes.has(lane));
          const chosenLane =
            freeLanes.length > 0
              ? freeLanes[Math.floor(Math.random() * freeLanes.length)]
              : RAIN_LANES[Math.floor(Math.random() * RAIN_LANES.length)];
          const word = pickNextRainWord(alive);
          const id = rainNextIdRef.current;
          rainNextIdRef.current += 1;
          alive.push({ id, word, x: chosenLane, y: -4, speed: speedNow });
        }

        return alive;
      });
    }, 100);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, paused, activeLevel]);

  const handleRainInputChange = (rawVal) => {
    if (!rawVal) return;
    const lastChar = rawVal.slice(-1).toLowerCase();
    if (!lastChar || lastChar === ' ') return;

    const lockedDrop = rainLockedId !== null
      ? rainDrops.find((d) => d.id === rainLockedId)
      : null;

    if (lockedDrop) {
      const candidate = rainTyped + lastChar;
      if (lockedDrop.word.startsWith(candidate)) {
        const nextCorrect = correctChars + 1;
        setCorrectChars(nextCorrect);
        setWrongKey('');

        if (candidate === lockedDrop.word) {
          // Destruiu a palavra da chuva!
          const nextCombo = combo + 1;
          const nextMaxCombo = Math.max(maxCombo, nextCombo);
          const nextWords = wordsCompleted + 1;
          const heightBonus = Math.max(10, Math.round((100 - lockedDrop.y) * 0.8));
          const nextScore = score + 100 + heightBonus + nextCombo * 15;

          soundEngine.playCorrect(nextCombo);
          setAvatarAction('attack');
          setRainPopped({ word: lockedDrop.word, x: lockedDrop.x, y: lockedDrop.y });
          setTimeout(() => setAvatarAction('idle'), 320);
          setTimeout(() => setRainPopped(null), 420);

          setCombo(nextCombo);
          setMaxCombo(nextMaxCombo);
          setWordsCompleted(nextWords);
          setScore(nextScore);
          setRainDrops((prev) => prev.filter((d) => d.id !== lockedDrop.id));
          setRainLockedId(null);
          setRainTyped('');
        } else {
          soundEngine.playClick();
          setRainTyped(candidate);
        }
      } else {
        soundEngine.playWrong();
        setWrongChars((w) => w + 1);
        setCombo(0);
        setWrongFlash(true);
        setWrongKey(lastChar);
        setTimeout(() => setWrongFlash(false), 260);
        setTimeout(() => setWrongKey(''), 400);
      }
      return;
    }

    // Sem palavra travada: procura a palavra mais baixa que comece com essa letra
    const matching = rainDrops
      .filter((d) => d.y >= -6 && d.word.startsWith(lastChar))
      .sort((a, b) => b.y - a.y);

    if (matching.length > 0) {
      const target = matching[0];
      const nextCorrect = correctChars + 1;
      setCorrectChars(nextCorrect);
      setWrongKey('');
      setRainLockedId(target.id);
      setRainTyped(lastChar);
      soundEngine.playClick();
    } else {
      soundEngine.playWrong();
      setWrongChars((w) => w + 1);
      setCombo(0);
      setWrongFlash(true);
      setWrongKey(lastChar);
      setTimeout(() => setWrongFlash(false), 260);
      setTimeout(() => setWrongKey(''), 400);
    }
  };

  const handleTypingChange = (e) => {
    if (phase !== 'playing' || paused) return;
    const rawVal = e.target.value;

    if (activeLevel.isRain) {
      if (e.nativeEvent?.isComposing) {
        setComposingText(rawVal);
        return;
      }
      setComposingText('');
      handleRainInputChange(rawVal);
      return;
    }

    if (!currentWord) return;

    // Permite composição de acentos ABNT2 (ex: ´ + a -> á) sem acusar erro no meio
    if (e.nativeEvent?.isComposing) {
      setComposingText(rawVal);
      return;
    }
    setComposingText('');

    // Se usuário apagou, ignora (mantém o progresso já acertado)
    if (rawVal.length < typed.length) return;

    // Verifica se o que foi digitado corresponde exatamente ao prefixo da palavra alvo
    if (currentWord.startsWith(rawVal)) {
      const newlyTypedCount = rawVal.length - typed.length;
      const nextCorrectChars = correctChars + Math.max(1, newlyTypedCount);
      setTyped(rawVal);
      setCorrectChars(nextCorrectChars);
      setWrongKey('');

      if (rawVal === currentWord) {
        // Palavra concluída! Ataque do avatar!
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        const nextWords = wordsCompleted + 1;
        const speedBonus = activeLevel.isDojo
          ? 20
          : Math.round((wordTimeLeftMs / (wordTimeLimit * 1000)) * 80);
        const nextScore = score + 100 + speedBonus + nextCombo * 15;

        soundEngine.playCorrect(nextCombo);
        setAvatarAction('attack');
        setTimeout(() => setAvatarAction('idle'), 360);

        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);
        setWordsCompleted(nextWords);
        setScore(nextScore);
        setTyped('');

        // Checa se encerrou o nível
        if (!activeLevel.isInfinite && wordIndex + 1 >= queue.length) {
          finishSession({
            won: true,
            finalWordsCompleted: nextWords,
            finalCorrectChars: nextCorrectChars,
            finalWrongChars: wrongChars,
            finalMaxCombo: nextMaxCombo,
            finalScore: nextScore,
          });
          return;
        }

        // Avança para a próxima palavra
        const nextIdx = wordIndex + 1 < queue.length ? wordIndex + 1 : 0;
        setWordIndex(nextIdx);

        if (activeLevel.isInfinite) {
          // Aumenta velocidade gradualmente no Modo Infinito (até mínimo de 4.5s)
          const nextLimit = Math.max(4.5, Number((11 - nextWords * 0.28).toFixed(1)));
          setWordTimeLimit(nextLimit);
          setWordTimeLeftMs(nextLimit * 1000);
        } else if (!activeLevel.isDojo) {
          setWordTimeLeftMs((activeLevel.timePerWord || 12) * 1000);
        }
      } else {
        soundEngine.playClick();
      }
    } else {
      // Tecla errada!
      const badChar = rawVal.slice(-1);
      soundEngine.playWrong();
      setWrongChars((w) => w + 1);
      setCombo(0);
      setWrongFlash(true);
      setWrongKey(badChar);
      setTimeout(() => setWrongFlash(false), 320);
      setTimeout(() => setWrongKey(''), 450);
    }
  };

  // =========================================================================
  // 1. TELA INICIAL DO TURBO TECLAS 64 (DOJO EM DESTAQUE + NÍVEIS REAIS)
  // =========================================================================
  if (phase === 'hub') {
    const dojo = TYPING_LEVELS[0];
    const realLevels = TYPING_LEVELS.slice(1);
    const dojoDone = Boolean(typingProgress.dojo?.completed);

    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10">
        {/* Banner principal */}
        <div className="relative overflow-hidden rounded-3xl border-[4px] border-[#0C1530] shadow-[0_7px_0_#0C1530] bg-gradient-to-r from-[#0038A8] via-[#2563EB] to-[#00A859] text-white px-5 py-4 sm:px-6 sm:py-5 mb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-[11px] font-black mb-1.5">
                <Keyboard className="w-3.5 h-3.5" />
                <span>TREINO DE DIGITAÇÃO ABNT2</span>
              </div>
              <h2 className="font-arcade text-2xl sm:text-4xl text-n64-shadow">
                ⌨️ TURBO TECLAS 64
              </h2>
              <p className="text-xs sm:text-sm font-bold text-white/95 mt-1 max-w-2xl">
                Aprenda a digitar rápido com todos os dedos no Dojo e destrua os vírus cibernéticos nos testes de velocidade!
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-[#0C1530]/65 border-2 border-[#FFD700] text-center">
                <div className="text-[10px] font-extrabold text-[#38BDF8] uppercase">
                  Seu Recorde
                </div>
                <div className="font-arcade text-lg text-[#FFD700]">
                  {bestOverallWpm > 0 ? `${bestOverallWpm} PPM` : '-- PPM'}
                </div>
              </div>
              {onExit && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onExit();
                  }}
                  className="btn-n64 btn-n64-white px-3.5 py-2.5 text-xs font-arcade"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* DESTAQUE NO TOPO: DOJO DE TREINO */}
        <div className="card-n64 p-5 sm:p-6 mb-5 bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#ECFDF5] ring-4 ring-[#FFD700]">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#00A859] border-[3.5px] border-[#0C1530] shadow-[0_4px_0_#0C1530] flex items-center justify-center text-4xl shrink-0">
                {dojo.icon}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E60012] text-white border-2 border-[#0C1530] font-arcade text-[10px]">
                    FASE 0 • RECOMENDADO PARA COMEÇAR
                  </span>
                  {dojoDone && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#00A859] text-[#14532D] text-[10px] font-black">
                      <CheckCircle2 className="w-3 h-3" /> Concluído
                    </span>
                  )}
                </div>
                <h3 className="font-arcade text-xl sm:text-2xl text-[#0C1530]">
                  DOJO DE TREINO (SEM TEMPO / SEM DANO)
                </h3>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-0.5">
                  Teclado visual ABNT2 colorido por dedo sempre ligado! Complete 10 sequências sem pressão e ganhe <strong>+40 XP</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openBriefing(dojo)}
              className="btn-n64 btn-n64-green px-6 py-3.5 font-arcade text-sm sm:text-base shrink-0 w-full md:w-auto"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>ENTRAR NO DOJO</span>
            </button>
          </div>
        </div>

        {/* TESTES REAIS (NÍVEIS 1 A 4 + MODO INFINITO) */}
        <div className="mb-2 px-1 flex items-center gap-2">
          <span className="font-arcade text-xs sm:text-sm text-[#FFD700] text-n64-sm-shadow">
            ⚡ TESTES REAIS DE VELOCIDADE & COMBATE
          </span>
          <div className="h-[2px] flex-1 bg-white/25 rounded-full" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {realLevels.map((lvl) => {
            const rec = typingProgress[lvl.id] || { stars: 0, bestWpm: 0, completed: false };
            return (
              <div
                key={lvl.id}
                className={`card-n64 p-4 flex flex-col justify-between hover:-translate-y-1 transition-transform ${
                  lvl.isInfinite
                    ? 'bg-gradient-to-b from-[#FAF5FF] to-[#EDE9FE] ring-3 ring-[#7C3AED]'
                    : lvl.isRain
                    ? 'bg-gradient-to-b from-[#ECFEFF] to-[#DBEAFE] ring-3 ring-[#0284C7]'
                    : lvl.number === 4
                    ? 'bg-gradient-to-b from-[#FEF2F2] to-[#FEE2E2]'
                    : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span
                      className={`px-2 py-0.5 rounded-lg border-2 border-[#0C1530] font-arcade text-[10px] ${
                        lvl.isInfinite
                          ? 'bg-[#7C3AED] text-[#FFD700]'
                          : lvl.isRain
                          ? 'bg-[#0284C7] text-white'
                          : lvl.id === 'nivel-simbolos'
                          ? 'bg-[#0D9488] text-white'
                          : lvl.number === 4
                          ? 'bg-[#E60012] text-white'
                          : 'bg-[#0038A8] text-white'
                      }`}
                    >
                      {lvl.badge}
                    </span>
                    <span className="text-2xl">{lvl.icon}</span>
                  </div>

                  <h4 className="font-arcade text-sm text-[#0C1530] leading-snug">
                    {lvl.title}
                  </h4>
                  <p className="text-xs font-bold text-slate-600 mt-1 leading-snug">
                    {lvl.subtitle}
                  </p>

                  <div className="flex items-center justify-between bg-[#0C1530]/5 rounded-xl px-2.5 py-1.5 my-3 border border-[#0C1530]/10">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <PowerStar key={n} size={16} filled={rec.stars >= n} />
                      ))}
                    </div>
                    <span className="text-[11px] font-extrabold text-[#0038A8]">
                      {rec.bestWpm > 0
                        ? `${rec.bestWpm} PPM`
                        : lvl.isRain
                        ? 'Arcade'
                        : `${lvl.timePerWord}s/pal.`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openBriefing(lvl)}
                  className={`btn-n64 w-full py-2.5 font-arcade text-xs ${
                    lvl.isInfinite
                      ? 'btn-n64-purple'
                      : lvl.isRain
                      ? 'btn-n64-blue'
                      : lvl.number === 4
                      ? 'btn-n64-red'
                      : 'btn-n64-yellow'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>JOGAR</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 2. BRIEFING DO NÍVEL ("DICAS DE PREPARAÇÃO" ANTES DO CRONÔMETRO)
  // =========================================================================
  if (phase === 'briefing') {
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10 pt-2">
        <div className="card-n64 p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-[#0038A8] text-white border-2 border-[#0C1530] font-arcade text-xs">
              📋 DICAS DE PREPARAÇÃO
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPhase('hub');
              }}
              className="btn-n64 btn-n64-white px-3 py-1.5 text-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#FEF3C7] border-[3.5px] border-[#0C1530] shadow-[0_4px_0_#0C1530] flex items-center justify-center text-4xl shrink-0">
              {activeLevel.icon}
            </div>
            <div>
              <h2 className="font-arcade text-xl sm:text-3xl text-[#0C1530]">
                {activeLevel.title}
              </h2>
              <p className="text-sm font-bold text-slate-600">{activeLevel.subtitle}</p>
            </div>
          </div>

          <div className="terminal-tips-box p-4 sm:p-5 space-y-3">
            <h3 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              💡 {activeLevel.briefing.title}
            </h3>
            <ul className="space-y-2 text-slate-200">
              {activeLevel.briefing.bullets.map((tip, idx) => (
                <li
                  key={idx}
                  className="terminal-tip-item p-2.5 flex items-start gap-2.5 text-sm font-bold text-slate-100"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] keep-dark-ink font-arcade text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {!activeLevel.isDojo && (
              <button
                type="button"
                onClick={() => openBriefing(TYPING_LEVELS[0])}
                className="btn-n64 btn-n64-white px-4 py-3 text-xs sm:text-sm font-arcade"
              >
                🥋 TREINAR NO DOJO ANTES
              </button>
            )}

            <button
              type="button"
              onClick={() => startLevelNow(activeLevel)}
              className="btn-n64 btn-n64-green px-7 py-3.5 font-arcade text-base sm:text-lg flex-1 sm:flex-none ml-auto"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>COMEÇAR AGORA!</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 3. TELA DE RESULTADO (PPM, PRECISÃO, COMBO, ESTRELAS E XP)
  // =========================================================================
  if (phase === 'result' && resultData) {
    const nextLevel = !activeLevel.isInfinite
      ? TYPING_LEVELS.find((l) => l.number === activeLevel.number + 1)
      : null;

    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10 pt-2">
        <ConfettiBurst active={resultData.won || resultData.stars >= 1} />

        <div className="card-n64 p-6 sm:p-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1530] text-[#FFD700] font-arcade text-xs mb-3">
            <Trophy className="w-4 h-4" />
            <span>TURBO TECLAS 64 • {activeLevel.title}</span>
          </div>

          <h2
            className={`font-arcade text-3xl sm:text-5xl text-n64-shadow mb-2 ${
              resultData.won || activeLevel.isInfinite || activeLevel.isRain ? 'text-[#FFD700]' : 'text-[#FF4D5E]'
            }`}
          >
            {activeLevel.isDojo
              ? 'DOJO CONCLUÍDO! 🥋'
              : activeLevel.isRain
              ? 'FIM DA CHUVA! 🌧️'
              : activeLevel.isInfinite
              ? 'FIM DA CORRIDA! ⚡'
              : resultData.won
              ? 'NÍVEL CONCLUÍDO!'
              : 'FIM DE JOGO!'}
          </h2>

          {resultData.isNewWpmRecord && (
            <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] font-arcade text-xs mb-3 animate-bounce">
              <Sparkles className="w-4 h-4 text-[#E60012]" />
              <span>🏆 NOVO RECORDE! ({resultData.wpm} PPM)</span>
            </div>
          )}

          {/* Estrelas */}
          <div className="flex items-center justify-center gap-3 my-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className={resultData.stars >= n ? 'animate-star-pop' : 'opacity-40'}>
                <PowerStar size={54} filled={resultData.stars >= n} />
              </div>
            ))}
          </div>

          {/* Métricas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
            <div className="p-3 rounded-2xl bg-[#EFF6FF] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Velocidade</div>
              <div className="font-arcade text-xl text-[#0038A8] mt-0.5">
                {resultData.wpm} PPM
              </div>
              <div className="text-[11px] font-bold text-slate-600">Palavras/min</div>
            </div>

            <div className="p-3 rounded-2xl bg-[#ECFDF5] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Precisão</div>
              <div className="font-arcade text-xl text-[#00A859] mt-0.5">
                {resultData.accuracy}%
              </div>
              <div className="text-[11px] font-bold text-slate-600">
                {resultData.wordsCompleted} palavras
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FFFBEB] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Combo Máx</div>
              <div className="font-arcade text-xl text-[#D97706] mt-0.5">
                {resultData.maxCombo}x 🔥
              </div>
              <div className="text-[11px] font-bold text-slate-600">{resultData.score} pts</div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FEF2F2] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">XP Ganho</div>
              <div className="font-arcade text-xl text-[#E60012] mt-0.5 flex items-center justify-center gap-1">
                <GoldCoin size={20} />+{resultData.xpEarned}
              </div>
              <div className="text-[11px] font-bold text-slate-600">Salvo no Placar!</div>
            </div>
          </div>

          {/* Botões finais */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPhase('hub');
              }}
              className="btn-n64 btn-n64-white px-4 py-3 font-arcade text-xs sm:text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>VOLTAR</span>
            </button>

            {!activeLevel.isDojo && (
              <button
                type="button"
                onClick={() => openBriefing(TYPING_LEVELS[0])}
                className="btn-n64 btn-n64-blue px-4 py-3 font-arcade text-xs sm:text-sm"
              >
                🥋 TREINAR NO DOJO
              </button>
            )}

            <button
              type="button"
              onClick={() => startLevelNow(activeLevel)}
              className="btn-n64 btn-n64-yellow px-4 py-3 font-arcade text-xs sm:text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>JOGAR DE NOVO</span>
            </button>

            {activeLevel.isDojo ? (
              <button
                type="button"
                onClick={() => openBriefing(TYPING_LEVELS[1])}
                className="btn-n64 btn-n64-green px-6 py-3.5 font-arcade text-sm sm:text-base"
              >
                <span>ESTOU PRONTO — IR PARA O TESTE REAL!</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : nextLevel && resultData.won ? (
              <button
                type="button"
                onClick={() => openBriefing(nextLevel)}
                className="btn-n64 btn-n64-green px-6 py-3.5 font-arcade text-sm sm:text-base"
              >
                <span>PRÓXIMO NÍVEL</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 4. PARTIDA ATIVA (DOJO, CHUVA DE PALAVRAS OU ARENA HORIZONTAL!)
  // =========================================================================
  const lockedRainDrop = activeLevel.isRain && rainLockedId !== null
    ? rainDrops.find((d) => d.id === rainLockedId)
    : null;
  const nextExpectedChar = activeLevel.isRain
    ? lockedRainDrop
      ? lockedRainDrop.word[rainTyped.length] || ''
      : rainDrops[0]?.word[0] || ''
    : currentWord[typed.length] || '';
  const timeRatio = activeLevel.isDojo || activeLevel.isRain
    ? 1
    : Math.max(0, Math.min(1, wordTimeLeftMs / (wordTimeLimit * 1000)));
  // Posição horizontal do vírus: começa em 88% (direita) e avança até 16% (encostando no avatar)
  const virusLeftPercent = 16 + timeRatio * 72;
  const totalWordsInRun = activeLevel.isInfinite || activeLevel.isRain ? '∞' : queue.length;

  return (
    <section
      className="max-w-5xl mx-auto px-3 sm:px-5 pb-8 pt-1"
      onClick={focusInput}
    >
      {/* Input oculto para capturar teclado físico (com composição ABNT2) e celular */}
      <input
        ref={inputRef}
        type="text"
        value={activeLevel.isRain ? composingText : composingText || typed}
        onChange={handleTypingChange}
        onCompositionEnd={(e) => {
          setComposingText('');
          handleTypingChange(e);
        }}
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        aria-label="Campo de digitação"
        className="sr-only"
      />

      {/* Barra de controles superior */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playClick();
              setPhase('hub');
            }}
            className="btn-n64 btn-n64-white px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playClick();
              setPaused((p) => !p);
              if (paused) focusInput();
            }}
            className={`btn-n64 px-3 py-1.5 text-xs ${paused ? 'btn-n64-green' : 'btn-n64-yellow'}`}
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            <span>{paused ? 'Continuar' : 'Pausar'}</span>
          </button>

          {!activeLevel.isDojo && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClick();
                setShowKeyboard((v) => !v);
                focusInput();
              }}
              className="btn-n64 btn-n64-white px-3 py-1.5 text-xs"
              title="Mostrar ou ocultar o teclado guia ABNT2"
            >
              {showKeyboard ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {showKeyboard ? 'Ocultar Teclado Guia' : 'Mostrar Teclado Guia'}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!activeLevel.isDojo && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openBriefing(TYPING_LEVELS[0]);
              }}
              className="btn-n64 btn-n64-blue px-3 py-1.5 text-xs"
            >
              🥋 Dojo
            </button>
          )}
          <span className="px-3 py-1.5 rounded-xl bg-[#0C1530] border-2 border-[#FFD700] text-[#FFD700] font-arcade text-xs">
            PALAVRA {wordsCompleted + 1} / {totalWordsInRun}
          </span>
          {!activeLevel.isDojo && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0038A8] border-2 border-[#38BDF8] text-white font-arcade text-xs">
              <Zap className="w-3.5 h-3.5 text-[#FFD700] fill-[#FFD700]" />
              {liveWpm} PPM
            </span>
          )}
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FF6B00] border-2 border-[#0C1530] text-white font-arcade text-xs animate-bounce">
              <Flame className="w-3.5 h-3.5 fill-[#FFD700]" />
              {combo}x
            </span>
          )}
        </div>
      </div>

      {/* CARTÃO PRINCIPAL DA ARENA DE DIGITAÇÃO */}
      <div className={`card-n64 p-4 sm:p-5 space-y-4 relative ${wrongFlash || avatarAction === 'hurt' ? 'animate-shake' : ''}`}>
        {/* Overlay de Pausa */}
        {paused && (
          <div className="absolute inset-0 z-30 rounded-[19px] bg-[#0C1530]/85 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center">
            <div className="font-arcade text-3xl text-[#FFD700] mb-2">⏸ JOGO PAUSADO</div>
            <p className="text-sm font-bold text-white/85 mb-5">
              Descanse os dedos e clique abaixo para voltar de onde parou!
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClick();
                setPaused(false);
                focusInput();
              }}
              className="btn-n64 btn-n64-green px-6 py-3 font-arcade text-base"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>CONTINUAR</span>
            </button>
          </div>
        )}

        {/* CENA: DOJO | CHUVA DE PALAVRAS (ARCADE) | ARENA HORIZONTAL */}
        {activeLevel.isDojo ? (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-[#ECFDF5] to-[#FEF3C7] border-[3px] border-[#0C1530]">
            <div className="flex items-center gap-3">
              <RetroAvatar avatarId={currentPlayer?.avatarId || 'robo'} size={48} />
              <div>
                <div className="font-arcade text-sm sm:text-base text-[#00A859]">
                  🥋 DOJO DE TREINO — SEM PRESSÃO!
                </div>
                <div className="text-xs font-bold text-slate-700">
                  Siga a tecla destacada em amarelo no teclado abaixo. Sem tempo e sem perder vidas!
                </div>
              </div>
            </div>
            <div className="w-full sm:w-44">
              <div className="n64-progress-track h-3.5">
                <div
                  className="n64-progress-fill bg-gradient-to-r from-[#00A859] to-[#FFD700]"
                  style={{ width: `${Math.max(8, Math.round((wordsCompleted / queue.length) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        ) : activeLevel.isRain ? (
          <div className="relative rounded-2xl border-[3.5px] border-[#0C1530] bg-gradient-to-b from-[#06122E] via-[#0F2458] to-[#1E1B4B] p-4 overflow-hidden h-[340px] sm:h-[370px] flex flex-col justify-between select-none">
            {/* HUD da Chuva */}
            <div className="flex items-center justify-between gap-2 relative z-20">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((h) => (
                  <Heart
                    key={h}
                    className={`w-6 h-6 transition-all ${
                      h <= hearts
                        ? 'text-[#E60012] fill-[#E60012] drop-shadow-[0_2px_0_#0C1530]'
                        : 'text-slate-600 opacity-40'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#0284C7] text-white border-2 border-[#0C1530] font-pixel text-xs">
                  🌧️ {wordsCompleted} destruídas
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#0038A8] text-white border-2 border-[#0C1530] font-pixel text-xs">
                  <Zap className="w-3.5 h-3.5 fill-[#FFD700] text-[#FFD700]" />
                  {score}
                </span>
              </div>
            </div>

            {/* Aviso de Dano */}
            {damageBanner && (
              <div className="absolute inset-0 z-30 bg-[#E60012]/35 flex items-center justify-center pointer-events-none">
                <span className="px-4 py-1.5 rounded-xl bg-[#E60012] border-[3px] border-[#0C1530] text-white font-arcade text-sm sm:text-base shadow">
                  💥 UMA PALAVRA TOCOU O CHÃO!
                </span>
              </div>
            )}

            {/* Palavras caindo */}
            <div className="absolute inset-0 top-12 bottom-12 pointer-events-none">
              {rainDrops.map((drop) => {
                const isLocked = drop.id === rainLockedId;
                const isDanger = drop.y >= 65;
                return (
                  <div
                    key={drop.id}
                    style={{ left: `${drop.x}%`, top: `${drop.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-3.5 py-1.5 rounded-xl border-[3px] font-mono font-black text-lg sm:text-xl tracking-wider transition-[top] duration-100 ease-linear whitespace-nowrap ${
                      isLocked
                        ? 'bg-[#0C1530] border-[#FFD700] shadow-[0_0_16px_rgba(255,215,0,0.75)] scale-110 z-20'
                        : isDanger
                        ? 'bg-[#7F1D1D] border-[#FF4D5E] text-white z-10'
                        : 'bg-[#1E293B]/95 border-[#38BDF8] text-white z-10'
                    }`}
                  >
                    {drop.word.split('').map((ch, idx) => {
                      const matched = isLocked && idx < rainTyped.length;
                      const isNext = isLocked && idx === rainTyped.length;
                      return (
                        <span
                          key={idx}
                          className={
                            matched
                              ? 'text-[#34D399]'
                              : isNext
                              ? 'text-[#FFD700] underline decoration-2'
                              : 'text-white'
                          }
                        >
                          {ch}
                        </span>
                      );
                    })}
                  </div>
                );
              })}

              {rainPopped && (
                <div
                  style={{ left: `${rainPopped.x}%`, top: `${rainPopped.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 font-arcade text-sm text-[#FFD700] animate-ping"
                >
                  ✨ +100
                </div>
              )}
            </div>

            {/* Base / Chão protegido pelo Avatar */}
            <div className="relative z-10 border-t-[3px] border-dashed border-[#FF4D5E]/70 pt-1.5 flex items-center justify-between">
              <div
                className={`flex items-center gap-2 transition-transform ${
                  avatarAction === 'attack'
                    ? '-translate-y-1.5 scale-105'
                    : avatarAction === 'hurt'
                    ? 'ring-4 ring-[#E60012] rounded-xl bg-[#E60012]/40'
                    : ''
                }`}
              >
                <RetroAvatar avatarId={currentPlayer?.avatarId || 'robo'} size={36} />
                <span className="font-arcade text-[11px] text-[#38BDF8]">
                  {lockedRainDrop
                    ? `🎯 MIRANDO: ${lockedRainDrop.word.toUpperCase()}`
                    : '⌨️ DIGITE QUALQUER PALAVRA CAINDO!'}
                </span>
              </div>
              <span className="font-pixel text-[11px] text-[#FFD700]">
                VELOCIDADE {Math.min(10, 1 + Math.floor(wordsCompleted / 3))}x
              </span>
            </div>
          </div>
        ) : (
          <div className="relative rounded-2xl border-[3.5px] border-[#0C1530] bg-gradient-to-r from-[#09153A] via-[#10245E] to-[#1E1B4B] p-4 overflow-hidden min-h-[128px] flex flex-col justify-between">
            {/* HUD da Arena: Corações + Tempo + Pontos */}
            <div className="flex items-center justify-between gap-2 relative z-10">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((h) => (
                  <Heart
                    key={h}
                    className={`w-6 h-6 transition-all ${
                      h <= hearts
                        ? 'text-[#E60012] fill-[#E60012] drop-shadow-[0_2px_0_#0C1530]'
                        : 'text-slate-600 opacity-40'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border-2 border-[#0C1530] font-pixel text-xs ${
                    timeRatio <= 0.3 ? 'bg-[#E60012] text-white animate-pulse' : 'bg-[#FFD700] text-[#0C1530]'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  {(wordTimeLeftMs / 1000).toFixed(1)}s
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#0038A8] text-white border-2 border-[#0C1530] font-pixel text-xs">
                  <Zap className="w-3.5 h-3.5 fill-[#FFD700] text-[#FFD700]" />
                  {score}
                </span>
              </div>
            </div>

            {/* Aviso de Dano */}
            {damageBanner && (
              <div className="absolute inset-0 z-20 bg-[#E60012]/35 flex items-center justify-center pointer-events-none">
                <span className="px-4 py-1.5 rounded-xl bg-[#E60012] border-[3px] border-[#0C1530] text-white font-arcade text-sm sm:text-base shadow">
                  💥 DANO! TEMPO ESGOTADO!
                </span>
              </div>
            )}

            {/* Pista horizontal com Avatar à esquerda e Vírus avançando da direita */}
            <div className="relative h-16 mt-2 border-b-[3px] border-dashed border-[#38BDF8]/40">
              {/* Avatar do Jogador */}
              <div
                className={`absolute left-3 bottom-1 transition-all duration-200 ${
                  avatarAction === 'attack'
                    ? 'translate-x-3 -translate-y-2 scale-110'
                    : avatarAction === 'hurt'
                    ? '-translate-x-2 ring-4 ring-[#E60012] rounded-2xl bg-[#E60012]/50'
                    : ''
                }`}
              >
                <RetroAvatar avatarId={currentPlayer?.avatarId || 'robo'} size={54} />
              </div>

              {/* Raio retrô de ataque ao destruir a palavra */}
              {avatarAction === 'attack' && (
                <div
                  className="absolute left-16 bottom-6 h-3 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#FFD700] to-[#FFFFFF] shadow-[0_0_16px_#FFD700]"
                  style={{ width: `${Math.max(12, virusLeftPercent - 14)}%` }}
                />
              )}

              {/* Vírus Retrô avançando conforme o tempo corre */}
              <div
                style={{ left: `${virusLeftPercent}%` }}
                className="absolute bottom-0.5 -translate-x-1/2 transition-[left] duration-100 ease-linear"
              >
                <CyberVirusSVG blasted={avatarAction === 'attack'} />
              </div>
            </div>
          </div>
        )}

        {/* PALAVRA / FRASE ALVO EM FONTE GRANDE E ESPAÇADA (MODOS PADRÃO) OU BARRA DE MIRA (CHUVA) */}
        {activeLevel.isRain ? (
          <div
            className={`p-3.5 sm:p-4 rounded-2xl border-[3px] text-center cursor-text transition-colors ${
              wrongFlash
                ? 'bg-[#FEE2E2] border-[#E60012]'
                : 'bg-[#FFFDF7] border-[#0C1530]'
            }`}
          >
            <div className="text-[11px] font-black uppercase text-slate-500 mb-1">
              {lockedRainDrop
                ? 'Continue digitando a palavra travada (clique aqui para teclado no celular):'
                : 'Digite a primeira letra de qualquer palavra no céu para travar a mira:'}
            </div>
            <div className="font-mono font-black text-2xl sm:text-3xl tracking-widest min-h-[36px] flex items-center justify-center">
              {lockedRainDrop ? (
                lockedRainDrop.word.split('').map((ch, idx) => (
                  <span
                    key={idx}
                    className={
                      idx < rainTyped.length
                        ? 'text-[#00A859]'
                        : idx === rainTyped.length
                        ? 'bg-[#FFD700] text-[#0C1530] px-1 rounded'
                        : 'text-slate-400'
                    }
                  >
                    {ch}
                  </span>
                ))
              ) : (
                <span className="text-slate-400 text-base font-arcade">AGUARDANDO TECLA...</span>
              )}
            </div>
          </div>
        ) : (
          <div
            className={`p-5 sm:p-6 rounded-2xl border-[3.5px] text-center cursor-text transition-colors ${
              wrongFlash
                ? 'bg-[#FEE2E2] border-[#E60012]'
                : 'bg-[#FFFDF7] border-[#0C1530] shadow-[inset_0_3px_0_rgba(0,0,0,0.06)]'
            }`}
          >
            <div className="text-[11px] font-black uppercase text-slate-400 mb-2">
              Digite exatamente a sequência abaixo (clique aqui se precisar abrir o teclado no celular):
            </div>

            <div className="font-mono font-black text-2xl sm:text-4xl tracking-wider leading-relaxed flex flex-wrap items-center justify-center gap-y-2 select-none">
              {currentWord.split('').map((ch, idx) => {
                const isDone = idx < typed.length;
                const isCurrent = idx === typed.length;
                const displayChar = ch === ' ' ? '␣' : ch;

                return (
                  <span
                    key={idx}
                    className={`inline-block px-0.5 rounded-lg transition-all ${
                      isDone
                        ? 'text-[#00A859]'
                        : isCurrent
                        ? wrongFlash
                          ? 'bg-[#E60012] text-white scale-110'
                          : 'bg-[#FFD700] text-[#0C1530] border-b-[4px] border-[#0C1530] scale-110 px-1.5 mx-0.5'
                        : 'text-slate-400'
                    }`}
                  >
                    {displayChar}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* TECLADO VISUAL INTERATIVO ABNT2 */}
        {(activeLevel.isDojo || showKeyboard) && (
          <VirtualKeyboardGuide nextChar={nextExpectedChar} wrongKey={wrongKey} />
        )}
      </div>
    </section>
  );
}
