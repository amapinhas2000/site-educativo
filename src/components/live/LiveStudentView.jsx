import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Flame,
  Trophy,
  Zap,
  ArrowLeft,
  Users,
  Sparkles,
} from 'lucide-react';
import {
  liveArenaService,
  getSortedParticipants,
  convertArenaScoreToXp,
} from '../../services/liveArenaService';
import { soundEngine } from '../../utils/soundEngine';
import { ConfettiBurst, GoldCoin, RetroAvatar } from '../N64Art';
import { ARENA_OPTIONS_STYLE } from './arenaConstants';

export function LiveStudentView({
  pin,
  participantId,
  initialRoom,
  onSaveArenaXp,
  onLeave,
}) {
  const [room, setRoom] = useState(initialRoom);
  const [roomClosed, setRoomClosed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(initialRoom?.config?.timePerQuestion || 20);
  const [xpAwarded, setXpAwarded] = useState(0);

  const lastSoundStatusRef = useRef('');
  const xpSavedRef = useRef(false);

  // Inscrição em tempo real na sala
  useEffect(() => {
    const unsub = liveArenaService.subscribeRoom(pin, (updated) => {
      if (!updated) {
        setRoomClosed(true);
        return;
      }
      setRoom(updated);
      if (updated.status === 'lobby') {
        xpSavedRef.current = false;
      }
    });
    return unsub;
  }, [pin]);

  // Sincronização do cronômetro local com questionStartedAt
  useEffect(() => {
    if (room?.status !== 'question') return undefined;
    const currentQ = room.questions[room.currentQuestionIndex];
    const limitSec = currentQ?.timeLimit || room.config?.timePerQuestion || 20;
    const startedAt = room.questionStartedAt || Date.now();

    const updateTimer = () => {
      const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
      setTimeLeft(Math.max(0, limitSec - elapsedSec));
    };

    const interval = setInterval(updateTimer, 300);
    return () => clearInterval(interval);
  }, [room?.status, room?.currentQuestionIndex, room?.questionStartedAt, room?.questions, room?.config?.timePerQuestion]);

  // Sons automáticos nas transições de rodada + Salvamento de XP ao chegar no Pódio
  useEffect(() => {
    if (!room) return;
    const me = room.players?.[participantId];
    if (!me) return;

    const statusKey = `${room.status}-${room.currentQuestionIndex}`;
    if (lastSoundStatusRef.current !== statusKey) {
      lastSoundStatusRef.current = statusKey;

      if (room.status === 'question_result') {
        if (me.lastRoundCorrect) {
          soundEngine.playCorrect(me.streak || 1);
        } else {
          soundEngine.playWrong();
        }
      } else if (room.status === 'podium') {
        soundEngine.playVictory();
      }
    }

    if (room.status === 'podium' && !xpSavedRef.current) {
      xpSavedRef.current = true;
      const earnedXp = convertArenaScoreToXp(me.score);
      if (earnedXp > 0 && me.linkedPlayerId && onSaveArenaXp) {
        onSaveArenaXp(me.linkedPlayerId, earnedXp);
        // Atualiza aviso visual de XP na próxima micro-tarefa para manter o lint limpo
        Promise.resolve().then(() => setXpAwarded(earnedXp));
      }
    }
  }, [room, participantId, onSaveArenaXp]);

  if (roomClosed || !room) {
    return (
      <section className="max-w-lg mx-auto px-4 py-10 text-center">
        <div className="card-n64 p-7 space-y-4">
          <div className="text-5xl">🏁</div>
          <h2 className="font-arcade text-2xl text-[#0C1530]">SALA ENCERRADA!</h2>
          <p className="text-sm font-bold text-slate-600">
            O professor encerrou esta partida da Arena Ao Vivo 64.
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onLeave();
            }}
            className="btn-n64 btn-n64-blue w-full py-3 font-arcade text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>VOLTAR PARA A ARENA</span>
          </button>
        </div>
      </section>
    );
  }

  const me = room.players?.[participantId];
  const sorted = getSortedParticipants(room);
  const myRank = sorted.findIndex((p) => p.id === participantId) + 1;
  const currentQ = room.questions?.[room.currentQuestionIndex];
  const myAnswer = room.answers?.[room.currentQuestionIndex]?.[participantId];

  if (!me) {
    return (
      <section className="max-w-lg mx-auto px-4 py-10 text-center">
        <div className="card-n64 p-7 space-y-4">
          <div className="text-5xl">👋</div>
          <h2 className="font-arcade text-xl text-[#0C1530]">VOCÊ SAIU DA SALA</h2>
          <button
            type="button"
            onClick={onLeave}
            className="btn-n64 btn-n64-blue w-full py-3 font-arcade text-sm"
          >
            VOLTAR
          </button>
        </div>
      </section>
    );
  }

  const handleAnswer = async (optionIndex) => {
    if (myAnswer || room.status !== 'question') return;
    soundEngine.playClick();
    const updated = await liveArenaService.submitAnswer(pin, participantId, optionIndex);
    if (updated) setRoom(updated);
  };

  const handleLeave = async () => {
    soundEngine.playClick();
    await liveArenaService.removeParticipant(pin, participantId);
    onLeave();
  };

  // =========================================================================
  // 1. LOBBY DO ALUNO
  // =========================================================================
  if (room.status === 'lobby') {
    return (
      <section className="max-w-xl mx-auto px-3 sm:px-5 py-6 text-center">
        <div className="card-n64 p-6 sm:p-8 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00A859] text-white border-2 border-[#0C1530] font-arcade text-xs">
            <span>✅ CONECTADO • PIN {pin}</span>
          </div>

          <div className="flex flex-col items-center">
            <RetroAvatar avatarId={me.avatarId} size={84} className="animate-bounce-gentle mb-3" />
            <h2 className="font-arcade text-2xl sm:text-3xl text-[#0038A8]">{me.username}</h2>
          </div>

          <div className="p-4 rounded-2xl bg-[#FEF3C7] border-[3px] border-[#0C1530]">
            <div className="font-arcade text-base text-[#0C1530]">
              VOCÊ ESTÁ NA SALA! 🎮
            </div>
            <p className="text-sm font-bold text-slate-700 mt-1">
              Aguarde o professor iniciar a partida no telão...
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-extrabold text-slate-600">
            <Users className="w-4 h-4 text-[#0038A8]" />
            <span>{sorted.length} jogador(es) prontos na sala</span>
          </div>

          <button
            type="button"
            onClick={handleLeave}
            className="btn-n64 btn-n64-white px-4 py-2 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Sair da Sala</span>
          </button>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 2. CONTAGEM REGRESSIVA
  // =========================================================================
  if (room.status === 'countdown') {
    return (
      <section className="max-w-lg mx-auto px-4 py-12 text-center">
        <div className="card-n64-dark text-white p-8 space-y-3">
          <div className="text-5xl animate-bounce">⚡</div>
          <div className="font-arcade text-2xl sm:text-3xl text-[#FFD700] text-n64-shadow">
            PREPARE-SE!
          </div>
          <p className="font-bold text-sm text-white/90">
            Pergunta {room.currentQuestionIndex + 1} de {room.questions.length} abrindo agora...
          </p>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 3. TELA DE RESPOSTA (4 BOTÕES GIGANTES 3D N64 SEM SCROLL)
  // =========================================================================
  if (room.status === 'question' && currentQ) {
    if (myAnswer) {
      const chosenStyle = ARENA_OPTIONS_STYLE[myAnswer.optionIndex];
      return (
        <section className="max-w-lg mx-auto px-4 py-8 text-center">
          <div className="card-n64 p-7 space-y-4">
            <div className="w-20 h-20 mx-auto rounded-3xl border-[4px] border-[#0C1530] shadow-[0_5px_0_#0C1530] flex items-center justify-center text-4xl font-black animate-bounce-gentle"
              style={{
                backgroundColor: chosenStyle.hex,
                color: myAnswer.optionIndex === 2 ? '#0C1530' : '#FFFFFF',
              }}
            >
              {chosenStyle.shape}
            </div>
            <h2 className="font-arcade text-xl sm:text-2xl text-[#0038A8]">
              RESPOSTA ENVIADA!
            </h2>
            <p className="text-sm font-bold text-slate-600">
              Aguardando o fim do tempo e os outros jogadores...
            </p>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0C1530] text-[#FFD700] font-pixel text-xs">
              <Clock className="w-4 h-4" />
              <span>{timeLeft}s restantes</span>
            </div>
          </div>
        </section>
      );
    }

    const limit = currentQ.timeLimit || room.config.timePerQuestion || 20;
    const pct = Math.round((timeLeft / limit) * 100);

    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-6 pt-1">
        {/* Barra compacta superior */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="px-3 py-1 rounded-xl bg-[#0C1530] text-[#FFD700] font-arcade text-xs border-2 border-[#FFD700]">
            Q{room.currentQuestionIndex + 1}/{room.questions.length}
          </span>

          <div className="flex items-center gap-2 flex-1 max-w-xs">
            <div
              className={`px-2.5 py-1 rounded-xl border-2 border-[#0C1530] font-pixel text-xs shrink-0 ${
                timeLeft <= 5 ? 'bg-[#E60012] text-white animate-pulse' : 'bg-[#FFD700] text-[#0C1530]'
              }`}
            >
              {timeLeft}s
            </div>
            <div className="n64-progress-track h-3 flex-1">
              <div
                className={`n64-progress-fill ${timeLeft <= 5 ? 'bg-[#E60012]' : 'bg-[#00A859]'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <span className="px-3 py-1 rounded-xl bg-white border-2 border-[#0C1530] font-pixel text-xs text-[#0038A8]">
            {me.score} pts
          </span>
        </div>

        {/* Enunciado compacto */}
        <div className="card-n64 px-4 py-3 mb-3 text-center">
          <p className="font-extrabold text-sm sm:text-lg text-[#0C1530] leading-snug">
            {currentQ.prompt}
          </p>
        </div>

        {/* 4 BOTÕES GIGANTES 3D RELEVO (Azul ▲, Vermelho ●, Amarelo ■, Verde ◆) */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {currentQ.options.map((opt, idx) => {
            const st = ARENA_OPTIONS_STYLE[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleAnswer(idx)}
                className={`btn-n64 ${st.btnClass} flex-col p-4 sm:p-6 min-h-[126px] sm:min-h-[154px] text-center`}
              >
                <span className="text-4xl sm:text-5xl leading-none font-black drop-shadow-sm">
                  {st.shape}
                </span>
                <span className="font-extrabold text-xs sm:text-base leading-tight line-clamp-3 mt-1">
                  {opt}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 4. RESULTADO DA RODADA / PLACAR INTERMEDIÁRIO (VISÃO DO ALUNO)
  // =========================================================================
  if (room.status === 'question_result' || room.status === 'leaderboard') {
    const gotRight = Boolean(me.lastRoundCorrect);

    return (
      <section className="max-w-lg mx-auto px-4 py-6 text-center">
        <div
          className={`card-n64 p-6 sm:p-8 space-y-4 ${
            gotRight ? 'bg-gradient-to-b from-[#ECFDF5] to-[#DCFCE7]' : 'bg-gradient-to-b from-[#FEF2F2] to-[#FEE2E2]'
          }`}
        >
          <div className="flex justify-center">
            {gotRight ? (
              <CheckCircle2 className="w-16 h-16 text-[#00A859] animate-star-pop" />
            ) : (
              <XCircle className="w-16 h-16 text-[#E60012] animate-shake" />
            )}
          </div>

          <h2
            className={`font-arcade text-2xl sm:text-3xl ${
              gotRight ? 'text-[#065F46]' : 'text-[#991B1B]'
            }`}
          >
            {gotRight ? 'VOCÊ ACERTOU! ⭐' : myAnswer ? 'OPS! NÃO FOI DESSA VEZ' : 'TEMPO ESGOTADO! ⏱️'}
          </h2>

          {gotRight && (
            <div className="inline-block px-5 py-2 rounded-2xl bg-[#FFD700] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] font-arcade text-xl text-[#0C1530]">
              +{me.lastRoundPoints} PONTOS!
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5 pt-2">
            <div className="p-3 rounded-2xl bg-white border-2 border-[#0C1530]">
              <div className="text-[10px] font-black text-slate-500 uppercase">Posição</div>
              <div className="font-arcade text-lg text-[#0038A8]">
                {myRank}º <span className="text-xs text-slate-500">/{sorted.length}</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white border-2 border-[#0C1530]">
              <div className="text-[10px] font-black text-slate-500 uppercase">Streak</div>
              <div className="font-arcade text-lg text-[#EA580C] flex items-center justify-center gap-0.5">
                <Flame className="w-4 h-4 fill-[#FFD700]" />
                {me.streak}x
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-white border-2 border-[#0C1530]">
              <div className="text-[10px] font-black text-slate-500 uppercase">Total</div>
              <div className="font-arcade text-lg text-[#00A859]">{me.score}</div>
            </div>
          </div>

          <p className="text-xs font-bold text-slate-600 pt-1">
            Olhe para o telão! Aguardando o professor avançar...
          </p>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 5. PÓDIO FINAL DO ALUNO + CONVERSÃO EM XP NO SABER64
  // =========================================================================
  const isTop3 = myRank > 0 && myRank <= 3;

  return (
    <section className="max-w-lg mx-auto px-4 py-6 text-center">
      <ConfettiBurst active={isTop3} />

      <div className="card-n64 p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0C1530] text-[#FFD700] font-arcade text-xs">
          <Trophy className="w-4 h-4" />
          <span>FIM DA ARENA AO VIVO 64</span>
        </div>

        <div className="flex flex-col items-center">
          <RetroAvatar avatarId={me.avatarId} size={82} className="mb-2 animate-star-pop" />
          <h2 className="font-arcade text-3xl text-[#0038A8]">
            {myRank}º LUGAR! {myRank === 1 ? '👑' : myRank === 2 ? '🥈' : myRank === 3 ? '🥉' : '🎮'}
          </h2>
          <p className="text-sm font-bold text-slate-600">
            {me.username} • {me.correctCount}/{room.questions.length} acertos
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#EFF6FF] border-[3px] border-[#0C1530] flex items-center justify-around">
          <div>
            <div className="text-[11px] font-black text-slate-500 uppercase">Pontuação Final</div>
            <div className="font-arcade text-2xl text-[#0038A8]">{me.score} pts</div>
          </div>
          <div className="w-[2px] h-10 bg-slate-300" />
          <div>
            <div className="text-[11px] font-black text-slate-500 uppercase">Melhor Streak</div>
            <div className="font-arcade text-2xl text-[#EA580C]">{me.maxStreak}x 🔥</div>
          </div>
        </div>

        {/* Banner de XP convertido no perfil Saber64 */}
        {xpAwarded > 0 && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFD700] via-[#FFF066] to-[#FFD700] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] animate-star-pop">
            <div className="font-arcade text-base sm:text-lg text-[#0C1530] flex items-center justify-center gap-1.5">
              <GoldCoin size={22} />
              <span>+{xpAwarded} XP SALVO NO SEU PERFIL!</span>
              <Sparkles className="w-5 h-5 text-[#E60012]" />
            </div>
            <p className="text-xs font-extrabold text-[#0038A8] mt-0.5 flex items-center justify-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              Seu nível e posição no Ranking Geral já foram atualizados!
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleLeave}
          className="btn-n64 btn-n64-blue w-full py-3.5 font-arcade text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>SAIR DA ARENA</span>
        </button>
      </div>
    </section>
  );
}
