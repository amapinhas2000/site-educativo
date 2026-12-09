import React, { useState } from 'react';
import { Lock, Play, RotateCcw, Crown, Timer, Sparkles, Trophy, Flame } from 'lucide-react';
import { PowerStar, RetroAvatar } from './N64Art';
import { WorldScenerySVG } from './WorldScenerySVG';
import { soundEngine } from '../utils/soundEngine';

/**
 * Coordenadas (em % e em viewBox 1000x380) dos 5 pedestais ao longo da trilha curva
 */
const NODE_POSITIONS = [
  { x: 110, y: 274, left: '11%', top: '72%' },
  { x: 310, y: 110, left: '31%', top: '29%' },
  { x: 510, y: 266, left: '51%', top: '70%' },
  { x: 710, y: 110, left: '71%', top: '29%' },
  { x: 890, y: 248, left: '89%', top: '65%' },
];

const TRAIL_SEGMENTS = [
  { from: 1, to: 2, d: 'M 110 274 C 175 274, 235 110, 310 110' },
  { from: 2, to: 3, d: 'M 310 110 C 385 110, 435 266, 510 266' },
  { from: 3, to: 4, d: 'M 510 266 C 585 266, 635 110, 710 110' },
  { from: 4, to: 5, d: 'M 710 110 C 785 110, 825 248, 890 248' },
];

function getHighestStageInWorld(player, worldId, totalStages = 5) {
  const map = player?.progress?.[worldId] || {};
  let highest = 1;
  for (let s = 1; s <= totalStages; s += 1) {
    if (map[s]?.completed) {
      highest = Math.min(totalStages, s + 1);
    }
  }
  return highest;
}

export function WorldMapView({
  world,
  worldProgress = {},
  ranking = [],
  currentPlayer = null,
  currentPlayerId = null,
  onStartStage,
  onOpenRanking,
}) {
  const hasSeason2 = world.stages.length > 5;

  const isStageUnlocked = (stageNumber) => {
    if (stageNumber === 1) return true;
    // Fase 6 (Temporada 2) liberada para quem já concluiu a Fase 1 ou a Fase 5!
    if (stageNumber === 6 && hasSeason2) {
      return Boolean(worldProgress[1]?.completed || worldProgress[5]?.completed);
    }
    return Boolean(worldProgress[stageNumber - 1]?.completed);
  };

  const nextAvailableStage =
    world.stages.find((s) => isStageUnlocked(s.number) && !worldProgress[s.number]?.completed)
      ?.number || world.stages.length;

  const [season, setSeason] = useState(() => (hasSeason2 && nextAvailableStage >= 6 ? 2 : 1));
  const [selectedStageNum, setSelectedStageNum] = useState(nextAvailableStage);

  const visibleStages = hasSeason2
    ? season === 2
      ? world.stages.slice(5, 10)
      : world.stages.slice(0, 5)
    : world.stages;

  const selectedStage =
    visibleStages.find((s) => s.number === selectedStageNum) || visibleStages[0];
  const selectedUnlocked = isStageUnlocked(selectedStage.number);
  const selectedRecord = worldProgress[selectedStage.number] || {
    completed: false,
    stars: 0,
    bestScore: 0,
  };

  const handleSwitchSeason = (nextSeason) => {
    if (nextSeason === season) return;
    soundEngine.playTab();
    setSeason(nextSeason);
    const targetStages = nextSeason === 2 ? world.stages.slice(5, 10) : world.stages.slice(0, 5);
    const preferred =
      targetStages.find((s) => isStageUnlocked(s.number) && !worldProgress[s.number]?.completed) ||
      targetStages[0];
    if (preferred) setSelectedStageNum(preferred.number);
  };

  // Avatar do jogador fica no nó selecionado da temporada visível (se desbloqueado)
  const avatarStageNum = selectedUnlocked ? selectedStage.number : visibleStages[0]?.number || 1;
  const avatarLocalIdx = Math.max(
    0,
    visibleStages.findIndex((s) => s.number === avatarStageNum)
  );
  const avatarPos = NODE_POSITIONS[avatarLocalIdx] || NODE_POSITIONS[0];

  const totalWorldStars = Object.values(worldProgress).reduce(
    (sum, s) => sum + (s?.stars || 0),
    0
  );
  const maxStars = world.stages.length * 3;
  const completedCount = Object.values(worldProgress).filter((s) => s?.completed).length;

  // Líder da turma e bônus do mini-avatar no mapa
  const leader = ranking[0] || null;
  const myIdx = ranking.findIndex((p) => p.id === currentPlayerId);
  const myRank = myIdx >= 0 ? myIdx + 1 : null;
  const rivalAbove = myIdx > 0 ? ranking[myIdx - 1] : null;
  const xpToRival =
    rivalAbove && myIdx >= 0 ? Math.max(1, rivalAbove.xp - ranking[myIdx].xp) : 0;

  // Mostra o mini-avatar do líder (ou do 2º colocado se o próprio jogador já for o líder!)
  const mapRival =
    leader && leader.id !== currentPlayerId
      ? leader
      : ranking[1] && ranking[1].id !== currentPlayerId
      ? ranking[1]
      : null;
  const mapRivalStage = mapRival
    ? getHighestStageInWorld(mapRival, world.id, world.stages.length)
    : null;

  const handleNodeClick = (stage) => {
    const unlocked = isStageUnlocked(stage.number);
    if (selectedStageNum === stage.number && unlocked) {
      soundEngine.playClick();
      onStartStage(world.id, stage.number);
      return;
    }
    soundEngine.playTab();
    setSelectedStageNum(stage.number);
  };

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-6">
      {/* Cabeçalho compacto do Mundo + Faixa do Líder */}
      <div
        className={`relative overflow-hidden rounded-2xl border-[3.5px] border-[#0C1530] shadow-[0_5px_0_#0C1530] bg-gradient-to-r ${world.gradient} text-white px-4 py-2.5 sm:px-5 sm:py-3 mb-3`}
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl sm:text-3xl leading-none">{world.emoji}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-arcade text-lg sm:text-2xl text-n64-shadow leading-tight">
                  {world.name}
                </h2>
                {world.featured && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-[10px] font-black">
                    <Sparkles className="w-3 h-3" />
                    DESTAQUE
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs font-bold text-white/90 truncate max-w-xl">
                {world.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Mini-Placar do Líder integrado */}
            {leader && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  onOpenRanking?.();
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0C1530]/75 border-2 border-[#FFD700] hover:bg-[#0C1530] transition-colors cursor-pointer"
                title="Abrir Placar Geral"
              >
                <Crown className="w-3.5 h-3.5 text-[#FFD700] fill-[#FFD700] shrink-0" />
                <span className="text-[11px] font-extrabold text-white whitespace-nowrap">
                  {myRank === 1
                    ? `Você é o 1º! (${leader.xp} XP)`
                    : `Líder: ${leader.username} (${leader.xp} XP${xpToRival > 0 && rivalAbove ? ` • +${xpToRival} XP à frente` : ''})`}
                </span>
                <Trophy className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />
              </button>
            )}

            {/* Estrelas e Fases */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#0C1530]/60 border-2 border-white/25">
              <span className="inline-flex items-center gap-1 font-pixel text-xs text-[#FFD700]">
                <PowerStar size={15} />
                {totalWorldStars}/{maxStars}
              </span>
              <span className="text-white/30">|</span>
              <span className="font-pixel text-xs text-white">
                {completedCount}/{world.stages.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Alternador de Temporadas (quando o mundo possui Temporada 2) */}
      {hasSeason2 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
          <button
            type="button"
            onClick={() => handleSwitchSeason(1)}
            className={`btn-n64 px-4 py-2 text-xs sm:text-sm font-arcade ${
              season === 1 ? 'btn-n64-blue ring-3 ring-[#FFD700]' : 'btn-n64-white opacity-90'
            }`}
          >
            <span>🗺️ TEMPORADA 1 (FASES 1–5)</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchSeason(2)}
            className={`btn-n64 px-4 py-2 text-xs sm:text-sm font-arcade ${
              season === 2 ? 'btn-n64-purple ring-3 ring-[#FFD700]' : 'btn-n64-white opacity-90'
            }`}
          >
            <span>🚀 TEMPORADA 2 (FASES 6–10)</span>
            <span className="px-1.5 py-0.5 rounded bg-[#FFD700] text-[#0C1530] text-[9px] font-black">
              NOVO!
            </span>
          </button>
        </div>
      )}

      {/* ================================================================
          MAPA DE AVENTURA INTERATIVO (ESTILO SUPER MARIO WORLD / CRASH)
         ================================================================ */}
      <div className="relative rounded-3xl border-[4px] border-[#0C1530] shadow-[0_8px_0_#0C1530] overflow-hidden h-[270px] sm:h-[325px] mb-3.5 bg-[#0B1940]">
        {/* Cenário Temático Exclusivo do Mundo */}
        <WorldScenerySVG worldId={world.id} />

        {/* Trilha Sinuosa Conectando as 5 Fases */}
        <svg
          viewBox="0 0 1000 380"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {TRAIL_SEGMENTS.map((seg) => {
            const targetStageNum = visibleStages[seg.to - 1]?.number;
            const segUnlocked = targetStageNum ? isStageUnlocked(targetStageNum) : false;
            return (
              <g key={`${seg.from}-${seg.to}`}>
                {/* Contorno escuro N64 da trilha */}
                <path
                  d={seg.d}
                  fill="none"
                  stroke="#0C1530"
                  strokeWidth="20"
                  strokeLinecap="round"
                  opacity={segUnlocked ? 0.9 : 0.45}
                />
                {/* Interior da trilha */}
                <path
                  d={seg.d}
                  fill="none"
                  stroke={segUnlocked ? '#FFD700' : '#64748B'}
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={segUnlocked ? 'none' : '16 14'}
                  opacity={segUnlocked ? 1 : 0.6}
                />
                {/* Energia animada fluindo nos trechos liberados */}
                {segUnlocked && (
                  <path
                    d={seg.d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray="10 22"
                    className="map-trail-flow"
                    opacity="0.85"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Pedestais das 5 Fases da Temporada Visível */}
        {visibleStages.map((stage, idx) => {
          const pos = NODE_POSITIONS[idx] || NODE_POSITIONS[0];
          const unlocked = isStageUnlocked(stage.number);
          const isSelected = selectedStage.number === stage.number;
          const isNext = stage.number === nextAvailableStage && !worldProgress[stage.number]?.completed;
          const record = worldProgress[stage.number] || { completed: false, stars: 0 };
          const hasRivalHere = mapRival && mapRivalStage === stage.number;

          return (
            <div
              key={stage.number}
              style={{ left: pos.left, top: pos.top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center"
            >
              {/* 3 Estrelinhas flutuando acima da fase */}
              <div className="flex items-center gap-0.5 mb-1 px-1.5 py-0.5 rounded-full bg-[#0C1530]/80 border border-white/25">
                {[1, 2, 3].map((n) => (
                  <PowerStar key={n} size={13} filled={record.stars >= n} />
                ))}
              </div>

              {/* Botão Pedestal 3D da Fase */}
              <button
                type="button"
                onClick={() => handleNodeClick(stage)}
                className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-[4px] border-[#0C1530] flex flex-col items-center justify-center cursor-pointer transition-all ${
                  !unlocked
                    ? 'bg-slate-600/90 text-slate-200 opacity-75 shadow-[0_5px_0_#0C1530] hover:opacity-95'
                    : stage.isSuperBoss
                    ? 'bg-gradient-to-b from-[#A855F7] to-[#6D28D9] text-white shadow-[0_6px_0_#0C1530,0_0_22px_rgba(255,215,0,0.85)]'
                    : stage.isBoss
                    ? 'bg-gradient-to-b from-[#FF3B4B] to-[#E60012] text-white shadow-[0_6px_0_#0C1530,0_0_18px_rgba(230,0,18,0.7)]'
                    : record.completed
                    ? 'bg-gradient-to-b from-[#22E584] to-[#00A859] text-white shadow-[0_6px_0_#0C1530]'
                    : 'bg-gradient-to-b from-[#FFE44D] to-[#F59E0B] text-[#0C1530] shadow-[0_6px_0_#0C1530,0_0_22px_rgba(255,215,0,0.8)]'
                } ${
                  isSelected
                    ? 'scale-112 ring-4 ring-white'
                    : 'hover:scale-108'
                }`}
                title={`Fase ${stage.number}: ${stage.title}`}
              >
                <span className="text-xl sm:text-2xl leading-none">
                  {unlocked ? stage.icon : '🔒'}
                </span>
                <span className="font-arcade text-[9px] sm:text-[10px] leading-none mt-0.5">
                  F{stage.number}
                </span>

                {/* Selo pulsante na próxima fase */}
                {isNext && (
                  <span className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-[#E60012] border-2 border-[#0C1530] text-[#FFD700] flex items-center justify-center text-xs font-black animate-bounce">
                    !
                  </span>
                )}
              </button>

              {/* Placa de Nome da Fase (quebra em até 2 linhas para exibir Fase 5 inteira) */}
              <span
                className={`mt-1.5 px-2 py-0.5 rounded-lg border-2 border-[#0C1530] text-[9.5px] sm:text-[10.5px] leading-tight font-black text-center max-w-[116px] sm:max-w-[144px] line-clamp-2 shadow ${
                  isSelected
                    ? 'bg-[#FFD700] text-[#0C1530]'
                    : 'bg-[#0C1530]/85 text-white'
                }`}
              >
                {stage.title}
              </span>

              {/* BÔNUS: Mini-Avatar do Líder / Rival na fase mais avançada dele! */}
              {hasRivalHere && (
                <div
                  className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#0C1530]/95 border-2 border-[#FFD700] shadow-lg absolute -right-12 top-6 z-30"
                  title={`${mapRival.username} chegou até aqui!`}
                >
                  <RetroAvatar avatarId={mapRival.avatarId} size={20} />
                  <span className="text-[9px] font-black text-[#FFD700] max-w-[60px] truncate">
                    👑 {mapRival.username}
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* AVATAR DO PRÓPRIO JOGADOR PULANDO NA FASE ATUAL! */}
        {currentPlayer && (
          <div
            style={{ left: avatarPos.left, top: avatarPos.top }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-[150%] sm:-translate-y-[155%] z-30 transition-all duration-500 ease-out flex flex-col items-center"
          >
            <div className="px-2 py-0.5 rounded-full bg-[#E60012] border-2 border-[#0C1530] text-white font-arcade text-[9px] mb-0.5 shadow">
              VOCÊ
            </div>
            <div className="animate-bounce-gentle">
              <RetroAvatar
                avatarId={currentPlayer.avatarId}
                size={44}
                className="ring-3 ring-[#FFD700]"
              />
            </div>
          </div>
        )}
      </div>

      {/* ================================================================
          PAINEL DE AÇÃO DA FASE SELECIONADA (COMPACTO — SEM SCROLL!)
         ================================================================ */}
      <div
        className={`card-n64 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
          selectedStage.isSuperBoss && selectedUnlocked
            ? 'ring-4 ring-[#FFD700] bg-gradient-to-r from-[#FAF5FF] to-[#FEF9C3]'
            : selectedUnlocked
            ? 'bg-gradient-to-r from-[#FFFFFF] to-[#FEF9C3]/60'
            : 'bg-slate-100'
        }`}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-13 h-13 rounded-2xl border-[3px] border-[#0C1530] flex items-center justify-center text-3xl shadow-[0_3px_0_#0C1530] shrink-0 ${
              selectedUnlocked ? 'bg-white' : 'bg-slate-300 grayscale'
            }`}
          >
            {selectedUnlocked ? selectedStage.icon : '🔒'}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl border-2 border-[#0C1530] font-arcade text-xs ${
                  selectedStage.isSuperBoss
                    ? 'bg-[#7C3AED] text-[#FFD700]'
                    : selectedStage.isBoss
                    ? 'bg-[#E60012] text-white'
                    : 'bg-[#0038A8] text-white'
                }`}
              >
                {selectedStage.isSuperBoss ? (
                  <Flame className="w-3.5 h-3.5 text-[#FFD700]" />
                ) : selectedStage.isBoss ? (
                  <Crown className="w-3.5 h-3.5 text-[#FFD700]" />
                ) : null}
                FASE {selectedStage.number}
              </span>

              <h3 className="font-arcade text-base sm:text-lg text-[#0C1530] truncate">
                {selectedStage.title}
              </h3>

              {selectedStage.timeLimit && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FEE2E2] border-2 border-[#E60012] text-[#991B1B] text-[11px] font-black">
                  <Timer className="w-3 h-3" />
                  {selectedStage.timeLimit}s
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-1">
              <p className="text-xs sm:text-sm font-bold text-slate-600">
                {selectedStage.subtitle}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0038A8]">
                {[1, 2, 3].map((n) => (
                  <PowerStar key={n} size={15} filled={selectedRecord.stars >= n} />
                ))}
                <span className="ml-1">
                  {selectedRecord.completed
                    ? `Melhor: ${selectedRecord.bestScore}%`
                    : `+${selectedStage.xpPerCorrect} XP/acerto`}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Botão Jogar / Bloqueada */}
        <div className="w-full sm:w-auto shrink-0">
          {selectedUnlocked ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartStage(world.id, selectedStage.number);
              }}
              className={`btn-n64 w-full sm:w-auto px-6 py-3 font-arcade text-sm sm:text-base ${
                selectedStage.isSuperBoss
                  ? 'btn-n64-purple'
                  : selectedStage.isBoss
                  ? 'btn-n64-red'
                  : selectedRecord.completed
                  ? 'btn-n64-green'
                  : 'btn-n64-yellow'
              }`}
            >
              {selectedRecord.completed ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>JOGAR DE NOVO</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {selectedStage.isSuperBoss
                      ? 'SUPER CHEFE!'
                      : selectedStage.isBoss
                      ? 'ENFRENTAR CHEFE!'
                      : 'JOGAR FASE!'}
                  </span>
                </>
              )}
            </button>
          ) : (
            <div className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-slate-300 border-[2.5px] border-slate-500 text-slate-700 text-xs font-extrabold">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Vença a Fase {selectedStage.number - 1} para desbloquear</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
