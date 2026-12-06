import React from 'react';
import { Trophy, Sparkles, Radio, Zap, Keyboard, Cpu, ShieldAlert, MousePointer2, Bot } from 'lucide-react';
import { WORLDS } from '../data';
import { PowerStar } from './N64Art';
import { soundEngine } from '../utils/soundEngine';

export function WorldNav({ activeTab, onSelectTab, onStartLightning, playerProgress }) {
  const getWorldStars = (worldId) => {
    const map = playerProgress?.[worldId] || {};
    return Object.values(map).reduce((sum, s) => sum + (s?.stars || 0), 0);
  };

  return (
    <nav aria-label="Seleção de Mundos" className="max-w-6xl mx-auto px-3 sm:px-5 pt-1 pb-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 px-1">
        <div className="flex items-center gap-2 flex-1 min-w-[160px]">
          <span className="font-arcade text-xs text-[#FFD700] text-n64-sm-shadow tracking-wider">
            🎮 SELEÇÃO DE MUNDOS
          </span>
          <div className="h-[2px] flex-1 bg-white/25 rounded-full" />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Turbo Teclas 64 (Digitação) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              onSelectTab('digitacao');
            }}
            className={`btn-n64 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-arcade ${
              activeTab === 'digitacao'
                ? 'btn-n64-green ring-3 ring-[#FFD700]'
                : 'btn-n64-blue ring-2 ring-[#38BDF8]/70'
            }`}
            title="Treino de digitação ABNT2 gamificado"
          >
            <Keyboard className="w-3.5 h-3.5 text-[#FFD700]" />
            <span>TURBO TECLAS 64</span>
          </button>

          {/* Monte seu PC 64 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              onSelectTab('montepc');
            }}
            className={`btn-n64 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-arcade ${
              activeTab === 'montepc'
                ? 'btn-n64-green ring-3 ring-[#FFD700]'
                : 'btn-n64-white ring-2 ring-[#22E584]/80'
            }`}
            title="Jogo prático de montagem de computador"
          >
            <Cpu className="w-3.5 h-3.5 text-[#0038A8]" />
            <span>MONTE SEU PC</span>
          </button>

          {/* Detetive de Golpes 64 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              onSelectTab('detetive');
            }}
            className={`btn-n64 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-arcade ${
              activeTab === 'detetive'
                ? 'btn-n64-red ring-3 ring-[#FFD700]'
                : 'btn-n64-white ring-2 ring-[#FB7185]/80'
            }`}
            title="Jogo prático de segurança digital: investigue e identifique golpes"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#E60012]" />
            <span>DETETIVE DE GOLPES</span>
          </button>

          {/* Academia do Mouse 64 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              onSelectTab('mouse');
            }}
            className={`btn-n64 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-arcade ${
              activeTab === 'mouse'
                ? 'btn-n64-blue ring-3 ring-[#FFD700]'
                : 'btn-n64-white ring-2 ring-[#60A5FA]/80'
            }`}
            title="Treino prático de clique, clique duplo, botão direito, arrastar e rolagem"
          >
            <MousePointer2 className="w-3.5 h-3.5 text-[#0038A8]" />
            <span>ACADEMIA DO MOUSE</span>
          </button>

          {/* Robô Lógico 64 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              onSelectTab('robologico');
            }}
            className={`btn-n64 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-arcade ${
              activeTab === 'robologico'
                ? 'btn-n64-purple ring-3 ring-[#FFD700]'
                : 'btn-n64-white ring-2 ring-[#C084FC]/80'
            }`}
            title="Jogo de lógica de programação em blocos"
          >
            <Bot className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>ROBÔ LÓGICO</span>
          </button>

          {/* Desafio Relâmpago 2x XP */}
          {onStartLightning && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                onStartLightning();
              }}
              className="btn-n64 btn-n64-yellow px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-arcade"
              title="5 perguntas misturadas de todos os mundos valendo 2x XP!"
            >
              <Zap className="w-3.5 h-3.5 fill-[#E60012] text-[#E60012]" />
              <span>DESAFIO 2x XP</span>
            </button>
          )}

          {/* Botão de destaque Arena Ao Vivo 64 */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              onSelectTab('arena');
            }}
            className={`btn-n64 px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-arcade ${
              activeTab === 'arena'
                ? 'btn-n64-red ring-3 ring-[#FFD700]'
                : 'btn-n64-purple ring-2 ring-[#FFD700]/80'
            }`}
          >
            <Radio className="w-3.5 h-3.5 animate-pulse text-[#FFD700]" />
            <span>ARENA AO VIVO 64</span>
            <span className="px-1.5 py-0.5 rounded bg-[#FFD700] text-[#0C1530] text-[9px] font-black">
              LIVE
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {WORLDS.map((world) => {
          const isActive = activeTab === world.id;
          const stars = getWorldStars(world.id);

          return (
            <button
              key={world.id}
              type="button"
              onClick={() => {
                soundEngine.playTab();
                onSelectTab(world.id);
              }}
              className={`btn-n64 relative flex-col !items-start !justify-between px-2.5 py-2 text-left min-h-[76px] ${
                isActive ? world.buttonClass : 'btn-n64-white'
              } ${
                world.featured && !isActive
                  ? 'ring-4 ring-[#FFD700]/80'
                  : ''
              }`}
            >
              {world.featured && (
                <span className="absolute -top-2.5 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-[9px] font-black shadow-sm">
                  <Sparkles className="w-2.5 h-2.5" />
                  DESTAQUE
                </span>
              )}

              <div className="flex items-center justify-between w-full gap-1">
                <span className="text-lg sm:text-xl leading-none">{world.emoji}</span>
                <span
                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg text-[10px] font-extrabold border ${
                    isActive
                      ? 'bg-[#0C1530]/40 border-white/30 text-white'
                      : 'bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                >
                  <PowerStar size={11} filled={stars > 0} />
                  {stars}/15
                </span>
              </div>

              <div className="w-full mt-1">
                <div
                  className={`text-[10px] font-extrabold uppercase tracking-wide leading-none ${
                    isActive ? 'opacity-90' : 'text-slate-500'
                  }`}
                >
                  {world.subject}
                </div>
                <div className="font-arcade text-[11px] leading-tight mt-0.5 line-clamp-2 break-words">
                  {world.name}
                </div>
              </div>
            </button>
          );
        })}

        {/* Aba de Ranking */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTab();
            onSelectTab('ranking');
          }}
          className={`btn-n64 flex-col !items-start !justify-between px-2.5 py-2 text-left min-h-[76px] ${
            activeTab === 'ranking' ? 'btn-n64-yellow' : 'btn-n64-white'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <Trophy
              className={`w-5 h-5 ${
                activeTab === 'ranking' ? 'text-[#0C1530]' : 'text-[#D97706]'
              }`}
            />
            <span className="text-[10px] font-black px-1.5 py-0.5 rounded-lg bg-[#E60012] text-white border border-[#0C1530]">
              TOP
            </span>
          </div>
          <div className="w-full mt-1">
            <div
              className={`text-[10px] font-extrabold uppercase tracking-wide leading-none ${
                activeTab === 'ranking' ? 'text-[#0C1530]/80' : 'text-slate-500'
              }`}
            >
              Placar Geral
            </div>
            <div className="font-arcade text-[11px] leading-tight mt-0.5">
              Ranking 64
            </div>
          </div>
        </button>
      </div>
    </nav>
  );
}
