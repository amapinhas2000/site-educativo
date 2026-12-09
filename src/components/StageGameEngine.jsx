import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  Timer,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Zap,
  Trophy,
  Volume2,
} from 'lucide-react';
import { getStageQuestions, HABITATS_META } from '../data';
import { QuestionVisual } from './QuestionVisual';
import { ConfettiBurst, GoldCoin, PowerStar } from './N64Art';
import { soundEngine } from '../utils/soundEngine';
import { speakTextPTBR, isSpeechSupported, stopSpeaking } from '../utils/speechHelper';
import {
  evaluateStagePerformance,
  getComboMultiplier,
  getLevelInfo,
} from '../utils/levelSystem';

const LETTERS = ['A', 'B', 'C', 'D'];
const MAX_STAGE_QUESTIONS = 8;

function shuffleCopy(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Sorteia até 8 perguntas aleatórias (sem repetir) e embaralha as alternativas
 * ajustando automaticamente o índice da resposta correta.
 */
function prepareStageQuestions(rawQuestions, maxCount = MAX_STAGE_QUESTIONS) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) return [];
  const picked = shuffleCopy(rawQuestions).slice(0, Math.min(maxCount, rawQuestions.length));

  return picked.map((q) => {
    if (!Array.isArray(q.options) || q.options.length <= 1) return q;
    const indexed = q.options.map((text, origIdx) => ({
      text,
      isCorrect: origIdx === q.correctIndex,
    }));
    const shuffledOpts = shuffleCopy(indexed);
    const nextCorrectIndex = shuffledOpts.findIndex((o) => o.isCorrect);

    return {
      ...q,
      options: shuffledOpts.map((o) => o.text),
      correctIndex: nextCorrectIndex >= 0 ? nextCorrectIndex : 0,
    };
  });
}

function HabitatThumb({ src, alt, fallbackEmoji }) {
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(src) && !failed;
  return (
    <span className="w-12 h-12 rounded-xl bg-white border-2 border-[#0C1530] overflow-hidden flex items-center justify-center text-2xl shrink-0">
      {showImg ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        fallbackEmoji
      )}
    </span>
  );
}

export function StageGameEngine({
  world,
  stageNumber,
  ranking = [],
  currentPlayerId = null,
  onCompleteStage,
  onExitToMap,
  onNextStage,
  onOpenRanking,
}) {
  const stageMeta = world.stages.find((s) => s.number === stageNumber) || world.stages[0];
  const [runSeed, setRunSeed] = useState(0);

  const questions = useMemo(
    () => prepareStageQuestions(getStageQuestions(world.id, stageNumber), MAX_STAGE_QUESTIONS),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [world.id, stageNumber, runSeed]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [timedOut, setTimedOut] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [questionXp, setQuestionXp] = useState(0);
  const [speedBonusXp, setSpeedBonusXp] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [floatingPopup, setFloatingPopup] = useState(null);
  const [finishedResult, setFinishedResult] = useState(null);
  const [visibleStars, setVisibleStars] = useState(0);

  const currentQuestion = questions[currentIndex];
  const timeLimit = currentQuestion?.timeLimit || stageMeta.timeLimit || null;
  const [timeLeft, setTimeLeft] = useState(timeLimit || 0);

  const answered = selectedIndex !== null || timedOut;
  const isCorrectAnswer = selectedIndex === currentQuestion?.correctIndex;

  // Cronômetro regressivo para Arena do Cálculo
  const tickRef = useRef(null);
  useEffect(() => {
    if (!timeLimit || answered || finishedResult) return undefined;

    tickRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(tickRef.current);
          setTimedOut(true);
          setStreak(0);
          soundEngine.playWrong();
          setShaking(true);
          setTimeout(() => setShaking(false), 450);
          return 0;
        }
        if (prev <= 5) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(tickRef.current);
  }, [timeLimit, answered, finishedResult, currentIndex, runSeed]);

  // Animação sequencial das estrelas na tela de vitória
  useEffect(() => {
    if (!finishedResult || !finishedResult.passed) {
      return undefined;
    }
    const timers = [];
    for (let i = 1; i <= finishedResult.stars; i += 1) {
      timers.push(
        setTimeout(() => {
          setVisibleStars(i);
          soundEngine.playStar(i - 1);
        }, 380 * i)
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [finishedResult]);

  const handleSelectOption = (optionIndex) => {
    if (answered || finishedResult) return;

    setSelectedIndex(optionIndex);
    const correct = optionIndex === currentQuestion.correctIndex;

    if (correct) {
      const nextStreak = streak + 1;
      const mult = getComboMultiplier(nextStreak);
      const baseXp = stageMeta.xpPerCorrect || 20;
      const earned = Math.round(baseXp * mult);
      const fastBonus = timeLimit && timeLeft >= Math.ceil(timeLimit * 0.5) ? 8 : 0;

      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setQuestionXp((x) => x + earned);
      setSpeedBonusXp((b) => b + fastBonus);

      soundEngine.playCorrect(nextStreak);
      setFloatingPopup({
        id: Date.now(),
        text: `+${earned + fastBonus} XP`,
        sub: nextStreak >= 2 ? `COMBO x${mult}! 🔥` : fastBonus > 0 ? 'BÔNUS VELOZ ⚡' : 'ACERTOU! ⭐',
      });
      setTimeout(() => setFloatingPopup(null), 1100);
    } else {
      setStreak(0);
      soundEngine.playWrong();
      setShaking(true);
      setTimeout(() => setShaking(false), 450);
    }
  };

  const handleNextQuestion = () => {
    stopSpeaking();
    soundEngine.playClick();
    if (currentIndex + 1 < questions.length) {
      const nextQ = questions[currentIndex + 1];
      const nextLimit = nextQ?.timeLimit || stageMeta.timeLimit || 0;
      setCurrentIndex((i) => i + 1);
      setSelectedIndex(null);
      setTimedOut(false);
      setTimeLeft(nextLimit);
    } else {
      setVisibleStars(0);
      // Encerrar fase e salvar resultados
      const perf = evaluateStagePerformance(correctCount, questions.length);
      const totalXpEarned = questionXp + speedBonusXp + perf.completionBonusXp;

      const saveOutcome = onCompleteStage({
        worldId: world.id,
        stageNumber,
        stars: perf.stars,
        xpEarned: totalXpEarned,
        percent: perf.percent,
        passed: perf.passed,
      });

      const prevLevel = saveOutcome ? getLevelInfo(saveOutcome.previousXp) : null;
      const newLevel = saveOutcome ? getLevelInfo(saveOutcome.newXp) : null;
      const leveledUp = Boolean(prevLevel && newLevel && newLevel.level > prevLevel.level);

      if (perf.passed) {
        soundEngine.playVictory();
        if (leveledUp) {
          setTimeout(() => soundEngine.playLevelUp(), 1250);
        }
      } else {
        soundEngine.playDefeat();
      }

      setFinishedResult({
        ...perf,
        correctCount,
        totalCount: questions.length,
        maxStreak,
        questionXp,
        speedBonusXp,
        totalXpEarned,
        leveledUp,
        newLevel,
      });
    }
  };

  const handleReplay = () => {
    soundEngine.playClick();
    setRunSeed((s) => s + 1);
    setCurrentIndex(0);
    setSelectedIndex(null);
    setTimedOut(false);
    setTimeLeft(stageMeta.timeLimit || 0);
    setCorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setQuestionXp(0);
    setSpeedBonusXp(0);
    setFinishedResult(null);
    setVisibleStars(0);
  };

  // Atalhos de teclado: 1-4 ou A-D para responder, Enter para avançar
  useEffect(() => {
    if (finishedResult || !currentQuestion) return undefined;

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (answered) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleNextQuestion();
        }
        return;
      }

      const key = e.key.toUpperCase();
      const map = { '1': 0, '2': 1, '3': 2, '4': 3, A: 0, B: 1, C: 2, D: 3 };
      if (key in map) {
        const optionIdx = map[key];
        if (optionIdx < (currentQuestion.options?.length || 0)) {
          e.preventDefault();
          handleSelectOption(optionIdx);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answered, finishedResult, currentIndex, currentQuestion]);

  // ======= TELA DE VITÓRIA / DERROTA =======
  if (finishedResult) {
    const maxStageNum = world.stages?.length || 5;
    const canGoNext = finishedResult.passed && world.id !== 'relampago' && stageNumber < maxStageNum;
    const myRankIdx = ranking.findIndex((p) => p.id === currentPlayerId);
    const myRank = myRankIdx >= 0 ? myRankIdx + 1 : null;
    const playerAbove = myRankIdx > 0 ? ranking[myRankIdx - 1] : null;
    const xpGap =
      playerAbove && myRankIdx >= 0
        ? Math.max(1, playerAbove.xp - ranking[myRankIdx].xp)
        : 0;

    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-12 pt-2">
        <ConfettiBurst active={finishedResult.passed} />

        <div className="card-n64 p-6 sm:p-8 text-center relative overflow-hidden">
          {/* Selo topo */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1530] text-[#FFD700] font-arcade text-xs sm:text-sm mb-3">
            {finishedResult.passed ? <Trophy className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
            <span>
              {world.name} • FASE {stageNumber}
            </span>
          </div>

          <h2
            className={`font-arcade text-3xl sm:text-5xl text-n64-shadow mb-2 ${
              finishedResult.passed ? 'text-[#FFD700]' : 'text-[#FF4D5E]'
            }`}
          >
            {finishedResult.passed ? 'FASE CONCLUÍDA!' : 'QUASE LÁ!'}
          </h2>

          <p className="font-bold text-slate-700 text-base sm:text-lg mb-5">
            {finishedResult.passed
              ? 'Mandou super bem! Você conquistou Estrelas e XP para o Placar Geral!'
              : 'Você precisa de pelo menos 70% de acertos (6 de 8) para liberar a próxima fase. Tente de novo!'}
          </p>

          {/* Estrelas animadas */}
          <div className="flex items-center justify-center gap-4 my-5">
            {[1, 2, 3].map((n) => {
              const earned = finishedResult.passed && visibleStars >= n;
              return (
                <div key={n} className={earned ? 'animate-star-pop' : 'opacity-45'}>
                  <PowerStar size={64} filled={earned} />
                </div>
              );
            })}
          </div>

          {/* Alerta de Subida de Nível */}
          {finishedResult.leveledUp && finishedResult.newLevel && (
            <div className="my-5 p-4 rounded-2xl bg-gradient-to-r from-[#FFD700] via-[#FFF066] to-[#FFD700] border-[3.5px] border-[#0C1530] shadow-[0_5px_0_#0C1530] animate-star-pop">
              <div className="font-arcade text-lg sm:text-2xl text-[#0C1530] flex items-center justify-center gap-2">
                <Sparkles className="w-6 h-6 text-[#E60012]" />
                <span>SUBIU PARA O NÍVEL {finishedResult.newLevel.level}!</span>
                <Sparkles className="w-6 h-6 text-[#E60012]" />
              </div>
              <div className="font-extrabold text-sm sm:text-base text-[#0038A8] mt-1">
                Novo Título Desbloqueado: “{finishedResult.newLevel.title}”
              </div>
            </div>
          )}

          {/* Resumo numérico */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
            <div className="p-3 rounded-2xl bg-[#EFF6FF] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Acertos</div>
              <div className="font-arcade text-xl text-[#0038A8] mt-0.5">
                {finishedResult.correctCount}/{finishedResult.totalCount}
              </div>
              <div className="text-xs font-black text-slate-600">{finishedResult.percent}%</div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FFFBEB] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Maior Combo</div>
              <div className="font-arcade text-xl text-[#D97706] mt-0.5">
                {finishedResult.maxStreak}x 🔥
              </div>
              <div className="text-xs font-black text-slate-600">Seguidos</div>
            </div>

            <div className="p-3 rounded-2xl bg-[#ECFDF5] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">Bônus Fase</div>
              <div className="font-arcade text-xl text-[#00A859] mt-0.5">
                +{finishedResult.completionBonusXp + finishedResult.speedBonusXp}
              </div>
              <div className="text-xs font-black text-slate-600">XP Extra</div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FEF2F2] border-[2.5px] border-[#0C1530]">
              <div className="text-[11px] font-extrabold text-slate-500 uppercase">XP Total</div>
              <div className="font-arcade text-xl text-[#E60012] mt-0.5 flex items-center justify-center gap-1">
                <GoldCoin size={20} />+{finishedResult.totalXpEarned}
              </div>
              <div className="text-xs font-black text-slate-600">Adicionado!</div>
            </div>
          </div>

          {/* Mini-Placar Competitivo ao Vivo */}
          {myRank && (
            <div className="my-4 p-3.5 rounded-2xl bg-[#0C1530] text-white border-[3px] border-[#FFD700] flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#FFD700] text-[#0C1530] font-arcade text-lg flex items-center justify-center border-2 border-white shrink-0">
                  {myRank}º
                </div>
                <div>
                  <div className="font-arcade text-xs sm:text-sm text-[#FFD700]">
                    {myRank === 1
                      ? '👑 VOCÊ É O LÍDER DO PLACAR!'
                      : `POSIÇÃO ATUAL: ${myRank}º DE ${ranking.length}`}
                  </div>
                  <div className="text-xs font-bold text-white/90 mt-0.5">
                    {myRank === 1
                      ? 'Continue jogando para defender sua coroa na turma!'
                      : `Faltam apenas ${xpGap} XP para ultrapassar ${playerAbove.username}!`}
                  </div>
                </div>
              </div>
              {onOpenRanking && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTab();
                    onOpenRanking();
                  }}
                  className="btn-n64 btn-n64-yellow px-3.5 py-2 text-xs font-arcade shrink-0"
                >
                  <Trophy className="w-4 h-4" />
                  <span>VER PLACAR</span>
                </button>
              )}
            </div>
          )}

          {/* Botões finais */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onExitToMap();
              }}
              className="btn-n64 btn-n64-white px-5 py-3.5 font-arcade text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>MAPA DO MUNDO</span>
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="btn-n64 btn-n64-blue px-5 py-3.5 font-arcade text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>JOGAR DE NOVO</span>
            </button>

            {canGoNext && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  onNextStage(stageNumber + 1);
                }}
                className="btn-n64 btn-n64-green px-6 py-3.5 font-arcade text-sm sm:text-base"
              >
                <span>FASE {stageNumber + 1}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // ======= TELA DE JOGO ATIVO =======
  const progressPercent = Math.round(((currentIndex + (answered ? 1 : 0)) / questions.length) * 100);
  const currentMult = getComboMultiplier(streak);
  const timerPercent = timeLimit ? Math.round((timeLeft / timeLimit) * 100) : 100;

  return (
    <section className="max-w-4xl mx-auto px-3 sm:px-5 pb-12 pt-1">
      {/* Barra superior da fase */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onExitToMap();
          }}
          className="btn-n64 btn-n64-white px-3.5 py-2 text-xs sm:text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Mapa</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Combo Badge */}
          {streak >= 2 && (
            <div className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FF6B00] border-[2.5px] border-[#0C1530] text-white font-arcade text-xs shadow-[0_3px_0_#0C1530] animate-bounce">
              <Flame className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
              <span>COMBO x{currentMult}</span>
            </div>
          )}

          {/* XP nesta fase */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0C1530] border-2 border-[#FFD700] text-[#FFD700] font-pixel text-xs">
            <Zap className="w-3.5 h-3.5 fill-[#FFD700]" />
            <span>+{questionXp + speedBonusXp} XP</span>
          </div>
        </div>
      </div>

      {/* Cartão principal da questão */}
      <div className={`card-n64 p-5 sm:p-7 relative ${shaking ? 'animate-shake' : ''}`}>
        {/* Popup flutuante de +XP */}
        {floatingPopup && (
          <div
            key={floatingPopup.id}
            className="pointer-events-none absolute top-14 left-1/2 z-30 animate-float-up text-center"
          >
            <div className="px-4 py-1.5 rounded-2xl bg-[#FFD700] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] font-arcade text-lg text-[#0C1530] whitespace-nowrap">
              {floatingPopup.text}
            </div>
            <div className="font-arcade text-xs text-[#00A859] text-n64-sm-shadow mt-0.5">
              {floatingPopup.sub}
            </div>
          </div>
        )}

        {/* Cabeçalho da fase + barra de progresso */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-xl bg-[#0038A8] text-white border-2 border-[#0C1530] font-arcade text-xs">
              FASE {stageNumber}: {stageMeta.title}
            </span>
            {currentQuestion.badge && (
              <span className="px-2.5 py-1 rounded-xl bg-[#FEF3C7] text-[#92400E] border-2 border-[#0C1530] text-[11px] font-black">
                {currentQuestion.badge}
              </span>
            )}
          </div>
          <span className="font-arcade text-sm text-[#0C1530]">
            DESAFIO {currentIndex + 1} / {questions.length}
          </span>
        </div>

        <div className="n64-progress-track h-3.5 w-full mb-4">
          <div
            className="n64-progress-fill bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#FFD700]"
            style={{ width: `${Math.max(8, progressPercent)}%` }}
          />
        </div>

        {/* Cronômetro Arcade (quando a fase possui tempo limite) */}
        {timeLimit && (
          <div className="mb-4 flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border-2 border-[#0C1530] font-pixel text-xs shrink-0 ${
                timeLeft <= 4
                  ? 'bg-[#E60012] text-white animate-pulse'
                  : 'bg-[#FEF3C7] text-[#0C1530]'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span>{timeLeft}s</span>
            </div>
            <div className="n64-progress-track h-3 flex-1">
              <div
                className={`n64-progress-fill ${
                  timeLeft <= 4
                    ? 'bg-[#E60012]'
                    : timeLeft <= Math.ceil(timeLimit * 0.5)
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#00A859]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Painel Visual Temático da Questão */}
        <div className="mb-5">
          <QuestionVisual visual={currentQuestion.visual} />
        </div>

        {/* Enunciado + Botão de Leitura em Voz Alta */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <h3 className="text-lg sm:text-2xl font-extrabold text-[#0C1530] leading-snug text-center sm:text-left flex-1">
            {currentQuestion.prompt}
          </h3>
          {isSpeechSupported() && (
            <button
              type="button"
              onClick={() => speakTextPTBR(currentQuestion.prompt)}
              className="btn-n64 btn-n64-yellow px-3 py-2 text-xs font-arcade shrink-0"
              title="Ouvir pergunta em voz alta"
              aria-label="Ouvir pergunta em voz alta"
            >
              <Volume2 className="w-4 h-4" />
              <span className="hidden sm:inline">OUVIR</span>
            </button>
          )}
        </div>

        {/* Alternativas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedIndex === idx;
            const isRight = idx === currentQuestion.correctIndex;

            let styleClass = 'btn-n64-white';
            if (answered) {
              if (isRight) {
                styleClass = 'btn-n64-green';
              } else if (isSelected && !isRight) {
                styleClass = 'btn-n64-red';
              } else {
                styleClass = 'btn-n64-white opacity-60';
              }
            }

            // Renderização especial: Teclas de Atalho (Mundo dos Bytes - Fase 2)
            if (currentQuestion.isShortcutOptions) {
              const keys = opt.split('+').map((k) => k.trim());
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(idx)}
                  className={`btn-n64 ${styleClass} p-4 !justify-between text-left`}
                >
                  <span className="w-8 h-8 rounded-lg bg-[#0C1530] text-[#FFD700] font-arcade text-sm flex items-center justify-center shrink-0">
                    {LETTERS[idx]}
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap justify-center flex-1">
                    {keys.map((k, kIdx) => (
                      <React.Fragment key={kIdx}>
                        <kbd className="px-3 py-1.5 rounded-lg bg-slate-100 text-[#0C1530] border-2 border-[#0C1530] shadow-[0_3px_0_#0C1530] font-pixel text-xs">
                          {k}
                        </kbd>
                        {kIdx < keys.length - 1 && (
                          <span className="font-black text-base">+</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </button>
              );
            }

            // Renderização especial: Cartões de Habitat (Safari dos Habitats - Fase 1)
            if (currentQuestion.isHabitatOptions && HABITATS_META[opt]) {
              const h = HABITATS_META[opt];
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectOption(idx)}
                  style={
                    !answered
                      ? { backgroundColor: h.bg, borderColor: '#0C1530' }
                      : undefined
                  }
                  className={`btn-n64 ${answered ? styleClass : ''} p-4 !justify-start text-left text-[#0C1530]`}
                >
                  <HabitatThumb key={h.image || opt} src={h.image} alt={opt} fallbackEmoji={h.icon} />
                  <div className="min-w-0">
                    <div className="font-arcade text-sm sm:text-base leading-tight">{opt}</div>
                    <div
                      className={`text-xs font-bold mt-0.5 ${
                        answered && (isRight || isSelected) ? 'text-white/95' : 'text-slate-600'
                      }`}
                    >
                      {h.tag}
                    </div>
                  </div>
                </button>
              );
            }

            // Renderização padrão Arcade A/B/C/D
            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelectOption(idx)}
                className={`btn-n64 ${styleClass} p-4 !justify-start text-left`}
              >
                <span className="w-9 h-9 rounded-xl bg-[#0C1530] text-[#FFD700] font-arcade text-sm flex items-center justify-center shrink-0">
                  {LETTERS[idx]}
                </span>
                <span className="font-extrabold text-sm sm:text-base leading-snug">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Dica discreta de atalhos de teclado */}
        <div className="mt-3 text-center text-[11px] font-bold text-slate-500 hidden sm:block">
          ⌨️ Atalhos: teclas <span className="font-mono font-extrabold text-[#0C1530]">1–4</span> ou{' '}
          <span className="font-mono font-extrabold text-[#0C1530]">A–D</span> para responder •{' '}
          <span className="font-mono font-extrabold text-[#0C1530]">Enter</span> para avançar
        </div>

        {/* Banner de Feedback e Explicação */}
        {answered && (
          <div
            className={`mt-6 p-4 rounded-2xl border-[3px] border-[#0C1530] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              isCorrectAnswer
                ? 'bg-[#DCFCE7] text-[#14532D]'
                : 'bg-[#FEE2E2] text-[#7F1D1D]'
            }`}
          >
            <div className="flex items-start gap-3">
              {isCorrectAnswer ? (
                <CheckCircle2 className="w-7 h-7 text-[#00A859] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-7 h-7 text-[#E60012] shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-arcade text-sm sm:text-base">
                  {isCorrectAnswer
                    ? 'RESPOSTA CERTA! ⭐'
                    : timedOut
                    ? 'TEMPO ESGOTADO! ⏱️'
                    : 'OPS! NÃO FOI DESSA VEZ!'}
                </div>
                <p className="text-sm font-bold mt-1">
                  💡{' '}
                  {currentQuestion.explanation ||
                    'Observe a alternativa correta destacada em verde antes de avançar!'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="btn-n64 btn-n64-yellow px-5 py-3 font-arcade text-sm shrink-0 w-full sm:w-auto"
            >
              <span>
                {currentIndex + 1 < questions.length ? 'PRÓXIMA' : 'VER RESULTADO'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
