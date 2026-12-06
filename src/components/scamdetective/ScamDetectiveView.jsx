import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  Heart,
  Flame,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Mail,
  MessageSquare,
  Globe,
  Gamepad2,
  BookOpen,
} from 'lucide-react';
import {
  DETECTIVE_MANUAL_RULES,
  SCAM_LEVELS,
  getCasesForLevel,
} from '../../data/scamCasesData';
import { ConfettiBurst, RetroAvatar, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

const MAX_HEARTS = 3;

function shuffleList(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Ícone SVG retrô do Distintivo de Detetive 64 (zero imagens externas)
 */
function DetectiveBadgeSVG({ size = 48 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_3px_0_rgba(12,21,48,0.85)]"
    >
      <path
        d="M32 4L56 13V30C56 45.2 45.6 55.8 32 60C18.4 55.8 8 45.2 8 30V13L32 4Z"
        fill="#FFD700"
        stroke="#0C1530"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 10L50 17V30C50 41.8 42.1 50.1 32 53.7C21.9 50.1 14 41.8 14 30V17L32 10Z"
        fill="#0038A8"
        stroke="#0C1530"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="29" cy="29" r="9.5" fill="#E0F2FE" stroke="#0C1530" strokeWidth="3" />
      <circle cx="26.5" cy="26.5" r="2.5" fill="#FFFFFF" />
      <path
        d="M36 36L43.5 43.5"
        stroke="#FFD700"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M36 36L43.5 43.5"
        stroke="#0C1530"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Componente de elemento clicável (pista/hotspot) dentro da tela simulada
 */
function InspectableBlock({
  item,
  isMarked,
  revealed,
  onToggle,
  className = '',
  children,
}) {
  let stateClass =
    'border-transparent hover:border-[#F59E0B] hover:bg-[#FEF3C7]/40 cursor-pointer';

  if (!revealed && isMarked) {
    stateClass =
      'border-[#F59E0B] bg-[#FEF3C7]/90 ring-2 ring-[#F59E0B]/60 shadow-sm cursor-pointer';
  } else if (revealed) {
    if (item.isClue && isMarked) {
      stateClass =
        'border-[#00A859] bg-[#DCFCE7] ring-2 ring-[#00A859]/60 cursor-default';
    } else if (item.isClue && !isMarked) {
      stateClass =
        'border-[#E60012] bg-[#FEE2E2] ring-2 ring-[#E60012]/60 cursor-default';
    } else if (!item.isClue && isMarked) {
      stateClass =
        'border-slate-400 bg-slate-100 cursor-default';
    } else {
      stateClass = 'border-transparent cursor-default';
    }
  }

  return (
    <button
      type="button"
      disabled={revealed}
      onClick={() => onToggle(item.id)}
      className={`w-full text-left rounded-xl border-2 transition-all p-2.5 relative group ${stateClass} ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">{children}</div>
        {!revealed && (
          <span
            className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border transition-opacity ${
              isMarked
                ? 'bg-[#FFD700] text-[#0C1530] border-[#0C1530] opacity-100'
                : 'bg-white/90 text-slate-500 border-slate-300 opacity-70 group-hover:opacity-100'
            }`}
          >
            <Search className="w-3 h-3" />
            {isMarked ? 'PISTA!' : 'Lupa'}
          </span>
        )}
        {revealed && item.isClue && (
          <span
            className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border ${
              isMarked
                ? 'bg-[#00A859] text-white border-[#0C1530]'
                : 'bg-[#E60012] text-white border-[#0C1530]'
            }`}
          >
            {isMarked ? '🔍 ENCONTRADA' : '⚠️ PISTA REAL'}
          </span>
        )}
        {revealed && !item.isClue && isMarked && (
          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-200 text-slate-700 border border-slate-400">
            Normal
          </span>
        )}
      </div>

      {revealed && (item.isClue || isMarked) && (
        <div
          className={`mt-1.5 text-xs font-bold px-2 py-1 rounded-lg ${
            item.isClue
              ? isMarked
                ? 'bg-[#00A859]/15 text-[#065F46]'
                : 'bg-[#E60012]/15 text-[#991B1B]'
              : 'bg-slate-200/80 text-slate-600'
          }`}
        >
          {item.isClue ? '🔎 ' : 'ℹ️ '}
          {item.clueLabel}
        </div>
      )}
    </button>
  );
}

/**
 * Renderiza a tela simulada (Chat/WhatsApp, E-mail, Rede Social, Navegador ou Chat de Jogo)
 */
function SimulatedDeviceScreen({ currentCase, markedIds, revealed, onToggleMark }) {
  const { channel, appName, avatarEmoji, senderMeta, secureUrl } = currentCase;

  if (channel === 'browser') {
    const urlItem = currentCase.inspectables.find((i) => i.slot === 'url');
    const headlineItem = currentCase.inspectables.find((i) => i.slot === 'headline');
    const bodyItems = currentCase.inspectables.filter(
      (i) => i.slot !== 'url' && i.slot !== 'headline'
    );

    return (
      <div className="rounded-2xl border-4 border-[#0C1530] bg-white overflow-hidden shadow-[0_6px_0_#0C1530]">
        {/* Barra superior do navegador */}
        <div className="bg-[#1E293B] text-white px-3 py-2 flex items-center justify-between gap-2 border-b-2 border-[#0C1530]">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#EF4444] border border-[#0C1530]" />
            <span className="w-3 h-3 rounded-full bg-[#FACC15] border border-[#0C1530]" />
            <span className="w-3 h-3 rounded-full bg-[#22C55E] border border-[#0C1530]" />
          </div>
          <div className="flex items-center gap-1.5 text-xs font-arcade text-sky-200">
            <Globe className="w-3.5 h-3.5" />
            <span>{appName}</span>
          </div>
          <span className="text-base">{avatarEmoji}</span>
        </div>

        {/* Barra de endereço clicável */}
        {urlItem && (
          <div className="bg-slate-100 px-3 py-2 border-b-2 border-slate-200">
            <InspectableBlock
              item={urlItem}
              isMarked={markedIds.includes(urlItem.id)}
              revealed={revealed}
              onToggle={onToggleMark}
              className="bg-white border-slate-300"
            >
              <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-extrabold break-all">
                {secureUrl ? (
                  <Lock className="w-4 h-4 text-[#00A859] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#E60012] shrink-0" />
                )}
                <span className={secureUrl ? 'text-[#065F46]' : 'text-[#991B1B]'}>
                  {urlItem.text}
                </span>
              </div>
            </InspectableBlock>
          </div>
        )}

        {/* Corpo da página */}
        <div className="p-4 space-y-3 bg-gradient-to-b from-slate-50 to-white">
          {headlineItem && (
            <InspectableBlock
              item={headlineItem}
              isMarked={markedIds.includes(headlineItem.id)}
              revealed={revealed}
              onToggle={onToggleMark}
              className="bg-[#EEF4FF] border-slate-200"
            >
              <div className="font-arcade text-sm sm:text-base text-[#0C1530] leading-snug">
                {avatarEmoji} {headlineItem.text}
              </div>
            </InspectableBlock>
          )}

          {bodyItems.map((item) => (
            <InspectableBlock
              key={item.id}
              item={item}
              isMarked={markedIds.includes(item.id)}
              revealed={revealed}
              onToggle={onToggleMark}
              className="bg-white border-slate-200"
            >
              <p className="text-sm font-bold text-slate-800 leading-relaxed">{item.text}</p>
            </InspectableBlock>
          ))}
        </div>
      </div>
    );
  }

  if (channel === 'email') {
    const headerItem = currentCase.inspectables.find((i) => i.slot === 'header');
    const subjectItem = currentCase.inspectables.find((i) => i.slot === 'subject');
    const restItems = currentCase.inspectables.filter(
      (i) => i.slot !== 'header' && i.slot !== 'subject'
    );

    return (
      <div className="rounded-2xl border-4 border-[#0C1530] bg-white overflow-hidden shadow-[0_6px_0_#0C1530]">
        {/* Barra do webmail */}
        <div className="bg-[#0038A8] text-white px-3.5 py-2 flex items-center justify-between border-b-2 border-[#0C1530]">
          <div className="flex items-center gap-2 font-arcade text-xs">
            <Mail className="w-4 h-4 text-[#FFD700]" />
            <span>{appName}</span>
          </div>
          <span className="text-[11px] font-bold bg-white/15 px-2 py-0.5 rounded-full">
            Caixa de Entrada
          </span>
        </div>

        <div className="p-3.5 space-y-2.5 bg-slate-50">
          {headerItem && (
            <InspectableBlock
              item={headerItem}
              isMarked={markedIds.includes(headerItem.id)}
              revealed={revealed}
              onToggle={onToggleMark}
              className="bg-white border-slate-200"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{avatarEmoji}</span>
                <span className="font-mono text-xs sm:text-sm font-extrabold text-[#0C1530] break-all">
                  {headerItem.text}
                </span>
              </div>
            </InspectableBlock>
          )}

          {subjectItem && (
            <InspectableBlock
              item={subjectItem}
              isMarked={markedIds.includes(subjectItem.id)}
              revealed={revealed}
              onToggle={onToggleMark}
              className="bg-white border-slate-200"
            >
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Assunto:
              </div>
              <div className="font-extrabold text-sm sm:text-base text-[#0C1530]">
                {subjectItem.text}
              </div>
            </InspectableBlock>
          )}

          <div className="bg-white rounded-xl border-2 border-slate-200 p-2.5 space-y-2">
            {restItems.map((item) => (
              <InspectableBlock
                key={item.id}
                item={item}
                isMarked={markedIds.includes(item.id)}
                revealed={revealed}
                onToggle={onToggleMark}
                className={
                  item.slot === 'link'
                    ? 'bg-sky-50 border-sky-200'
                    : 'bg-slate-50/70 border-slate-200'
                }
              >
                <p
                  className={
                    item.slot === 'link'
                      ? 'font-mono text-xs sm:text-sm font-extrabold text-[#0038A8] underline break-all'
                      : 'text-sm font-bold text-slate-800 leading-relaxed'
                  }
                >
                  {item.text}
                </p>
              </InspectableBlock>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Chat (WhatsApp/SMS), Rede Social ou Chat de Jogo
  const headerItem = currentCase.inspectables.find((i) => i.slot === 'header');
  const messages = currentCase.inspectables.filter((i) => i.slot !== 'header');
  const isGame = channel === 'game';
  const isSocial = channel === 'social';

  const topBarClass = isGame
    ? 'bg-[#3B0764] text-white'
    : isSocial
    ? 'bg-gradient-to-r from-[#7C3AED] to-[#DB2777] text-white'
    : 'bg-[#075E54] text-white';

  const bodyBgClass = isGame
    ? 'bg-[#111827]'
    : isSocial
    ? 'bg-[#FDF2F8]'
    : 'bg-[#ECE5DD]';

  return (
    <div className="rounded-2xl border-4 border-[#0C1530] bg-white overflow-hidden shadow-[0_6px_0_#0C1530]">
      {/* Cabeçalho do app */}
      <div className={`${topBarClass} px-3.5 py-2 flex items-center justify-between border-b-2 border-[#0C1530]`}>
        <div className="flex items-center gap-2 font-arcade text-xs">
          {isGame ? (
            <Gamepad2 className="w-4 h-4 text-[#FFD700]" />
          ) : (
            <MessageSquare className="w-4 h-4 text-[#FFD700]" />
          )}
          <span>{appName}</span>
        </div>
        <span className="text-[11px] font-bold opacity-90">{senderMeta}</span>
      </div>

      {/* Remetente clicável */}
      {headerItem && (
        <div className="px-3 py-2 bg-white border-b-2 border-slate-200">
          <InspectableBlock
            item={headerItem}
            isMarked={markedIds.includes(headerItem.id)}
            revealed={revealed}
            onToggle={onToggleMark}
            className="bg-slate-50 border-slate-200"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#EEF4FF] border-2 border-[#0C1530] flex items-center justify-center text-lg shrink-0">
                {avatarEmoji}
              </div>
              <div className="font-extrabold text-sm text-[#0C1530] break-words">
                {headerItem.text}
              </div>
            </div>
          </InspectableBlock>
        </div>
      )}

      {/* Balões de mensagem */}
      <div className={`${bodyBgClass} p-3.5 space-y-2.5`}>
        {messages.map((item) => (
          <InspectableBlock
            key={item.id}
            item={item}
            isMarked={markedIds.includes(item.id)}
            revealed={revealed}
            onToggle={onToggleMark}
            className={
              item.slot === 'link'
                ? 'bg-sky-50 border-sky-300 shadow-sm'
                : isGame
                ? 'bg-[#1F2937] text-white border-purple-400/50'
                : 'bg-white border-slate-200 shadow-sm'
            }
          >
            <p
              className={
                item.slot === 'link'
                  ? 'font-mono text-xs sm:text-sm font-extrabold text-[#0038A8] underline break-all'
                  : isGame && !markedIds.includes(item.id) && !revealed
                  ? 'text-sm font-bold text-slate-100 leading-relaxed'
                  : 'text-sm font-bold text-slate-800 leading-relaxed'
              }
            >
              {item.text}
            </p>
          </InspectableBlock>
        ))}
      </div>
    </div>
  );
}

export function ScamDetectiveView({ currentPlayer, onSaveDetectiveResult, onExit }) {
  const [mode, setMode] = useState('hub'); // 'hub' | 'playing' | 'result'
  const [selectedLevelId, setSelectedLevelId] = useState('det-1');
  const [casesQueue, setCasesQueue] = useState([]);
  const [caseIndex, setCaseIndex] = useState(0);

  // Estado do caso atual
  const [markedIds, setMarkedIds] = useState([]);
  const [verdict, setVerdict] = useState(null); // null | { stampedScam: boolean, isCorrect: boolean, pointsEarned: number, cluesFound: number, totalClues: number }
  const [showManual, setShowManual] = useState(false);
  const [shaking, setShaking] = useState(false);

  // Estado da rodada
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCluesFound, setTotalCluesFound] = useState(0);
  const [lastResultSummary, setLastResultSummary] = useState(null);

  const detectiveProgress = currentPlayer?.progress?.detetive || {};
  const totalStarsEarned = SCAM_LEVELS.reduce(
    (acc, lvl) => acc + (detectiveProgress[lvl.id]?.stars || 0),
    0
  );

  const currentLevel =
    SCAM_LEVELS.find((l) => l.id === selectedLevelId) || SCAM_LEVELS[0];
  const currentCase = casesQueue[caseIndex] || null;

  const startLevel = (levelId) => {
    soundEngine.playClick();
    const list = shuffleList(getCasesForLevel(levelId));
    setSelectedLevelId(levelId);
    setCasesQueue(list);
    setCaseIndex(0);
    setMarkedIds([]);
    setVerdict(null);
    setShowManual(false);
    setShaking(false);
    setHearts(MAX_HEARTS);
    setStreak(0);
    setMaxStreak(0);
    setScore(0);
    setCorrectCount(0);
    setTotalCluesFound(0);
    setLastResultSummary(null);
    setMode('playing');
  };

  const handleToggleMark = (id) => {
    if (verdict) return;
    soundEngine.playClick();
    setMarkedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleStamp = (stampedScam) => {
    if (!currentCase || verdict) return;

    const isCorrect = stampedScam === currentCase.isScam;
    const realClueIds = currentCase.inspectables
      .filter((i) => i.isClue)
      .map((i) => i.id);
    const cluesFound = markedIds.filter((id) => realClueIds.includes(id)).length;

    let pointsEarned = 0;
    if (isCorrect) {
      const nextStreak = streak + 1;
      const basePoints = 100;
      const streakBonus = (nextStreak - 1) * 25;
      const clueBonus = cluesFound * 25;
      pointsEarned = basePoints + streakBonus + clueBonus;

      soundEngine.playCorrect(nextStreak);
      setStreak(nextStreak);
      setMaxStreak((prev) => Math.max(prev, nextStreak));
      setScore((prev) => prev + pointsEarned);
      setCorrectCount((prev) => prev + 1);
      setTotalCluesFound((prev) => prev + cluesFound);
    } else {
      soundEngine.playWrong();
      setStreak(0);
      setHearts((prev) => Math.max(0, prev - 1));
      setShaking(true);
      setTimeout(() => setShaking(false), 460);
    }

    setVerdict({
      stampedScam,
      isCorrect,
      pointsEarned,
      cluesFound,
      totalClues: realClueIds.length,
    });
  };

  const finishRound = (finalHearts) => {
    const totalCases = casesQueue.length || 1;
    const accuracy = Math.round((correctCount / totalCases) * 100);
    const passed = finalHearts > 0 && accuracy >= 60;

    let stars = 0;
    if (passed) {
      if (accuracy === 100 && finalHearts === MAX_HEARTS) stars = 3;
      else if (accuracy >= 80) stars = 2;
      else stars = 1;
    }

    // Conversão da pontuação em XP
    const xpFromScore = Math.round(score / 8);
    const completionBonus = passed ? currentLevel.xpBase : Math.round(currentLevel.xpBase * 0.25);
    const xpEarned = Math.max(15, xpFromScore + completionBonus);

    if (passed) {
      soundEngine.playVictory();
    } else {
      soundEngine.playWrong();
    }

    const summary = {
      levelId: currentLevel.id,
      score,
      accuracy,
      correctCount,
      totalCases,
      maxStreak,
      totalCluesFound,
      heartsLeft: finalHearts,
      stars,
      xpEarned,
      passed,
    };

    setLastResultSummary(summary);
    onSaveDetectiveResult?.(summary);
    setMode('result');
  };

  const handleNextCase = () => {
    soundEngine.playClick();
    const isLast = caseIndex + 1 >= casesQueue.length;
    if (hearts <= 0 || isLast) {
      finishRound(hearts);
      return;
    }
    setCaseIndex((prev) => prev + 1);
    setMarkedIds([]);
    setVerdict(null);
  };

  // =========================================================
  // TELA 1: HUB + MANUAL DO DETETIVE + SELEÇÃO DE NÍVEL
  // =========================================================
  if (mode === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-8 space-y-4">
        {/* Banner principal N64 */}
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#1E3A8A] to-[#0C1530] text-white p-4 sm:p-5 relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <DetectiveBadgeSVG size={52} />
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  SEGURANÇA DIGITAL NA PRÁTICA
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  DETETIVE DE GOLPES 64
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Investigue mensagens, e-mails e sites com a lupa e carimbe: SEGURO ou É GOLPE!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/9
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

        {/* Manual do Detetive — 4 Regras de Ouro */}
        <div className="panel-n64 p-4 bg-[#FFFDF4]">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-[#0038A8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#0C1530]">
              MANUAL DO DETETIVE — 4 REGRAS DE OURO ANTES DE COMEÇAR
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {DETECTIVE_MANUAL_RULES.map((rule, idx) => (
              <div
                key={rule.id}
                className="rounded-2xl border-3 border-[#0C1530] bg-white overflow-hidden shadow-[0_4px_0_#0C1530] flex flex-col"
              >
                <div
                  className={`bg-gradient-to-r ${rule.color} text-white px-3 py-1.5 flex items-center justify-between border-b-2 border-[#0C1530]`}
                >
                  <span className="font-arcade text-[10px]">REGRA #{idx + 1}</span>
                  <span className="text-lg leading-none">{rule.emoji}</span>
                </div>
                <div className="p-3 flex-1">
                  <h3 className="font-extrabold text-xs sm:text-sm text-[#0C1530] leading-snug">
                    {rule.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 mt-1 leading-relaxed">
                    {rule.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Níveis Progressivos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {SCAM_LEVELS.map((lvl) => {
            const saved = detectiveProgress[lvl.id] || {};
            const stars = saved.stars || 0;
            const bestScore = saved.bestScore || 0;
            const casesCount = getCasesForLevel(lvl.id).length;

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

                  <div className="p-3.5 space-y-2.5">
                    <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                      {lvl.subtitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
                      <span className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700">
                        📁 {casesCount} casos (golpes + seguros)
                      </span>
                      <span className="px-2 py-1 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E]">
                        ⭐ +{lvl.xpBase} XP base
                      </span>
                    </div>
                    {bestScore > 0 && (
                      <div className="text-xs font-extrabold text-[#00A859]">
                        🏆 Recorde: {bestScore} pts ({saved.bestAccuracy || 0}% de acerto)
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
                    <Search className="w-4 h-4" />
                    INVESTIGAR NÍVEL {lvl.number}!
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
  // TELA 3: RESULTADO FINAL DA INVESTIGAÇÃO
  // =========================================================
  if (mode === 'result' && lastResultSummary) {
    const nextLevel = SCAM_LEVELS.find((l) => l.number === currentLevel.number + 1);

    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10">
        <ConfettiBurst active={Boolean(lastResultSummary.passed)} />
        <div className="panel-n64 bg-white overflow-hidden">
          <div
            className={`p-5 text-center border-b-4 border-[#0C1530] text-white ${
              lastResultSummary.passed
                ? 'bg-gradient-to-r from-[#00A859] via-[#059669] to-[#0038A8]'
                : 'bg-gradient-to-r from-[#E60012] to-[#991B1B]'
            }`}
          >
            <div className="flex justify-center mb-2">
              <DetectiveBadgeSVG size={58} />
            </div>
            <h2 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow">
              {lastResultSummary.passed
                ? 'CASOS ENCERRADOS, DETETIVE!'
                : 'ARMADILHA DETECTADA — TENTE DE NOVO!'}
            </h2>
            <p className="text-xs sm:text-sm font-bold text-white/95 mt-1">
              {currentLevel.title}
            </p>

            <div className="flex justify-center gap-2 mt-3">
              {[0, 1, 2].map((i) => (
                <PowerStar
                  key={i}
                  size={34}
                  filled={i < lastResultSummary.stars}
                />
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl border-2 border-[#0C1530] bg-slate-50 p-3 text-center">
                <div className="text-[11px] font-extrabold text-slate-500">ACERTOS</div>
                <div className="font-arcade text-lg text-[#0038A8]">
                  {lastResultSummary.correctCount}/{lastResultSummary.totalCases}
                </div>
                <div className="text-xs font-bold text-slate-600">
                  {lastResultSummary.accuracy}%
                </div>
              </div>
              <div className="rounded-xl border-2 border-[#0C1530] bg-slate-50 p-3 text-center">
                <div className="text-[11px] font-extrabold text-slate-500">SEQUÊNCIA</div>
                <div className="font-arcade text-lg text-[#EA580C]">
                  {lastResultSummary.maxStreak}x
                </div>
                <div className="text-xs font-bold text-slate-600">Combo máx.</div>
              </div>
              <div className="rounded-xl border-2 border-[#0C1530] bg-slate-50 p-3 text-center">
                <div className="text-[11px] font-extrabold text-slate-500">PISTAS 🔍</div>
                <div className="font-arcade text-lg text-[#00A859]">
                  {lastResultSummary.totalCluesFound}
                </div>
                <div className="text-xs font-bold text-slate-600">Com a lupa</div>
              </div>
              <div className="rounded-xl border-2 border-[#0C1530] bg-[#FEF3C7] p-3 text-center">
                <div className="text-[11px] font-extrabold text-[#92400E]">XP GANHO</div>
                <div className="font-arcade text-lg text-[#D97706]">
                  +{lastResultSummary.xpEarned} XP
                </div>
                <div className="text-xs font-bold text-[#92400E]">
                  {lastResultSummary.score} pts
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => startLevel(currentLevel.id)}
                className="btn-n64 btn-n64-blue px-4 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <RotateCcw className="w-4 h-4" />
                JOGAR DE NOVO
              </button>

              {nextLevel && lastResultSummary.passed && (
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
                PAINEL DO DETETIVE
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 2: INVESTIGAÇÃO ATIVA (LUPA + CARIMBOS 3D)
  // =========================================================
  if (!currentCase) return null;

  return (
    <section className="max-w-4xl mx-auto px-3 sm:px-5 pb-8 space-y-3.5">
      {/* Barra superior da rodada */}
      <div className="panel-n64 bg-[#0C1530] text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              setMode('hub');
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            SAIR
          </button>
          <div className="flex items-center gap-2">
            <RetroAvatar avatarId={currentPlayer?.avatarId} size={30} />
            <div>
              <div className="font-arcade text-xs text-[#FFD700] leading-tight">
                {currentLevel.shortTitle.toUpperCase()}
              </div>
              <div className="text-[11px] font-bold text-sky-200">
                Caso {caseIndex + 1} de {casesQueue.length}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* 3 Corações */}
          <div
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 border border-white/20"
            title="Vidas restantes"
          >
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`w-4 h-4 transition-transform ${
                  i < hearts
                    ? 'fill-[#FF3B5C] text-[#FF3B5C] scale-100'
                    : 'text-slate-500 scale-90 opacity-40'
                }`}
              />
            ))}
          </div>

          {/* Sequência / Combo */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#EA580C]/25 border border-[#FB923C]/50 text-[#FDE047] font-arcade text-xs">
            <Flame className="w-3.5 h-3.5 fill-[#FB923C] text-[#FB923C]" />
            <span>{streak}x</span>
          </div>

          {/* Pontos */}
          <div className="px-2.5 py-1 rounded-xl bg-[#FFD700] text-[#0C1530] font-arcade text-xs border-2 border-[#0C1530]">
            {score} PTS
          </div>
        </div>
      </div>

      {/* Instrução em 2 passos + botão Manual */}
      <div className="panel-n64 bg-[#FFFDF4] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-[#0038A8] shrink-0" />
          <span className="text-xs sm:text-sm font-extrabold text-[#0C1530]">
            {verdict
              ? 'Veredito revelado! Veja as pistas marcadas na tela abaixo:'
              : 'Passo 1: Clique nos trechos suspeitos com a lupa (vale bônus!). Passo 2: Bata o carimbo!'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!verdict && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border-2 border-[#F59E0B] text-[#92400E] text-xs font-black">
              🔍 Marcadas: {markedIds.length}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowManual((prev) => !prev);
            }}
            className="btn-n64 btn-n64-blue px-2.5 py-1 text-[11px] font-arcade"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {showManual ? 'FECHAR MANUAL' : 'VER MANUAL'}
          </button>
        </div>
      </div>

      {showManual && (
        <div className="panel-n64 bg-[#FFFDF4] p-3 border-3 border-[#0038A8]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {DETECTIVE_MANUAL_RULES.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border-2 border-[#0C1530] bg-white p-2.5 text-xs"
              >
                <div className="font-extrabold text-[#0C1530]">
                  {rule.emoji} {rule.title}
                </div>
                <p className="text-[11px] font-semibold text-slate-600 mt-0.5 leading-snug">
                  {rule.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Título do caso + Tela Simulada */}
      <div className={`relative ${shaking ? 'animate-shake' : ''}`}>
        <div className="mb-1.5 px-1 flex items-center justify-between">
          <span className="font-arcade text-xs sm:text-sm text-[#FFD700] text-n64-sm-shadow">
            📁 {currentCase.title}
          </span>
          <span className="text-[11px] font-extrabold text-white/90">
            Toque nos blocos da tela para inspecionar
          </span>
        </div>

        <SimulatedDeviceScreen
          currentCase={currentCase}
          markedIds={markedIds}
          revealed={Boolean(verdict)}
          onToggleMark={handleToggleMark}
        />

        {/* Carimbo visual gigante sobreposto ao revelar */}
        {verdict && (
          <div className="pointer-events-none absolute top-10 right-3 sm:right-6 rotate-[-8deg] z-10">
            <div
              className={`px-4 py-1.5 rounded-xl border-4 font-arcade text-sm sm:text-lg shadow-lg ${
                currentCase.isScam
                  ? 'bg-[#E60012]/95 text-white border-[#FFD700]'
                  : 'bg-[#00A859]/95 text-white border-[#FFD700]'
              }`}
            >
              {currentCase.isScam ? '🚨 É GOLPE!' : '✅ SEGURO!'}
            </div>
          </div>
        )}
      </div>

      {/* Passo 2: Carimbos 3D Gigantes OU Painel de Feedback Educativo */}
      {!verdict ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => handleStamp(false)}
            className="btn-n64 btn-n64-green py-4 px-5 text-base sm:text-lg font-arcade justify-center shadow-[0_6px_0_#0C1530]"
          >
            <ShieldCheck className="w-6 h-6" />
            <span>SEGURO ✅</span>
          </button>

          <button
            type="button"
            onClick={() => handleStamp(true)}
            className="btn-n64 btn-n64-red py-4 px-5 text-base sm:text-lg font-arcade justify-center shadow-[0_6px_0_#0C1530]"
          >
            <ShieldAlert className="w-6 h-6" />
            <span>É GOLPE! 🚨</span>
          </button>
        </div>
      ) : (
        <div
          className={`panel-n64 p-4 space-y-3 border-4 ${
            verdict.isCorrect
              ? 'bg-[#ECFDF5] border-[#00A859]'
              : 'bg-[#FEF2F2] border-[#E60012]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {verdict.isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-[#00A859] shrink-0" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-[#E60012] shrink-0" />
              )}
              <h3
                className={`font-arcade text-sm sm:text-base ${
                  verdict.isCorrect ? 'text-[#065F46]' : 'text-[#991B1B]'
                }`}
              >
                {verdict.isCorrect
                  ? `ACERTOU, DETETIVE! +${verdict.pointsEarned} PTS`
                  : currentCase.isScam
                  ? 'CAIU NA ARMADILHA! ERA GOLPE! (-1 ❤️)'
                  : 'ALARME FALSO! ERA SEGURO! (-1 ❤️)'}
              </h3>
            </div>

            {verdict.isCorrect && verdict.totalClues > 0 && (
              <span className="px-2.5 py-1 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-xs font-black">
                🔍 {verdict.cluesFound}/{verdict.totalClues} pistas encontradas
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed bg-white/80 rounded-xl p-3 border-2 border-slate-200">
            💡 {currentCase.explanation}
          </p>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleNextCase}
              className="btn-n64 btn-n64-yellow px-5 py-2.5 text-xs sm:text-sm font-arcade"
            >
              {hearts <= 0 || caseIndex + 1 >= casesQueue.length
                ? 'VER RELATÓRIO FINAL 🏆'
                : 'PRÓXIMO CASO'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
