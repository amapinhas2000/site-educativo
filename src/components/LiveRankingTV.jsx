import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Crown,
  Maximize2,
  Minimize2,
  Radio,
  Trophy,
  X,
  Zap,
  Filter,
  Sparkles,
} from 'lucide-react';
import { N64Emblem, PowerStar, RetroAvatar } from './N64Art';
import { soundEngine } from '../utils/soundEngine';

/**
 * Modo Telão do Ranking Ao Vivo — projetor / TV da sala de aula
 * Atualiza em tempo real pelo Supabase enquanto os alunos jogam os 5 Mundos!
 */
export function LiveRankingTV({ ranking = [], onClose }) {
  const [selectedClass, setSelectedClass] = useState('TODAS');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [liveAlert, setLiveAlert] = useState(null);

  const prevSnapshotRef = useRef(null);

  const classrooms = useMemo(() => {
    const set = new Set();
    ranking.forEach((p) => set.add(p.classroom || 'Geral'));
    return ['TODAS', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'))];
  }, [ranking]);

  const filtered = useMemo(() => {
    if (selectedClass === 'TODAS') return ranking;
    return ranking.filter((p) => (p.classroom || 'Geral') === selectedClass);
  }, [ranking, selectedClass]);

  // Detecta mudanças ao vivo de líder ou ganho de XP para exibir alerta animado no telão
  useEffect(() => {
    if (filtered.length === 0) return;

    const currentTopId = filtered[0]?.id;
    const currentXpMap = {};
    filtered.forEach((p) => {
      currentXpMap[p.id] = p.xp;
    });

    const prev = prevSnapshotRef.current;
    prevSnapshotRef.current = { topId: currentTopId, xpMap: currentXpMap };

    if (!prev) return;

    let alertMsg = null;
    if (prev.topId && currentTopId && prev.topId !== currentTopId) {
      alertMsg = `👑 NOVO LÍDER DA TURMA: ${filtered[0].username} (${filtered[0].xp} XP)!`;
      soundEngine.playVictory();
    } else {
      for (const p of filtered) {
        const oldXp = prev.xpMap[p.id];
        if (typeof oldXp === 'number' && p.xp > oldXp) {
          alertMsg = `⚡ ${p.username} ganhou +${p.xp - oldXp} XP!`;
          soundEngine.playCorrect(2);
          break;
        }
      }
    }

    if (alertMsg) {
      Promise.resolve().then(() => setLiveAlert(alertMsg));
      const t = setTimeout(() => setLiveAlert(null), 5000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [filtered]);

  const toggleFullscreen = () => {
    soundEngine.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const top1 = filtered[0] || null;
  const top2 = filtered[1] || null;
  const top3 = filtered[2] || null;
  const top10 = filtered.slice(0, 10);
  const maxXp = Math.max(100, top1?.xp || 100);

  const renderPodium = (player, place) => {
    const cfg = {
      1: {
        order: 'order-1 sm:order-2',
        h: 'h-48',
        bg: 'from-[#FFF066] via-[#FFD700] to-[#D97706]',
        label: '1º OURO',
        size: 92,
      },
      2: {
        order: 'order-2 sm:order-1',
        h: 'h-36',
        bg: 'from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8]',
        label: '2º PRATA',
        size: 74,
      },
      3: {
        order: 'order-3 sm:order-3',
        h: 'h-28',
        bg: 'from-[#FDBA74] via-[#EA580C] to-[#9A3412]',
        label: '3º BRONZE',
        size: 68,
      },
    }[place];

    if (!player) {
      return <div className={cfg.order} />;
    }

    return (
      <div className={`${cfg.order} flex flex-col items-center justify-end`}>
        {place === 1 && (
          <Crown className="w-12 h-12 text-[#FFD700] fill-[#FFD700] mb-1 animate-bounce-gentle drop-shadow-[0_4px_0_#0C1530]" />
        )}
        <RetroAvatar avatarId={player.avatarId} size={cfg.size} className="mb-2" />
        <div className="font-arcade text-lg text-white text-n64-sm-shadow truncate max-w-[160px]">
          {player.username}
        </div>
        <div className="font-pixel text-xs text-[#FFD700] mb-2">{player.xp} XP</div>
        <div
          className={`w-full ${cfg.h} rounded-t-3xl border-[4px] border-b-0 border-[#0C1530] bg-gradient-to-b ${cfg.bg} flex flex-col items-center justify-center text-[#0C1530] p-2`}
        >
          <span className="font-arcade text-3xl">{place}º</span>
          <span className="text-xs font-black">{cfg.label}</span>
          <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0C1530]/85 text-[#FFD700] text-xs font-black">
            <PowerStar size={14} />
            <span>{player.totalStars}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 n64-backdrop overflow-y-auto p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Topo do Telão */}
        <div className="card-n64-dark text-white px-5 py-3.5 mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <N64Emblem size={44} />
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E60012] text-white text-[10px] font-black border border-[#FFD700]">
                  <Radio className="w-3 h-3 animate-pulse" />
                  AO VIVO
                </span>
                <span className="text-xs font-extrabold text-[#38BDF8]">
                  saber64.vercel.app
                </span>
              </div>
              <h1 className="font-arcade text-xl sm:text-3xl text-[#FFD700] text-n64-shadow">
                PLACAR AO VIVO DA TURMA
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {classrooms.length > 2 && (
              <div className="flex items-center gap-1.5 mr-2">
                <Filter className="w-4 h-4 text-[#38BDF8]" />
                {classrooms.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedClass(cls);
                    }}
                    className={`px-2.5 py-1 rounded-xl border-2 border-[#0C1530] text-xs font-black cursor-pointer ${
                      selectedClass === cls
                        ? 'bg-[#FFD700] text-[#0C1530]'
                        : 'bg-[#1A2F6E] text-white'
                    }`}
                  >
                    {cls === 'TODAS' ? 'Todas' : cls}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              className="btn-n64 btn-n64-blue px-3.5 py-2 text-xs font-arcade"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span>{isFullscreen ? 'Sair Tela Cheia' : 'Tela Cheia'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (document.fullscreenElement) {
                  document.exitFullscreen?.().catch(() => {});
                }
                onClose();
              }}
              className="btn-n64 btn-n64-red px-3.5 py-2 text-xs font-arcade"
            >
              <X className="w-4 h-4" />
              <span>Fechar Telão</span>
            </button>
          </div>
        </div>

        {/* Alerta animado em tempo real */}
        {liveAlert && (
          <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-[#FFD700] via-[#FFF066] to-[#FFD700] border-[4px] border-[#0C1530] shadow-[0_6px_0_#0C1530] text-center animate-star-pop">
            <div className="font-arcade text-lg sm:text-2xl text-[#0C1530] flex items-center justify-center gap-2">
              <Sparkles className="w-6 h-6 text-[#E60012]" />
              <span>{liveAlert}</span>
              <Sparkles className="w-6 h-6 text-[#E60012]" />
            </div>
          </div>
        )}

        {/* Grade Principal: Pódio à esquerda + Top 10 à direita */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Pódio 3D */}
          <div className="lg:col-span-5 card-n64-dark text-white p-6 flex flex-col justify-between">
            <div className="text-center mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD700] text-[#0C1530] font-black text-xs border-2 border-[#0C1530]">
                <Trophy className="w-4 h-4" />
                <span>PÓDIO DE LÍDERES</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 items-end pt-4 border-b-[4px] border-[#FFD700]">
              {renderPodium(top2, 2)}
              {renderPodium(top1, 1)}
              {renderPodium(top3, 3)}
            </div>

            <div className="mt-4 text-center text-xs font-bold text-white/80">
              Jogue fases dos 5 Mundos ou o Desafio Relâmpago 2x para subir no placar em tempo real!
            </div>
          </div>

          {/* Lista Top 10 em Tempo Real */}
          <div className="lg:col-span-7 card-n64 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-arcade text-lg sm:text-xl text-[#0038A8]">
                TOP 10 JOGADORES ({filtered.length} na turma)
              </h2>
              <span className="text-xs font-black text-[#00A859]">● Atualização Automática</span>
            </div>

            <div className="space-y-2.5">
              {top10.map((p, idx) => {
                const pos = idx + 1;
                const barPct = Math.round((p.xp / maxXp) * 100);
                return (
                  <div
                    key={p.id}
                    className={`flex items-center gap-3 p-2.5 rounded-2xl border-[2.5px] border-[#0C1530] ${
                      pos === 1
                        ? 'bg-[#FEF3C7] ring-2 ring-[#FFD700]'
                        : 'bg-slate-50'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl font-arcade text-sm flex items-center justify-center border-2 border-[#0C1530] shrink-0 ${
                        pos === 1
                          ? 'bg-[#FFD700] text-[#0C1530]'
                          : pos === 2
                          ? 'bg-[#CBD5E1] text-[#0C1530]'
                          : pos === 3
                          ? 'bg-[#FB923C] text-white'
                          : 'bg-white text-[#0C1530]'
                      }`}
                    >
                      {pos}º
                    </span>

                    <RetroAvatar avatarId={p.avatarId} size={40} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-sm sm:text-base text-[#0C1530] truncate">
                          {p.username}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          {p.classroom || 'Geral'}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          Nv.{p.levelInfo.level} • {p.completedStages}/25 fases
                        </span>
                      </div>
                      <div className="n64-progress-track h-2.5 mt-1">
                        <div
                          className="n64-progress-fill bg-gradient-to-r from-[#0038A8] via-[#2563EB] to-[#22E584]"
                          style={{ width: `${Math.max(4, barPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 font-extrabold text-sm text-[#0C1530]">
                        <PowerStar size={16} filled={p.totalStars > 0} />
                        {p.totalStars}
                      </span>
                      <span className="inline-flex items-center gap-1 font-arcade text-base text-[#0038A8] min-w-[78px] justify-end">
                        <Zap className="w-4 h-4 fill-[#FFD700] text-[#D97706]" />
                        {p.xp}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
