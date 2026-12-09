import React, { useState } from 'react';
import { Lock, UserPlus, LogIn, Sparkles, Volume2, VolumeX, Settings, ShieldCheck, Radio, Sun, Moon } from 'lucide-react';
import { N64Emblem, PowerStar, RetroAvatar } from './N64Art';
import { AVATARS } from '../data/avatars';
import { soundEngine } from '../utils/soundEngine';
import { getLevelInfo } from '../utils/levelSystem';

export function AuthScreen({
  players,
  onLogin,
  onRegister,
  muted,
  onToggleMute,
  theme = 'light',
  onToggleTheme,
  onOpenTeacherMode,
  onOpenLiveArena,
  onOpenKidsMode,
}) {
  const [mode, setMode] = useState(players.length > 0 ? 'login' : 'register');
  const [selectedUsername, setSelectedUsername] = useState(players[0]?.username || '');
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [classroom, setClassroom] = useState('Geral');
  const [avatarId, setAvatarId] = useState('robo');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);

  const triggerError = (msg) => {
    setError(msg);
    soundEngine.playWrong();
    setShaking(true);
    setTimeout(() => setShaking(false), 450);
  };

  const handlePinChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    setPin(digits);
    setError('');
  };

  const handleSubmitLogin = async (e) => {
    e.preventDefault();
    const targetName = selectedUsername.trim();
    if (!targetName) {
      triggerError('Escolha ou digite seu Nome de Usuário!');
      return;
    }
    if (pin.length !== 4) {
      triggerError('Digite seu PIN de 4 dígitos!');
      return;
    }
    const res = await onLogin({ username: targetName, pin });
    if (!res.ok) {
      triggerError(res.error);
    } else {
      soundEngine.playVictory();
    }
  };

  const handleSubmitRegister = async (e) => {
    e.preventDefault();
    if (username.trim().length < 2) {
      triggerError('Digite um Nome de Usuário com pelo menos 2 letras!');
      return;
    }
    if (pin.length !== 4) {
      triggerError('Crie um PIN numérico de 4 dígitos para proteger sua conta!');
      return;
    }
    const res = await onRegister({ username: username.trim(), pin, avatarId, classroom });
    if (!res.ok) {
      triggerError(res.error);
    } else {
      soundEngine.playVictory();
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6">
      {/* Barra superior discreta */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0C1530]/80 border-2 border-[#FFD700] text-white text-xs font-bold shadow">
          <Sparkles className="w-4 h-4 text-[#FFD700]" />
          <span>EDIÇÃO SALA DE AULA 64-BIT</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {onOpenKidsMode && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                onOpenKidsMode();
              }}
              className="btn-n64 btn-n64-green px-3 py-2 text-xs font-arcade ring-2 ring-[#FFD700]/80"
              title="Entrar no Modo Kids 64 (para crianças de 4 a 7 anos)"
            >
              <span>🧸</span>
              <span>MODO KIDS (4–7)</span>
            </button>
          )}
          {onOpenLiveArena && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                onOpenLiveArena();
              }}
              className="btn-n64 btn-n64-purple px-3 py-2 text-xs font-arcade"
              title="Entrar na Arena Ao Vivo 64 com PIN"
            >
              <Radio className="w-4 h-4 text-[#FFD700] animate-pulse" />
              <span>ARENA AO VIVO</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenTeacherMode();
            }}
            className="btn-n64 btn-n64-white !p-2 opacity-80 hover:opacity-100"
            title="Modo Professor (PIN)"
            aria-label="Modo Professor"
          >
            <Settings className="w-4 h-4" />
          </button>
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className={`btn-n64 px-2.5 sm:px-3 py-2 text-xs sm:text-sm ${
                theme === 'dark' ? 'btn-n64-yellow' : 'btn-n64-white'
              }`}
              title={theme === 'dark' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-[#0038A8]" />}
              <span className="hidden sm:inline">{theme === 'dark' ? 'Claro' : 'Escuro'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            className={`btn-n64 px-3 py-2 text-xs sm:text-sm ${muted ? 'btn-n64-red' : 'btn-n64-yellow'}`}
            title={muted ? 'Ativar Som' : 'Silenciar'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? 'Mudo' : 'Som'}</span>
          </button>
        </div>
      </div>

      {/* Conteúdo central */}
      <main className="max-w-4xl w-full mx-auto my-6">
        {/* Logo Saber64 Estilo N64 */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center gap-3 mb-2 animate-bounce-gentle">
            <N64Emblem size={60} />
            <h1 className="font-arcade text-4xl sm:text-6xl tracking-wide text-n64-shadow select-none">
              <span className="text-[#FFD700]">S</span>
              <span className="text-[#FF3B4B]">A</span>
              <span className="text-[#38BDF8]">B</span>
              <span className="text-[#22E584]">E</span>
              <span className="text-[#FFD700]">R</span>
              <span className="text-white ml-1">64</span>
            </h1>
            <PowerStar size={42} className="hidden sm:inline-block" />
          </div>
          <p className="text-white font-bold text-base sm:text-lg text-n64-sm-shadow max-w-xl mx-auto">
            Escolha seu cartucho de jogador, conquiste Estrelas e domine os 5 Mundos do Conhecimento!
          </p>
        </div>

        {/* Cartão Principal estilo Select File */}
        <div className={`card-n64 p-5 sm:p-8 ${shaking ? 'animate-shake' : ''}`}>
          {/* Abas Login / Criar */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                setMode('login');
                setError('');
                setPin('');
              }}
              className={`btn-n64 py-3 text-sm sm:text-base font-arcade ${
                mode === 'login' ? 'btn-n64-blue' : 'btn-n64-white'
              }`}
            >
              <LogIn className="w-5 h-5" />
              <span>ENTRAR</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                setMode('register');
                setError('');
                setPin('');
              }}
              className={`btn-n64 py-3 text-sm sm:text-base font-arcade ${
                mode === 'register' ? 'btn-n64-green' : 'btn-n64-white'
              }`}
            >
              <UserPlus className="w-5 h-5" />
              <span>NOVO JOGADOR</span>
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[#FEE2E2] border-[3px] border-[#E60012] text-[#991B1B] font-bold text-sm flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleSubmitLogin} className="space-y-5">
              {players.length > 0 && (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label className="block font-arcade text-xs sm:text-sm text-[#0038A8]">
                      SELECIONE SEU CARTUCHO DE JOGADOR ({players.length}):
                    </label>
                    {players.length > 6 && (
                      <span className="text-[11px] font-bold text-slate-500">
                        Role para ver todos ↕️
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-40 sm:max-h-44 overflow-y-auto pr-1.5 p-1 rounded-2xl bg-slate-50/80 border-2 border-slate-200">
                    {players.map((p) => {
                      const active = selectedUsername.toLowerCase() === p.username.toLowerCase();
                      const lvl = getLevelInfo(p.xp);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setSelectedUsername(p.username);
                            setError('');
                          }}
                          className={`flex items-center gap-3 p-2.5 rounded-2xl border-[3px] text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#FEF3C7] border-[#0C1530] shadow-[0_4px_0_#0C1530] -translate-y-0.5'
                              : 'bg-white border-slate-300 hover:border-[#0038A8]'
                          }`}
                        >
                          <RetroAvatar avatarId={p.avatarId} size={46} />
                          <div className="min-w-0 flex-1">
                            <div className="font-extrabold text-[#0C1530] truncate flex items-center gap-1">
                              <span>{p.username}</span>
                              {p.isDemo && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                                  DEMO
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-bold text-slate-600">
                              Nv.{lvl.level} • {p.xp} XP
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-sm text-[#0C1530] mb-1.5">
                    Nome de Usuário
                  </label>
                  <input
                    type="text"
                    value={selectedUsername}
                    onChange={(e) => {
                      setSelectedUsername(e.target.value);
                      setError('');
                    }}
                    placeholder="Ex: AnaPixel"
                    className="w-full px-4 py-3 rounded-xl border-[3px] border-[#0C1530] bg-white font-bold text-base focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-sm text-[#0C1530] mb-1.5 flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-[#E60012]" />
                    <span>PIN de 4 dígitos</span>
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => handlePinChange(e.target.value)}
                    placeholder="••••"
                    className="w-full px-4 py-3 rounded-xl border-[3px] border-[#0C1530] bg-white font-pixel text-lg tracking-[0.5em] text-center focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
                  />
                </div>
              </div>

              {players.some((p) => p.isDemo) && (
                <p className="text-xs font-bold text-slate-500 text-center">
                  💡 Dica: Perfis marcados como <span className="text-blue-700">DEMO</span> usam o PIN <span className="font-pixel text-[#0038A8]">1234</span>, ou clique em <strong>NOVO JOGADOR</strong> para criar o seu!
                </p>
              )}

              <button
                type="submit"
                className="btn-n64 btn-n64-yellow w-full py-4 font-arcade text-lg sm:text-xl"
              >
                <PowerStar size={26} />
                <span>PRESS START — ENTRAR!</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmitRegister} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-sm text-[#0C1530] mb-1.5">
                    Escolha seu Nome de Jogador
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError('');
                    }}
                    placeholder="Ex: Pedro64"
                    className="w-full px-4 py-3 rounded-xl border-[3px] border-[#0C1530] bg-white font-bold text-base focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-sm text-[#0C1530] mb-1.5">
                    Sua Turma
                  </label>
                  <select
                    value={classroom}
                    onChange={(e) => setClassroom(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl border-[3px] border-[#0C1530] bg-white font-bold text-base focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
                  >
                    <option value="Geral">Geral</option>
                    <option value="5º Ano">5º Ano</option>
                    <option value="6º A">6º A</option>
                    <option value="6º B">6º B</option>
                    <option value="7º A">7º A</option>
                    <option value="7º B">7º B</option>
                    <option value="8º A">8º A</option>
                    <option value="8º B">8º B</option>
                    <option value="9º A">9º A</option>
                    <option value="9º B">9º B</option>
                    <option value="Ensino Médio">Ensino Médio</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-sm text-[#0C1530] mb-1.5 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#00A859]" />
                    <span>PIN Secreto (4 números)</span>
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => handlePinChange(e.target.value)}
                    placeholder="0000"
                    className="w-full px-4 py-3 rounded-xl border-[3px] border-[#0C1530] bg-white font-pixel text-lg tracking-[0.5em] text-center focus:outline-none focus:ring-4 focus:ring-[#FFD700]"
                  />
                </div>
              </div>

              {/* Seleção de Avatar Retrô */}
              <div>
                <label className="block font-arcade text-xs sm:text-sm text-[#0038A8] mb-2.5">
                  ESCOLHA SEU AVATAR RETRÔ:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {AVATARS.map((av) => {
                    const selected = avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setAvatarId(av.id);
                        }}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-[3px] transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#FEF08A] border-[#0C1530] shadow-[0_4px_0_#0C1530] -translate-y-1 scale-[1.02]'
                            : 'bg-white border-slate-300 hover:border-[#0038A8]'
                        }`}
                      >
                        <RetroAvatar avatarId={av.id} size={56} />
                        <span className="font-extrabold text-xs text-[#0C1530]">{av.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="btn-n64 btn-n64-green w-full py-4 font-arcade text-lg sm:text-xl"
              >
                <Sparkles className="w-6 h-6" />
                <span>CRIAR PERFIL E COMEÇAR!</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="text-center text-white/85 text-xs font-bold pb-2">
        Saber64 • Informática, Geografia, Ciências, Matemática e Português em estilo 64-bit
      </footer>
    </div>
  );
}
