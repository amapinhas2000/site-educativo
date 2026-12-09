import React from 'react';
import {
  Trophy,
  Sparkles,
  Radio,
  Zap,
  Keyboard,
  Cpu,
  ShieldAlert,
  MousePointer2,
  Bot,
  BookOpen,
  Monitor,
  FileText,
  Palette,
  Compass,
  FlaskConical,
} from 'lucide-react';
import { WORLDS } from '../data';
import { PowerStar } from './N64Art';
import { soundEngine } from '../utils/soundEngine';

function sumProgressStars(map) {
  if (!map || typeof map !== 'object') return 0;
  return Object.values(map).reduce(
    (sum, item) => sum + (typeof item === 'object' && item ? item.stars || 0 : 0),
    0
  );
}

export function WorldNav({
  activeTab,
  onSelectTab,
  onStartLightning,
  playerProgress,
  hiddenActivities = [],
}) {
  const getWorldStars = (worldId) => sumProgressStars(playerProgress?.[worldId]);

  const typingBestWpm = playerProgress?.digitacao?.bestWpm || 0;
  const typingStars = sumProgressStars(playerProgress?.digitacao);
  const pcStars = sumProgressStars(playerProgress?.montepc);
  const detectiveStars = sumProgressStars(playerProgress?.detetive);
  const mouseStars = sumProgressStars(playerProgress?.mouse);
  const robotStars = sumProgressStars(playerProgress?.robologico);
  const hardwareStudied = Object.keys(playerProgress?.hardware || {}).length;
  const shortcutsStars = sumProgressStars(playerProgress?.atalhos);
  const systemStars = sumProgressStars(playerProgress?.sistema);
  const wordStars = sumProgressStars(playerProgress?.wordlab);
  const paintStars = sumProgressStars(playerProgress?.paint);
  const interStars = sumProgressStars(playerProgress?.interdisciplinar);

  const practicalGames = [
    {
      id: 'digitacao',
      label: 'TURBO TECLAS 64',
      icon: Keyboard,
      iconColor: 'text-[#0038A8]',
      activeClass: 'btn-n64-blue ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#38BDF8]/70',
      badge: typingBestWpm > 0 ? `${typingBestWpm} PPM` : `${typingStars}★`,
      title: 'Treino de digitação ABNT2 gamificado',
    },
    {
      id: 'montepc',
      label: 'MONTE SEU PC',
      icon: Cpu,
      iconColor: 'text-[#00A859]',
      activeClass: 'btn-n64-green ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#22E584]/75',
      badge: `${pcStars}/15★`,
      title: 'Jogo prático de montagem de computador',
    },
    {
      id: 'hardware',
      label: 'CONHECENDO O PC',
      icon: BookOpen,
      iconColor: 'text-[#0F766E]',
      activeClass: 'btn-n64-green ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#2DD4BF]/75',
      badge: `${hardwareStudied}/12`,
      title: 'Guia visual interativo das peças reais do computador',
    },
    {
      id: 'detetive',
      label: 'DETETIVE DE GOLPES',
      icon: ShieldAlert,
      iconColor: 'text-[#E60012]',
      activeClass: 'btn-n64-red ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#FB7185]/75',
      badge: `${detectiveStars}/9★`,
      title: 'Jogo prático de segurança digital',
    },
    {
      id: 'mouse',
      label: 'ACADEMIA DO MOUSE',
      icon: MousePointer2,
      iconColor: 'text-[#0284C7]',
      activeClass: 'btn-n64-blue ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#60A5FA]/75',
      badge: `${mouseStars}/15★`,
      title: 'Treino de clique, clique duplo, botão direito, arrastar e rolagem',
    },
    {
      id: 'robologico',
      label: 'ROBÔ LÓGICO',
      icon: Bot,
      iconColor: 'text-[#7C3AED]',
      activeClass: 'btn-n64-purple ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#C084FC]/75',
      badge: `${robotStars}/24★`,
      title: 'Lógica de programação em blocos',
    },
    {
      id: 'atalhos',
      label: 'ATALHOS 64',
      icon: Zap,
      iconColor: 'text-[#D97706]',
      activeClass: 'btn-n64-yellow ring-3 ring-[#0C1530]',
      idleRing: 'ring-2 ring-[#FBBF24]/80',
      badge: `${shortcutsStars}/12★`,
      title: 'Laboratório prático de atalhos de teclado (Ctrl+C, V, Z, S...)',
    },
    {
      id: 'sistema',
      label: 'WINDOWS & WEB',
      icon: Monitor,
      iconColor: 'text-[#0284C7]',
      activeClass: 'btn-n64-blue ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#38BDF8]/80',
      badge: `${systemStars}/9★`,
      title: 'Simulador prático de Windows 7, pastas, Lixeira e Navegador Web',
    },
    {
      id: 'wordlab',
      label: 'MINI WORD 64',
      icon: FileText,
      iconColor: 'text-[#1D4ED8]',
      activeClass: 'btn-n64-blue ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#60A5FA]/80',
      badge: `${wordStars}/9★`,
      title: 'Oficina prática de formatação de texto em folha A4',
    },
    {
      id: 'paint',
      label: 'PAINT 64',
      icon: Palette,
      iconColor: 'text-[#DB2777]',
      activeClass: 'btn-n64-purple ring-3 ring-[#FFD700]',
      idleRing: 'ring-2 ring-[#F472B6]/80',
      badge: `${paintStars}/24★`,
      title: 'Estúdio de desenho digital com Lápis, Pincel, Balde e Formas',
    },
    {
      id: 'interdisciplinar',
      label: 'MISSÕES 3 EM 1',
      icon: Compass,
      iconColor: 'text-[#EA580C]',
      activeClass: 'btn-n64-yellow ring-3 ring-[#0C1530]',
      idleRing: 'ring-2 ring-[#FB923C]/80',
      badge: `${interStars}/9★`,
      title: 'Português, Matemática e Geografia aplicados em tarefas práticas no PC',
    },
  ].filter((g) => !hiddenActivities.includes(g.id));

  return (
    <nav aria-label="Seleção de Mundos" className="max-w-6xl mx-auto px-3 sm:px-5 pt-1 pb-2.5 space-y-2">
      {/* Faixa 1: Título + Desafio 2x XP + Arena Ao Vivo 64 */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 flex-1 min-w-[160px]">
          <span className="font-arcade text-xs text-[#FFD700] text-n64-sm-shadow tracking-wider">
            🎮 SELEÇÃO DE MUNDOS
          </span>
          <div className="h-[2px] flex-1 bg-white/25 rounded-full" />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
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

      {/* Grade dos 5 Mundos + Ranking */}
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
              className={`btn-n64 relative flex-col !items-start !justify-between px-2.5 py-2 text-left min-h-[74px] ${
                isActive ? world.buttonClass : 'btn-n64-white'
              } ${
                world.featured && !isActive ? 'ring-4 ring-[#FFD700]/80' : ''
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
                  {stars}/{world.stages.length * 3}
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
          className={`btn-n64 flex-col !items-start !justify-between px-2.5 py-2 text-left min-h-[74px] ${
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

      {/* Faixa 2: Laboratório Prático dedicado (oculta automaticamente se todas estiverem desativadas) */}
      {practicalGames.length > 0 && (
        <div className="rounded-2xl bg-[#0C1530]/55 border-2 border-white/20 px-2.5 py-2 backdrop-blur-xs">
          <div className="flex items-center gap-2 mb-1.5 px-0.5">
            <FlaskConical className="w-3.5 h-3.5 text-[#22E584]" />
            <span className="font-arcade text-[10px] sm:text-[11px] text-[#FFD700] tracking-wider">
              LABORATÓRIO PRÁTICO ({practicalGames.length}{' '}
              {practicalGames.length === 1 ? 'ATIVIDADE' : 'ATIVIDADES'})
            </span>
            <div className="h-[1.5px] flex-1 bg-white/15 rounded-full" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {practicalGames.map((game) => {
              const Icon = game.icon;
              const isActive = activeTab === game.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playTab();
                    onSelectTab(game.id);
                  }}
                  title={game.title}
                  className={`btn-n64 px-2.5 py-1.5 text-[10px] sm:text-[11px] font-arcade whitespace-nowrap ${
                    isActive ? game.activeClass : `btn-n64-white ${game.idleRing}`
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-[#FFD700]' : game.iconColor
                      }`}
                    />
                    <span>{game.label}</span>
                  </span>
                  <span
                    className={`shrink-0 px-1.5 py-0.5 rounded-md text-[9px] font-black border ${
                      isActive
                        ? 'bg-[#0C1530]/45 text-[#FFD700] border-white/30'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    {game.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
