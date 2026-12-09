import React from 'react';
import { Volume2, VolumeX, LogOut, Settings, Zap, Sun, Moon } from 'lucide-react';
import { N64Emblem, PowerStar, RetroAvatar } from './N64Art';
import { computePlayerStats } from '../utils/levelSystem';
import { soundEngine } from '../utils/soundEngine';

export function TopHUD({
  player,
  muted,
  onToggleMute,
  theme = 'light',
  onToggleTheme,
  onOpenTechCard,
  onOpenKidsMode,
  onLogout,
  onOpenTeacherMode,
  onGoHome,
}) {
  const { totalStars, levelInfo } = computePlayerStats(player);

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-5 pt-2 pb-1.5">
      <div className="max-w-6xl mx-auto card-n64-dark text-white px-3 sm:px-4 py-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Esquerda: Logo + Jogador */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onGoHome();
              }}
              className="flex items-center gap-2 group cursor-pointer shrink-0"
              title="Voltar para Seleção de Mundos"
            >
              <N64Emblem size={38} className="group-hover:scale-105 transition-transform" />
              <span className="font-arcade text-lg sm:text-xl tracking-wide hidden md:inline">
                <span className="text-[#FFD700]">SABER</span>
                <span className="text-white">64</span>
              </span>
            </button>

            <div className="h-8 w-[2px] bg-white/15 hidden md:block" />

            <div className="flex items-center gap-2.5 min-w-0">
              <RetroAvatar avatarId={player.avatarId} size={44} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-extrabold text-sm sm:text-base text-white truncate max-w-[130px] sm:max-w-[180px]">
                    {player.username}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-extrabold border-2 border-[#0C1530] text-white shadow-sm"
                    style={{ backgroundColor: levelInfo.color }}
                  >
                    Nv.{levelInfo.level}
                  </span>
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-[#FFD700] truncate">
                  {levelInfo.title}
                </div>
              </div>

              {onOpenTechCard && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTab();
                    onOpenTechCard();
                  }}
                  className="btn-n64 btn-n64-blue px-2.5 py-1.5 text-[11px] font-arcade shrink-0"
                  title="Abrir Carteirinha de Técnico 64 (Baixar PNG ou Imprimir)"
                >
                  <span>🪪</span>
                  <span className="hidden sm:inline">Carteirinha</span>
                </button>
              )}

              {onOpenKidsMode && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playTab();
                    onOpenKidsMode();
                  }}
                  className="btn-n64 btn-n64-green px-2.5 py-1.5 text-[11px] font-arcade shrink-0 ring-2 ring-[#FFD700]/80"
                  title="Abrir Modo Kids 64 (Atividades lúdicas para 4 a 7 anos)"
                >
                  <span>🧸</span>
                  <span className="hidden sm:inline">MODO KIDS (4–7)</span>
                </button>
              )}
            </div>
          </div>

          {/* Centro: Barra de XP + Estrelas */}
          <div className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md order-3 lg:order-2">
            <div className="flex-1">
              <div className="flex items-center justify-between text-[11px] font-extrabold mb-1">
                <span className="flex items-center gap-1 text-[#38BDF8]">
                  <Zap className="w-3.5 h-3.5 fill-[#FFD700] text-[#FFD700]" />
                  {player.xp} XP
                </span>
                <span className="text-white/80">
                  {levelInfo.isMaxLevel
                    ? 'NÍVEL MÁXIMO!'
                    : `Próx: ${levelInfo.nextMinXp} XP`}
                </span>
              </div>
              <div className="n64-progress-track h-3.5 w-full">
                {levelInfo.progressPercent > 0 && (
                  <div
                    className="n64-progress-fill bg-gradient-to-r from-[#00A859] via-[#22E584] to-[#FFD700]"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                )}
              </div>
            </div>

            {/* Contador de Estrelas */}
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#1A2F6E] border-2 border-[#FFD700] shadow-inner shrink-0"
              title="Total de Estrelas conquistadas"
            >
              <PowerStar size={22} />
              <span className="font-pixel text-xs sm:text-sm text-[#FFD700]">{totalStars}</span>
            </div>
          </div>

          {/* Direita: Tema + Som + Modo Professor + Sair */}
          <div className="flex items-center gap-1.5 sm:gap-2 order-2 lg:order-3 shrink-0">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className={`btn-n64 px-2.5 sm:px-3 py-2 text-xs ${
                  theme === 'dark' ? 'btn-n64-yellow' : 'btn-n64-white'
                }`}
                title={theme === 'dark' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
                aria-label="Alternar tema claro e escuro"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0038A8]" />
                )}
                <span className="hidden sm:inline">
                  {theme === 'dark' ? 'Claro' : 'Escuro'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              className={`btn-n64 px-2.5 sm:px-3 py-2 text-xs ${
                muted ? 'btn-n64-red' : 'btn-n64-yellow'
              }`}
              title={muted ? 'Ativar Efeitos Sonoros' : 'Silenciar Áudio'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{muted ? 'Mudo' : 'Som'}</span>
            </button>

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
              <Settings className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onLogout();
              }}
              className="btn-n64 btn-n64-red px-2.5 sm:px-3 py-2 text-xs"
              title="Trocar de Jogador"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
