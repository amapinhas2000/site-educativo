import React, { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { storageService } from './services/storageService';
import { getWorldById, LIGHTNING_WORLD_META } from './data';
import { soundEngine } from './utils/soundEngine';
import { AuthScreen } from './components/AuthScreen';
import { TopHUD } from './components/TopHUD';
import { WorldNav } from './components/WorldNav';
import { WorldMapView } from './components/WorldMapView';
import { StageGameEngine } from './components/StageGameEngine';
import { RankingView } from './components/RankingView';
import { LiveRankingTV } from './components/LiveRankingTV';
import { TeacherModeModal } from './components/TeacherModeModal';

const LiveArenaContainer = lazy(() =>
  import('./components/live/LiveArenaContainer').then((m) => ({
    default: m.LiveArenaContainer,
  }))
);
const TypingGameView = lazy(() =>
  import('./components/typing/TypingGameView').then((m) => ({
    default: m.TypingGameView,
  }))
);
const BuildPCGameView = lazy(() =>
  import('./components/pcbuilder/BuildPCGameView').then((m) => ({
    default: m.BuildPCGameView,
  }))
);
const ScamDetectiveView = lazy(() =>
  import('./components/scamdetective/ScamDetectiveView').then((m) => ({
    default: m.ScamDetectiveView,
  }))
);
const MouseAcademyView = lazy(() =>
  import('./components/mouse/MouseAcademyView').then((m) => ({
    default: m.MouseAcademyView,
  }))
);
const LogicRobotView = lazy(() =>
  import('./components/robot/LogicRobotView').then((m) => ({
    default: m.LogicRobotView,
  }))
);
const HardwareGuideView = lazy(() =>
  import('./components/hardware/HardwareGuideView').then((m) => ({
    default: m.HardwareGuideView,
  }))
);
const ShortcutsLabView = lazy(() =>
  import('./components/shortcuts/ShortcutsLabView').then((m) => ({
    default: m.ShortcutsLabView,
  }))
);
const TechnicianCardModal = lazy(() =>
  import('./components/TechnicianCardModal').then((m) => ({
    default: m.TechnicianCardModal,
  }))
);
const KidsZoneView = lazy(() =>
  import('./components/kids/KidsZoneView').then((m) => ({
    default: m.KidsZoneView,
  }))
);
const OSBrowserLabView = lazy(() =>
  import('./components/osbrowser/OSBrowserLabView').then((m) => ({
    default: m.OSBrowserLabView,
  }))
);
const WordLabView = lazy(() =>
  import('./components/wordlab/WordLabView').then((m) => ({
    default: m.WordLabView,
  }))
);
const PaintStudioView = lazy(() =>
  import('./components/paint/PaintStudioView').then((m) => ({
    default: m.PaintStudioView,
  }))
);
const InterdisciplinaryLabView = lazy(() =>
  import('./components/interdisciplinary/InterdisciplinaryLabView').then((m) => ({
    default: m.InterdisciplinaryLabView,
  }))
);

function CartridgeLoadingFallback() {
  return (
    <div className="max-w-lg mx-auto my-12 px-4">
      <div className="panel-n64 bg-[#0C1530] text-white p-6 text-center space-y-3 border-4 border-[#FFD700]">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FFD700] text-[#0C1530] font-arcade text-2xl animate-bounce border-3 border-[#0C1530]">
          64
        </div>
        <div className="font-arcade text-base text-[#FFD700] text-n64-sm-shadow">
          CARREGANDO CARTUCHO 64...
        </div>
        <div className="text-xs font-bold text-sky-200">
          Preparando sprites e desafios práticos!
        </div>
      </div>
    </div>
  );
}

function getInitialArenaPinFromUrl() {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  const raw = (params.get('arena') || '').replace(/\D/g, '');
  return raw.length === 6 ? raw : '';
}

export default function App() {
  const [initialArenaPin] = useState(() => getInitialArenaPinFromUrl());
  const [players, setPlayers] = useState(() => storageService.getAllPlayers());
  const [ranking, setRanking] = useState(() => storageService.getRanking());
  const [currentPlayer, setCurrentPlayer] = useState(() => storageService.getSessionPlayer());
  const [activeTab, setActiveTab] = useState(() =>
    getInitialArenaPinFromUrl() ? 'arena' : 'informatica'
  ); // Destaque principal: Mundo dos Bytes (ou Arena se veio de QR Code)
  const [activeStage, setActiveStage] = useState(null); // { worldId, stageNumber } | null
  const [guestArenaOpen, setGuestArenaOpen] = useState(() => Boolean(getInitialArenaPinFromUrl()));
  const [rankingTvOpen, setRankingTvOpen] = useState(false);
  const [hideDemoProfiles, setHideDemoProfiles] = useState(() => {
    try {
      return localStorage.getItem('saber64_hide_demo_profiles') === 'true';
    } catch {
      return false;
    }
  });
  const [hiddenActivities, setHiddenActivities] = useState(() =>
    storageService.getHiddenActivities()
  );
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('saber64_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [techCardOpen, setTechCardOpen] = useState(false);
  const [kidsModeOpen, setKidsModeOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
      root.classList.add('dark');
    } else {
      root.removeAttribute('data-theme');
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('saber64_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const handleToggleTheme = () => {
    soundEngine.playClick();
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const visiblePlayers = hideDemoProfiles ? players.filter((p) => !p.isDemo) : players;
  const visibleRanking = hideDemoProfiles ? ranking.filter((p) => !p.isDemo) : ranking;

  const handleToggleHideDemo = () => {
    setHideDemoProfiles((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('saber64_hide_demo_profiles', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleToggleActivity = (activityId) => {
    setHiddenActivities((prev) => {
      const isCurrentlyHidden = prev.includes(activityId);
      const next = isCurrentlyHidden
        ? prev.filter((id) => id !== activityId)
        : [...prev, activityId];
      storageService.saveHiddenActivities(next);
      if (!isCurrentlyHidden && activeTab === activityId) {
        setActiveTab('informatica');
      }
      return next;
    });
  };

  const handleShowAllActivities = () => {
    setHiddenActivities([]);
    storageService.saveHiddenActivities([]);
  };

  const syncFromStorage = useCallback(() => {
    setPlayers(storageService.getAllPlayers());
    setRanking(storageService.getRanking());
    setCurrentPlayer(storageService.getSessionPlayer());
    const nextHidden = storageService.getHiddenActivities();
    setHiddenActivities(nextHidden);
  }, []);

  // Sincronização inicial + Realtime do Ranking Geral com Supabase
  useEffect(() => {
    let active = true;
    storageService.refreshFromCloud().then(() => {
      if (active) syncFromStorage();
    });
    const unsub = storageService.subscribePlayers(() => {
      if (active) syncFromStorage();
    });
    return () => {
      active = false;
      unsub();
    };
  }, [syncFromStorage]);

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  };

  const handleLogin = async ({ username, pin }) => {
    const res = await storageService.loginPlayer({ username, pin });
    if (res.ok) {
      syncFromStorage();
      setActiveTab('informatica');
      setActiveStage(null);
    }
    return res;
  };

  const handleRegister = async ({ username, pin, avatarId, classroom }) => {
    const res = await storageService.registerPlayer({ username, pin, avatarId, classroom });
    if (res.ok) {
      syncFromStorage();
      setActiveTab('informatica');
      setActiveStage(null);
    }
    return res;
  };

  const handleLogout = () => {
    storageService.setSessionPlayerId(null);
    setActiveStage(null);
    syncFromStorage();
  };

  const handleCompleteStage = (result) => {
    if (!currentPlayer) return null;
    if (result.worldId === 'relampago') {
      const outcome = storageService.addBonusXp(currentPlayer.id, result.xpEarned);
      syncFromStorage();
      return outcome;
    }
    const outcome = storageService.saveStageResult(currentPlayer.id, result);
    syncFromStorage();
    return outcome;
  };

  const handleSaveArenaXp = useCallback(
    (playerId, xpEarned) => {
      storageService.addBonusXp(playerId, xpEarned);
      syncFromStorage();
    },
    [syncFromStorage]
  );

  const handleSaveTypingResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveTypingResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSavePcBuildResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.savePcBuildResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSaveDetectiveResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveDetectiveResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSaveMouseResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveMouseAcademyResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSaveRobotResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveLogicRobotResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleMarkHardwareStudied = useCallback(
    (partId) => {
      if (!currentPlayer) return;
      storageService.markHardwareStudied(currentPlayer.id, partId, 15);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSaveShortcutsResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveShortcutsResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSaveKidsResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveKidsResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSaveSystemLabResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveSystemLabResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSaveWordLabResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveWordLabResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSavePaintResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.savePaintResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  const handleSaveInterdisciplinaryResult = useCallback(
    (result) => {
      if (!currentPlayer) return;
      storageService.saveInterdisciplinaryResult(currentPlayer.id, result);
      syncFromStorage();
    },
    [currentPlayer, syncFromStorage]
  );

  // Ações do Modo Professor
  const handleResetPlayerProgress = async (playerId) => {
    await storageService.resetPlayerProgress(playerId);
    syncFromStorage();
  };

  const handleDeletePlayer = async (playerId) => {
    await storageService.deletePlayer(playerId);
    if (currentPlayer?.id === playerId) {
      setActiveStage(null);
    }
    syncFromStorage();
  };

  const handleUpdatePlayerPin = async (playerId, newPin) => {
    await storageService.updatePlayerPin(playerId, newPin);
    syncFromStorage();
  };

  const handleRemoveDemoPlayers = async () => {
    await storageService.removeDemoPlayers();
    syncFromStorage();
  };

  const handleResetAllData = async ({ withDemo }) => {
    await storageService.resetAllData({ withDemo });
    setActiveStage(null);
    syncFromStorage();
  };

  const handleExportCSV = () => {
    const csv = '\uFEFF' + storageService.exportClassReportCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saber64-relatorio-turma-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const selectedWorld = getWorldById(
    activeTab === 'ranking' ||
      activeTab === 'arena' ||
      activeTab === 'digitacao' ||
      activeTab === 'montepc' ||
      activeTab === 'hardware' ||
      activeTab === 'detetive' ||
      activeTab === 'mouse' ||
      activeTab === 'robologico' ||
      activeTab === 'atalhos' ||
      activeTab === 'sistema'
      ? 'informatica'
      : activeTab
  );

  return (
    <div className="n64-backdrop">
      {/* Grade 3D retrô animada no horizonte */}
      <div className="n64-grid-floor" aria-hidden="true" />

      {kidsModeOpen ? (
        <Suspense fallback={<CartridgeLoadingFallback />}>
          <KidsZoneView
            currentPlayer={currentPlayer}
            onSaveKidsResult={handleSaveKidsResult}
            onExit={() => setKidsModeOpen(false)}
          />
        </Suspense>
      ) : !currentPlayer ? (
        guestArenaOpen ? (
          <div className="min-h-screen py-4">
            <Suspense fallback={<CartridgeLoadingFallback />}>
              <LiveArenaContainer
                currentPlayer={null}
                initialPin={initialArenaPin}
                onSaveArenaXp={handleSaveArenaXp}
                onExitArena={() => setGuestArenaOpen(false)}
              />
            </Suspense>
          </div>
        ) : (
          <AuthScreen
            players={visiblePlayers}
            onLogin={handleLogin}
            onRegister={handleRegister}
            muted={muted}
            onToggleMute={handleToggleMute}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenTeacherMode={() => setTeacherOpen(true)}
            onOpenLiveArena={() => setGuestArenaOpen(true)}
            onOpenKidsMode={() => setKidsModeOpen(true)}
          />
        )
      ) : (
        <div className="min-h-screen flex flex-col">
          {/* HUD Superior Fixo */}
          <TopHUD
            player={currentPlayer}
            muted={muted}
            onToggleMute={handleToggleMute}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenTechCard={() => setTechCardOpen(true)}
            onOpenKidsMode={() => setKidsModeOpen(true)}
            onLogout={handleLogout}
            onOpenTeacherMode={() => setTeacherOpen(true)}
            onGoHome={() => {
              setActiveStage(null);
              setActiveTab('informatica');
            }}
          />

          {/* Navegação Principal "Seleção de Mundos" (oculta durante uma partida ativa para foco total) */}
          {!activeStage && (
            <WorldNav
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setActiveTab(tab);
                setActiveStage(null);
              }}
              onStartLightning={() => setActiveStage({ worldId: 'relampago', stageNumber: 1 })}
              playerProgress={currentPlayer.progress}
              hiddenActivities={hiddenActivities}
            />
          )}

          {/* Conteúdo Principal */}
          <main className="flex-1">
            <Suspense fallback={<CartridgeLoadingFallback />}>
              {activeStage ? (
              <StageGameEngine
                key={`${activeStage.worldId}-${activeStage.stageNumber}`}
                world={
                  activeStage.worldId === 'relampago'
                    ? LIGHTNING_WORLD_META
                    : getWorldById(activeStage.worldId)
                }
                stageNumber={activeStage.stageNumber}
                ranking={visibleRanking}
                currentPlayerId={currentPlayer.id}
                onCompleteStage={handleCompleteStage}
                onExitToMap={() => setActiveStage(null)}
                onNextStage={(nextNum) =>
                  setActiveStage({ worldId: activeStage.worldId, stageNumber: nextNum })
                }
                onOpenRanking={() => {
                  setActiveStage(null);
                  setActiveTab('ranking');
                }}
              />
            ) : activeTab === 'sistema' ? (
              <OSBrowserLabView
                currentPlayer={currentPlayer}
                onSaveSystemLabResult={handleSaveSystemLabResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'atalhos' ? (
              <ShortcutsLabView
                currentPlayer={currentPlayer}
                onSaveShortcutsResult={handleSaveShortcutsResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'hardware' ? (
              <HardwareGuideView
                currentPlayer={currentPlayer}
                onMarkHardwareStudied={handleMarkHardwareStudied}
                onGoToBuildPc={() => setActiveTab('montepc')}
                onOpenTechCard={() => setTechCardOpen(true)}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'robologico' ? (
              <LogicRobotView
                currentPlayer={currentPlayer}
                onSaveRobotResult={handleSaveRobotResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'mouse' ? (
              <MouseAcademyView
                currentPlayer={currentPlayer}
                onSaveMouseResult={handleSaveMouseResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'detetive' ? (
              <ScamDetectiveView
                currentPlayer={currentPlayer}
                onSaveDetectiveResult={handleSaveDetectiveResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'montepc' ? (
              <BuildPCGameView
                currentPlayer={currentPlayer}
                onSavePcBuildResult={handleSavePcBuildResult}
                onOpenTechCard={() => setTechCardOpen(true)}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'digitacao' ? (
              <TypingGameView
                currentPlayer={currentPlayer}
                onSaveTypingResult={handleSaveTypingResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'wordlab' ? (
              <WordLabView
                currentPlayer={currentPlayer}
                onSaveWordLabResult={handleSaveWordLabResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'paint' ? (
              <PaintStudioView
                currentPlayer={currentPlayer}
                onSavePaintResult={handleSavePaintResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'interdisciplinar' ? (
              <InterdisciplinaryLabView
                currentPlayer={currentPlayer}
                onSaveInterdisciplinaryResult={handleSaveInterdisciplinaryResult}
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'arena' ? (
              <LiveArenaContainer
                currentPlayer={currentPlayer}
                initialPin={initialArenaPin}
                onSaveArenaXp={handleSaveArenaXp}
                onExitArena={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'ranking' ? (
              <RankingView
                ranking={visibleRanking}
                currentPlayerId={currentPlayer.id}
                onOpenRankingTV={() => setRankingTvOpen(true)}
              />
            ) : (
              <WorldMapView
                key={selectedWorld.id}
                world={selectedWorld}
                worldProgress={currentPlayer.progress?.[selectedWorld.id] || {}}
                ranking={visibleRanking}
                currentPlayer={currentPlayer}
                currentPlayerId={currentPlayer.id}
                onStartStage={(worldId, stageNumber) =>
                  setActiveStage({ worldId, stageNumber })
                }
                onOpenRanking={() => setActiveTab('ranking')}
              />
            )}
            </Suspense>
          </main>
        </div>
      )}

      {/* Telão do Ranking Ao Vivo (Projetor da Sala) */}
      {rankingTvOpen && (
        <LiveRankingTV ranking={visibleRanking} onClose={() => setRankingTvOpen(false)} />
      )}

      {/* Modal Carteirinha de Técnico 64 (Lazy) */}
      {techCardOpen && currentPlayer && (
        <Suspense fallback={null}>
          <TechnicianCardModal
            isOpen={techCardOpen}
            onClose={() => setTechCardOpen(false)}
            player={currentPlayer}
          />
        </Suspense>
      )}

      {/* Modal Modo Professor */}
      <TeacherModeModal
        isOpen={teacherOpen}
        onClose={() => setTeacherOpen(false)}
        ranking={ranking}
        hideDemoProfiles={hideDemoProfiles}
        onToggleHideDemo={handleToggleHideDemo}
        hiddenActivities={hiddenActivities}
        onToggleActivity={handleToggleActivity}
        onShowAllActivities={handleShowAllActivities}
        onResetPlayerProgress={handleResetPlayerProgress}
        onDeletePlayer={handleDeletePlayer}
        onUpdatePlayerPin={handleUpdatePlayerPin}
        onRemoveDemoPlayers={handleRemoveDemoPlayers}
        onResetAllData={handleResetAllData}
        onExportCSV={handleExportCSV}
      />
    </div>
  );
}
