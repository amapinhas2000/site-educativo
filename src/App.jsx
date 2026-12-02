import React, { useState, useCallback } from 'react';
import { storageService } from './services/storageService';
import { getWorldById } from './data';
import { soundEngine } from './utils/soundEngine';
import { AuthScreen } from './components/AuthScreen';
import { TopHUD } from './components/TopHUD';
import { WorldNav } from './components/WorldNav';
import { WorldMapView } from './components/WorldMapView';
import { StageGameEngine } from './components/StageGameEngine';
import { RankingView } from './components/RankingView';
import { TeacherModeModal } from './components/TeacherModeModal';
import { LiveArenaContainer } from './components/live/LiveArenaContainer';

export default function App() {
  const [players, setPlayers] = useState(() => storageService.getAllPlayers());
  const [ranking, setRanking] = useState(() => storageService.getRanking());
  const [currentPlayer, setCurrentPlayer] = useState(() => storageService.getSessionPlayer());
  const [activeTab, setActiveTab] = useState('informatica'); // Destaque principal: Mundo dos Bytes
  const [activeStage, setActiveStage] = useState(null); // { worldId, stageNumber } | null
  const [guestArenaOpen, setGuestArenaOpen] = useState(false);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [teacherOpen, setTeacherOpen] = useState(false);

  const syncFromStorage = useCallback(() => {
    setPlayers(storageService.getAllPlayers());
    setRanking(storageService.getRanking());
    setCurrentPlayer(storageService.getSessionPlayer());
  }, []);

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  };

  const handleLogin = ({ username, pin }) => {
    const res = storageService.loginPlayer({ username, pin });
    if (res.ok) {
      syncFromStorage();
      setActiveTab('informatica');
      setActiveStage(null);
    }
    return res;
  };

  const handleRegister = ({ username, pin, avatarId }) => {
    const res = storageService.registerPlayer({ username, pin, avatarId });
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

  // Ações do Modo Professor
  const handleResetPlayerProgress = (playerId) => {
    storageService.resetPlayerProgress(playerId);
    syncFromStorage();
  };

  const handleDeletePlayer = (playerId) => {
    storageService.deletePlayer(playerId);
    if (currentPlayer?.id === playerId) {
      setActiveStage(null);
    }
    syncFromStorage();
  };

  const handleUpdatePlayerPin = (playerId, newPin) => {
    storageService.updatePlayerPin(playerId, newPin);
    syncFromStorage();
  };

  const handleRemoveDemoPlayers = () => {
    storageService.removeDemoPlayers();
    syncFromStorage();
  };

  const handleResetAllData = ({ withDemo }) => {
    storageService.resetAllData({ withDemo });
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
    activeTab === 'ranking' || activeTab === 'arena' ? 'informatica' : activeTab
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
              onSaveArenaXp={handleSaveArenaXp}
              onExitArena={() => setGuestArenaOpen(false)}
            />
          </div>
        ) : (
          <AuthScreen
            players={players}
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
              playerProgress={currentPlayer.progress}
            />
          )}

          {/* Conteúdo Principal */}
          <main className="flex-1">
            {activeStage ? (
              <StageGameEngine
                key={`${activeStage.worldId}-${activeStage.stageNumber}`}
                world={getWorldById(activeStage.worldId)}
                stageNumber={activeStage.stageNumber}
                onCompleteStage={handleCompleteStage}
                onExitToMap={() => setActiveStage(null)}
                onNextStage={(nextNum) =>
                  setActiveStage({ worldId: activeStage.worldId, stageNumber: nextNum })
                }
              />
            ) : activeTab === 'arena' ? (
              <LiveArenaContainer
                currentPlayer={currentPlayer}
                onSaveArenaXp={handleSaveArenaXp}
                onExitArena={() => setActiveTab('informatica')}
              />
            ) : activeTab === 'ranking' ? (
              <RankingView ranking={ranking} currentPlayerId={currentPlayer.id} />
            ) : (
              <WorldMapView
                world={selectedWorld}
                worldProgress={currentPlayer.progress?.[selectedWorld.id] || {}}
                onStartStage={(worldId, stageNumber) =>
                  setActiveStage({ worldId, stageNumber })
                }
              />
            )}
          </main>
        </div>
      )}

      {/* Modal Modo Professor */}
      <TeacherModeModal
        isOpen={teacherOpen}
        onClose={() => setTeacherOpen(false)}
        ranking={ranking}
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
