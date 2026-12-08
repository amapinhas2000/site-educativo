import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Flame,
  Play,
  Power,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  XCircle,
  BookOpen,
} from 'lucide-react';
import {
  PC_PARTS,
  BUILD_PC_LEVELS,
  shuffleParts,
} from '../../data/buildPcData';
import { getHardwareById } from '../../data/hardwareCatalog';
import { PcPartSVG } from './PcPartSVG';
import { ConfettiBurst, GoldCoin, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

/**
 * Exibe a foto real da peça (/images/hardware/...) em moldura retrô limpa
 * com fallback automático para o ícone SVG caso o arquivo ainda não exista.
 */
function PartPhotoThumb({ partId, alt, sizeClass = 'w-14 h-14', svgSize = 44 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const hw = getHardwareById(partId);
  const src = hw?.image || null;

  return (
    <div
      className={`${sizeClass} hardware-photo-frame rounded-xl bg-white border-2 border-[#0C1530]/20 flex items-center justify-center p-1 overflow-hidden shrink-0 shadow-xs`}
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain pointer-events-none"
        />
      ) : (
        <PcPartSVG partId={partId} size={svgSize} />
      )}
    </div>
  );
}

export function BuildPCGameView({
  currentPlayer,
  onSavePcBuildResult,
  onOpenTechCard,
  onExit,
}) {
  // 'hub' | 'playing' | 'result'
  const [phase, setPhase] = useState('hub');
  const [activeLevel, setActiveLevel] = useState(BUILD_PC_LEVELS[0]);
  const [benchParts, setBenchParts] = useState([]);
  const [installedIds, setInstalledIds] = useState([]);
  const [selectedPartId, setSelectedPartId] = useState(null);
  const [draggingPartId, setDraggingPartId] = useState(null);

  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [shaking, setShaking] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'ok' | 'err', text: string }
  const [poweredOn, setPoweredOn] = useState(false);
  const [resultData, setResultData] = useState(null);

  const startedAtRef = useRef(0);
  const finishedRef = useRef(false);
  const attemptsRef = useRef(0);
  const mistakesRef = useRef(0);
  const maxComboRef = useRef(0);

  useEffect(() => {
    attemptsRef.current = attempts;
    mistakesRef.current = mistakes;
    maxComboRef.current = maxCombo;
  }, [attempts, mistakes, maxCombo]);

  const pcProgress = currentPlayer?.progress?.montepc || {};

  const startLevel = (level) => {
    soundEngine.playClick();
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    setActiveLevel(level);
    setBenchParts(shuffleParts(PC_PARTS));
    setInstalledIds([]);
    setSelectedPartId(null);
    setDraggingPartId(null);
    setCombo(0);
    setMaxCombo(0);
    setAttempts(0);
    setMistakes(0);
    setTimeLeft(level.timeLimit || 60);
    setShaking(false);
    setFeedback(null);
    setPoweredOn(false);
    setResultData(null);
    setPhase('playing');
  };

  const finalizeRun = ({ won, finalAttempts, finalMistakes, finalMaxCombo }) => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const elapsedSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const correctCount = finalAttempts - finalMistakes;
    const accuracy =
      finalAttempts > 0 ? Math.round((correctCount / finalAttempts) * 100) : 0;

    let stars = 0;
    let xpEarned = 0;

    if (won) {
      stars = accuracy >= 90 ? 3 : accuracy >= 75 ? 2 : 1;
      const comboBonus = finalMaxCombo * 6;
      const speedBonus = activeLevel.timeLimit
        ? Math.max(0, Math.round(timeLeft * 0.8))
        : 0;
      xpEarned = activeLevel.xpBase + stars * 15 + comboBonus + speedBonus;
      soundEngine.playVictory();
    } else {
      xpEarned = Math.max(10, installedIds.length * 5);
      soundEngine.playDefeat();
    }

    if (onSavePcBuildResult) {
      onSavePcBuildResult({
        levelId: activeLevel.id,
        accuracy,
        elapsedSec,
        stars,
        xpEarned,
        passed: won,
      });
    }

    setResultData({
      won,
      accuracy,
      elapsedSec,
      maxCombo: finalMaxCombo,
      stars,
      xpEarned,
      installedCount: won ? PC_PARTS.length : installedIds.length,
    });

    if (won) {
      // Deixa o aluno ver o PC ligando (LEDs + ventoinhas girando) antes do cartão de resultado
      setPoweredOn(true);
      setTimeout(() => {
        setPhase('result');
      }, 1700);
    } else {
      setPhase('result');
    }
  };

  // Cronômetro regressivo no Nível 3 (Desafio do Técnico) — usando refs para não reiniciar o relógio a cada clique
  useEffect(() => {
    if (phase !== 'playing' || !activeLevel.timeLimit || poweredOn) return undefined;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          finalizeRun({
            won: false,
            finalAttempts: attemptsRef.current,
            finalMistakes: mistakesRef.current,
            finalMaxCombo: maxComboRef.current,
          });
          return 0;
        }
        if (prev <= 6) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, activeLevel.timeLimit, poweredOn]);

  const attemptInstall = (partId, targetSlotId) => {
    if (!partId || poweredOn || installedIds.includes(targetSlotId)) return;

    const part = PC_PARTS.find((p) => p.id === partId);
    if (!part) return;

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (partId === targetSlotId) {
      const nextInstalled = [...installedIds, partId];
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);

      soundEngine.playCorrect(nextCombo);
      setInstalledIds(nextInstalled);
      setSelectedPartId(null);
      setDraggingPartId(null);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setFeedback({ type: 'ok', text: part.successExplain });

      if (nextInstalled.length >= PC_PARTS.length) {
        finalizeRun({
          won: true,
          finalAttempts: nextAttempts,
          finalMistakes: mistakes,
          finalMaxCombo: nextMaxCombo,
        });
      }
    } else {
      const nextMistakes = mistakes + 1;
      soundEngine.playWrong();
      setMistakes(nextMistakes);
      setCombo(0);
      setShaking(true);
      setTimeout(() => setShaking(false), 420);
      setFeedback({ type: 'err', text: part.wrongHint });
    }
  };

  // =========================================================================
  // 1. HUB DO MONTE SEU PC 64 (DICAS RÁPIDAS + 3 NÍVEIS PROGRESSIVOS)
  // =========================================================================
  if (phase === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10">
        {/* Banner principal */}
        <div className="relative overflow-hidden rounded-3xl border-[4px] border-[#0C1530] shadow-[0_7px_0_#0C1530] bg-gradient-to-r from-[#0F766E] via-[#0038A8] to-[#4C1D95] text-white px-5 py-4 sm:px-6 sm:py-5 mb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-[11px] font-black mb-1.5">
                <Cpu className="w-3.5 h-3.5" />
                <span>LABORATÓRIO PRÁTICO DE HARDWARE</span>
              </div>
              <h2 className="font-arcade text-2xl sm:text-4xl text-n64-shadow">
                🛠️ MONTE SEU PC 64
              </h2>
              <p className="text-xs sm:text-sm font-bold text-white/95 mt-1 max-w-2xl">
                Arraste (ou clique) cada peça para o encaixe certo dentro do gabinete e ligue o computador para ganhar XP!
              </p>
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

        {/* CARTÃO DE DICAS RÁPIDAS DAS 7 PEÇAS (Estilo Terminal Retrô Escuro) */}
        <div className="terminal-tips-box p-4 sm:p-5 mb-5">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-[#38BDF8]" />
            <h3 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              DICAS RÁPIDAS — CONHEÇA AS 7 PEÇAS DO COMPUTADOR
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
            {PC_PARTS.map((part) => (
              <div
                key={part.id}
                className="terminal-tip-item p-2.5 flex flex-col items-center text-center"
              >
                <PartPhotoThumb
                  partId={part.id}
                  alt={part.name}
                  sizeClass="w-16 h-14"
                  svgSize={40}
                />
                <div className="font-arcade text-[11px] text-[#38BDF8] mt-1.5 leading-tight">
                  {part.shortName}
                </div>
                <div className="text-[10px] font-bold text-slate-300 mt-0.5 leading-snug">
                  {part.roleSummary}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3 NÍVEIS PROGRESSIVOS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BUILD_PC_LEVELS.map((lvl) => {
            const rec = pcProgress[lvl.id] || { stars: 0, bestAccuracy: 0, bestTime: 0, completed: false };
            return (
              <div
                key={lvl.id}
                className={`card-n64 p-5 flex flex-col justify-between hover:-translate-y-1 transition-transform ${
                  lvl.number === 3
                    ? 'bg-gradient-to-b from-[#FEF2F2] to-[#FEE2E2] ring-3 ring-[#E60012]'
                    : lvl.number === 1
                    ? 'bg-gradient-to-b from-[#FFFFFF] to-[#ECFDF5]'
                    : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-xl border-2 border-[#0C1530] font-arcade text-xs ${
                        lvl.number === 3
                          ? 'bg-[#E60012] text-white'
                          : lvl.number === 2
                          ? 'bg-[#0038A8] text-white'
                          : 'bg-[#00A859] text-white'
                      }`}
                    >
                      {lvl.badge}
                    </span>
                    <span className="text-3xl">{lvl.icon}</span>
                  </div>

                  <h4 className="font-arcade text-base sm:text-lg text-[#0C1530]">
                    {lvl.title}
                  </h4>
                  <p className="text-xs sm:text-sm font-bold text-slate-600 mt-1">
                    {lvl.subtitle}
                  </p>

                  <div className="flex items-center justify-between bg-[#0C1530]/5 rounded-2xl px-3 py-2 my-4 border border-[#0C1530]/10">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((n) => (
                        <PowerStar key={n} size={20} filled={rec.stars >= n} />
                      ))}
                    </div>
                    <span className="text-xs font-extrabold text-[#0038A8]">
                      {rec.completed
                        ? `${rec.bestAccuracy}% • ${rec.bestTime}s`
                        : `+${lvl.xpBase} XP`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startLevel(lvl)}
                  className={`btn-n64 w-full py-3 font-arcade text-sm ${
                    lvl.number === 3
                      ? 'btn-n64-red'
                      : lvl.number === 2
                      ? 'btn-n64-blue'
                      : 'btn-n64-green'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{rec.completed ? 'MONTAR DE NOVO' : 'COMEÇAR MONTAGEM!'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 2. TELA DE VITÓRIA / TEMPO ESGOTADO
  // =========================================================================
  if (phase === 'result' && resultData) {
    const nextLevel = BUILD_PC_LEVELS.find((l) => l.number === activeLevel.number + 1);

    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10 pt-2">
        <ConfettiBurst active={resultData.won} />

        <div className="card-n64 p-6 sm:p-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1530] text-[#FFD700] font-arcade text-xs mb-3">
            <Trophy className="w-4 h-4" />
            <span>MONTE SEU PC 64 • {activeLevel.title}</span>
          </div>

          <h2
            className={`font-arcade text-3xl sm:text-5xl text-n64-shadow mb-2 ${
              resultData.won ? 'text-[#FFD700]' : 'text-[#FF4D5E]'
            }`}
          >
            {resultData.won ? 'PC LIGADO COM SUCESSO! ⚡' : 'TEMPO ESGOTADO! ⏱️'}
          </h2>

          <p className="font-bold text-slate-700 text-sm sm:text-base mb-4">
            {resultData.won
              ? 'Todas as 7 peças foram encaixadas corretamente e o computador iniciou perfeitamente!'
              : `Você encaixou ${resultData.installedCount} de 7 peças. Tente novamente para ligar o PC!`}
          </p>

          <div className="flex items-center justify-center gap-3 my-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className={resultData.stars >= n ? 'animate-star-pop' : 'opacity-40'}>
                <PowerStar size={54} filled={resultData.stars >= n} />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
            <div className="p-3 rounded-2xl bg-[#ECFDF5] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Precisão</div>
              <div className="font-arcade text-xl text-[#00A859] mt-0.5">
                {resultData.accuracy}%
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#EFF6FF] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Tempo</div>
              <div className="font-arcade text-xl text-[#0038A8] mt-0.5">
                {resultData.elapsedSec}s
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FFFBEB] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Combo Máx</div>
              <div className="font-arcade text-xl text-[#D97706] mt-0.5">
                {resultData.maxCombo}x 🔥
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FEF2F2] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">XP Ganho</div>
              <div className="font-arcade text-xl text-[#E60012] mt-0.5 flex items-center justify-center gap-1">
                <GoldCoin size={20} />+{resultData.xpEarned}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
            {onOpenTechCard && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  onOpenTechCard();
                }}
                className="btn-n64 btn-n64-purple px-5 py-3 font-arcade text-xs sm:text-sm"
              >
                <span>🪪 VER CARTEIRINHA 64</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPhase('hub');
              }}
              className="btn-n64 btn-n64-white px-5 py-3 font-arcade text-xs sm:text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>NÍVEIS</span>
            </button>

            <button
              type="button"
              onClick={() => startLevel(activeLevel)}
              className="btn-n64 btn-n64-blue px-5 py-3 font-arcade text-xs sm:text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>MONTAR DE NOVO</span>
            </button>

            {nextLevel && resultData.won && (
              <button
                type="button"
                onClick={() => startLevel(nextLevel)}
                className="btn-n64 btn-n64-green px-6 py-3 font-arcade text-sm sm:text-base"
              >
                <span>PRÓXIMO NÍVEL</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 3. MONTAGEM ATIVA (GABINETE INTERATIVO + BANCADA DE PEÇAS)
  // =========================================================================
  const activePartId = draggingPartId || selectedPartId;
  const activePartObj = PC_PARTS.find((p) => p.id === activePartId) || null;
  const remainingParts = benchParts.filter((p) => !installedIds.includes(p.id));
  const motherboardInstalled = installedIds.includes('placa-mae');

  const renderSlot = (part) => {
    const isInstalled = installedIds.includes(part.id);
    const isGuidedMatch = activeLevel.mode === 'guided' && activePartId === part.id && !isInstalled;
    const isMotherboard = part.id === 'placa-mae';

    if (isMotherboard) {
      // Encaixe de fundo da Placa-Mãe + alvo superior claro para clicar/soltar
      return (
        <div
          key={part.id}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const dragged = e.dataTransfer.getData('text/plain') || draggingPartId;
            attemptInstall(dragged, 'placa-mae');
          }}
          onClick={() => {
            if (selectedPartId && !isInstalled) {
              attemptInstall(selectedPartId, 'placa-mae');
            }
          }}
          style={{
            left: part.slotBox.left,
            top: part.slotBox.top,
            width: part.slotBox.width,
            height: part.slotBox.height,
          }}
          className={`absolute rounded-2xl border-[3px] transition-all ${
            isInstalled
              ? 'bg-[#0F766E]/90 border-[#22E584] shadow-[inset_0_0_24px_rgba(34,229,132,0.3)]'
              : isGuidedMatch
              ? 'bg-[#FFD700]/25 border-[#FFD700] border-dashed ring-4 ring-[#FFD700] animate-pulse cursor-pointer'
              : 'bg-[#0F172A]/75 border-slate-500 border-dashed hover:border-[#38BDF8] cursor-pointer'
          }`}
        >
          {!isInstalled ? (
            <div className="px-2.5 py-1 text-[10px] sm:text-[11px] font-black text-[#FFD700] text-center bg-[#0C1530]/80 rounded-t-xl border-b border-white/15">
              {activeLevel.mode === 'guided' ? '🧩 Encaixe: Placa-Mãe' : `❓ ${part.slotClue}`}
            </div>
          ) : (
            <div className="px-2 py-0.5 text-[9px] font-black text-[#86EFAC] uppercase tracking-wider">
              ✔ Placa-Mãe Instalada
            </div>
          )}
        </div>
      );
    }

    return (
      <button
        key={part.id}
        type="button"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const dragged = e.dataTransfer.getData('text/plain') || draggingPartId;
          attemptInstall(dragged, part.id);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (selectedPartId && !isInstalled) {
            attemptInstall(selectedPartId, part.id);
          }
        }}
        style={{
          left: part.slotBox.left,
          top: part.slotBox.top,
          width: part.slotBox.width,
          height: part.slotBox.height,
        }}
        className={`absolute z-20 rounded-xl border-[2.5px] p-1 flex flex-col items-center justify-center text-center transition-all ${
          isInstalled
            ? 'bg-[#0C1530]/90 border-[#22E584] shadow-[0_3px_0_#0C1530] animate-star-pop cursor-default'
            : isGuidedMatch
            ? 'bg-[#FFD700]/30 border-[#FFD700] border-dashed ring-4 ring-[#FFD700] animate-pulse cursor-pointer'
            : 'bg-[#1E293B]/85 border-slate-400 border-dashed hover:border-[#FFD700] hover:bg-[#1E3A8A]/70 cursor-pointer'
        }`}
      >
        {isInstalled ? (
          <>
            <PcPartSVG partId={part.id} size={36} poweredOn={poweredOn} />
            <span className="text-[9px] font-black text-[#22E584] leading-tight mt-0.5 truncate max-w-full">
              {part.shortName}
            </span>
          </>
        ) : (
          <span className="text-[9px] sm:text-[10px] font-black text-white leading-tight px-1">
            {activeLevel.mode === 'guided' ? part.shortName : part.slotClue}
          </span>
        )}
      </button>
    );
  };

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-8 pt-1">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPhase('hub');
            }}
            className="btn-n64 btn-n64-white px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Níveis</span>
          </button>
          <span className="px-3 py-1.5 rounded-xl bg-[#0038A8] text-white border-2 border-[#0C1530] font-arcade text-xs">
            {activeLevel.title}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {activeLevel.timeLimit && (
            <span
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border-2 border-[#0C1530] font-pixel text-xs ${
                timeLeft <= 10 ? 'bg-[#E60012] text-white animate-pulse' : 'bg-[#FFD700] text-[#0C1530]'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              {timeLeft}s
            </span>
          )}
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FF6B00] border-2 border-[#0C1530] text-white font-arcade text-xs">
              <Flame className="w-3.5 h-3.5 fill-[#FFD700]" />
              {combo}x
            </span>
          )}
          <span className="px-3 py-1.5 rounded-xl bg-[#0C1530] border-2 border-[#FFD700] text-[#FFD700] font-arcade text-xs">
            PEÇAS: {installedIds.length} / {PC_PARTS.length}
          </span>
        </div>
      </div>

      {/* Área Principal: Gabinete (Esquerda) + Bancada de Peças (Direita) */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 ${shaking ? 'animate-shake' : ''}`}>
        {/* GABINETE N64 INTERATIVO */}
        <div className="lg:col-span-7 card-n64-dark p-4 text-white flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <span
                className={`w-3.5 h-3.5 rounded-full border border-white/60 ${
                  poweredOn ? 'bg-[#22E584] shadow-[0_0_12px_#22E584]' : 'bg-[#E60012]'
                }`}
              />
              <span className="font-arcade text-xs sm:text-sm text-[#FFD700]">
                {poweredOn ? '⚡ PC LIGADO — SISTEMA INICIADO!' : 'GABINETE SABER-64 (INTERIOR)'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-black">
              <Power className={`w-4 h-4 ${poweredOn ? 'text-[#22E584]' : 'text-slate-400'}`} />
              <span>{poweredOn ? 'ON' : 'OFF'}</span>
            </div>
          </div>

          {/* Interior do Gabinete */}
          <div
            className={`relative w-full h-[330px] sm:h-[365px] rounded-2xl border-[4px] overflow-hidden transition-all ${
              poweredOn
                ? 'border-[#22E584] bg-gradient-to-br from-[#0B1D48] via-[#0F2C59] to-[#1E1B4B] shadow-[0_0_32px_rgba(34,229,132,0.5)]'
                : 'border-slate-600 bg-gradient-to-br from-[#0F172A] to-[#1E293B]'
            }`}
          >
            {/* Faixa LED RGB lateral quando ligado */}
            <div
              className={`absolute right-0 top-0 bottom-0 w-2 transition-all ${
                poweredOn
                  ? 'bg-gradient-to-b from-[#0038A8] via-[#E60012] via-[#FFD700] to-[#00A859] shadow-[0_0_18px_#FFD700]'
                  : 'bg-slate-700'
              }`}
            />

            {/* Trilhas decorativas quando a placa-mãe está instalada */}
            {motherboardInstalled && (
              <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#38BDF8_1px,transparent_1px)] [background-size:14px_14px]" />
            )}

            {/* Renderiza todos os 7 encaixes */}
            {PC_PARTS.map((part) => renderSlot(part))}

            {/* Mini tela retrô BIOS 64 + Banner celebratório quando liga */}
            {poweredOn && (
              <div className="absolute inset-x-4 bottom-3 z-30 space-y-2 animate-star-pop">
                <div className="mx-auto max-w-sm rounded-xl bg-[#04122B]/95 border-[3px] border-[#22E584] px-3 py-2 font-mono text-[11px] text-[#22E584] shadow-[0_0_24px_rgba(34,229,132,0.5)]">
                  <div className="flex items-center justify-between border-b border-[#22E584]/35 pb-1 mb-1 text-[#FFD700] font-black">
                    <span>BIOS 64 v1.0</span>
                    <span>POST: OK</span>
                  </div>
                  <div>CPU + RAM + SSD + GPU ...... [OK]</div>
                  <div>COOLER + FONTE ............. [OK]</div>
                  <div className="text-white font-bold mt-0.5">&gt; HARDWARE OK! INICIANDO SABER-OS...</div>
                </div>
                <div className="p-2 rounded-xl bg-[#00A859] border-[3px] border-[#0C1530] text-white font-arcade text-xs sm:text-sm text-center shadow-lg flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#FFD700]" />
                  <span>BIOS 64 — HARDWARE OK! LIGANDO O PC...</span>
                </div>
              </div>
            )}
          </div>

          {/* Feedback de 1 linha abaixo do gabinete */}
          <div className="mt-3 min-h-[48px] flex items-center">
            {feedback ? (
              <div
                className={`w-full px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold flex items-center gap-2 ${
                  feedback.type === 'ok'
                    ? 'bg-[#DCFCE7] border-[#00A859] text-[#14532D]'
                    : 'bg-[#FEE2E2] border-[#E60012] text-[#991B1B]'
                }`}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#00A859] shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#E60012] shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            ) : (
              <div className="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white/85">
                {activePartObj
                  ? `👉 Peça selecionada: ${activePartObj.name} — agora clique no encaixe correspondente no gabinete!`
                  : '💡 Arraste uma peça da bancada para o gabinete (ou clique na peça e depois no encaixe).'}
              </div>
            )}
          </div>
        </div>

        {/* BANCADA DE PEÇAS (DIREITA) */}
        <div className="lg:col-span-5 card-n64 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-arcade text-sm sm:text-base text-[#0038A8]">
                🧰 BANCADA DE PEÇAS ({remainingParts.length})
              </h3>
              <span className="text-[11px] font-extrabold text-slate-500">
                Arraste ou clique
              </span>
            </div>

            {remainingParts.length === 0 ? (
              <div className="py-16 text-center rounded-2xl bg-[#ECFDF5] border-2 border-[#00A859] text-[#14532D] font-arcade text-sm">
                🎉 TODAS AS PEÇAS INSTALADAS!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {remainingParts.map((part) => {
                  const isSelected = selectedPartId === part.id;
                  return (
                    <div
                      key={part.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', part.id);
                        setDraggingPartId(part.id);
                        setSelectedPartId(part.id);
                      }}
                      onDragEnd={() => setDraggingPartId(null)}
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedPartId((prev) => (prev === part.id ? null : part.id));
                      }}
                      className={`p-3 rounded-2xl border-[3px] flex flex-col items-center text-center cursor-grab active:cursor-grabbing transition-all select-none ${
                        isSelected
                          ? 'bg-[#FEF08A] border-[#0C1530] shadow-[0_5px_0_#0C1530] -translate-y-1 ring-3 ring-[#0038A8]'
                          : 'bg-white border-[#0C1530]/35 hover:border-[#0038A8] hover:-translate-y-0.5 shadow-[0_3px_0_rgba(12,21,48,0.2)]'
                      }`}
                    >
                      <PartPhotoThumb
                        partId={part.id}
                        alt={part.name}
                        sizeClass="w-20 h-16"
                        svgSize={46}
                      />
                      <div className="font-arcade text-xs text-[#0C1530] mt-1.5 leading-tight">
                        {part.name}
                      </div>
                      {activeLevel.mode === 'guided' && (
                        <div className="text-[10px] font-bold text-slate-600 mt-0.5 leading-snug">
                          {part.roleSummary}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t-2 border-slate-200 flex items-center justify-between text-xs font-bold text-slate-600">
            <span>Tentativas: {attempts}</span>
            <span>Erros: {mistakes}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
