/**
 * Camada de Persistência Modular do Saber64
 * -----------------------------------------
 * Usa Supabase (`saber64_players`) quando configurado + cache local em `localStorage`
 * para resposta imediata e fallback automático caso as tabelas ainda não estejam criadas.
 */

import { computePlayerStats } from '../utils/levelSystem';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const STORAGE_KEYS = {
  PLAYERS: 'saber64_v1_players',
  SESSION_PLAYER_ID: 'saber64_v1_session_player_id',
  INITIALIZED: 'saber64_v1_initialized',
  HIDDEN_ACTIVITIES: 'saber64_hidden_activities',
};

const CONFIG_ROW_ID = '__saber64_config__';

function isConfigRow(row) {
  return Boolean(row && (row.id === CONFIG_ROW_ID || row.username === CONFIG_ROW_ID));
}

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

function rowToPlayer(row) {
  const rawProgress = row.progress || {};
  const fallbackClass = rawProgress._classroom;
  const cleanProgress = { ...rawProgress };
  delete cleanProgress._classroom;

  return {
    id: row.id,
    username: row.username,
    pin: row.pin,
    avatarId: row.avatar_id || 'robo',
    classroom: row.classroom || fallbackClass || 'Geral',
    xp: row.xp || 0,
    isDemo: Boolean(row.is_demo),
    progress: cleanProgress,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function playerToRow(p, includeClassroomCol = true) {
  const classroom = p.classroom || 'Geral';
  const progressWithMeta = {
    ...(p.progress || {}),
    _classroom: classroom,
  };

  const row = {
    id: p.id,
    username: p.username,
    pin: p.pin,
    avatar_id: p.avatarId || 'robo',
    xp: p.xp || 0,
    is_demo: Boolean(p.isDemo),
    progress: progressWithMeta,
    created_at: p.createdAt || new Date().toISOString(),
  };

  if (includeClassroomCol) {
    row.classroom = classroom;
  }
  return row;
}

class HybridStorageService {
  constructor() {
    this.cloudReady = isSupabaseConfigured;
    this.hasClassroomColumn = true;
  }

  _ensureLocalSeeded() {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!initialized) {
      localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(createDemoPlayers()));
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    }
  }

  _readLocalPlayers() {
    this._ensureLocalSeeded();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PLAYERS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((p) => !isConfigRow(p)) : [];
    } catch {
      return [];
    }
  }

  _writeLocalPlayers(players) {
    const clean = (players || []).filter((p) => !isConfigRow(p));
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(clean));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  }

  getHiddenActivities() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.HIDDEN_ACTIVITIES) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async saveHiddenActivities(hiddenList = []) {
    const cleanList = Array.isArray(hiddenList)
      ? Array.from(new Set(hiddenList.filter((id) => typeof id === 'string' && id.trim())))
      : [];

    try {
      localStorage.setItem(STORAGE_KEYS.HIDDEN_ACTIVITIES, JSON.stringify(cleanList));
    } catch {
      // ignore
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const configRow = {
          id: CONFIG_ROW_ID,
          username: CONFIG_ROW_ID,
          pin: '0000',
          avatar_id: 'robo',
          xp: 0,
          is_demo: false,
          progress: {
            hiddenActivities: cleanList,
            updatedAt: new Date().toISOString(),
          },
          created_at: new Date().toISOString(),
        };
        if (this.hasClassroomColumn) {
          configRow.classroom = '_config';
        }
        const { error } = await supabase.from('saber64_players').upsert(configRow);
        if (error && (error.code === 'PGRST204' || String(error.message).includes('classroom'))) {
          this.hasClassroomColumn = false;
          delete configRow.classroom;
          await supabase.from('saber64_players').upsert(configRow);
        }
      } catch {
        // fallback offline já salvo no localStorage
      }
    }

    return cleanList;
  }

  /** Sincroniza jogadores e configuração global da nuvem (Supabase) para o cache local */
  async refreshFromCloud() {
    if (!isSupabaseConfigured || !supabase) {
      return this._readLocalPlayers();
    }

    try {
      const { data, error } = await supabase
        .from('saber64_players')
        .select('*')
        .order('xp', { ascending: false });

      if (error) {
        this.cloudReady = false;
        return this._readLocalPlayers();
      }

      this.cloudReady = true;

      const allRows = data || [];
      const configRow = allRows.find((r) => isConfigRow(r));
      if (configRow && Array.isArray(configRow.progress?.hiddenActivities)) {
        try {
          localStorage.setItem(
            STORAGE_KEYS.HIDDEN_ACTIVITIES,
            JSON.stringify(configRow.progress.hiddenActivities)
          );
        } catch {
          // ignore
        }
      }

      const players = allRows.filter((r) => !isConfigRow(r)).map(rowToPlayer);
      this._writeLocalPlayers(players);
      return players;
    } catch {
      this.cloudReady = false;
      return this._readLocalPlayers();
    }
  }

  /** Assina atualizações em tempo real do Ranking Geral no Supabase */
  subscribePlayers(onChange) {
    if (!isSupabaseConfigured || !supabase) return () => {};

    const channel = supabase
      .channel('saber64_players_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'saber64_players' },
        async () => {
          await this.refreshFromCloud();
          onChange();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  getAllPlayers() {
    return this._readLocalPlayers();
  }

  getRanking() {
    const players = this._readLocalPlayers().map((player) => {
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
    return this._readLocalPlayers().find((p) => p.id === id) || null;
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

  async _upsertCloudRows(playersList) {
    if (!isSupabaseConfigured || !supabase || !playersList.length) return;
    try {
      const { error } = await supabase
        .from('saber64_players')
        .upsert(playersList.map((p) => playerToRow(p, this.hasClassroomColumn)));

      // Auto-recuperação caso a coluna `classroom` ainda não exista na tabela
      if (error && (error.code === 'PGRST204' || String(error.message).includes('classroom'))) {
        this.hasClassroomColumn = false;
        await supabase
          .from('saber64_players')
          .upsert(playersList.map((p) => playerToRow(p, false)));
      }
    } catch {
      // ignora em caso de erro de rede temporário
    }
  }

  async _upsertCloudPlayer(player) {
    return this._upsertCloudRows([player]);
  }

  async registerPlayer({ username, pin, avatarId, classroom = 'Geral' }) {
    const cleanName = username.trim();
    if (cleanName.length < 2 || cleanName.length > 18) {
      return { ok: false, error: 'O nome deve ter entre 2 e 18 caracteres.' };
    }
    if (!/^\d{4}$/.test(pin)) {
      return { ok: false, error: 'O PIN precisa ter exatamente 4 números.' };
    }

    const players = await this.refreshFromCloud();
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
      classroom: (classroom || 'Geral').trim() || 'Geral',
      xp: 0,
      isDemo: false,
      createdAt: new Date().toISOString(),
      progress: {},
    };

    const next = [...players, newPlayer];
    this._writeLocalPlayers(next);
    this.setSessionPlayerId(newPlayer.id);
    await this._upsertCloudPlayer(newPlayer);

    return { ok: true, player: newPlayer };
  }

  async loginPlayer({ username, pin }) {
    const cleanName = username.trim();
    const players = await this.refreshFromCloud();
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
    const players = this._readLocalPlayers();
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
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  addBonusXp(playerId, xpEarned) {
    if (!playerId || !xpEarned || xpEarned <= 0) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.round(xpEarned);
    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  saveTypingResult(playerId, { levelId, wpm = 0, accuracy = 0, score = 0, stars = 0, xpEarned = 0, passed = false }) {
    if (!playerId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const typingMap = { ...(progress.digitacao || {}) };
    const prevLvl = typingMap[levelId] || { completed: false, stars: 0, bestWpm: 0, bestAccuracy: 0, bestScore: 0 };

    typingMap[levelId] = {
      completed: prevLvl.completed || passed,
      stars: Math.max(prevLvl.stars || 0, stars || 0),
      bestWpm: Math.max(prevLvl.bestWpm || 0, wpm || 0),
      bestAccuracy: Math.max(prevLvl.bestAccuracy || 0, accuracy || 0),
      bestScore: Math.max(prevLvl.bestScore || 0, score || 0),
    };

    if (levelId !== 'dojo') {
      typingMap.bestWpm = Math.max(typingMap.bestWpm || 0, wpm || 0);
    }

    progress.digitacao = typingMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  savePcBuildResult(playerId, { levelId, accuracy = 0, elapsedSec = 0, stars = 0, xpEarned = 0, passed = false }) {
    if (!playerId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const pcMap = { ...(progress.montepc || {}) };
    const prevLvl = pcMap[levelId] || { completed: false, stars: 0, bestAccuracy: 0, bestTime: 0 };

    const bestTime =
      passed && elapsedSec > 0
        ? prevLvl.bestTime > 0
          ? Math.min(prevLvl.bestTime, elapsedSec)
          : elapsedSec
        : prevLvl.bestTime || 0;

    pcMap[levelId] = {
      completed: prevLvl.completed || passed,
      stars: Math.max(prevLvl.stars || 0, stars || 0),
      bestAccuracy: Math.max(prevLvl.bestAccuracy || 0, accuracy || 0),
      bestTime,
    };

    progress.montepc = pcMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  saveDetectiveResult(
    playerId,
    { levelId, score = 0, accuracy = 0, maxStreak = 0, stars = 0, xpEarned = 0, passed = false }
  ) {
    if (!playerId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const detMap = { ...(progress.detetive || {}) };
    const prevLvl = detMap[levelId] || {
      completed: false,
      stars: 0,
      bestScore: 0,
      bestAccuracy: 0,
      bestStreak: 0,
    };

    detMap[levelId] = {
      completed: prevLvl.completed || passed,
      stars: Math.max(prevLvl.stars || 0, stars || 0),
      bestScore: Math.max(prevLvl.bestScore || 0, score || 0),
      bestAccuracy: Math.max(prevLvl.bestAccuracy || 0, accuracy || 0),
      bestStreak: Math.max(prevLvl.bestStreak || 0, maxStreak || 0),
    };

    progress.detetive = detMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  saveMouseAcademyResult(
    playerId,
    { stageId, accuracy = 0, elapsedSec = 0, stars = 0, xpEarned = 0, passed = false }
  ) {
    if (!playerId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const mouseMap = { ...(progress.mouse || {}) };
    const prevStage = mouseMap[stageId] || {
      completed: false,
      stars: 0,
      bestAccuracy: 0,
      bestTime: 0,
    };

    const bestTime =
      passed && elapsedSec > 0
        ? prevStage.bestTime > 0
          ? Math.min(prevStage.bestTime, elapsedSec)
          : elapsedSec
        : prevStage.bestTime || 0;

    mouseMap[stageId] = {
      completed: prevStage.completed || passed,
      stars: Math.max(prevStage.stars || 0, stars || 0),
      bestAccuracy: Math.max(prevStage.bestAccuracy || 0, accuracy || 0),
      bestTime,
    };

    progress.mouse = mouseMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  saveLogicRobotResult(
    playerId,
    { levelId, blocksUsed = 0, stars = 0, xpEarned = 0, passed = false }
  ) {
    if (!playerId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const robotMap = { ...(progress.robologico || {}) };
    const prevLvl = robotMap[levelId] || {
      completed: false,
      stars: 0,
      bestBlocks: 0,
    };

    const bestBlocks =
      passed && blocksUsed > 0
        ? prevLvl.bestBlocks > 0
          ? Math.min(prevLvl.bestBlocks, blocksUsed)
          : blocksUsed
        : prevLvl.bestBlocks || 0;

    robotMap[levelId] = {
      completed: prevLvl.completed || passed,
      stars: Math.max(prevLvl.stars || 0, stars || 0),
      bestBlocks,
    };

    progress.robologico = robotMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  markHardwareStudied(playerId, partId, xpReward = 15) {
    if (!playerId || !partId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const progress = { ...(player.progress || {}) };
    const hwMap = { ...(progress.hardware || {}) };

    // Garante que o XP só é concedido uma vez por peça
    if (hwMap[partId]) {
      return {
        player,
        previousXp: player.xp || 0,
        newXp: player.xp || 0,
        alreadyStudied: true,
      };
    }

    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpReward));
    hwMap[partId] = { studied: true, studiedAt: new Date().toISOString() };

    progress.hardware = hwMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
      alreadyStudied: false,
    };
  }

  saveShortcutsResult(
    playerId,
    { levelId, score = 0, accuracy = 0, maxCombo = 0, stars = 0, xpEarned = 0, passed = false }
  ) {
    if (!playerId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const atalhosMap = { ...(progress.atalhos || {}) };
    const prevLvl = atalhosMap[levelId] || {
      completed: false,
      stars: 0,
      bestScore: 0,
      bestAccuracy: 0,
      bestCombo: 0,
    };

    atalhosMap[levelId] = {
      completed: prevLvl.completed || passed,
      stars: Math.max(prevLvl.stars || 0, stars || 0),
      bestScore: Math.max(prevLvl.bestScore || 0, score || 0),
      bestAccuracy: Math.max(prevLvl.bestAccuracy || 0, accuracy || 0),
      bestCombo: Math.max(prevLvl.bestCombo || 0, maxCombo || 0),
    };

    progress.atalhos = atalhosMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  saveKidsResult(playerId, { activityId, stars = 3, xpEarned = 20 }) {
    if (!playerId || !activityId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const kidsMap = { ...(progress.kids || {}) };
    const prevAct = kidsMap[activityId] || { completed: false, stars: 0, plays: 0 };

    kidsMap[activityId] = {
      completed: true,
      stars: Math.max(prevAct.stars || 0, stars || 3),
      plays: (prevAct.plays || 0) + 1,
    };

    progress.kids = kidsMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  saveSystemLabResult(playerId, { moduleId, stars = 3, xpEarned = 120, passed = true }) {
    if (!playerId || !moduleId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const sysMap = { ...(progress.sistema || {}) };
    const prevMod = sysMap[moduleId] || { completed: false, stars: 0 };

    sysMap[moduleId] = {
      completed: prevMod.completed || passed,
      stars: Math.max(prevMod.stars || 0, stars || 0),
    };

    progress.sistema = sysMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  async resetPlayerProgress(playerId) {
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return false;
    const updated = { ...players[idx], xp: 0, progress: {} };
    players[idx] = updated;
    this._writeLocalPlayers(players);
    await this._upsertCloudPlayer(updated);
    return true;
  }

  async updatePlayerPin(playerId, newPin) {
    if (!/^\d{4}$/.test(newPin)) return false;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return false;
    const updated = { ...players[idx], pin: newPin };
    players[idx] = updated;
    this._writeLocalPlayers(players);
    await this._upsertCloudPlayer(updated);
    return true;
  }

  async deletePlayer(playerId) {
    const players = this._readLocalPlayers().filter((p) => p.id !== playerId);
    this._writeLocalPlayers(players);
    if (localStorage.getItem(STORAGE_KEYS.SESSION_PLAYER_ID) === playerId) {
      this.setSessionPlayerId(null);
    }
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('saber64_players').delete().eq('id', playerId);
      } catch {
        // ignore
      }
    }
    return true;
  }

  async removeDemoPlayers() {
    const players = this._readLocalPlayers().filter((p) => !p.isDemo);
    this._writeLocalPlayers(players);
    const currentId = localStorage.getItem(STORAGE_KEYS.SESSION_PLAYER_ID);
    if (currentId && !players.some((p) => p.id === currentId)) {
      this.setSessionPlayerId(null);
    }
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('saber64_players').delete().eq('is_demo', true);
      } catch {
        // ignore
      }
    }
    return true;
  }

  async resetAllData({ withDemo = false } = {}) {
    const nextPlayers = withDemo ? createDemoPlayers() : [];
    this._writeLocalPlayers(nextPlayers);
    this.setSessionPlayerId(null);
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('saber64_players').delete().neq('id', CONFIG_ROW_ID);
        if (withDemo) {
          await this._upsertCloudRows(nextPlayers);
        }
      } catch {
        // ignore
      }
    }
    return true;
  }

  saveWordLabResult(
    playerId,
    { levelId, stars = 0, xpEarned = 0, passed = false }
  ) {
    if (!playerId || !levelId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const wordMap = { ...(progress.wordlab || {}) };
    const prevLvl = wordMap[levelId] || { completed: false, stars: 0 };

    wordMap[levelId] = {
      completed: prevLvl.completed || passed,
      stars: Math.max(prevLvl.stars || 0, stars || 0),
    };

    progress.wordlab = wordMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  savePaintResult(
    playerId,
    { challengeId, stars = 0, xpEarned = 0, passed = false }
  ) {
    if (!playerId || !challengeId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const paintMap = { ...(progress.paint || {}) };
    const prevCh = paintMap[challengeId] || { completed: false, stars: 0 };

    paintMap[challengeId] = {
      completed: prevCh.completed || passed,
      stars: Math.max(prevCh.stars || 0, stars || 0),
    };

    progress.paint = paintMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  saveInterdisciplinaryResult(
    playerId,
    { trackId, stars = 0, xpEarned = 0, passed = false }
  ) {
    if (!playerId || !trackId) return null;
    const players = this._readLocalPlayers();
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1) return null;

    const player = { ...players[idx] };
    const previousXp = player.xp || 0;
    player.xp = previousXp + Math.max(0, Math.round(xpEarned));

    const progress = { ...(player.progress || {}) };
    const interMap = { ...(progress.interdisciplinar || {}) };
    const prevTrk = interMap[trackId] || { completed: false, stars: 0 };

    interMap[trackId] = {
      completed: prevTrk.completed || passed,
      stars: Math.max(prevTrk.stars || 0, stars || 0),
    };

    progress.interdisciplinar = interMap;
    player.progress = progress;

    players[idx] = player;
    this._writeLocalPlayers(players);
    this._upsertCloudPlayer(player);

    return {
      player,
      previousXp,
      newXp: player.xp,
    };
  }

  exportClassReportCSV() {
    const ranking = this.getRanking();
    const practicalDefs = [
      ['digitacao', 'Turbo Teclas'],
      ['montepc', 'Monte seu PC'],
      ['hardware', 'Conhecendo o PC'],
      ['detetive', 'Detetive de Golpes'],
      ['mouse', 'Academia do Mouse'],
      ['robologico', 'Robo Logico'],
      ['atalhos', 'Atalhos 64'],
      ['sistema', 'Windows & Web'],
      ['wordlab', 'Mini Word 64'],
      ['paint', 'Paint 64'],
      ['interdisciplinar', 'Missoes 3 em 1'],
    ];
    const header = [
      'Posicao',
      'Jogador',
      'Turma',
      'Nivel',
      'Titulo',
      'XP Total',
      'Estrelas Mundos',
      'Fases Mundos',
      'Melhor PPM',
      'Pecas Estudadas',
      'Jogos Praticos Jogados',
      'O Que Ainda Falta',
    ];
    const rows = ranking.map((p, index) => {
      const prog = p.progress || {};
      const played = [];
      const pending = [];
      practicalDefs.forEach(([key, label]) => {
        const val = prog[key];
        const hasActivity = val && typeof val === 'object' && Object.keys(val).length > 0;
        if (hasActivity) played.push(label);
        else pending.push(label);
      });
      const bestWpm = prog.digitacao?.bestWpm || 0;
      const hwCount = Object.keys(prog.hardware || {}).length;
      return [
        index + 1,
        `"${p.username.replace(/"/g, '""')}"`,
        `"${(p.classroom || 'Geral').replace(/"/g, '""')}"`,
        p.levelInfo.level,
        `"${p.levelInfo.title}"`,
        p.xp,
        p.totalStars,
        p.completedStages,
        bestWpm,
        `"${hwCount}/12"`,
        `"${played.join('; ') || 'Nenhum'}"`,
        `"${pending.join('; ') || 'Tudo feito!'}"`,
      ];
    });
    return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }
}

export const storageService = new HybridStorageService();
