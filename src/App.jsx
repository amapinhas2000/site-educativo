import React, { useState, useCallback, useEffect } from 'react';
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
import { LiveArenaContainer } from './components/live/LiveArenaContainer';
import { TypingGameView } from './components/typing/TypingGameView';
import { BuildPCGameView } from './components/pcbuilder/BuildPCGameView';
import { ScamDetectiveView } from './components/scamdetective/ScamDetectiveView';
import { MouseAcademyView } from './components/mouse/MouseAcademyView';
import { LogicRobotView } from './components/robot/LogicRobotView';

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
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [teacherOpen, setTeacherOpen] = useState(false);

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

  const syncFromStorage = useCallback(() => {
    setPlayers(storageService.getAllPlayers());
    setRanking(storageService.getRanking());
    setCurrentPlayer(storageService.getSessionPlayer());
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
      activeTab === 'detetive' ||
      activeTab === 'mouse' ||
      activeTab === 'robologico'
      ? 'informatica'
      : activeTab
  );

  return (
    <div className="n64-backdrop">
      {/* Grade 3D retrô animada no horizonte */}
      <div className="n64-grid-floor" aria-hidden="true" />

      {!currentPlayer ? (
        guestArenaOpen ? (
          <div className="min-h-screen py-4">
            <LiveArenaContainer
              currentPlayer={null}
              initialPin={initialArenaPin}
              onSaveArenaXp={handleSaveArenaXp}
              onExitArena={() => setGuestArenaOpen(false)}
            />
          </div>
        ) : (
          <AuthScreen
            players={visiblePlayers}
            onLogin={handleLogin}
            onRegister={handleRegister}
            muted={muted}
            onToggleMute={handleToggleMute}
            onOpenTeacherMode={() => setTeacherOpen(true)}
            onOpenLiveArena={() => setGuestArenaOpen(true)}
          />
        )
      ) : (
        <div className="min-h-screen flex flex-col">
          {/* HUD Superior Fixo */}
          <TopHUD
            player={currentPlayer}
            muted={muted}
            onToggleMute={handleToggleMute}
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
            />
          )}

          {/* Conteúdo Principal */}
          <main className="flex-1">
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
                onExit={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'digitacao' ? (
              <TypingGameView
                currentPlayer={currentPlayer}
                onSaveTypingResult={handleSaveTypingResult}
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
          </main>
        </div>
      )}

      {/* Telão do Ranking Ao Vivo (Projetor da Sala) */}
      {rankingTvOpen && (
        <LiveRankingTV ranking={visibleRanking} onClose={() => setRankingTvOpen(false)} />
      )}

      {/* Modal Modo Professor */}
      <TeacherModeModal
        isOpen={teacherOpen}
        onClose={() => setTeacherOpen(false)}
        ranking={ranking}
        hideDemoProfiles={hideDemoProfiles}
        onToggleHideDemo={handleToggleHideDemo}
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
