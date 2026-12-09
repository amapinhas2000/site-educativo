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

export function InterdisciplinaryLabView({
  currentPlayer,
  onSaveInterdisciplinaryResult,
  onExit,
}) {
  const [view, setView] = useState('hub'); // 'hub' | 'play' | 'result'
  const [trackId, setTrackId] = useState('port-pc');
  const [missionIdx, setMissionIdx] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [missionDone, setMissionDone] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);

  // Estados das missões concretas e visuais
  const [subStepIdx, setSubStepIdx] = useState(0);
  const [foundVowels, setFoundVowels] = useState([]);
  const [capOn, setCapOn] = useState(false);
  const [pickedPunct, setPickedPunct] = useState('');
  const [sortedList, setSortedList] = useState([]);
  const [countInput, setCountInput] = useState('');
  const [neighborBefore, setNeighborBefore] = useState(null);
  const [neighborAfter, setNeighborAfter] = useState(null);
  const [carPos, setCarPos] = useState({ r: 0, c: 0 });
  const [geoSelectedCardId, setGeoSelectedCardId] = useState(null);
  const [geoPlacedIds, setGeoPlacedIds] = useState([]);

  const liveRef = useRef({});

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

  const resetMissionState = (mission) => {
    setFeedback(null);
    setMissionDone(false);
    setShowHint(false);
    setSubStepIdx(0);
    setFoundVowels([]);
    setCapOn(false);
    setPickedPunct('');
    setSortedList([]);
    setCountInput('');
    setNeighborBefore(null);
    setNeighborAfter(null);
    setGeoSelectedCardId(null);
    setGeoPlacedIds([]);
    if (mission?.type === 'arrow-grid' && mission.start) {
      setCarPos({ ...mission.start });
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
    resetMissionState(list[0]);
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
      resetMissionState(missions[nextIdx]);
    }
  };

  // --- Handlers reutilizados pelo clique e pelo teclado físico ---
  const handleMissingLetterPick = (letter) => {
    const s = liveRef.current;
    if (!s.mission || s.mission.type !== 'missing-letter' || s.missionDone) return;
    const item = s.mission.words[s.subStepIdx];
    if (!item) return;

    if (letter.toUpperCase() === item.answer) {
      soundEngine.playClick();
      setFeedback(null);
      if (s.subStepIdx + 1 >= s.mission.words.length) {
        markSuccess('Você completou todas as palavras certinho!');
      } else {
        setSubStepIdx(s.subStepIdx + 1);
      }
    } else {
      markGentleHint(`Quase! Fale a palavra "${item.before}_${item.after}" devagarinho e tente outra letra!`);
    }
  };

  const handleVowelPick = (letter) => {
    const s = liveRef.current;
    if (!s.mission || s.mission.type !== 'vowels-pick' || s.missionDone) return;
    const up = letter.toUpperCase();
    if (s.foundVowels.includes(up)) return;

    if (s.mission.vowels.includes(up)) {
      const next = [...s.foundVowels, up];
      setFoundVowels(next);
      soundEngine.playClick();
      setFeedback(null);
      if (next.length === s.mission.vowels.length) {
        markSuccess('Muito bem! Você achou todas as 5 vogais: A, E, I, O, U!');
      }
    } else {
      markGentleHint(`"${up}" é uma consoante! As vogais são apenas A, E, I, O e U.`);
    }
  };

  const handleScreenDirPick = (pos) => {
    const s = liveRef.current;
    if (!s.mission || s.mission.type !== 'screen-dir' || s.missionDone) return;
    if (pos === s.mission.targetPos) {
      markSuccess('Isso mesmo! A Escola está à DIREITA da tela!');
    } else {
      markGentleHint(s.mission.hint);
    }
  };

  const moveCar = (dr, dc) => {
    const s = liveRef.current;
    if (!s.mission || s.mission.type !== 'arrow-grid' || s.missionDone) return;
    const nr = s.carPos.r + dr;
    const nc = s.carPos.c + dc;
    if (nr < 0 || nr >= s.mission.gridSize || nc < 0 || nc >= s.mission.gridSize) {
      markGentleHint('Opa! Chegou na borda! Tente outra setinha.');
      return;
    }
    const hitObs = (s.mission.obstacles || []).some((o) => o.r === nr && o.c === nc);
    if (hitObs) {
      markGentleHint('Tem uma barreira aí! Contorne por outro lado.');
      return;
    }
    soundEngine.playClick();
    setCarPos({ r: nr, c: nc });
    setFeedback(null);
    if (nr === s.mission.goal.r && nc === s.mission.goal.c) {
      markSuccess(`O carrinho chegou na ${s.mission.goal.label}!`);
    }
  };

  useEffect(() => {
    liveRef.current = {
      mission: currentMission,
      missionDone,
      subStepIdx,
      foundVowels,
      carPos,
    };
  }, [currentMission, missionDone, subStepIdx, foundVowels, carPos]);

  // Suporte ao teclado físico (letras em Português e setinhas em Geografia)
  useEffect(() => {
    if (view !== 'play' || !currentMission) return undefined;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      const mType = liveRef.current.mission?.type;
      if (mType === 'missing-letter' && /^[a-zA-Z]$/.test(e.key)) {
        handleMissingLetterPick(e.key);
      } else if (mType === 'vowels-pick' && /^[a-zA-Z]$/.test(e.key)) {
        handleVowelPick(e.key);
      } else if (mType === 'screen-dir') {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault();
          const map = { ArrowUp: 'top', ArrowDown: 'bottom', ArrowLeft: 'left', ArrowRight: 'right' };
          handleScreenDirPick(map[e.key]);
        }
      } else if (mType === 'arrow-grid') {
        if (e.key === 'ArrowUp') { e.preventDefault(); moveCar(-1, 0); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); moveCar(1, 0); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); moveCar(0, 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); moveCar(0, -1); }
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
                  PORTUGUÊS • MATEMÁTICA • GEOGRAFIA BEM FÁCIL
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  MISSÕES 3 EM 1 (INTERDISCIPLINAR)
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Atividades curtas, visuais e com botão 🔊 Ouvir para aprender letras, contas e mapas no PC!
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

        {/* Manual em estilo Terminal Escuro */}
        <div className="terminal-tips-box p-4">
          <div className="flex items-center gap-2 mb-3">
            <Compass className="w-5 h-5 text-[#38BDF8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              DICAS RÁPIDAS DAS MISSÕES 3 EM 1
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

        {/* 3 Trilhas */}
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
  // TELA 2: RESULTADO FINAL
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
            PARABÉNS! 🎉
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
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-[#FFD700] text-[#0C1530] font-arcade text-[10px]">
              {currentTrack.emoji} {missionIdx + 1}/{missions.length}
            </span>
            <span className="font-arcade text-xs sm:text-sm text-[#FFD700]">
              {currentMission.title}
            </span>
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

      <div className="card-n64 p-5 sm:p-6 space-y-5">
        <p className="text-base sm:text-lg font-extrabold text-[#0C1530] leading-snug text-center">
          {currentMission.instruction}
        </p>

        {/* PORTUGUÊS 1: COMPLETAR LETRA QUE FALTA */}
        {currentMission.type === 'missing-letter' && (() => {
          const item = currentMission.words[subStepIdx] || currentMission.words[0];
          return (
            <div className="space-y-4 text-center">
              <div className="text-xs font-black text-slate-500">
                Palavra {subStepIdx + 1} de {currentMission.words.length}
              </div>
              <div className="text-6xl leading-none">{item.emoji}</div>
              <div className="font-arcade text-3xl sm:text-5xl tracking-widest text-[#0038A8]">
                {item.before}
                <span className="inline-block px-3 mx-1 rounded-xl bg-[#FEF3C7] border-3 border-[#F59E0B] text-[#D97706]">
                  {missionDone ? item.answer : '_'}
                </span>
                {item.after}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {item.choices.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    disabled={missionDone}
                    onClick={() => handleMissingLetterPick(ch)}
                    className="btn-n64 btn-n64-yellow w-16 h-16 justify-center text-2xl font-arcade"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* PORTUGUÊS 2: ACHAR VOGAIS */}
        {currentMission.type === 'vowels-pick' && (
          <div className="space-y-4 text-center">
            <div className="text-xs font-black text-[#00A859]">
              Vogais encontradas: {foundVowels.length} / {currentMission.vowels.length}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {currentMission.letters.map((l) => {
                const picked = foundVowels.includes(l);
                return (
                  <button
                    key={l}
                    type="button"
                    disabled={picked || missionDone}
                    onClick={() => handleVowelPick(l)}
                    className={`btn-n64 w-14 h-14 sm:w-16 sm:h-16 justify-center text-2xl font-arcade ${
                      picked ? 'btn-n64-green ring-3 ring-[#FFD700]' : 'btn-n64-white'
                    }`}
                  >
                    {l}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PORTUGUÊS 3: MAIÚSCULA + PONTO FINAL */}
        {currentMission.type === 'cap-punct' && (
          <div className="space-y-4 text-center">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={missionDone}
                onClick={() => {
                  soundEngine.playClick();
                  setCapOn((c) => !c);
                }}
                className={`btn-n64 px-4 py-2.5 text-sm font-arcade ${
                  capOn ? 'btn-n64-blue ring-3 ring-[#FFD700]' : 'btn-n64-white'
                }`}
              >
                {currentMission.upperStart} — MAIÚSCULA {capOn ? '✅' : ''}
              </button>

              {currentMission.punctOptions.map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={missionDone}
                  onClick={() => {
                    soundEngine.playClick();
                    setPickedPunct(p);
                  }}
                  className={`btn-n64 w-12 h-12 justify-center text-xl font-arcade ${
                    pickedPunct === p ? 'btn-n64-yellow ring-3 ring-[#0C1530]' : 'btn-n64-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="hardware-photo-frame p-5 rounded-2xl border-3 border-[#0C1530] text-2xl sm:text-3xl font-extrabold text-[#0C1530]">
              <span className={capOn ? 'text-[#00A859]' : 'text-[#DC2626]'}>
                {capOn ? currentMission.upperStart : currentMission.lowerStart}
              </span>
              {currentMission.restOfSentence}
              <span className="text-[#2563EB] ml-0.5">{pickedPunct || ' _'}</span>
            </div>

            <button
              type="button"
              disabled={missionDone}
              onClick={() => {
                if (capOn && pickedPunct === currentMission.expectedPunct) {
                  markSuccess('Frase perfeita: "Ana gosta de jogar."!');
                } else {
                  markGentleHint(currentMission.hint);
                }
              }}
              className="btn-n64 btn-n64-green px-6 py-3 text-sm font-arcade"
            >
              CONFERIR FRASE ✅
            </button>
          </div>
        )}

        {/* PORTUGUÊS 4: ORDEM ALFABÉTICA (A, B, C) */}
        {currentMission.type === 'alpha-sort' && (
          <div className="space-y-4 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {currentMission.items.map((it) => {
                const already = sortedList.includes(it.word);
                return (
                  <button
                    key={it.word}
                    type="button"
                    disabled={already || missionDone}
                    onClick={() => {
                      const expectedNext = currentMission.expectedOrder[sortedList.length];
                      if (it.word === expectedNext) {
                        const next = [...sortedList, it.word];
                        setSortedList(next);
                        soundEngine.playClick();
                        setFeedback(null);
                        if (next.length === currentMission.expectedOrder.length) {
                          markSuccess('Ordem perfeita: A (Abelha), B (Bola), C (Casa)!');
                        }
                      } else {
                        markGentleHint(`Qual começa com a letra "${expectedNext[0]}"?`);
                      }
                    }}
                    className={`btn-n64 px-5 py-3 text-base font-arcade ${
                      already ? 'btn-n64-green opacity-50' : 'btn-n64-blue'
                    }`}
                  >
                    <span>{it.emoji}</span>
                    <span>{it.word}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-100 border-2 border-[#0C1530]/25 flex flex-wrap items-center justify-center gap-2 min-h-[54px]">
              {sortedList.length === 0 ? (
                <span className="text-xs font-bold text-slate-400">Clique nas palavras na ordem A → B → C!</span>
              ) : (
                sortedList.map((w, i) => (
                  <span
                    key={w}
                    className="px-3 py-1 rounded-xl bg-[#DCFCE7] border border-[#16A34A] text-[#065F46] keep-dark-ink font-arcade text-sm"
                  >
                    {i + 1}. {w}
                  </span>
                ))
              )}
            </div>
          </div>
        )}

        {/* MATEMÁTICA 1: CONTAR ÍCONES NA TELA */}
        {currentMission.type === 'visual-count' && (
          <div className="space-y-4 text-center">
            <div className="p-5 rounded-2xl bg-[#EFF6FF] border-3 border-[#3B82F6] flex flex-wrap items-center justify-center gap-4">
              {Array.from({ length: currentMission.count }, (_, idx) => (
                <span key={idx} className="text-4xl sm:text-5xl leading-none select-none">
                  {currentMission.emoji}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {currentMission.choices.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={missionDone}
                  onClick={() => {
                    if (n === currentMission.count) {
                      markSuccess(`Acertou! São ${currentMission.count} estrelas!`);
                    } else {
                      markGentleHint(currentMission.hint);
                    }
                  }}
                  className="btn-n64 btn-n64-yellow w-16 h-16 justify-center text-2xl font-arcade"
                >
                  {n}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(countInput) === currentMission.count) {
                  markSuccess(`Acertou! São ${currentMission.count} estrelas!`);
                } else {
                  markGentleHint(currentMission.hint);
                }
              }}
              className="flex items-center justify-center gap-2"
            >
              <input
                type="number"
                disabled={missionDone}
                value={countInput}
                onChange={(e) => setCountInput(e.target.value)}
                placeholder="Ou digite o número"
                className="w-44 px-3 py-2 rounded-xl border-2 border-[#0C1530] bg-white text-[#0C1530] font-arcade text-center"
              />
              <button
                type="submit"
                disabled={missionDone}
                className="btn-n64 btn-n64-green px-4 py-2 text-xs font-arcade"
              >
                OK
              </button>
            </form>
          </div>
        )}

        {/* MATEMÁTICA 2: CONTAS FÁCEIS COM DESENHOS */}
        {currentMission.type === 'visual-math' && (() => {
          const prob = currentMission.problems[subStepIdx] || currentMission.problems[0];
          return (
            <div className="space-y-4 text-center">
              <div className="text-xs font-black text-slate-500">
                Continha {subStepIdx + 1} de {currentMission.problems.length}
              </div>
              <div className="p-5 rounded-2xl bg-[#FFFBEB] border-3 border-[#F59E0B] space-y-3">
                <div className="font-arcade text-xl sm:text-2xl text-[#92400E] keep-dark-ink">
                  {prob.label}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 text-3xl sm:text-4xl">
                  <span>{prob.leftEmoji.repeat(prob.leftCount)}</span>
                  <span className="font-arcade text-2xl text-[#E60012]">{prob.operator}</span>
                  <span>{prob.rightEmoji.repeat(prob.rightCount)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {prob.choices.map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={missionDone}
                    onClick={() => {
                      if (n === prob.answer) {
                        soundEngine.playClick();
                        setFeedback(null);
                        if (subStepIdx + 1 >= currentMission.problems.length) {
                          markSuccess('Você acertou todas as continhas!');
                        } else {
                          setSubStepIdx(subStepIdx + 1);
                        }
                      } else {
                        markGentleHint(currentMission.hint);
                      }
                    }}
                    className="btn-n64 btn-n64-blue w-16 h-16 justify-center text-2xl font-arcade"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* MATEMÁTICA 3: NÚMEROS VIZINHOS (ANTES E DEPOIS) */}
        {currentMission.type === 'neighbor-num' && (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-3 font-arcade text-3xl sm:text-5xl">
              <span className="w-20 h-20 rounded-2xl bg-[#FEF3C7] border-3 border-[#F59E0B] text-[#92400E] flex items-center justify-center">
                {neighborBefore ?? '?'}
              </span>
              <span className="w-20 h-20 rounded-2xl bg-[#0038A8] border-3 border-[#0C1530] text-[#FFD700] flex items-center justify-center">
                {currentMission.center}
              </span>
              <span className="w-20 h-20 rounded-2xl bg-[#DCFCE7] border-3 border-[#16A34A] text-[#065F46] flex items-center justify-center">
                {neighborAfter ?? '?'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2">
                <div className="font-arcade text-xs text-[#92400E] keep-dark-ink">
                  QUEM VEM ANTES DO {currentMission.center}?
                </div>
                <div className="flex justify-center gap-2">
                  {currentMission.beforeChoices.map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={missionDone}
                      onClick={() => {
                        soundEngine.playClick();
                        setNeighborBefore(n);
                      }}
                      className={`btn-n64 w-12 h-12 justify-center text-lg font-arcade ${
                        neighborBefore === n ? 'btn-n64-yellow ring-2 ring-[#0C1530]' : 'btn-n64-white'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2">
                <div className="font-arcade text-xs text-[#065F46] keep-dark-ink">
                  QUEM VEM DEPOIS DO {currentMission.center}?
                </div>
                <div className="flex justify-center gap-2">
                  {currentMission.afterChoices.map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={missionDone}
                      onClick={() => {
                        soundEngine.playClick();
                        setNeighborAfter(n);
                      }}
                      className={`btn-n64 w-12 h-12 justify-center text-lg font-arcade ${
                        neighborAfter === n ? 'btn-n64-green ring-2 ring-[#0C1530]' : 'btn-n64-white'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={missionDone}
              onClick={() => {
                if (
                  neighborBefore === currentMission.beforeAnswer &&
                  neighborAfter === currentMission.afterAnswer
                ) {
                  markSuccess('Perfeito! 8, 9, 10 na ordem certinha!');
                } else {
                  markGentleHint(currentMission.hint);
                }
              }}
              className="btn-n64 btn-n64-green px-6 py-3 text-sm font-arcade"
            >
              CONFERIR VIZINHOS ✅
            </button>
          </div>
        )}

        {/* MATEMÁTICA 4: COMPARAR MAIS OU MENOS */}
        {currentMission.type === 'compare-groups' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[currentMission.leftGroup, currentMission.rightGroup].map((grp) => (
              <button
                key={grp.id}
                type="button"
                disabled={missionDone}
                onClick={() => {
                  if (grp.id === currentMission.correctSide) {
                    markSuccess(`Isso! A ${grp.label} tem MAIS balões (${grp.count})!`);
                  } else {
                    markGentleHint(currentMission.hint);
                  }
                }}
                className="panel-n64 bg-white hover:bg-[#EFF6FF] p-5 text-center space-y-3 cursor-pointer transition-transform hover:scale-[1.02]"
              >
                <div className="font-arcade text-sm text-[#0038A8] keep-dark-ink">
                  {grp.label}
                </div>
                <div className="text-4xl sm:text-5xl leading-relaxed">
                  {grp.emoji.repeat(grp.count)}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* GEOGRAFIA 1: ESQUERDA / DIREITA / EM CIMA / EMBAIXO */}
        {currentMission.type === 'screen-dir' && (
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div />
            <button
              type="button"
              disabled={missionDone}
              onClick={() => handleScreenDirPick('top')}
              className="btn-n64 btn-n64-white py-4 flex-col !gap-1 justify-center"
            >
              <span className="text-4xl">{currentMission.top.emoji}</span>
              <span className="text-xs font-extrabold">{currentMission.top.label}</span>
            </button>
            <div />

            <button
              type="button"
              disabled={missionDone}
              onClick={() => handleScreenDirPick('left')}
              className="btn-n64 btn-n64-white py-4 flex-col !gap-1 justify-center"
            >
              <span className="text-4xl">{currentMission.left.emoji}</span>
              <span className="text-xs font-extrabold">{currentMission.left.label}</span>
            </button>
            <div className="rounded-2xl bg-[#0C1530] text-[#FFD700] flex items-center justify-center text-3xl">
              🧭
            </div>
            <button
              type="button"
              disabled={missionDone}
              onClick={() => handleScreenDirPick('right')}
              className="btn-n64 btn-n64-white py-4 flex-col !gap-1 justify-center"
            >
              <span className="text-4xl">{currentMission.right.emoji}</span>
              <span className="text-xs font-extrabold">{currentMission.right.label}</span>
            </button>

            <div />
            <button
              type="button"
              disabled={missionDone}
              onClick={() => handleScreenDirPick('bottom')}
              className="btn-n64 btn-n64-white py-4 flex-col !gap-1 justify-center"
            >
              <span className="text-4xl">{currentMission.bottom.emoji}</span>
              <span className="text-xs font-extrabold">{currentMission.bottom.label}</span>
            </button>
            <div />
          </div>
        )}

        {/* GEOGRAFIA 2: CARRINHO NA GRADE COM SETINHAS */}
        {currentMission.type === 'arrow-grid' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div
              className="grid gap-1.5 p-2.5 rounded-2xl bg-[#0F172A] border-4 border-[#0C1530] max-w-[290px] mx-auto w-full"
              style={{ gridTemplateColumns: `repeat(${currentMission.gridSize}, minmax(0, 1fr))` }}
            >
              {Array.from(
                { length: currentMission.gridSize * currentMission.gridSize },
                (_, idx) => {
                  const r = Math.floor(idx / currentMission.gridSize);
                  const c = idx % currentMission.gridSize;
                  const isCar = carPos.r === r && carPos.c === c;
                  const isGoal = currentMission.goal.r === r && currentMission.goal.c === c;
                  const isObs = (currentMission.obstacles || []).some((o) => o.r === r && o.c === c);
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`aspect-square rounded-xl border-2 flex items-center justify-center text-3xl ${
                        isObs
                          ? 'bg-[#7F1D1D]/70 border-[#EF4444]'
                          : isGoal
                          ? 'bg-[#FEF3C7]/30 border-[#FFD700]'
                          : 'bg-[#1E293B] border-[#334155]'
                      }`}
                    >
                      {isCar ? '🚗' : isGoal ? currentMission.goal.emoji : isObs ? '🚧' : ''}
                    </div>
                  );
                }
              )}
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="font-arcade text-xs text-[#0038A8]">USE AS SETINHAS DO TECLADO OU CLIQUE!</div>
              <div className="grid grid-cols-3 gap-2 w-full max-w-[240px]">
                <div />
                <button
                  type="button"
                  disabled={missionDone}
                  onClick={() => moveCar(-1, 0)}
                  className="btn-n64 btn-n64-blue py-3 flex-col !gap-0.5 text-xs font-arcade justify-center"
                >
                  <span className="text-xl">⬆️</span>
                  <span>CIMA</span>
                </button>
                <div />
                <button
                  type="button"
                  disabled={missionDone}
                  onClick={() => moveCar(0, -1)}
                  className="btn-n64 btn-n64-blue py-3 flex-col !gap-0.5 text-xs font-arcade justify-center"
                >
                  <span className="text-xl">⬅️</span>
                  <span>ESQ</span>
                </button>
                <div className="rounded-xl bg-[#0C1530] text-[#FFD700] flex items-center justify-center text-2xl">
                  🚗
                </div>
                <button
                  type="button"
                  disabled={missionDone}
                  onClick={() => moveCar(0, 1)}
                  className="btn-n64 btn-n64-blue py-3 flex-col !gap-0.5 text-xs font-arcade justify-center"
                >
                  <span className="text-xl">➡️</span>
                  <span>DIR</span>
                </button>
                <div />
                <button
                  type="button"
                  disabled={missionDone}
                  onClick={() => moveCar(1, 0)}
                  className="btn-n64 btn-n64-blue py-3 flex-col !gap-0.5 text-xs font-arcade justify-center"
                >
                  <span className="text-xl">⬇️</span>
                  <span>BAIXO</span>
                </button>
                <div />
              </div>
            </div>
          </div>
        )}

        {/* GEOGRAFIA 3: CIDADE VS. CAMPO */}
        {currentMission.type === 'folder-geo' && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-center gap-2.5">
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
                    className={`btn-n64 px-4 py-2.5 text-sm font-arcade ${
                      geoSelectedCardId === card.id
                        ? 'btn-n64-yellow ring-3 ring-[#0C1530]'
                        : 'btn-n64-white'
                    }`}
                  >
                    {card.label}
                  </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                          markSuccess('Muito bem! Você separou certinho Cidade e Campo!');
                        }
                      } else {
                        markGentleHint(`"${card.label}" combina com a outra caixa! Tente de novo.`);
                      }
                    }}
                    className={`p-4 rounded-2xl border-3 text-left space-y-2 cursor-pointer transition-all ${
                      geoSelectedCardId
                        ? 'border-[#2563EB] bg-[#EFF6FF] hover:scale-[1.02]'
                        : 'border-[#0C1530]/30 bg-slate-50'
                    }`}
                  >
                    <div className="font-arcade text-sm sm:text-base text-[#0C1530] keep-dark-ink">
                      {folder.label}
                    </div>
                    <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                      {inside.map((it) => (
                        <span
                          key={it.id}
                          className="px-2.5 py-0.5 rounded bg-[#DCFCE7] text-[#065F46] keep-dark-ink text-xs font-extrabold"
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

        {/* GEOGRAFIA 4: ESCOLHA SIMPLES */}
        {currentMission.type === 'choice-task' && (
          <div className="space-y-3">
            {currentMission.previewBox && (
              <div className="p-3.5 rounded-2xl bg-[#0F172A] text-[#FFD700] border-3 border-[#38BDF8] font-arcade text-xs sm:text-sm text-center">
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
                      markSuccess('Isso mesmo! Barcos e navios viajam pelo mar!');
                    } else {
                      markGentleHint(currentMission.hint);
                    }
                  }}
                  className="btn-n64 btn-n64-white py-3.5 px-4 text-sm font-extrabold justify-start text-left"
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
