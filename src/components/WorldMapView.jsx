import React from 'react';
import { Lock, Play, RotateCcw, Crown, Timer, Sparkles } from 'lucide-react';
import { PowerStar } from './N64Art';
import { soundEngine } from '../utils/soundEngine';

export function WorldMapView({ world, worldProgress = {}, onStartStage }) {
  const totalWorldStars = Object.values(worldProgress).reduce(
    (sum, s) => sum + (s?.stars || 0),
    0
  );
  const completedCount = Object.values(worldProgress).filter((s) => s?.completed).length;

  const isStageUnlocked = (stageNumber) => {
    if (stageNumber === 1) return true;
    return Boolean(worldProgress[stageNumber - 1]?.completed);
  };

  const nextAvailableStageNumber =
    world.stages.find((s) => isStageUnlocked(s.number) && !worldProgress[s.number]?.completed)
      ?.number || null;

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-6">
      {/* Banner do Mundo (compacto para exibir todas as fases sem scroll inicial) */}
      <div
        className={`relative overflow-hidden rounded-3xl border-[4px] border-[#0C1530] shadow-[0_6px_0_#0C1530] bg-gradient-to-r ${world.gradient} text-white px-5 py-3.5 sm:px-6 sm:py-4 mb-4`}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-[#0C1530]/60 border-2 border-white/30 text-[11px] font-extrabold uppercase tracking-wider">
                {world.subject}
              </span>
              {world.featured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-[11px] font-black">
                  <Sparkles className="w-3 h-3" />
                  MUNDO PRINCIPAL
                </span>
              )}
              {world.id === 'matematica' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0C1530] border-2 border-[#FFD700] text-[#FFD700] text-[11px] font-black">
                  <Timer className="w-3 h-3" />
                  MODO CRONÔMETRO ARCADE
                </span>
              )}
            </div>

            <h2 className="font-arcade text-xl sm:text-3xl text-n64-shadow flex items-center gap-2.5">
              <span>{world.emoji}</span>
              <span>{world.name}</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm font-bold text-white/95 text-n64-sm-shadow">
              {world.description}
            </p>
          </div>

          {/* Resumo de Progresso do Mundo */}
          <div className="flex items-center gap-4 bg-[#0C1530]/55 border-[3px] border-white/25 rounded-2xl px-4 py-2 shrink-0 self-start md:self-center">
            <div className="text-center">
              <div className="text-[10px] font-extrabold uppercase text-white/80">Estrelas</div>
              <div className="flex items-center gap-1.5 font-pixel text-sm text-[#FFD700] mt-0.5">
                <PowerStar size={18} />
                <span>{totalWorldStars}/12</span>
              </div>
            </div>
            <div className="w-[2px] h-8 bg-white/20" />
            <div className="text-center">
              <div className="text-[10px] font-extrabold uppercase text-white/80">Fases</div>
              <div className="font-pixel text-sm text-white mt-0.5">{completedCount}/4</div>
            </div>
          </div>
        </div>

        {/* Decoração geométrica de fundo */}
        <div
          className="pointer-events-none absolute -right-6 -bottom-8 text-[120px] opacity-15 select-none"
          aria-hidden="true"
        >
          {world.emoji}
        </div>
      </div>

      {/* Mapa de 4 Fases Progressivas */}
      <div className="relative">
        {/* Trilha conectora desktop */}
        <div
          className="hidden lg:block absolute top-1/2 left-12 right-12 h-3 -translate-y-1/2 bg-[#0C1530] rounded-full z-0"
          aria-hidden="true"
        >
          <div
            className="h-full bg-gradient-to-r from-[#FFD700] via-[#22E584] to-[#FFD700] rounded-full transition-all duration-500"
            style={{ width: `${(Math.min(completedCount, 3) / 3) * 100}%` }}
          />
        </div>

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {world.stages.map((stage) => {
            const unlocked = isStageUnlocked(stage.number);
            const isNextStage = stage.number === nextAvailableStageNumber;
            const record = worldProgress[stage.number] || {
              completed: false,
              stars: 0,
              bestScore: 0,
            };

            return (
              <div
                key={stage.number}
                className={`card-n64 relative flex flex-col justify-between p-4 transition-all ${
                  !unlocked
                    ? 'opacity-55 grayscale-[0.45] bg-slate-200/90'
                    : isNextStage
                    ? 'hover:-translate-y-1 ring-4 ring-[#FFD700] shadow-[0_7px_0_#0C1530,0_0_26px_rgba(255,215,0,0.6)] bg-gradient-to-b from-[#FFFFFF] to-[#FEF9C3]'
                    : 'hover:-translate-y-1'
                } ${
                  stage.isBoss && unlocked && !isNextStage
                    ? 'ring-4 ring-[#E60012] bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7]'
                    : ''
                }`}
              >
                {isNextStage && (
                  <span className="absolute -top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] font-arcade text-[10px] shadow-sm">
                    ★ DISPONÍVEL
                  </span>
                )}

                <div>
                  {/* Topo do Card */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl border-2 border-[#0C1530] font-arcade text-xs ${
                        stage.isBoss
                          ? 'bg-[#E60012] text-white'
                          : unlocked
                          ? 'bg-[#0038A8] text-white'
                          : 'bg-slate-500 text-white'
                      }`}
                    >
                      {stage.isBoss && <Crown className="w-3.5 h-3.5 text-[#FFD700]" />}
                      FASE {stage.number}
                    </span>

                    {stage.timeLimit && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FEE2E2] border-2 border-[#E60012] text-[#991B1B] text-[11px] font-black">
                        <Timer className="w-3 h-3" />
                        {stage.timeLimit}s
                      </span>
                    )}
                  </div>

                  {/* Ícone + Título */}
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`w-12 h-12 rounded-2xl border-[3px] border-[#0C1530] flex items-center justify-center text-2xl shadow-[0_3px_0_#0C1530] shrink-0 ${
                        unlocked ? 'bg-white' : 'bg-slate-300 grayscale'
                      }`}
                    >
                      {unlocked ? stage.icon : '🔒'}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-arcade text-sm sm:text-[15px] leading-snug text-[#0C1530]">
                        {stage.title}
                      </h3>
                      <p className="text-xs font-bold text-slate-600 mt-0.5 leading-snug">
                        {stage.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Estrelas da Fase */}
                  <div className="flex items-center justify-between bg-[#0C1530]/5 rounded-2xl px-2.5 py-1.5 my-2.5 border-2 border-[#0C1530]/10">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((n) => (
                        <PowerStar key={n} size={20} filled={record.stars >= n} />
                      ))}
                    </div>
                    <span className="text-[11px] font-extrabold text-slate-700">
                      {record.completed
                        ? `Melhor: ${record.bestScore}%`
                        : unlocked
                        ? `+${stage.xpPerCorrect} XP/acerto`
                        : 'Bloqueada'}
                    </span>
                  </div>
                </div>

                {/* Botão de Ação */}
                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onStartStage(world.id, stage.number);
                    }}
                    className={`btn-n64 w-full py-2.5 font-arcade text-xs sm:text-sm ${
                      stage.isBoss
                        ? 'btn-n64-red'
                        : record.completed
                        ? 'btn-n64-green'
                        : 'btn-n64-yellow'
                    }`}
                  >
                    {record.completed ? (
                      <>
                        <RotateCcw className="w-4 h-4" />
                        <span>JOGAR DE NOVO</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        <span>{stage.isBoss ? 'ENFRENTAR CHEFE!' : 'JOGAR FASE!'}</span>
                      </>
                    )}
                  </button>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-2xl bg-slate-300 border-[2.5px] border-slate-500 text-slate-700 text-[11px] font-extrabold text-center">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Vença a Fase {stage.number - 1}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
