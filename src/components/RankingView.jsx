import React, { useState, useMemo } from 'react';
import { Crown, Trophy, Medal, Zap, CheckCircle2, Award, Filter, Tv } from 'lucide-react';
import { PowerStar, RetroAvatar } from './N64Art';
import { getPlayerAchievements } from '../utils/achievements';
import { soundEngine } from '../utils/soundEngine';

export function RankingView({ ranking = [], currentPlayerId, onOpenRankingTV }) {
  const [selectedClass, setSelectedClass] = useState('TODAS');

  const classrooms = useMemo(() => {
    const set = new Set();
    ranking.forEach((p) => set.add(p.classroom || 'Geral'));
    return ['TODAS', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'))];
  }, [ranking]);

  const filteredRanking = useMemo(() => {
    if (selectedClass === 'TODAS') return ranking;
    return ranking.filter((p) => (p.classroom || 'Geral') === selectedClass);
  }, [ranking, selectedClass]);

  const currentPlayerObj = ranking.find((p) => p.id === currentPlayerId) || null;
  const achievements = currentPlayerObj ? getPlayerAchievements(currentPlayerObj) : null;

  const top1 = filteredRanking[0] || null;
  const top2 = filteredRanking[1] || null;
  const top3 = filteredRanking[2] || null;

  const myIndex = filteredRanking.findIndex((p) => p.id === currentPlayerId);
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const playerAbove = myIndex > 0 ? filteredRanking[myIndex - 1] : null;
  const xpGap = playerAbove && myIndex >= 0 ? Math.max(1, playerAbove.xp - filteredRanking[myIndex].xp) : 0;

  const renderPodiumSlot = (player, place) => {
    const styles = {
      1: {
        order: 'order-1 sm:order-2',
        height: 'h-36 sm:h-44',
        bg: 'from-[#FFF066] via-[#FFD700] to-[#D97706]',
        label: '1º OURO',
        medalColor: '#FFD700',
        avatarSize: 76,
      },
      2: {
        order: 'order-2 sm:order-1',
        height: 'h-28 sm:h-34',
        bg: 'from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8]',
        label: '2º PRATA',
        medalColor: '#CBD5E1',
        avatarSize: 64,
      },
      3: {
        order: 'order-3 sm:order-3',
        height: 'h-24 sm:h-28',
        bg: 'from-[#FDBA74] via-[#EA580C] to-[#9A3412]',
        label: '3º BRONZE',
        medalColor: '#FB923C',
        avatarSize: 60,
      },
    }[place];

    if (!player) {
      return (
        <div className={`${styles.order} flex flex-col items-center justify-end opacity-60`}>
          <div className="w-14 h-14 rounded-2xl border-[3px] border-dashed border-white/50 flex items-center justify-center text-white font-arcade text-lg mb-2">
            ?
          </div>
          <div
            className={`w-full ${styles.height} rounded-t-2xl border-[3.5px] border-[#0C1530] bg-white/15 flex items-center justify-center font-arcade text-white/70 text-sm`}
          >
            {styles.label}
          </div>
        </div>
      );
    }

    const isMe = player.id === currentPlayerId;

    return (
      <div className={`${styles.order} flex flex-col items-center justify-end`}>
        {place === 1 && (
          <div className="mb-1 animate-bounce-gentle">
            <Crown className="w-10 h-10 text-[#FFD700] fill-[#FFD700] drop-shadow-[0_3px_0_#0C1530]" />
          </div>
        )}

        <div className="relative mb-2">
          <RetroAvatar
            avatarId={player.avatarId}
            size={styles.avatarSize}
            className={isMe ? 'ring-4 ring-[#FFD700]' : ''}
          />
          {isMe && (
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#E60012] border-2 border-[#0C1530] text-white text-[10px] font-black whitespace-nowrap">
              VOCÊ
            </span>
          )}
        </div>

        <div className="text-center mb-2 px-1">
          <div className="font-arcade text-sm sm:text-base text-white text-n64-sm-shadow truncate max-w-[140px]">
            {player.username}
          </div>
          <div className="text-[11px] font-extrabold text-[#FFD700]">
            Nv.{player.levelInfo.level} • {player.xp} XP
          </div>
        </div>

        <div
          className={`w-full ${styles.height} rounded-t-2xl border-[3.5px] border-b-0 border-[#0C1530] bg-gradient-to-b ${styles.bg} shadow-[inset_0_4px_0_rgba(255,255,255,0.6)] flex flex-col items-center justify-center p-2 text-[#0C1530]`}
        >
          <span className="font-arcade text-lg sm:text-2xl">{place}º</span>
          <span className="text-[11px] font-black uppercase tracking-wide">{styles.label}</span>
          <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0C1530]/80 text-[#FFD700] text-xs font-black">
            <PowerStar size={14} />
            <span>{player.totalStars}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-12">
      {/* Cabeçalho + Pódio 3D */}
      <div className="card-n64-dark text-white p-5 sm:p-8 mb-7 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-xs font-black">
                <Trophy className="w-4 h-4" />
                <span>PLACAR GERAL DA TURMA</span>
              </div>
              {onOpenRankingTV && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTab();
                    onOpenRankingTV();
                  }}
                  className="btn-n64 btn-n64-blue px-3 py-1 text-xs font-arcade"
                  title="Projetar o Ranking em tela cheia na TV/Projetor da sala"
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>MODO TELÃO TV</span>
                </button>
              )}
            </div>
            <h2 className="font-arcade text-2xl sm:text-4xl text-[#FFD700] text-n64-shadow">
              RANKING SABER64
            </h2>
          </div>

          {myRank && (
            <div className="px-4 py-3 rounded-2xl bg-[#1A2F6E] border-[3px] border-[#FFD700] text-left">
              <div className="text-xs font-extrabold text-[#38BDF8] uppercase">
                Sua Posição Atual
              </div>
              <div className="font-arcade text-xl text-white">
                {myRank}º LUGAR{' '}
                <span className="text-sm text-[#FFD700]">de {filteredRanking.length}</span>
              </div>
              <div className="text-xs font-bold text-white/85 mt-0.5">
                {myRank === 1
                  ? '👑 Você está no topo do pódio! Continue defendendo a coroa!'
                  : `Faltam apenas ${xpGap} XP para ultrapassar ${playerAbove.username}!`}
              </div>
            </div>
          )}
        </div>

        {/* Filtro por Turma */}
        {classrooms.length > 2 && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="inline-flex items-center gap-1 text-xs font-black text-[#38BDF8] mr-1">
              <Filter className="w-3.5 h-3.5" />
              TURMA:
            </span>
            {classrooms.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedClass(cls);
                }}
                className={`px-3 py-1 rounded-xl border-2 border-[#0C1530] text-xs font-black cursor-pointer transition-all ${
                  selectedClass === cls
                    ? 'bg-[#FFD700] text-[#0C1530] shadow-[0_3px_0_#0C1530]'
                    : 'bg-[#1A2F6E] text-white hover:bg-[#2563EB]'
                }`}
              >
                {cls === 'TODAS' ? 'Todas as Turmas' : cls}
              </button>
            ))}
          </div>
        )}

        {/* Pódio visual 1º, 2º e 3º */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 items-end max-w-3xl mx-auto pt-4 border-b-[4px] border-[#FFD700]">
          {renderPodiumSlot(top2, 2)}
          {renderPodiumSlot(top1, 1)}
          {renderPodiumSlot(top3, 3)}
        </div>
      </div>

      {/* Minhas Conquistas 64-bit */}
      {achievements && (
        <div className="card-n64 p-4 sm:p-5 mb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-arcade text-base sm:text-lg text-[#0038A8] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#D97706]" />
              <span>SUAS CONQUISTAS 64-BIT</span>
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] border-2 border-[#0C1530] text-xs font-black text-[#0C1530]">
              {achievements.unlockedCount}/{achievements.totalCount} desbloqueadas
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {achievements.list.map((ach) => (
              <div
                key={ach.id}
                className={`p-2.5 rounded-2xl border-[2.5px] text-center transition-all ${
                  ach.unlocked
                    ? 'bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7] border-[#0C1530] shadow-[0_3px_0_#0C1530]'
                    : 'bg-slate-100 border-slate-300 opacity-50 grayscale'
                }`}
              >
                <div className="text-2xl mb-1">{ach.icon}</div>
                <div className="font-arcade text-[11px] text-[#0C1530] leading-tight">
                  {ach.title}
                </div>
                <div className="text-[10px] font-bold text-slate-600 mt-0.5 leading-snug">
                  {ach.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabela completa de jogadores */}
      <div className="card-n64 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="font-arcade text-lg sm:text-xl text-[#0038A8] flex items-center gap-2">
            <Medal className="w-6 h-6 text-[#D97706]" />
            <span>
              {selectedClass === 'TODAS'
                ? `TODOS OS JOGADORES (${filteredRanking.length})`
                : `TURMA ${selectedClass} (${filteredRanking.length})`}
            </span>
          </h3>
          <span className="text-xs font-extrabold text-slate-500">
            Ordenado por XP Total
          </span>
        </div>

        {filteredRanking.length === 0 ? (
          <div className="text-center py-10 text-slate-500 font-bold">
            Nenhum jogador cadastrado nesta turma ainda.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-xs font-black uppercase text-slate-500">
                  <th className="px-3 py-2">Pos.</th>
                  <th className="px-3 py-2">Jogador</th>
                  <th className="px-3 py-2">Nível & Título</th>
                  <th className="px-3 py-2 text-center">Estrelas</th>
                  <th className="px-3 py-2 text-center">Fases</th>
                  <th className="px-3 py-2 text-right">XP Total</th>
                </tr>
              </thead>
              <tbody>
                {filteredRanking.map((player, index) => {
                  const pos = index + 1;
                  const isMe = player.id === currentPlayerId;
                  const isTop1 = pos === 1;

                  return (
                    <tr
                      key={player.id}
                      className={`rounded-2xl transition-colors ${
                        isMe
                          ? 'bg-[#FEF3C7] ring-3 ring-[#0C1530]'
                          : isTop1
                          ? 'bg-[#FFFBEB]'
                          : 'bg-slate-50 hover:bg-blue-50/70'
                      }`}
                    >
                      <td className="px-3 py-3 rounded-l-2xl border-y-2 border-l-2 border-[#0C1530]/20">
                        <span
                          className={`inline-flex items-center justify-center w-9 h-9 rounded-xl font-arcade text-sm border-2 border-[#0C1530] ${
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
                      </td>

                      <td className="px-3 py-3 border-y-2 border-[#0C1530]/20">
                        <div className="flex items-center gap-3">
                          <RetroAvatar avatarId={player.avatarId} size={42} />
                          <div>
                            <div className="font-extrabold text-[#0C1530] flex items-center gap-1.5 flex-wrap">
                              <span>{player.username}</span>
                              {isTop1 && <span title="Líder do Placar">👑</span>}
                              <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                {player.classroom || 'Geral'}
                              </span>
                              {isMe && (
                                <span className="px-2 py-0.5 rounded-full bg-[#E60012] text-white text-[10px] font-black">
                                  VOCÊ
                                </span>
                              )}
                              {player.isDemo && (
                                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                                  DEMO
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3 border-y-2 border-[#0C1530]/20">
                        <div className="flex items-center gap-2">
                          <span
                            className="px-2 py-0.5 rounded-full text-xs font-black text-white border border-[#0C1530]"
                            style={{ backgroundColor: player.levelInfo.color }}
                          >
                            Nv.{player.levelInfo.level}
                          </span>
                          <span className="text-sm font-bold text-slate-700">
                            {player.levelInfo.title}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3 border-y-2 border-[#0C1530]/20 text-center">
                        <span className="inline-flex items-center gap-1 font-extrabold text-[#0C1530]">
                          <PowerStar size={18} filled={player.totalStars > 0} />
                          {player.totalStars}
                        </span>
                      </td>

                      <td className="px-3 py-3 border-y-2 border-[#0C1530]/20 text-center">
                        <span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#00A859]">
                          <CheckCircle2 className="w-4 h-4" />
                          {player.completedStages}/25
                        </span>
                      </td>

                      <td className="px-3 py-3 rounded-r-2xl border-y-2 border-r-2 border-[#0C1530]/20 text-right">
                        <span className="inline-flex items-center gap-1 font-arcade text-base text-[#0038A8]">
                          <Zap className="w-4 h-4 fill-[#FFD700] text-[#D97706]" />
                          {player.xp}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
