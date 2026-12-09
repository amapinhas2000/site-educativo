import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  INTERDISCIPLINARY_MANUAL,
  INTERDISCIPLINARY_TRACKS,
  INTERDISCIPLINARY_MISSIONS,
} from '../../data/interdisciplinaryMissions';
import { ConfettiBurst, GoldCoin, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';
import { speakTextPTBR, stopSpeaking } from '../../utils/speechHelper';

const EMPTY_MISSIONS = [];

/**
 * Mini Calculadora embutida para as missões práticas de Matemática
 */
function MiniCalcWidget({ onResultReady }) {
  const [disp, setDisp] = useState('0');
  const [first, setFirst] = useState(null);
  const [op, setOp] = useState(null);
  const [waitNext, setWaitNext] = useState(false);

  const tap = (btn) => {
    soundEngine.playClick();
    if (btn === 'C') {
      setDisp('0');
      setFirst(null);
      setOp(null);
      setWaitNext(false);
      return;
    }
    if (['+', '-', '×', '÷'].includes(btn)) {
      setFirst(Number(disp));
      setOp(btn);
      setWaitNext(true);
      return;
    }
    if (btn === '=') {
      if (op === null || first === null) return;
      const b = Number(disp);
      let res = b;
      if (op === '+') res = first + b;
      else if (op === '-') res = first - b;
      else if (op === '×') res = first * b;
      else if (op === '÷') res = b !== 0 ? Number((first / b).toFixed(2)) : 0;
      const str = String(res);
      setDisp(str);
      setFirst(null);
      setOp(null);
      setWaitNext(true);
      onResultReady?.(str);
      return;
    }
    if (waitNext) {
      setDisp(btn);
      setWaitNext(false);
    } else {
      setDisp(disp === '0' ? btn : `${disp}${btn}`.slice(0, 8));
    }
  };

  return (
    <div className="rounded-2xl border-3 border-[#0C1530] bg-slate-100 p-3 space-y-2 max-w-[240px] mx-auto">
      <div className="text-[10px] font-black uppercase text-slate-500 text-center">
        🧮 Mini Calculadora de Apoio
      </div>
      <div className="rounded-lg bg-white border-2 border-slate-300 px-2.5 py-1.5 text-right font-mono font-black text-xl text-[#0C1530] keep-dark-ink">
        {disp}
      </div>
      <div className="grid grid-cols-4 gap-1">
        {['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', 'C', '0', '=', '+'].map(
          (b) => (
            <button
              key={b}
              type="button"
              onClick={() => tap(b)}
              className={`py-1.5 rounded-lg border font-arcade text-xs cursor-pointer ${
                b === '='
                  ? 'bg-[#00A859] text-white border-[#065F46]'
                  : b === 'C'
                  ? 'bg-[#EF4444] text-white border-[#991B1B]'
                  : ['+', '-', '×', '÷'].includes(b)
                  ? 'bg-[#DBEAFE] text-[#1E3A8A] border-[#3B82F6]'
                  : 'bg-white text-[#0C1530] border-slate-300 hover:bg-slate-50'
              }`}
            >
              {b}
            </button>
          )
        )}
      </div>
    </div>
  );
}

export function InterdisciplinaryLabView({
  currentPlayer,
  onSaveInterdisciplinaryResult,
  onExit,
}) {
  const [view, setView] = useState('hub'); // 'hub' | 'play' | 'result'
  const [trackId, setTrackId] = useState('port-pc');
  const [missionIdx, setMissionIdx] = useState(0);
  const [feedback, setFeedback] = useState(null); // { ok: boolean, text: string }
  const [missionDone, setMissionDone] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);

  // Estados específicos das mecânicas
  const [typedInput, setTypedInput] = useState('');
  const [sortedList, setSortedList] = useState([]);
  const [noteBold, setNoteBold] = useState(false);
  const [notePunct, setNotePunct] = useState('');
  const [dronePos, setDronePos] = useState({ r: 0, c: 0 });
  const [geoSelectedCardId, setGeoSelectedCardId] = useState(null);
  const [geoPlacedIds, setGeoPlacedIds] = useState([]);

  const compassRef = useRef({});

  const currentTrack =
    INTERDISCIPLINARY_TRACKS.find((t) => t.id === trackId) || INTERDISCIPLINARY_TRACKS[0];
  const missions = INTERDISCIPLINARY_MISSIONS[trackId] || EMPTY_MISSIONS;
  const currentMission = missions[missionIdx] || null;

  const interProgress = currentPlayer?.progress?.interdisciplinar || {};
  const totalStarsEarned = INTERDISCIPLINARY_TRACKS.reduce(
    (sum, t) => sum + (interProgress[t.id]?.stars || 0),
    0
  );

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const speak = (text) => {
    stopSpeaking();
    speakTextPTBR(text);
  };

  const resetMissionLocalState = (mission) => {
    setFeedback(null);
    setMissionDone(false);
    setShowHint(false);
    setTypedInput('');
    setSortedList([]);
    setNoteBold(false);
    setNotePunct('');
    setGeoSelectedCardId(null);
    setGeoPlacedIds([]);
    if (mission?.type === 'compass-grid' && mission.start) {
      setDronePos({ ...mission.start });
    }
  };

  const startTrack = (id) => {
    soundEngine.playClick();
    stopSpeaking();
    const list = INTERDISCIPLINARY_MISSIONS[id] || [];
    setTrackId(id);
    setMissionIdx(0);
    setMistakes(0);
    setResultSummary(null);
    resetMissionLocalState(list[0]);
    setView('play');
  };

  const markSuccess = (msg) => {
    soundEngine.playCorrect(missionIdx + 1);
    setMissionDone(true);
    setFeedback({ ok: true, text: `🎉 ${msg}` });
  };

  const markGentleHint = (msg) => {
    soundEngine.playWrong();
    setMistakes((m) => m + 1);
    setFeedback({ ok: false, text: `💡 ${msg}` });
  };

  const handleNextMission = () => {
    stopSpeaking();
    const nextIdx = missionIdx + 1;
    if (nextIdx >= missions.length) {
      const stars = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
      const xpEarned = currentTrack.xpBase + stars * 15;
      soundEngine.playVictory();
      const summary = {
        trackId: currentTrack.id,
        passed: true,
        stars,
        xpEarned,
        missionsDone: missions.length,
      };
      setResultSummary(summary);
      onSaveInterdisciplinaryResult?.(summary);
      setView('result');
    } else {
      soundEngine.playClick();
      setMissionIdx(nextIdx);
      resetMissionLocalState(missions[nextIdx]);
    }
  };

  // Movimento do Drone no Mapa (Geografia — Pontos Cardeais)
  const moveDrone = (dr, dc) => {
    const s = compassRef.current;
    if (!s.mission || s.mission.type !== 'compass-grid' || s.missionDone) return;
    const nr = s.dronePos.r + dr;
    const nc = s.dronePos.c + dc;
    if (nr < 0 || nr >= s.mission.gridSize || nc < 0 || nc >= s.mission.gridSize) {
      markGentleHint('Ops! Chegou na borda do mapa. Tente outra direção!');
      return;
    }
    const hitObstacle = (s.mission.obstacles || []).some((o) => o.r === nr && o.c === nc);
    if (hitObstacle) {
      markGentleHint('Tem um obstáculo/rio nessa casa! Contorne por outro caminho.');
      return;
    }
    soundEngine.playClick();
    setDronePos({ r: nr, c: nc });
    setFeedback(null);

    if (nr === s.mission.goal.r && nc === s.mission.goal.c) {
      markSuccess(`Chegou ao destino (${s.mission.goal.label}) usando os pontos cardeais!`);
    }
  };

  useEffect(() => {
    compassRef.current = {
      mission: currentMission,
      dronePos,
      missionDone,
    };
  }, [currentMission, dronePos, missionDone]);

  // Suporte às setinhas do teclado nas missões de mapa (com preventDefault)
  useEffect(() => {
    if (view !== 'play' || currentMission?.type !== 'compass-grid') return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveDrone(-1, 0);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveDrone(1, 0);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveDrone(0, 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveDrone(0, -1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, currentMission?.type]);

  // =========================================================================
  // TELA 1: HUB DAS 3 TRILHAS PRÁTICAS
  // =========================================================================
  if (view === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10 space-y-4">
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#0038A8] to-[#00A859] text-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#FFD700] border-3 border-[#0C1530] flex items-center justify-center shadow-[0_3px_0_#0C1530] shrink-0">
                <Compass className="w-8 h-8 text-[#0C1530]" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  PORTUGUÊS • MATEMÁTICA • GEOGRAFIA NO PC
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  MISSÕES 3 EM 1 (INTERDISCIPLINAR)
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Use Português, Matemática e Geografia para resolver tarefas reais no computador — com botão 🔊 Ouvir!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/{INTERDISCIPLINARY_TRACKS.length * 3}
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

        {/* Bloco de dicas em estilo Terminal Escuro */}
        <div className="terminal-tips-box p-4">
          <div className="flex items-center gap-2 mb-3">
            <Compass className="w-5 h-5 text-[#38BDF8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              COMO AS MATÉRIAS AJUDAM NO COMPUTADOR — DICAS RÁPIDAS
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {INTERDISCIPLINARY_MANUAL.map((tip) => (
              <div key={tip.id} className="terminal-tip-item p-3 space-y-1">
                <div className="text-xl leading-none">{tip.emoji}</div>
                <div className="font-extrabold text-xs sm:text-sm text-[#38BDF8]">
                  {tip.title}
                </div>
                <p className="text-[11px] font-semibold text-slate-300 leading-snug">
                  {tip.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Trilhas Práticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INTERDISCIPLINARY_TRACKS.map((trk) => {
            const saved = interProgress[trk.id] || {};
            const stars = saved.stars || 0;
            return (
              <div
                key={trk.id}
                className="panel-n64 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className={`bg-gradient-to-r ${trk.color} text-white p-4 border-b-4 border-[#0C1530]`}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                        {trk.badge}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((i) => (
                          <PowerStar key={i} size={17} filled={i < stars} />
                        ))}
                      </div>
                    </div>
                    <h3 className="font-arcade text-sm sm:text-base text-n64-sm-shadow leading-snug">
                      {trk.emoji} {trk.title}
                    </h3>
                  </div>

                  <div className="p-4 space-y-2">
                    <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                      {trk.subtitle}
                    </p>
                    <span className="inline-block px-2 py-0.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-[11px] font-extrabold">
                      ⭐ +{trk.xpBase} XP base
                    </span>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => startTrack(trk.id)}
                    className="btn-n64 btn-n64-yellow w-full py-2.5 text-xs sm:text-sm font-arcade justify-center"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>COMEÇAR TRILHA</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // TELA 2: RESULTADO FINAL DA TRILHA
  // =========================================================================
  if (view === 'result' && resultSummary) {
    const nextTrack = INTERDISCIPLINARY_TRACKS.find((t) => t.number === currentTrack.number + 1);
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10 pt-2">
        <ConfettiBurst active />
        <div className="card-n64 p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1530] text-[#FFD700] font-arcade text-xs">
            <span>
              {currentTrack.emoji} {currentTrack.title}
            </span>
          </div>

          <h2 className="font-arcade text-3xl sm:text-4xl text-[#FFD700] text-n64-shadow">
            TRILHA CONCLUÍDA! 🎉
          </h2>

          <div className="flex items-center justify-center gap-3 my-3">
            {[1, 2, 3].map((n) => (
              <PowerStar key={n} size={52} filled={resultSummary.stars >= n} />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
            <div className="p-3 rounded-2xl bg-[#ECFDF5] border-2 border-[#0C1530]">
              <div className="text-[11px] font-black text-slate-500 uppercase">Missões</div>
              <div className="font-arcade text-xl text-[#00A859]">
                {resultSummary.missionsDone}/{resultSummary.missionsDone} ✅
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FEF2F2] border-2 border-[#0C1530]">
              <div className="text-[11px] font-black text-slate-500 uppercase">XP Ganho</div>
              <div className="font-arcade text-xl text-[#E60012] flex items-center justify-center gap-1">
                <GoldCoin size={20} />+{resultSummary.xpEarned}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setView('hub');
              }}
              className="btn-n64 btn-n64-white px-4 py-2.5 text-xs sm:text-sm font-arcade"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>VOLTAR</span>
            </button>
            <button
              type="button"
              onClick={() => startTrack(currentTrack.id)}
              className="btn-n64 btn-n64-yellow px-4 py-2.5 text-xs sm:text-sm font-arcade"
            >
              <RotateCcw className="w-4 h-4" />
              <span>REPETIR</span>
            </button>
            {nextTrack && (
              <button
                type="button"
                onClick={() => startTrack(nextTrack.id)}
                className="btn-n64 btn-n64-green px-5 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <span>{nextTrack.shortTitle.toUpperCase()}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // TELA 3: MISSÃO INTERATIVA ATIVA
  // =========================================================================
  if (!currentMission) return null;

  return (
    <section className="max-w-4xl mx-auto px-3 sm:px-5 pb-10 space-y-3.5">
      {/* Topo da missão */}
      <div className="panel-n64 bg-[#0C1530] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              soundEngine.playTab();
              setView('hub');
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            TRILHAS
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded bg-[#FFD700] text-[#0C1530] font-arcade text-[10px]">
                {currentTrack.emoji} {missionIdx + 1}/{missions.length}
              </span>
              <span className="font-arcade text-xs sm:text-sm text-[#FFD700]">
                {currentMission.title}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speak(`${currentMission.title}. ${currentMission.instruction}`)}
            className="btn-n64 btn-n64-blue px-3 py-1.5 text-[11px] font-arcade"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>🔊 OUVIR</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowHint((v) => !v);
            }}
            className="btn-n64 btn-n64-yellow px-2.5 py-1.5 text-[11px] font-arcade"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            DICA
          </button>
        </div>
      </div>

      {showHint && (
        <div className="panel-n64 bg-[#FEF3C7] border-[#F59E0B] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#92400E] keep-dark-ink">
          💡 <strong>Dica:</strong> {currentMission.hint}
        </div>
      )}

      {/* Cartão da Tarefa Prática */}
      <div className="card-n64 p-5 sm:p-6 space-y-4">
        <p className="text-sm sm:text-base font-extrabold text-[#0C1530] leading-relaxed">
          {currentMission.instruction}
        </p>

        {/* TIPO 1: CORRIGIR TÍTULO NO TECLADO */}
        {currentMission.type === 'type-fix' && (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-100 border-2 border-slate-300 text-xs font-bold text-slate-600">
              Antes: <span className="line-through text-[#DC2626]">{currentMission.originalText}</span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (typedInput.trim() === currentMission.expectedText) {
                  markSuccess('Título corrigido com maiúsculas e acentos perfeitos!');
                } else {
                  markGentleHint(currentMission.hint);
                }
              }}
              className="flex flex-wrap gap-2"
            >
              <input
                type="text"
                disabled={missionDone}
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder="Digite o título corrigido aqui..."
                className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-xl border-3 border-[#0C1530] bg-white text-[#0C1530] font-bold text-base"
              />
              <button
                type="submit"
                disabled={missionDone}
                className="btn-n64 btn-n64-green px-5 py-2.5 text-xs sm:text-sm font-arcade"
              >
                CONFERIR ✅
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-black text-slate-500 mr-1">Apoio de acentos:</span>
              {currentMission.quickChars.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  disabled={missionDone}
                  onClick={() => {
                    soundEngine.playClick();
                    setTypedInput((prev) => `${prev}${ch}`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#3B82F6] text-[#1E3A8A] keep-dark-ink font-black text-xs cursor-pointer"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TIPO 2: ORDEM ALFABÉTICA */}
        {currentMission.type === 'alpha-sort' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {currentMission.items.map((item) => {
                const already = sortedList.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={already || missionDone}
                    onClick={() => {
                      const expectedNext = currentMission.expectedOrder[sortedList.length];
                      if (item === expectedNext) {
                        const nextList = [...sortedList, item];
                        setSortedList(nextList);
                        soundEngine.playClick();
                        setFeedback(null);
                        if (nextList.length === currentMission.expectedOrder.length) {
                          markSuccess('Arquivos organizados perfeitamente de A até Z!');
                        }
                      } else {
                        markGentleHint(`Qual palavra vem antes no alfabeto? Dica: procure a letra "${expectedNext[0]}".`);
                      }
                    }}
                    className={`btn-n64 px-4 py-2.5 text-sm font-arcade ${
                      already ? 'btn-n64-green opacity-50' : 'btn-n64-blue'
                    }`}
                  >
                    📁 {item}
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-100 border-2 border-[#0C1530]/30 min-h-[56px] flex flex-wrap items-center gap-2">
              <span className="text-xs font-black text-slate-500">Ordem A–Z:</span>
              {sortedList.length === 0 ? (
                <span className="text-xs font-bold text-slate-400">Clique nas pastas acima na ordem certa...</span>
              ) : (
                sortedList.map((w, i) => (
                  <span
                    key={w}
                    className="px-3 py-1 rounded-xl bg-[#DCFCE7] border border-[#16A34A] text-[#065F46] keep-dark-ink font-extrabold text-xs"
                  >
                    {i + 1}. 📁 {w}
                  </span>
                ))
              )}
            </div>
          </div>
        )}

        {/* TIPO 3: FORMATAR RECADO COM NEGRITO E PONTUAÇÃO */}
        {currentMission.type === 'format-note' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={missionDone}
                onClick={() => {
                  soundEngine.playClick();
                  setNoteBold((b) => !b);
                }}
                className={`btn-n64 px-4 py-2 text-xs font-arcade ${
                  noteBold ? 'btn-n64-blue ring-3 ring-[#FFD700]' : 'btn-n64-white'
                }`}
              >
                N — NEGRITO {noteBold ? '✅' : ''}
              </button>

              <span className="text-xs font-black text-slate-500 ml-2">Pontuação final:</span>
              {currentMission.punctOptions.map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={missionDone}
                  onClick={() => {
                    soundEngine.playClick();
                    setNotePunct(p);
                  }}
                  className={`btn-n64 w-10 h-10 justify-center text-base font-arcade ${
                    notePunct === p ? 'btn-n64-yellow ring-3 ring-[#0C1530]' : 'btn-n64-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="hardware-photo-frame p-5 rounded-2xl border-3 border-[#0C1530] text-center text-base sm:text-lg text-[#0C1530]">
              <span className={noteBold ? 'font-black' : 'font-normal'}>
                {currentMission.baseText}
                {notePunct || ' _'}
              </span>
            </div>

            <button
              type="button"
              disabled={missionDone}
              onClick={() => {
                if (noteBold && notePunct === currentMission.expectedPunctuation) {
                  markSuccess('Recado formatado com Negrito e ponto de exclamação!');
                } else {
                  markGentleHint(currentMission.hint);
                }
              }}
              className="btn-n64 btn-n64-green px-5 py-2.5 text-xs sm:text-sm font-arcade"
            >
              CONFERIR RECADO ✅
            </button>
          </div>
        )}

        {/* TIPO 4: CÁLCULO COM MINI CALCULADORA */}
        {currentMission.type === 'calc-input' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <MiniCalcWidget
              onResultReady={(val) => {
                if (!missionDone) setTypedInput(val);
              }}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (typedInput.trim() === currentMission.expectedAnswer) {
                  markSuccess(`Cálculo exato! Resposta: ${currentMission.expectedAnswer} ${currentMission.unit}!`);
                } else {
                  markGentleHint(currentMission.hint);
                }
              }}
              className="space-y-3"
            >
              <div className="p-3 rounded-xl bg-[#EFF6FF] border-2 border-[#3B82F6] text-xs font-extrabold text-[#1E3A8A] keep-dark-ink">
                💡 Conta sugerida: <span className="font-mono text-sm">{currentMission.formulaTip}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  disabled={missionDone}
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder="Digite o resultado..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border-3 border-[#0C1530] bg-white text-[#0C1530] font-arcade text-lg"
                />
                <span className="font-extrabold text-xs text-slate-600">{currentMission.unit}</span>
              </div>
              <button
                type="submit"
                disabled={missionDone}
                className="btn-n64 btn-n64-green w-full py-2.5 text-xs sm:text-sm font-arcade justify-center"
              >
                CONFERIR RESULTADO ✅
              </button>
            </form>
          </div>
        )}

        {/* TIPO 5: MAPA COM ROSA DOS VENTOS (GEOGRAFIA) */}
        {currentMission.type === 'compass-grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div
              className="grid gap-1.5 p-2.5 rounded-2xl bg-[#0F172A] border-4 border-[#0C1530] max-w-[300px] mx-auto w-full"
              style={{ gridTemplateColumns: `repeat(${currentMission.gridSize}, minmax(0, 1fr))` }}
            >
              {Array.from(
                { length: currentMission.gridSize * currentMission.gridSize },
                (_, idx) => {
                  const r = Math.floor(idx / currentMission.gridSize);
                  const c = idx % currentMission.gridSize;
                  const isDrone = dronePos.r === r && dronePos.c === c;
                  const isGoal = currentMission.goal.r === r && currentMission.goal.c === c;
                  const isObs = (currentMission.obstacles || []).some((o) => o.r === r && o.c === c);
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`aspect-square rounded-xl border-2 flex items-center justify-center text-2xl ${
                        isObs
                          ? 'bg-[#0284C7]/60 border-[#38BDF8]'
                          : isGoal
                          ? 'bg-[#FEF3C7]/25 border-[#FFD700]'
                          : 'bg-[#1E293B] border-[#334155]'
                      }`}
                    >
                      {isDrone ? '🚁' : isGoal ? currentMission.goal.emoji : isObs ? '🌊' : ''}
                    </div>
                  );
                }
              )}
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="font-arcade text-xs text-[#0038A8]">🧭 ROSA DOS VENTOS (OU SETINHAS)</div>
              <div className="grid grid-cols-3 gap-2 w-full max-w-[250px]">
                <div />
                <button
                  type="button"
                  disabled={missionDone}
                  onClick={() => moveDrone(-1, 0)}
                  className="btn-n64 btn-n64-blue py-2.5 flex-col !gap-0.5 text-[11px] font-arcade justify-center"
                >
                  <span>⬆️</span>
                  <span>NORTE</span>
                </button>
                <div />
                <button
                  type="button"
                  disabled={missionDone}
                  onClick={() => moveDrone(0, -1)}
                  className="btn-n64 btn-n64-blue py-2.5 flex-col !gap-0.5 text-[11px] font-arcade justify-center"
                >
                  <span>⬅️</span>
                  <span>OESTE</span>
                </button>
                <div className="rounded-xl bg-[#0C1530] text-[#FFD700] flex items-center justify-center text-xl">
                  🧭
                </div>
                <button
                  type="button"
                  disabled={missionDone}
                  onClick={() => moveDrone(0, 1)}
                  className="btn-n64 btn-n64-blue py-2.5 flex-col !gap-0.5 text-[11px] font-arcade justify-center"
                >
                  <span>➡️</span>
                  <span>LESTE</span>
                </button>
                <div />
                <button
                  type="button"
                  disabled={missionDone}
                  onClick={() => moveDrone(1, 0)}
                  className="btn-n64 btn-n64-blue py-2.5 flex-col !gap-0.5 text-[11px] font-arcade justify-center"
                >
                  <span>⬇️</span>
                  <span>SUL</span>
                </button>
                <div />
              </div>
            </div>
          </div>
        )}

        {/* TIPO 6: ORGANIZAR PASTAS GEOGRÁFICAS */}
        {currentMission.type === 'folder-geo' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {currentMission.cards
                .filter((c) => !geoPlacedIds.includes(c.id))
                .map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setGeoSelectedCardId(card.id);
                    }}
                    className={`btn-n64 px-3.5 py-2 text-xs font-arcade ${
                      geoSelectedCardId === card.id
                        ? 'btn-n64-yellow ring-3 ring-[#0C1530]'
                        : 'btn-n64-white'
                    }`}
                  >
                    📄 {card.label}
                  </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {currentMission.folders.map((folder) => {
                const inside = currentMission.cards.filter(
                  (c) => c.target === folder.id && geoPlacedIds.includes(c.id)
                );
                return (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => {
                      if (!geoSelectedCardId || missionDone) return;
                      const card = currentMission.cards.find((c) => c.id === geoSelectedCardId);
                      if (!card) return;
                      if (card.target === folder.id) {
                        const nextPlaced = [...geoPlacedIds, card.id];
                        setGeoPlacedIds(nextPlaced);
                        setGeoSelectedCardId(null);
                        soundEngine.playClick();
                        setFeedback(null);
                        if (nextPlaced.length === currentMission.cards.length) {
                          markSuccess('Todas as pastas geográficas foram organizadas!');
                        }
                      } else {
                        markGentleHint(`"${card.label}" combina com outra pasta! Tente novamente.`);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border-3 text-left space-y-2 cursor-pointer transition-all ${
                      geoSelectedCardId
                        ? 'border-[#2563EB] bg-[#EFF6FF] hover:scale-[1.02]'
                        : 'border-[#0C1530]/30 bg-slate-50'
                    }`}
                  >
                    <div className="font-arcade text-xs sm:text-sm text-[#0C1530] keep-dark-ink">
                      📁 {folder.label}
                    </div>
                    <div className="flex flex-wrap gap-1 min-h-[24px]">
                      {inside.map((it) => (
                        <span
                          key={it.id}
                          className="px-2 py-0.5 rounded bg-[#DCFCE7] text-[#065F46] keep-dark-ink text-[10px] font-extrabold"
                        >
                          ✅ {it.label}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TIPO 7: ESCOLHA PRÁTICA VISUAL */}
        {currentMission.type === 'choice-task' && (
          <div className="space-y-3">
            {currentMission.previewBox && (
              <div className="p-3.5 rounded-2xl bg-[#0F172A] text-[#FFD700] border-3 border-[#38BDF8] font-mono font-bold text-xs sm:text-sm text-center">
                {currentMission.previewBox}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentMission.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  disabled={missionDone}
                  onClick={() => {
                    if (idx === currentMission.correctIndex) {
                      markSuccess('Resposta certa! Muito bem!');
                    } else {
                      markGentleHint(currentMission.hint);
                    }
                  }}
                  className="btn-n64 btn-n64-white py-3 px-4 text-xs sm:text-sm font-extrabold justify-start text-left"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Feedback + Botão Próxima Missão */}
        {feedback && (
          <div
            className={`p-3.5 rounded-2xl border-3 flex flex-wrap items-center justify-between gap-2 ${
              feedback.ok
                ? 'bg-[#DCFCE7] border-[#00A859] text-[#065F46] keep-dark-ink'
                : 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E] keep-dark-ink'
            }`}
          >
            <div className="flex items-center gap-2 font-extrabold text-xs sm:text-sm">
              {feedback.ok && <CheckCircle2 className="w-5 h-5 shrink-0" />}
              <span>{feedback.text}</span>
            </div>

            {missionDone && (
              <button
                type="button"
                onClick={handleNextMission}
                className="btn-n64 btn-n64-green px-4 py-2 text-xs font-arcade"
              >
                <span>
                  {missionIdx + 1 >= missions.length ? 'CONCLUIR TRILHA!' : 'PRÓXIMA MISSÃO'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
