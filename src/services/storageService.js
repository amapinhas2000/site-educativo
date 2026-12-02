/**
 * Camada de Persistência Modular do Saber64
 * -----------------------------------------
 * Estruturada no padrão Repository para permitir trocar facilmente `LocalStorageAdapter`
 * por `FirebaseAdapter` ou `SupabaseAdapter` no futuro sem alterar a UI.
 */

import { computePlayerStats } from '../utils/levelSystem';

const STORAGE_KEYS = {
  PLAYERS: 'saber64_v1_players',
  SESSION_PLAYER_ID: 'saber64_v1_session_player_id',
  INITIALIZED: 'saber64_v1_initialized',
};

function createDemoPlayers() {
  return [
    {
      id: 'demo-anapixel',
      username: 'AnaPixel',
      pin: '1234',
      avatarId: 'astronauta',
      xp: 560,
      isDemo: true,
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      progress: {
        informatica: {
          1: { completed: true, stars: 3, bestScore: 100 },
          2: { completed: true, stars: 2, bestScore: 83 },
        },
        geografia: {
          1: { completed: true, stars: 3, bestScore: 100 },
        },
        matematica: {
          1: { completed: true, stars: 2, bestScore: 80 },
        },
      },
    },
    {
      id: 'demo-lucasbyte',
      username: 'LucasByte',
      pin: '1234',
      avatarId: 'robo',
      xp: 390,
      isDemo: true,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      progress: {
        informatica: {
          1: { completed: true, stars: 3, bestScore: 100 },
        },
        ciencias: {
          1: { completed: true, stars: 2, bestScore: 83 },
        },
        portugues: {
          1: { completed: true, stars: 2, bestScore: 83 },
        },
      },
    },
    {
      id: 'demo-biastar',
      username: 'BiaStar',
      pin: '1234',
      avatarId: 'explorador',
      xp: 215,
      isDemo: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      progress: {
        informatica: {
          1: { completed: true, stars: 2, bestScore: 83 },
        },
        geografia: {
          1: { completed: true, stars: 2, bestScore: 80 },
        },
      },
    },
  ];
}

class LocalStorageAdapter {
  _ensureSeeded() {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!initialized) {
      localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(createDemoPlayers()));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    }
  }

  _readPlayers() {
    this._ensureSeeded();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PLAYERS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  _writePlayers(players) {
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }

  getAllPlayers() {
    return this._readPlayers();
  }

  getRanking() {
    const players = this._readPlayers().map((player) => {
      const stats = computePlayerStats(player);
      return {
        ...player,
        totalStars: stats.totalStars,
        completedStages: stats.completedStages,
        levelInfo: stats.levelInfo,
      };
    });

    return players.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (b.totalStars !== a.totalStars) return b.totalStars - a.totalStars;
      return a.username.localeCompare(b.username, 'pt-BR');
    });
  }

  getPlayerById(id) {
    if (!id) return null;
    return this._readPlayers().find((p) => p.id === id) || null;
  }

  getSessionPlayer() {
    const id = localStorage.getItem(STORAGE_KEYS.SESSION_PLAYER_ID);
    return this.getPlayerById(id);
  }

  setSessionPlayerId(id) {
    if (!id) {
      localStorage.removeItem(STORAGE_KEYS.SESSION_PLAYER_ID);
    } else {
      localStorage.setItem(STORAGE_KEYS.SESSION_PLAYER_ID, id);
    }
  }

  registerPlayer({ username, pin, avatarId }) {
    const cleanName = username.trim();
    if (cleanName.length < 2 || cleanName.length > 18) {
      return { ok: false, error: 'O nome deve ter entre 2 e 18 caracteres.' };
    }
    if (!/^\d{4}$/.test(pin)) {
      return { ok: false, error: 'O PIN precisa ter exatamente 4 números.' };
    }

    const players = this._readPlayers();
    const exists = players.some(
      (p) => p.username.toLowerCase() === cleanName.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'Esse nome de jogador já existe! Escolha outro ou faça login.' };
    }

    const newPlayer = {
      id: `player-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      username: cleanName,
      pin,
      avatarId: avatarId || 'robo',
      xp: 0,
      isDemo: false,
      createdAt: new Date().toISOString(),
      progress: {},
    };

    players.push(newPlayer);
    this._writePlayers(players);
    this.setSessionPlayerId(newPlayer.id);

    return { ok: true, player: newPlayer };
  }

  loginPlayer({ username, pin }) {
    const cleanName = username.trim();
    const players = this._readPlayers();
    const found = players.find(
      (p) => p.username.toLowerCase() === cleanName.toLowerCase()
    );

    if (!found) {
      return { ok: false, error: 'Jogador não encontrado. Confira o nome ou crie uma conta.' };
    }
    if (found.pin !== pin) {
      return { ok: false, error: 'PIN incorreto! Tente novamente.' };
    }

    this.setSessionPlayerId(found.id);
    return { ok: true, player: found };
  }

  saveStageResult(playerId, { worldId, stageNumber, stars, xpEarned, percent, passed }) {
    const players = this._readPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const worldProgress = { ...(progress[worldId] || {}) };
    const prevStage = worldProgress[stageNumber] || { completed: false, stars: 0, bestScore: 0 };

    worldProgress[stageNumber] = {
      completed: prevStage.completed || passed,
      stars: Math.max(prevStage.stars || 0, passed ? stars : 0),
      bestScore: Math.max(prevStage.bestScore || 0, percent || 0),
    };

    progress[worldId] = worldProgress;
    player.progress = progress;

    players[idx] = player;
    this._writePlayers(players);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  addBonusXp(playerId, xpEarned) {
    if (!playerId || !xpEarned || xpEarned <= 0) return null;
    const players = this._readPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.round(xpEarned);
    players[idx] = player;
    this._writePlayers(players);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  resetPlayerProgress(playerId) {
    const players = this._readPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return false;
    players[idx] = {
      ...players[idx],
      xp: 0,
      progress: {},
    };
    this._writePlayers(players);
    return true;
  }

  updatePlayerPin(playerId, newPin) {
    if (!/^\d{4}$/.test(newPin)) return false;
    const players = this._readPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return false;
    players[idx] = { ...players[idx], pin: newPin };
    this._writePlayers(players);
    return true;
  }

  deletePlayer(playerId) {
    const players = this._readPlayers().filter((p) => p.id !== playerId);
    this._writePlayers(players);
    if (localStorage.getItem(STORAGE_KEYS.SESSION_PLAYER_ID) === playerId) {
      this.setSessionPlayerId(null);
    }
    return true;
  }

  removeDemoPlayers() {
    const players = this._readPlayers().filter((p) => !p.isDemo);
    this._writePlayers(players);
    const currentId = localStorage.getItem(STORAGE_KEYS.SESSION_PLAYER_ID);
    if (currentId && !players.some((p) => p.id === currentId)) {
      this.setSessionPlayerId(null);
    }
    return true;
  }

  resetAllData({ withDemo = false } = {}) {
    const nextPlayers = withDemo ? createDemoPlayers() : [];
    this._writePlayers(nextPlayers);
    this.setSessionPlayerId(null);
    return true;
  }

  exportClassReportCSV() {
    const ranking = this.getRanking();
    const header = ['Posicao', 'Jogador', 'Nivel', 'Titulo', 'XP Total', 'Estrelas', 'Fases Concluidas'];
    const rows = ranking.map((p, index) => [
      index + 1,
      `"${p.username.replace(/"/g, '""')}"`,
      p.levelInfo.level,
      `"${p.levelInfo.title}"`,
      p.xp,
      p.totalStars,
      p.completedStages,
    ]);
    return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}

export const storageService = new LocalStorageAdapter();
