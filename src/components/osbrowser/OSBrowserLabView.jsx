import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Monitor,
  Play,
  Power,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  OS_BROWSER_MANUAL,
  WIN7_WALLPAPERS,
  WIN7_LEVELS,
  WIN7_MISSIONS,
  createInitialFS,
} from '../../data/osBrowserMissions';
import {
  ExplorerApp,
  NotepadApp,
  BrowserApp,
  CalculatorApp,
  PersonalizeApp,
} from './Win7Apps';
import { ConfettiBurst, GoldCoin, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

const EMPTY_MISSIONS = [];

const DESKTOP_SHORTCUTS = [
  { id: 'ico-exp', emoji: '📁', label: 'Explorador', app: 'explorer', opts: { fromDoubleClick: true, initialFolder: 'desktop' } },
  { id: 'ico-note', emoji: '📝', label: 'Bloco de Notas', app: 'notepad', opts: { fromDoubleClick: true } },
  { id: 'ico-web', emoji: '🌐', label: 'Navegador 64', app: 'browser', opts: { fromDoubleClick: true } },
  { id: 'ico-trash', emoji: '🗑️', label: 'Lixeira', app: 'explorer', opts: { fromDoubleClick: true, initialFolder: 'trash' } },
];

const APP_CATALOG = [
  { id: 'explorer', title: 'Explorador de Arquivos', short: 'Explorador', emoji: '📁', w: 540, h: 350 },
  { id: 'notepad', title: 'Bloco de Notas', short: 'Bloco de Notas', emoji: '📝', w: 430, h: 320 },
  { id: 'browser', title: 'Navegador 64', short: 'Navegador 64', emoji: '🌐', w: 560, h: 365 },
  { id: 'calculator', title: 'Calculadora 7', short: 'Calculadora 7', emoji: '🧮', w: 280, h: 330 },
  { id: 'personalize', title: 'Personalizar', short: 'Personalizar', emoji: '🎨', w: 400, h: 300 },
];

function StartOrbSVG() {
  return (
    <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
      <defs>
        <radialGradient id="win7orb" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="55%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#0C1530" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="16.5" fill="url(#win7orb)" stroke="#93C5FD" strokeWidth="2" />
      <rect x="10" y="10" width="7" height="7" rx="1.5" fill="#EF4444" />
      <rect x="19" y="10" width="7" height="7" rx="1.5" fill="#22C55E" />
      <rect x="10" y="19" width="7" height="7" rx="1.5" fill="#38BDF8" />
      <rect x="19" y="19" width="7" height="7" rx="1.5" fill="#FACC15" />
    </svg>
  );
}

function formatClock() {
  const now = new Date();
  return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function OSBrowserLabView({ currentPlayer, onSaveSystemResult, onExit }) {
  const [view, setView] = useState('hub'); // 'hub' | 'play' | 'result'
  const [activeLevelId, setActiveLevelId] = useState('win-1'); // 'win-1' | 'win-2' | 'win-3' | 'sandbox'
  const [missionIdx, setMissionIdx] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [missionToast, setMissionToast] = useState('');
  const [resultSummary, setResultSummary] = useState(null);

  // Estado do Simulador Windows 7
  const [wallpaperId, setWallpaperId] = useState('aero-classic');
  const [files, setFiles] = useState(() => createInitialFS());
  const [windows, setWindows] = useState([]);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [startSearch, setStartSearch] = useState('');
  const [contextMenu, setContextMenu] = useState(null); // { x, y }
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(80);
  const [clockText, setClockText] = useState(() => formatClock());
  const [desktopTip, setDesktopTip] = useState('');

  // Marcos intermediários de missões multi-etapa
  const [minimizedOnce, setMinimizedOnce] = useState(false);
  const [maximizedOnce, setMaximizedOnce] = useState(false);

  const zCounterRef = useRef(10);
  const desktopRef = useRef(null);
  const dragRef = useRef(null);
  const missionStateRef = useRef({});

  const isSandbox = activeLevelId === 'sandbox';
  const currentLevel = WIN7_LEVELS.find((l) => l.id === activeLevelId) || WIN7_LEVELS[0];
  const missions = isSandbox ? EMPTY_MISSIONS : WIN7_MISSIONS[activeLevelId] || EMPTY_MISSIONS;
  const currentMission = isSandbox ? null : missions[missionIdx] || null;

  const sistemaProgress = currentPlayer?.progress?.sistema || {};
  const totalStarsEarned = WIN7_LEVELS.reduce(
    (sum, lvl) => sum + (sistemaProgress[lvl.id]?.stars || 0),
    0
  );

  useEffect(() => {
    const t = setInterval(() => setClockText(formatClock()), 15000);
    return () => clearInterval(t);
  }, []);

  // Arrastar janelas pela barra de título
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!dragRef.current || !desktopRef.current) return;
      const { winId, offsetX, offsetY } = dragRef.current;
      const rect = desktopRef.current.getBoundingClientRect();
      const nextX = Math.max(0, Math.min(rect.width - 140, e.clientX - rect.left - offsetX));
      const nextY = Math.max(0, Math.min(rect.height - 90, e.clientY - rect.top - offsetY));
      setWindows((prev) =>
        prev.map((w) => (w.id === winId ? { ...w, x: nextX, y: nextY } : w))
      );
    };

    const handleMouseUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const resetDesktopState = () => {
    zCounterRef.current = 10;
    setWallpaperId('aero-classic');
    setFiles(createInitialFS());
    setWindows([]);
    setStartMenuOpen(false);
    setStartSearch('');
    setContextMenu(null);
    setVolumeOpen(false);
    setMinimizedOnce(false);
    setMaximizedOnce(false);
    setDesktopTip('');
  };

  const startSession = (lvlId) => {
    soundEngine.playClick();
    resetDesktopState();
    setActiveLevelId(lvlId);
    setMissionIdx(0);
    setHintsUsed(0);
    setShowHint(false);
    setMissionToast('');
    setResultSummary(null);
    setView('play');
  };

  const completeCurrentMission = (msg) => {
    const s = missionStateRef.current;
    if (s.isSandbox || !s.currentMission) return;

    soundEngine.playCorrect(s.missionIdx + 1);
    setMissionToast(`✅ ${msg}`);
    setShowHint(false);
    setMinimizedOnce(false);
    setMaximizedOnce(false);

    const nextIdx = s.missionIdx + 1;
    if (nextIdx >= s.missions.length) {
      const stars = s.hintsUsed <= 1 ? 3 : s.hintsUsed <= 3 ? 2 : 1;
      const xpEarned = s.currentLevel.xpBase + stars * 15;
      soundEngine.playVictory();
      const summary = {
        moduleId: s.currentLevel.id,
        passed: true,
        stars,
        xpEarned,
        missionsDone: s.missions.length,
        hintsUsed: s.hintsUsed,
      };
      setResultSummary(summary);
      onSaveSystemResult?.(summary);
      setTimeout(() => {
        setView('result');
      }, 900);
    } else {
      setTimeout(() => {
        setMissionIdx(nextIdx);
        setMissionToast('');
      }, 950);
    }
  };

  useEffect(() => {
    missionStateRef.current = {
      isSandbox,
      currentMission,
      missionIdx,
      missions,
      hintsUsed,
      currentLevel,
    };
  }, [isSandbox, currentMission, missionIdx, missions, hintsUsed, currentLevel]);

  // =========================================================
  // GERENCIADOR DE JANELAS MULTI-TAREFA
  // =========================================================
  const bringToFront = (winId) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) =>
      prev.map((w) => (w.id === winId ? { ...w, zIndex: nextZ, minimized: false } : w))
    );
  };

  const openAppWindow = (appId, options = {}) => {
    const meta = APP_CATALOG.find((a) => a.id === appId);
    if (!meta) return;
    soundEngine.playClick();
    setStartMenuOpen(false);
    setContextMenu(null);

    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;

    let nextWindowsSnapshot = [];
    setWindows((prev) => {
      const existing = prev.find((w) => w.app === appId && !options.forceNew);
      if (existing) {
        nextWindowsSnapshot = prev.map((w) =>
          w.id === existing.id
            ? {
                ...w,
                zIndex: nextZ,
                minimized: false,
                initialFolder: options.initialFolder || w.initialFolder,
                initialFile: options.initialFile || w.initialFile,
              }
            : w
        );
        return nextWindowsSnapshot;
      }

      const offset = (prev.length % 4) * 26;
      const newWin = {
        id: `${appId}-${Date.now()}`,
        app: appId,
        title: meta.title,
        short: meta.short,
        emoji: meta.emoji,
        x: 96 + offset,
        y: 18 + offset,
        w: meta.w,
        h: meta.h,
        zIndex: nextZ,
        minimized: false,
        maximized: false,
        initialFolder: options.initialFolder || 'desktop',
        initialFile: options.initialFile || null,
      };
      nextWindowsSnapshot = [...prev, newWin];
      return nextWindowsSnapshot;
    });

    // Checar missões de abertura e multitarefa
    const mId = missionStateRef.current.currentMission?.id;
    if (mId === 'w1-1' && appId === 'notepad' && options.fromStartMenu) {
      completeCurrentMission('Bloco de Notas aberto pelo Menu Iniciar!');
    } else if (mId === 'w1-2' && appId === 'explorer' && options.fromDoubleClick) {
      completeCurrentMission('Explorador aberto com clique duplo!');
    } else if (mId === 'w3-6') {
      const visibleCount = nextWindowsSnapshot.filter((w) => !w.minimized).length;
      if (visibleCount >= 2) {
        completeCurrentMission('Multitarefa ativada com 2 janelas abertas juntas!');
      }
    }
  };

  const minimizeWindow = (winId) => {
    soundEngine.playClick();
    setWindows((prev) => prev.map((w) => (w.id === winId ? { ...w, minimized: true } : w)));
    if (missionStateRef.current.currentMission?.id === 'w1-3') {
      setMinimizedOnce(true);
    }
  };

  const toggleMaximizeWindow = (winId) => {
    soundEngine.playClick();
    setWindows((prev) =>
      prev.map((w) => (w.id === winId ? { ...w, maximized: !w.maximized } : w))
    );
    if (missionStateRef.current.currentMission?.id === 'w1-4') {
      setMaximizedOnce(true);
    }
  };

  const closeWindow = (winId) => {
    soundEngine.playClick();
    setWindows((prev) => prev.filter((w) => w.id !== winId));
    if (missionStateRef.current.currentMission?.id === 'w1-4' && maximizedOnce) {
      completeCurrentMission('Janela maximizada e fechada com sucesso!');
    }
  };

  const handleTaskbarWindowClick = (win) => {
    soundEngine.playClick();
    if (win.minimized) {
      bringToFront(win.id);
      if (missionStateRef.current.currentMission?.id === 'w1-3' && minimizedOnce) {
        completeCurrentMission('Janela minimizada e restaurada pela Barra de Tarefas!');
      }
    } else {
      const topZ = Math.max(...windows.filter((w) => !w.minimized).map((w) => w.zIndex), 0);
      if (win.zIndex === topZ) {
        minimizeWindow(win.id);
      } else {
        bringToFront(win.id);
      }
    }
  };

  // =========================================================
  // AÇÕES DO SISTEMA DE ARQUIVOS VIRTUAL
  // =========================================================
  const handleCreateFolder = (name, folder, fromDesktopContext = false) => {
    soundEngine.playClick();
    const newItem = {
      id: `dir-${Date.now()}`,
      name,
      type: 'folder',
      folder,
    };
    setFiles((prev) => [...prev, newItem]);

    const mId = missionStateRef.current.currentMission?.id;
    if (mId === 'w2-1' && folder === 'documents' && name.toLowerCase().includes('escola')) {
      completeCurrentMission('Pasta "Escola" criada em Documentos!');
    } else if (mId === 'w2-7' && fromDesktopContext) {
      completeCurrentMission('Nova Pasta criada na Área de Trabalho com o botão direito!');
    }
  };

  const handleSaveNotepadAs = ({ name, folder, content }) => {
    soundEngine.playCorrect(1);
    setFiles((prev) => {
      const existing = prev.find((f) => f.folder === folder && f.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        return prev.map((f) => (f.id === existing.id ? { ...f, content } : f));
      }
      return [
        ...prev,
        { id: `txt-${Date.now()}`, name, type: 'file', ext: 'txt', folder, content },
      ];
    });

    if (
      missionStateRef.current.currentMission?.id === 'w2-2' &&
      folder === 'documents'
    ) {
      completeCurrentMission(`Arquivo "${name}" salvo em Documentos!`);
    }
  };

  const handleRenameItem = (id, newName) => {
    soundEngine.playClick();
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, name: newName } : f)));
    if (
      missionStateRef.current.currentMission?.id === 'w2-3' &&
      newName.toLowerCase().includes('trabalho')
    ) {
      completeCurrentMission(`Arquivo renomeado para "${newName}"!`);
    }
  };

  const handleMoveItem = (id, destFolder) => {
    soundEngine.playClick();
    const item = files.find((f) => f.id === id);
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, folder: destFolder } : f)));

    const mId = missionStateRef.current.currentMission?.id;
    if (mId === 'w2-4' && (destFolder === 'documents' || destFolder === 'images')) {
      completeCurrentMission('Arquivo movido para a nova pasta!');
    } else if (
      mId === 'w3-5' &&
      item?.downloaded &&
      (destFolder === 'images' || destFolder === 'documents')
    ) {
      completeCurrentMission('Arquivo baixado movido de Downloads para a pasta certa!');
    }
  };

  const handleCopyItem = (id, destFolder) => {
    soundEngine.playClick();
    const item = files.find((f) => f.id === id);
    if (!item) return;
    setFiles((prev) => [
      ...prev,
      { ...item, id: `copy-${Date.now()}`, folder: destFolder },
    ]);
  };

  const handleTrashItem = (id) => {
    soundEngine.playClick();
    const item = files.find((f) => f.id === id);
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, originalFolder: f.folder, folder: 'trash' } : f
      )
    );
    if (
      missionStateRef.current.currentMission?.id === 'w2-5' &&
      item?.name.toLowerCase().includes('virus')
    ) {
      completeCurrentMission('Arquivo suspeito enviado para a Lixeira!');
    }
  };

  const handleRestoreItem = (id) => {
    soundEngine.playCorrect(1);
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, folder: f.originalFolder || 'desktop' } : f
      )
    );
    if (missionStateRef.current.currentMission?.id === 'w2-6') {
      completeCurrentMission('Arquivo restaurado da Lixeira com sucesso!');
    }
  };

  const handleDownloadFromBrowser = (dl) => {
    setFiles((prev) => [
      ...prev,
      {
        id: `dl-${Date.now()}`,
        name: dl.name,
        type: 'file',
        ext: dl.ext,
        folder: 'downloads',
        downloaded: true,
        content: `Arquivo baixado pelo Navegador 64: ${dl.label}`,
      },
    ]);
  };

  const handleBrowserEvent = (ev) => {
    const mId = missionStateRef.current.currentMission?.id;
    if (mId === 'w3-1' && ev.type === 'visit' && ev.url === 'saber64.com') {
      completeCurrentMission('Site saber64.com aberto pela barra de endereço!');
    } else if (mId === 'w3-2' && ev.type === 'switch-tab') {
      completeCurrentMission('Nova aba aberta e alternada com sucesso!');
    } else if (mId === 'w3-3' && ev.type === 'bookmark') {
      completeCurrentMission('Site salvo nos Favoritos!');
    } else if (mId === 'w3-4' && ev.type === 'search') {
      completeCurrentMission('Pesquisa realizada no Buscador 64!');
    }
  };

  const handleSelectWallpaper = (wpId) => {
    setWallpaperId(wpId);
    if (missionStateRef.current.currentMission?.id === 'w1-5') {
      completeCurrentMission('Papel de Parede alterado pelo menu Personalizar!');
    }
  };

  const handleCalculatorResult = (res) => {
    if (missionStateRef.current.currentMission?.id === 'w1-6' && res === 8) {
      completeCurrentMission('Conta 5 + 3 = 8 feita na Calculadora 7!');
    }
  };

  // =========================================================
  // TELA 1: HUB (MANUAL ESCURO + 3 NÍVEIS + MODO LIVRE SANDBOX)
  // =========================================================
  if (view === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10 space-y-4">
        {/* Banner principal */}
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#0E7490] to-[#0038A8] text-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#0C1530]/60 border-3 border-[#FFD700] flex items-center justify-center shrink-0">
                <StartOrbSVG />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  SIMULADOR WINDOWS 7 AERO + NAVEGADOR 64
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  MESTRE DO PC 64 (WINDOWS & WEB)
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Explore um Windows 7 interativo com janelas reais, 5 programas funcionais e 20 missões práticas!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/{WIN7_LEVELS.length * 3}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  onExit?.();
                }}
                className="btn-n64 btn-n64-white px-3 py-1.5 text-xs font-arcade"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                MUNDOS
              </button>
            </div>
          </div>
        </div>

        {/* Manual em Estilo Terminal Escuro */}
        <div className="terminal-tips-box p-4">
          <div className="flex items-center gap-2 mb-3">
            <Monitor className="w-5 h-5 text-[#38BDF8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              MANUAL DO WINDOWS 7 & NAVEGADOR — DICAS RÁPIDAS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {OS_BROWSER_MANUAL.map((item) => (
              <div key={item.id} className="terminal-tip-item p-3 space-y-1">
                <div className="text-xl leading-none">{item.emoji}</div>
                <div className="font-extrabold text-xs sm:text-sm text-[#38BDF8]">
                  {item.title}
                </div>
                <p className="text-[11px] font-semibold text-slate-300 leading-snug">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Níveis Progressivos (20 Missões) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WIN7_LEVELS.map((lvl) => {
            const saved = sistemaProgress[lvl.id] || {};
            const stars = saved.stars || 0;
            return (
              <div
                key={lvl.id}
                className="panel-n64 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className={`bg-gradient-to-r ${lvl.color} text-white p-4 border-b-4 border-[#0C1530]`}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                        {lvl.badge}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((i) => (
                          <PowerStar key={i} size={17} filled={i < stars} />
                        ))}
                      </div>
                    </div>
                    <h3 className="font-arcade text-sm sm:text-base text-n64-sm-shadow leading-snug">
                      {lvl.title}
                    </h3>
                  </div>

                  <div className="p-4 space-y-2">
                    <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                      {lvl.subtitle}
                    </p>
                    <span className="inline-block px-2 py-0.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-[11px] font-extrabold">
                      ⭐ +{lvl.xpBase} XP base
                    </span>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => startSession(lvl.id)}
                    className="btn-n64 btn-n64-yellow w-full py-2.5 text-xs sm:text-sm font-arcade justify-center"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>INICIAR NÍVEL {lvl.number}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Botão de Destaque: Modo Livre (Sandbox) */}
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#1E293B] to-[#0F172A] text-white p-4 flex flex-wrap items-center justify-between gap-3 border-3 border-[#38BDF8]">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🖥️</span>
            <div>
              <h3 className="font-arcade text-sm sm:text-base text-[#38BDF8]">
                MODO LIVRE (SANDBOX WINDOWS 7)
              </h3>
              <p className="text-xs font-bold text-slate-300">
                Abra o Windows 7 completo sem missões travadas para explorar livremente ou cumprir desafios do professor!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => startSession('sandbox')}
            className="btn-n64 btn-n64-blue px-5 py-2.5 text-xs sm:text-sm font-arcade"
          >
            <Monitor className="w-4 h-4" />
            <span>🖥️ MODO LIVRE (SANDBOX)</span>
          </button>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 2: RESULTADO FINAL DO NÍVEL
  // =========================================================
  if (view === 'result' && resultSummary) {
    const nextLvl = WIN7_LEVELS.find((l) => l.number === currentLevel.number + 1);
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10 pt-2">
        <ConfettiBurst active />
        <div className="card-n64 p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1530] text-[#FFD700] font-arcade text-xs">
            <span>🪟 {currentLevel.title}</span>
          </div>

          <h2 className="font-arcade text-3xl sm:text-4xl text-[#FFD700] text-n64-shadow">
            NÍVEL CONCLUÍDO! 🎉
          </h2>

          <div className="flex items-center justify-center gap-3 my-3">
            {[1, 2, 3].map((n) => (
              <PowerStar key={n} size={52} filled={resultSummary.stars >= n} />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
            <div className="p-3 rounded-2xl bg-[#ECFDF5] border-2 border-[#0C1530]">
              <div className="text-[11px] font-black text-slate-500 uppercase">Missões</div>
              <div className="font-arcade text-xl text-[#00A859]">
                {resultSummary.missionsDone}/{resultSummary.missionsDone} ✅
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FEF2F2] border-2 border-[#0C1530]">
              <div className="text-[11px] font-black text-slate-500 uppercase">XP Ganho</div>
              <div className="font-arcade text-xl text-[#E60012] flex items-center justify-center gap-1">
                <GoldCoin size={20} />+{resultSummary.xpEarned}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setView('hub');
              }}
              className="btn-n64 btn-n64-white px-4 py-2.5 text-xs sm:text-sm font-arcade"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>VOLTAR</span>
            </button>
            <button
              type="button"
              onClick={() => startSession(currentLevel.id)}
              className="btn-n64 btn-n64-yellow px-4 py-2.5 text-xs sm:text-sm font-arcade"
            >
              <RotateCcw className="w-4 h-4" />
              <span>REPETIR</span>
            </button>
            {nextLvl && (
              <button
                type="button"
                onClick={() => startSession(nextLvl.id)}
                className="btn-n64 btn-n64-green px-5 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <span>NÍVEL {nextLvl.number}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 3: SIMULADOR WINDOWS 7 AERO ATIVO
  // =========================================================
  const activeWallpaper =
    WIN7_WALLPAPERS.find((w) => w.id === wallpaperId) || WIN7_WALLPAPERS[0];
  const desktopItems = files.filter((f) => f.folder === 'desktop');
  const filteredStartApps = APP_CATALOG.filter((a) =>
    a.title.toLowerCase().includes(startSearch.trim().toLowerCase())
  );

  return (
    <section className="max-w-6xl mx-auto px-2 sm:px-4 pb-6 space-y-2.5">
      {/* Barra de Missão ou Sandbox no topo */}
      <div className="panel-n64 bg-[#0C1530] text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              setView('hub');
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            MENU
          </button>

          {isSandbox ? (
            <div>
              <div className="font-arcade text-xs sm:text-sm text-[#38BDF8]">
                🖥️ MODO LIVRE (SANDBOX WINDOWS 7)
              </div>
              <div className="text-[11px] font-bold text-slate-300">
                Explore livremente: Menu Iniciar, 5 programas, botão direito na tela, Salvar Como e Downloads!
              </div>
            </div>
          ) : (
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-[#FFD700] text-[#0C1530] font-arcade text-[10px]">
                  MISSÃO {missionIdx + 1}/{missions.length}
                </span>
                <span className="font-arcade text-xs sm:text-sm text-[#FFD700]">
                  {currentMission?.title}
                </span>
              </div>
              <p className="text-xs font-bold text-sky-100 mt-0.5">
                {currentMission?.instruction}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isSandbox && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                if (!showHint) setHintsUsed((h) => h + 1);
                setShowHint((v) => !v);
              }}
              className="btn-n64 btn-n64-yellow px-2.5 py-1 text-[11px] font-arcade"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              DICA
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              resetDesktopState();
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
            title="Reiniciar janelas e pastas"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showHint && currentMission && (
        <div className="panel-n64 bg-[#FEF3C7] border-[#F59E0B] px-3.5 py-2 text-xs font-extrabold text-[#92400E] keep-dark-ink">
          💡 <strong>Dica:</strong> {currentMission.hint}
        </div>
      )}

      {missionToast && (
        <div className="panel-n64 bg-[#DCFCE7] border-[#00A859] px-3.5 py-2 text-xs sm:text-sm font-arcade text-[#065F46] keep-dark-ink flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{missionToast}</span>
        </div>
      )}

      {/* TELA DO WINDOWS 7 AERO */}
      <div
        ref={desktopRef}
        style={{ background: activeWallpaper.style }}
        onClick={() => {
          setStartMenuOpen(false);
          setContextMenu(null);
          setVolumeOpen(false);
        }}
        onContextMenu={(e) => {
          if (e.target !== desktopRef.current) return;
          e.preventDefault();
          soundEngine.playClick();
          const rect = desktopRef.current.getBoundingClientRect();
          setStartMenuOpen(false);
          setVolumeOpen(false);
          setContextMenu({
            x: Math.min(rect.width - 190, Math.max(8, e.clientX - rect.left)),
            y: Math.min(rect.height - 150, Math.max(8, e.clientY - rect.top)),
          });
        }}
        className="relative h-[510px] sm:h-[550px] rounded-2xl border-4 border-[#0C1530] shadow-[0_8px_0_#0C1530] overflow-hidden select-none"
      >
        {/* Ícones da Área de Trabalho (Clique Duplo para abrir) */}
        <div className="absolute top-3 left-3 z-0 flex flex-col flex-wrap max-h-[430px] gap-2.5 content-start">
          {DESKTOP_SHORTCUTS.map((ico) => (
            <button
              key={ico.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClick();
                setDesktopTip(`Dê clique duplo em "${ico.label}" para abrir!`);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setDesktopTip('');
                openAppWindow(ico.app, ico.opts);
              }}
              className="w-20 p-1.5 rounded-lg hover:bg-white/20 focus:bg-sky-400/35 border border-transparent hover:border-white/30 text-white text-center flex flex-col items-center gap-0.5 cursor-pointer"
            >
              <span className="text-3xl leading-none drop-shadow">{ico.emoji}</span>
              <span className="text-[11px] font-extrabold leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {ico.label}
              </span>
            </button>
          ))}

          {/* Pastas e arquivos salvos na Área de Trabalho */}
          {desktopItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onDoubleClick={(e) => {
                e.stopPropagation();
                if (item.ext === 'txt') {
                  openAppWindow('notepad', { initialFile: item, forceNew: true });
                } else {
                  openAppWindow('explorer', { initialFolder: 'desktop' });
                }
              }}
              className="w-20 p-1.5 rounded-lg hover:bg-white/20 border border-transparent hover:border-white/30 text-white text-center flex flex-col items-center gap-0.5 cursor-pointer"
            >
              <span className="text-2xl leading-none drop-shadow">
                {item.type === 'folder' ? '📁' : item.ext === 'exe' ? '⚠️' : '📄'}
              </span>
              <span className="text-[10px] font-bold leading-tight break-all line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                {item.name}
              </span>
            </button>
          ))}
        </div>

        {desktopTip && (
          <div className="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-[#0C1530]/75 border border-white/25 text-[11px] font-bold text-sky-100 pointer-events-none">
            💡 {desktopTip}
          </div>
        )}

        {/* JANELAS MULTI-TAREFA ESTILO WINDOWS 7 AERO */}
        {windows.map((win) => {
          if (win.minimized) return null;
          return (
            <div
              key={win.id}
              onMouseDown={() => bringToFront(win.id)}
              onClick={(e) => e.stopPropagation()}
              style={
                win.maximized
                  ? { left: 0, top: 0, width: '100%', height: 'calc(100% - 44px)', zIndex: win.zIndex }
                  : {
                      left: win.x,
                      top: win.y,
                      width: `min(${win.w}px, calc(100% - 16px))`,
                      height: `min(${win.h}px, calc(100% - 60px))`,
                      zIndex: win.zIndex,
                    }
              }
              className="absolute rounded-xl overflow-hidden border-2 border-[#93C5FD]/80 shadow-[0_12px_28px_rgba(0,0,0,0.5)] flex flex-col bg-white/95 backdrop-blur-sm"
            >
              {/* Barra de título Aero (arrastável) */}
              <div
                onMouseDown={(e) => {
                  if (win.maximized) return;
                  bringToFront(win.id);
                  const rect = e.currentTarget.parentElement.getBoundingClientRect();
                  dragRef.current = {
                    winId: win.id,
                    offsetX: e.clientX - rect.left,
                    offsetY: e.clientY - rect.top,
                  };
                }}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-gradient-to-b from-[#38BDF8]/90 via-[#1D4ED8]/90 to-[#0C2461]/95 text-white cursor-move shrink-0 border-b border-white/25"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-sm leading-none">{win.emoji}</span>
                  <span className="font-extrabold text-xs truncate drop-shadow">
                    {win.title}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => minimizeWindow(win.id)}
                    title="Minimizar"
                    className="w-6 h-5 rounded bg-white/20 hover:bg-white/35 border border-white/30 font-black text-xs leading-none flex items-center justify-center cursor-pointer"
                  >
                    —
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => toggleMaximizeWindow(win.id)}
                    title="Maximizar"
                    className="w-6 h-5 rounded bg-white/20 hover:bg-white/35 border border-white/30 font-black text-xs leading-none flex items-center justify-center cursor-pointer"
                  >
                    □
                  </button>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => closeWindow(win.id)}
                    title="Fechar"
                    className="w-7 h-5 rounded bg-gradient-to-b from-[#F87171] to-[#DC2626] hover:brightness-110 border border-white/40 font-black text-xs leading-none flex items-center justify-center cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Conteúdo do Programa */}
              <div className="flex-1 min-h-0 overflow-hidden">
                {win.app === 'explorer' && (
                  <ExplorerApp
                    files={files}
                    initialFolder={win.initialFolder}
                    onCreateFolder={(name, folder) => handleCreateFolder(name, folder, false)}
                    onRenameItem={handleRenameItem}
                    onMoveItem={handleMoveItem}
                    onCopyItem={handleCopyItem}
                    onTrashItem={handleTrashItem}
                    onRestoreItem={handleRestoreItem}
                    onOpenFileInNotepad={(file) =>
                      openAppWindow('notepad', { initialFile: file, forceNew: true })
                    }
                  />
                )}
                {win.app === 'notepad' && (
                  <NotepadApp
                    initialFile={win.initialFile}
                    onSaveAs={handleSaveNotepadAs}
                  />
                )}
                {win.app === 'browser' && (
                  <BrowserApp
                    onBrowserEvent={handleBrowserEvent}
                    onDownloadFile={handleDownloadFromBrowser}
                  />
                )}
                {win.app === 'calculator' && (
                  <CalculatorApp onCalculate={handleCalculatorResult} />
                )}
                {win.app === 'personalize' && (
                  <PersonalizeApp
                    activeWallpaperId={wallpaperId}
                    onSelectWallpaper={handleSelectWallpaper}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* MENU DE CONTEXTO DO BOTÃO DIREITO NA ÁREA DE TRABALHO */}
        {contextMenu && (
          <div
            style={{ left: contextMenu.x, top: contextMenu.y }}
            onClick={(e) => e.stopPropagation()}
            className="absolute z-50 w-48 rounded-xl bg-white/95 backdrop-blur-md border-2 border-slate-300 shadow-2xl py-1 text-xs text-[#0C1530] keep-dark-ink"
          >
            <button
              type="button"
              onClick={() => {
                handleCreateFolder(`Nova Pasta ${files.length + 1}`, 'desktop', true);
                setContextMenu(null);
              }}
              className="w-full text-left px-3 py-2 hover:bg-[#DBEAFE] font-bold flex items-center gap-2 cursor-pointer"
            >
              <span>📁</span>
              <span>Nova Pasta</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setDesktopTip('Ícones organizados na Área de Trabalho!');
                setContextMenu(null);
              }}
              className="w-full text-left px-3 py-2 hover:bg-[#DBEAFE] font-bold flex items-center gap-2 cursor-pointer"
            >
              <span>✨</span>
              <span>Organizar Ícones</span>
            </button>
            <div className="my-1 border-t border-slate-200" />
            <button
              type="button"
              onClick={() => {
                setContextMenu(null);
                openAppWindow('personalize');
              }}
              className="w-full text-left px-3 py-2 hover:bg-[#DBEAFE] font-extrabold text-[#0038A8] flex items-center gap-2 cursor-pointer"
            >
              <span>🎨</span>
              <span>Personalizar (Papel de Parede)</span>
            </button>
          </div>
        )}

        {/* MENU INICIAR ESTILO WINDOWS 7 */}
        {startMenuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute left-2 bottom-12 z-50 w-72 sm:w-80 rounded-2xl overflow-hidden border-2 border-[#93C5FD] bg-gradient-to-b from-[#0F2458]/95 to-[#0C1530]/95 backdrop-blur-md shadow-2xl text-white"
          >
            <div className="grid grid-cols-12">
              {/* Lista de Programas */}
              <div className="col-span-7 bg-white text-[#0C1530] keep-dark-ink p-2 space-y-1">
                <div className="text-[10px] font-black uppercase text-slate-400 px-1.5">
                  Programas
                </div>
                {filteredStartApps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => openAppWindow(app.id, { fromStartMenu: true })}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[#DBEAFE] text-left font-bold text-xs cursor-pointer"
                  >
                    <span className="text-base">{app.emoji}</span>
                    <span className="truncate">{app.short}</span>
                  </button>
                ))}

                {/* Barra de Pesquisa Rápida */}
                <div className="pt-1.5 border-t border-slate-200">
                  <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 border border-slate-300">
                    <Search className="w-3 h-3 text-slate-400" />
                    <input
                      type="text"
                      value={startSearch}
                      onChange={(e) => setStartSearch(e.target.value)}
                      placeholder="Pesquisar programas..."
                      className="w-full bg-transparent text-[11px] font-bold text-[#0C1530] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Coluna direita translúcida estilo Aero */}
              <div className="col-span-5 p-2.5 flex flex-col justify-between text-xs">
                <div className="space-y-1.5">
                  <div className="font-arcade text-[11px] text-[#FFD700] truncate">
                    {currentPlayer?.username || 'Aluno 64'}
                  </div>
                  <button
                    type="button"
                    onClick={() => openAppWindow('explorer', { initialFolder: 'documents', fromStartMenu: true })}
                    className="w-full text-left px-2 py-1 rounded hover:bg-white/15 font-bold cursor-pointer"
                  >
                    📄 Documentos
                  </button>
                  <button
                    type="button"
                    onClick={() => openAppWindow('explorer', { initialFolder: 'images', fromStartMenu: true })}
                    className="w-full text-left px-2 py-1 rounded hover:bg-white/15 font-bold cursor-pointer"
                  >
                    🖼️ Imagens
                  </button>
                  <button
                    type="button"
                    onClick={() => openAppWindow('explorer', { initialFolder: 'downloads', fromStartMenu: true })}
                    className="w-full text-left px-2 py-1 rounded hover:bg-white/15 font-bold cursor-pointer"
                  >
                    ⬇️ Downloads
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    resetDesktopState();
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-[#E60012] border border-white/25 font-extrabold text-[11px] cursor-pointer transition-colors"
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>Reiniciar PC</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* POPUP DE VOLUME NA BANDEJA */}
        {volumeOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-3 bottom-12 z-50 w-44 rounded-xl bg-white/95 border-2 border-[#93C5FD] shadow-xl p-3 text-xs text-[#0C1530] keep-dark-ink space-y-2"
          >
            <div className="flex items-center justify-between font-extrabold">
              <span>🔊 Volume</span>
              <span className="text-[#0038A8]">{volumeLevel}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volumeLevel}
              onChange={(e) => setVolumeLevel(Number(e.target.value))}
              className="w-full accent-[#2563EB]"
            />
          </div>
        )}

        {/* BARRA DE TAREFAS AERO (WINDOWS 7) */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 h-11 z-40 bg-gradient-to-b from-[#1E3A8A]/85 via-[#0F2458]/90 to-[#09153A]/95 backdrop-blur-md border-t border-white/30 px-2 flex items-center justify-between gap-2"
        >
          {/* Botão Iniciar Redondo */}
          <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setStartMenuOpen((o) => !o);
                setContextMenu(null);
                setVolumeOpen(false);
              }}
              title="Menu Iniciar"
              aria-label="Menu Iniciar"
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform cursor-pointer ${
                startMenuOpen ? 'scale-95 ring-2 ring-[#FFD700]' : 'hover:scale-105'
              }`}
            >
              <StartOrbSVG />
            </button>

            {/* Janelas abertas na barra */}
            {windows.map((win) => (
              <button
                key={win.id}
                type="button"
                onClick={() => handleTaskbarWindowClick(win)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold text-white shrink-0 transition-colors cursor-pointer ${
                  win.minimized
                    ? 'bg-white/10 border-white/20 opacity-75 hover:bg-white/20'
                    : 'bg-sky-400/35 border-[#93C5FD] shadow-inner'
                }`}
              >
                <span>{win.emoji}</span>
                <span className="max-w-[110px] truncate hidden sm:inline">{win.short}</span>
              </button>
            ))}
          </div>

          {/* Bandeja do Sistema (Volume + Relógio ao vivo) */}
          <div className="flex items-center gap-2 shrink-0 text-white text-xs font-bold pl-2 border-l border-white/20">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setVolumeOpen((o) => !o);
                setStartMenuOpen(false);
                if (missionStateRef.current.currentMission?.id === 'w1-7') {
                  completeCurrentMission('Controle de volume verificado na Bandeja do Sistema!');
                }
              }}
              title="Controle de Volume"
              className="p-1 rounded hover:bg-white/20 cursor-pointer"
            >
              {volumeLevel === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-sky-200" />
              )}
            </button>
            <div className="text-right leading-tight pr-1">
              <div className="text-[11px] font-extrabold">{clockText}</div>
              <div className="text-[9px] text-sky-200">PT-BR</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
