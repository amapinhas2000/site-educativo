import React, { useState } from 'react';
import { Radio, Lock, LogIn, Tv, ArrowLeft, Sparkles } from 'lucide-react';
import { RetroAvatar } from '../N64Art';
import { AVATARS } from '../../data/avatars';
import { liveArenaService } from '../../services/liveArenaService';
import { soundEngine } from '../../utils/soundEngine';
import { TEACHER_PIN } from './arenaConstants';

export function LiveArenaEntry({
  currentPlayer,
  initialPin = '',
  onJoinedAsStudent,
  onEnterHostSetup,
  onBack,
}) {
  const [pinInput, setPinInput] = useState(initialPin);
  const [guestName, setGuestName] = useState('');
  const [guestAvatar, setGuestAvatar] = useState('robo');
  const [studentError, setStudentError] = useState('');

  const [teacherPin, setTeacherPin] = useState('');
  const [teacherError, setTeacherError] = useState('');
  const [shaking, setShaking] = useState('');

  const triggerShake = (side) => {
    soundEngine.playWrong();
    setShaking(side);
    setTimeout(() => setShaking(''), 450);
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    const cleanPin = pinInput.replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      setStudentError('Digite o PIN de 6 dígitos exibido no telão!');
      triggerShake('student');
      return;
    }

    const username = currentPlayer ? currentPlayer.username : guestName.trim();
    const avatarId = currentPlayer ? currentPlayer.avatarId : guestAvatar;

    if (username.length < 2) {
      setStudentError('Digite um apelido com pelo menos 2 letras!');
      triggerShake('student');
      return;
    }

    const res = await liveArenaService.joinRoom(cleanPin, {
      username,
      avatarId,
      linkedPlayerId: currentPlayer?.id || null,
    });

    if (!res.ok) {
      setStudentError(res.error);
      triggerShake('student');
      return;
    }

    soundEngine.playVictory();
    onJoinedAsStudent({
      pin: cleanPin,
      participantId: res.participantId,
      room: res.room,
    });
  };

  const handleTeacherUnlock = (e) => {
    e.preventDefault();
    if (teacherPin !== TEACHER_PIN) {
      setTeacherError('PIN do Professor incorreto!');
      triggerShake('teacher');
      return;
    }
    soundEngine.playCorrect(2);
    onEnterHostSetup();
  };

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-4">
      {/* Banner Topo compacto para enquadramento sem scroll */}
      <div className="relative overflow-hidden rounded-3xl border-[4px] border-[#0C1530] shadow-[0_6px_0_#0C1530] bg-gradient-to-r from-[#E60012] via-[#7C3AED] to-[#0038A8] text-white px-4 py-3 sm:px-6 sm:py-4 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-[11px] font-black mb-1">
              <Radio className="w-3.5 h-3.5 animate-pulse text-[#E60012]" />
              <span>QUIZ COMPETITIVO MULTIPLAYER</span>
            </div>
            <h2 className="font-arcade text-xl sm:text-3xl text-n64-shadow flex items-center gap-2">
              <span>⚡ ARENA AO VIVO 64</span>
            </h2>
            <p className="text-xs sm:text-sm font-bold text-white/95 mt-0.5 max-w-2xl">
              Dispute perguntas em tempo real com a turma inteira! O professor projeta o telão e os alunos respondem nos botões 3D.
            </p>
          </div>

          {onBack && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBack();
              }}
              className="btn-n64 btn-n64-white px-3.5 py-2 text-xs sm:text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>
          )}
        </div>
      </div>

      {/* Duas opções principais: Aluno e Professor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* CARD 1: ENTRAR EM UMA SALA (ALUNO) */}
        <form
          onSubmit={handleJoinRoom}
          className={`card-n64 p-4 sm:p-5 flex flex-col justify-between ${
            shaking === 'student' ? 'animate-shake' : ''
          }`}
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-2xl bg-[#00A859] border-[3px] border-[#0C1530] flex items-center justify-center text-white text-xl shadow-[0_3px_0_#0C1530]">
                🎮
              </div>
              <div>
                <h3 className="font-arcade text-base sm:text-lg text-[#0C1530]">
                  ENTRAR EM UMA SALA
                </h3>
                <p className="text-xs font-bold text-slate-600">
                  Modo Aluno — Celular ou PC do laboratório
                </p>
              </div>
            </div>

            {studentError && (
              <div className="mb-3 p-2.5 rounded-xl bg-[#FEE2E2] border-2 border-[#E60012] text-[#991B1B] text-xs font-extrabold">
                ⚠️ {studentError}
              </div>
            )}

            {/* Perfil logado ou apelido rápido */}
            {currentPlayer ? (
              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#ECFDF5] border-[2.5px] border-[#00A859] mb-3">
                <RetroAvatar avatarId={currentPlayer.avatarId} size={42} />
                <div className="min-w-0">
                  <div className="text-[10px] font-black uppercase text-[#065F46] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Jogando com seu perfil Saber64</span>
                  </div>
                  <div className="font-arcade text-sm sm:text-base text-[#0C1530] truncate">
                    {currentPlayer.username}
                  </div>
                  <div className="text-[11px] font-bold text-slate-600">
                    Sua pontuação vira XP automático ao final!
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 mb-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#0C1530] mb-1">
                    Seu Apelido Rápido
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    value={guestName}
                    onChange={(e) => {
                      setGuestName(e.target.value);
                      setStudentError('');
                    }}
                    placeholder="Ex: SuperPedro"
                    className="w-full px-3 py-2 rounded-xl border-[3px] border-[#0C1530] font-bold text-sm focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#0C1530] mb-1">
                    Escolha um Avatar
                  </label>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {AVATARS.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setGuestAvatar(av.id);
                        }}
                        className={`p-1 rounded-2xl border-2 cursor-pointer transition-transform ${
                          guestAvatar === av.id
                            ? 'bg-[#FFD700] border-[#0C1530] scale-105'
                            : 'bg-white border-slate-300'
                        }`}
                        title={av.name}
                      >
                        <RetroAvatar avatarId={av.id} size={34} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Input PIN 6 dígitos */}
            <div className="mb-3.5">
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block font-arcade text-xs text-[#0038A8]">
                  PIN DA SALA (6 DÍGITOS):
                </label>
                {initialPin && pinInput === initialPin && (
                  <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#00A859] text-[#14532D] text-[10px] font-black">
                    📱 Via QR Code!
                  </span>
                )}
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setStudentError('');
                }}
                placeholder="000000"
                className="w-full px-4 py-2.5 rounded-2xl border-[3.5px] border-[#0C1530] bg-[#FFFBEB] font-pixel text-xl sm:text-2xl tracking-[0.28em] text-center text-[#0C1530] focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-n64 btn-n64-green w-full py-3 font-arcade text-sm sm:text-base"
          >
            <LogIn className="w-5 h-5" />
            <span>ENTRAR NA ARENA!</span>
          </button>
        </form>

        {/* CARD 2: CRIAR SALA (PROFESSOR / TELÃO) */}
        <form
          onSubmit={handleTeacherUnlock}
          className={`card-n64 p-4 sm:p-5 flex flex-col justify-between bg-gradient-to-b from-[#FFFFFF] to-[#EFF6FF] ${
            shaking === 'teacher' ? 'animate-shake' : ''
          }`}
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0038A8] border-[3px] border-[#0C1530] flex items-center justify-center text-white text-xl shadow-[0_3px_0_#0C1530]">
                <Tv className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-arcade text-base sm:text-lg text-[#0C1530]">
                  CRIAR SALA (PROFESSOR)
                </h3>
                <p className="text-xs font-bold text-slate-600">
                  Modo Anfitrião / Telão para projetar na aula
                </p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#DBEAFE] border-2 border-[#0038A8] text-xs font-bold text-[#1E3A8A] mb-3 space-y-1">
              <div className="flex items-center gap-1.5 font-black">
                <Lock className="w-3.5 h-3.5" />
                <span>Protegido pelo PIN do Modo Professor</span>
              </div>
              <p>
                Use o PIN do Modo Professor para escolher as matérias, montar quiz personalizado e comandar as rodadas ao vivo.
              </p>
            </div>

            {teacherError && (
              <div className="mb-3 p-2.5 rounded-xl bg-[#FEE2E2] border-2 border-[#E60012] text-[#991B1B] text-xs font-extrabold">
                ⚠️ {teacherError}
              </div>
            )}

            <div className="mb-3.5">
              <label className="block font-arcade text-xs text-[#0038A8] mb-1">
                PIN DO PROFESSOR (4 DÍGITOS):
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={teacherPin}
                onChange={(e) => {
                  setTeacherPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setTeacherError('');
                }}
                placeholder="••••"
                className="w-full px-4 py-2.5 rounded-2xl border-[3.5px] border-[#0C1530] bg-white font-pixel text-xl sm:text-2xl tracking-[0.45em] text-center text-[#0C1530] focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-n64 btn-n64-blue w-full py-3 font-arcade text-sm sm:text-base"
          >
            <Tv className="w-5 h-5" />
            <span>CONFIGURAR SALA AO VIVO</span>
          </button>
        </form>
      </div>
    </section>
  );
}
