/**
 * Camada de Tempo Real da Arena Ao Vivo 64 (estilo Kahoot!)
 * ---------------------------------------------------------
 * Usa Supabase Postgres + Realtime (`saber64_live_rooms` + `saber64_live_participants`)
 * para funcionar entre computadores e celulares diferentes pela internet com ZERO conflito
 * de escrita simultânea. Se o Supabase não estiver pronto, cai automaticamente para o
 * adaptador local (BroadcastChannel + localStorage).
 */

import { WORLDS, getStageQuestions } from '../data';
import { AVATARS } from '../data/avatars';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const ROOMS_STORAGE_KEY = 'saber64_live_arena_rooms_v1';
const CHANNEL_NAME = 'saber64_live_arena_channel_v1';

const BOT_NAMES = [
  'MarioBit',
  'ZeldaPop',
  'Kong64',
  'KirbyStar',
  'FoxTurbo',
  'YoshiDev',
  'LuigiByte',
  'PeachPixel',
];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateRandomPin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const DIFFICULTY_STAGES = {
  facil: [1, 2],
  medio: [2, 3, 4],
  dificil: [4, 5],
};

export function buildQuestionPool({
  source = 'informatica',
  sources = null,
  difficulty = 'facil',
  count = 10,
  timePerQuestion = 20,
  customQuestions = [],
}) {
  const activeSources =
    Array.isArray(sources) && sources.length > 0
      ? sources
      : source === 'aleatorio'
      ? WORLDS.map((w) => w.id)
      : [source];

  const onlyCustom = activeSources.length === 1 && activeSources[0] === 'personalizado';
  const normalizedCustom = customQuestions.map((q, idx) => ({
    id: q.id || `custom-${idx + 1}`,
    prompt: q.prompt.trim(),
    options: q.options.map((o) => o.trim()),
    correctIndex: q.correctIndex,
    timeLimit: Number(q.timeLimit) || timePerQuestion,
    subjectLabel: '✏️ Personalizado',
    visual: null,
  }));

  if (onlyCustom) {
    return normalizedCustom;
  }

  let rawPool = [];
  const allowedStages = DIFFICULTY_STAGES[difficulty] || [1, 2, 3, 4, 5];

  activeSources.forEach((srcId) => {
    if (srcId === 'personalizado') {
      rawPool = rawPool.concat(normalizedCustom);
      return;
    }
    const world = WORLDS.find((w) => w.id === srcId);
    if (!world) return;
    allowedStages.forEach((stage) => {
      const qs = getStageQuestions(world.id, stage);
      qs.forEach((q) => {
        rawPool.push({
          ...q,
          subjectLabel: `${world.emoji} ${world.subject}`,
        });
      });
    });
  });

  const selected = shuffleArray(rawPool).slice(0, count);
  return selected.map((q, idx) => ({
    id: `${q.id || 'q'}-live-${idx}`,
    prompt: q.prompt,
    options: q.options.slice(0, 4),
    correctIndex: q.correctIndex,
    timeLimit: q.timeLimit || timePerQuestion,
    subjectLabel: q.subjectLabel,
    visual: q.visual || null,
  }));
}

export function calculateKahootPoints({ isCorrect, elapsedMs, timeLimitSec, nextStreak }) {
  if (!isCorrect) return { base: 0, speedBonus: 0, streakBonus: 0, total: 0 };

  const totalMs = Math.max(1000, timeLimitSec * 1000);
  const clamped = Math.min(totalMs, Math.max(0, elapsedMs));
  const speedRatio = 1 - clamped / totalMs;

  const base = 500;
  const speedBonus = Math.round(500 * speedRatio);
  const streakBonus =
    nextStreak >= 4 ? 200 : nextStreak === 3 ? 150 : nextStreak === 2 ? 100 : 0;

  return {
    base,
    speedBonus,
    streakBonus,
    total: base + speedBonus + streakBonus,
  };
}

export function convertArenaScoreToXp(score) {
  if (!score || score <= 0) return 0;
  return Math.min(350, Math.max(20, Math.round(score / 25)));
}

export function getSortedParticipants(room) {
  if (!room || !room.players) return [];
  return Object.values(room.players).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return a.username.localeCompare(b.username, 'pt-BR');
  });
}

// =========================================================================
// ADAPTADOR LOCAL (Fallback via BroadcastChannel + localStorage)
// =========================================================================
let broadcastChannel = null;
function getChannel() {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  if (!broadcastChannel) broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
  return broadcastChannel;
}

function readLocalRooms() {
  try {
    const raw = localStorage.getItem(ROOMS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLocalRoom(room) {
  const rooms = readLocalRooms();
  rooms[room.pin] = room;
  localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms));
  const ch = getChannel();
  if (ch) ch.postMessage({ type: 'ROOM_UPDATE', pin: room.pin, room, ts: Date.now() });
  return room;
}

class LocalArenaAdapter {
  async createRoom({ source, sources, difficulty = 'facil', count, timePerQuestion, customQuestions = [] }) {
    const rooms = readLocalRooms();
    let pin = generateRandomPin();
    while (rooms[pin]) pin = generateRandomPin();
    const questions = buildQuestionPool({
      source,
      sources,
      difficulty,
      count,
      timePerQuestion,
      customQuestions,
    });

    return saveLocalRoom({
      pin,
      status: 'lobby',
      config: {
        source,
        sources: sources || [source],
        difficulty,
        count: questions.length,
        timePerQuestion,
        customQuestions:
          source === 'personalizado' || (Array.isArray(sources) && sources.includes('personalizado'))
            ? customQuestions
            : [],
      },
      questions,
      currentQuestionIndex: 0,
      questionStartedAt: null,
      players: {},
      answers: {},
      previousRanks: {},
      createdAt: Date.now(),
    });
  }

  async getRoom(pin) {
    const clean = String(pin || '').replace(/\D/g, '');
    const room = readLocalRooms()[clean];
    if (!room || room.status === 'closed') return null;
    return room;
  }

  async joinRoom(pin, { id, username, avatarId, isBot = false, linkedPlayerId = null }) {
    const room = await this.getRoom(pin);
    if (!room) {
      return { ok: false, error: 'Sala não encontrada! Confira o PIN de 6 dígitos com o professor.' };
    }
    if (room.status !== 'lobby') {
      return { ok: false, error: 'Esta partida já começou! Aguarde a próxima rodada.' };
    }
    const cleanName = (username || '').trim();
    if (cleanName.length < 2) {
      return { ok: false, error: 'Digite um apelido com pelo menos 2 letras!' };
    }

    const participantId = id || `part-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const updated = saveLocalRoom({
      ...room,
      players: {
        ...room.players,
        [participantId]: {
          id: participantId,
          username: cleanName,
          avatarId: avatarId || 'robo',
          isBot,
          linkedPlayerId,
          score: 0,
          streak: 0,
          maxStreak: 0,
          correctCount: 0,
          lastRoundPoints: 0,
          lastRoundCorrect: null,
          joinedAt: Date.now(),
        },
      },
    });
    return { ok: true, room: updated, participantId };
  }

  async addTestBots(pin, count = 4) {
    const room = await this.getRoom(pin);
    if (!room || room.status !== 'lobby') return null;
    const existing = new Set(Object.values(room.players).map((p) => p.username.toLowerCase()));
    const picks = shuffleArray(BOT_NAMES.filter((n) => !existing.has(n.toLowerCase()))).slice(0, count);
    let current = room;
    for (let idx = 0; idx < picks.length; idx += 1) {
      const av = AVATARS[(Object.keys(current.players).length + idx) % AVATARS.length];
      const res = await this.joinRoom(pin, {
        id: `bot-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        username: picks[idx],
        avatarId: av.id,
        isBot: true,
      });
      if (res.ok) current = res.room;
    }
    return current;
  }

  async removeParticipant(pin, participantId) {
    const room = await this.getRoom(pin);
    if (!room) return null;
    const nextPlayers = { ...room.players };
    delete nextPlayers[participantId];
    return saveLocalRoom({ ...room, players: nextPlayers });
  }

  async startCountdown(pin) {
    const room = await this.getRoom(pin);
    if (!room) return null;
    return saveLocalRoom({ ...room, status: 'countdown', countdownStartedAt: Date.now() });
  }

  async openQuestion(pin) {
    const room = await this.getRoom(pin);
    if (!room) return null;
    const qIdx = room.currentQuestionIndex;
    const resetPlayers = {};
    Object.values(room.players).forEach((p) => {
      resetPlayers[p.id] = { ...p, lastRoundPoints: 0, lastRoundCorrect: null };
    });
    return saveLocalRoom({
      ...room,
      status: 'question',
      questionStartedAt: Date.now(),
      players: resetPlayers,
      answers: { ...room.answers, [qIdx]: room.answers[qIdx] || {} },
    });
  }

  async submitAnswer(pin, participantId, optionIndex) {
    const room = await this.getRoom(pin);
    if (!room || room.status !== 'question') return null;
    const qIdx = room.currentQuestionIndex;
    const question = room.questions[qIdx];
    const player = room.players[participantId];
    if (!question || !player) return null;
    const roundAnswers = room.answers[qIdx] || {};
    if (roundAnswers[participantId]) return room;

    const elapsedMs = Date.now() - (room.questionStartedAt || Date.now());
    const isCorrect = optionIndex === question.correctIndex;
    const nextStreak = isCorrect ? (player.streak || 0) + 1 : 0;
    const pts = calculateKahootPoints({
      isCorrect,
      elapsedMs,
      timeLimitSec: question.timeLimit || room.config.timePerQuestion || 20,
      nextStreak,
    });

    return saveLocalRoom({
      ...room,
      players: {
        ...room.players,
        [participantId]: {
          ...player,
          score: (player.score || 0) + pts.total,
          streak: nextStreak,
          maxStreak: Math.max(player.maxStreak || 0, nextStreak),
          correctCount: (player.correctCount || 0) + (isCorrect ? 1 : 0),
          lastRoundPoints: pts.total,
          lastRoundCorrect: isCorrect,
        },
      },
      answers: {
        ...room.answers,
        [qIdx]: {
          ...roundAnswers,
          [participantId]: {
            optionIndex,
            isCorrect,
            pointsEarned: pts.total,
            elapsedMs,
            answeredAt: Date.now(),
          },
        },
      },
    });
  }

  async finishQuestion(pin) {
    const room = await this.getRoom(pin);
    if (!room || room.status !== 'question') return room;
    const qIdx = room.currentQuestionIndex;
    const roundAnswers = room.answers[qIdx] || {};
    const updatedPlayers = {};
    Object.values(room.players).forEach((p) => {
      updatedPlayers[p.id] = roundAnswers[p.id]
        ? p
        : { ...p, streak: 0, lastRoundPoints: 0, lastRoundCorrect: false };
    });
    return saveLocalRoom({ ...room, status: 'question_result', players: updatedPlayers });
  }

  async showLeaderboard(pin) {
    const room = await this.getRoom(pin);
    if (!room) return null;
    const isLast = room.currentQuestionIndex >= room.questions.length - 1;
    return saveLocalRoom({ ...room, status: isLast ? 'podium' : 'leaderboard' });
  }

  async advanceToNextQuestion(pin) {
    const room = await this.getRoom(pin);
    if (!room) return null;
    const sorted = getSortedParticipants(room);
    const prevRanks = {};
    sorted.forEach((p, idx) => {
      prevRanks[p.id] = idx + 1;
    });
    const nextIdx = room.currentQuestionIndex + 1;
    if (nextIdx >= room.questions.length) {
      return saveLocalRoom({ ...room, previousRanks: prevRanks, status: 'podium' });
    }
    return saveLocalRoom({
      ...room,
      previousRanks: prevRanks,
      currentQuestionIndex: nextIdx,
      status: 'countdown',
      countdownStartedAt: Date.now(),
    });
  }

  async restartRoom(pin) {
    const room = await this.getRoom(pin);
    if (!room) return null;
    const questions = buildQuestionPool({
      source: room.config.source,
      sources: room.config.sources,
      difficulty: room.config.difficulty || 'facil',
      count: room.config.count,
      timePerQuestion: room.config.timePerQuestion,
      customQuestions: room.config.customQuestions || [],
    });
    const resetPlayers = {};
    Object.values(room.players).forEach((p) => {
      resetPlayers[p.id] = {
        ...p,
        score: 0,
        streak: 0,
        maxStreak: 0,
        correctCount: 0,
        lastRoundPoints: 0,
        lastRoundCorrect: null,
      };
    });
    return saveLocalRoom({
      ...room,
      status: 'lobby',
      questions,
      currentQuestionIndex: 0,
      questionStartedAt: null,
      players: resetPlayers,
      answers: {},
      previousRanks: {},
    });
  }

  async closeRoom(pin) {
    const rooms = readLocalRooms();
    if (rooms[pin]) {
      const closed = { ...rooms[pin], status: 'closed' };
      delete rooms[pin];
      localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms));
      const ch = getChannel();
      if (ch) ch.postMessage({ type: 'ROOM_UPDATE', pin, room: closed, ts: Date.now() });
    }
  }

  subscribeRoom(pin, callback) {
    const cleanPin = String(pin).replace(/\D/g, '');
    const ch = getChannel();
    const handleMsg = (event) => {
      const data = event.data;
      if (data && data.type === 'ROOM_UPDATE' && data.pin === cleanPin) {
        callback(data.room?.status === 'closed' ? null : data.room);
      }
    };
    const handleStorage = async (event) => {
      if (event.key === ROOMS_STORAGE_KEY) {
        callback(await this.getRoom(cleanPin));
      }
    };
    if (ch) ch.addEventListener('message', handleMsg);
    window.addEventListener('storage', handleStorage);
    return () => {
      if (ch) ch.removeEventListener('message', handleMsg);
      window.removeEventListener('storage', handleStorage);
    };
  }
}

const localAdapter = new LocalArenaAdapter();

// =========================================================================
// ADAPTADOR SUPABASE REALTIME (Multiplayer real entre dispositivos!)
// =========================================================================
function hydrateSupabaseRoom(roomRow, participantRows = []) {
  if (!roomRow || roomRow.status === 'closed') return null;

  const players = {};
  const answers = {};

  participantRows.forEach((p) => {
    players[p.id] = {
      id: p.id,
      username: p.username,
      avatarId: p.avatar_id || 'robo',
      isBot: Boolean(p.is_bot),
      linkedPlayerId: p.linked_player_id || null,
      score: p.score || 0,
      streak: p.streak || 0,
      maxStreak: p.max_streak || 0,
      correctCount: p.correct_count || 0,
      lastRoundPoints: p.last_round_points || 0,
      lastRoundCorrect: p.last_round_correct,
      joinedAt: p.joined_at,
    };

    const pAnswers = p.answers || {};
    Object.entries(pAnswers).forEach(([qIdxKey, ansVal]) => {
      if (!answers[qIdxKey]) answers[qIdxKey] = {};
      answers[qIdxKey][p.id] = ansVal;
    });
  });

  return {
    pin: roomRow.pin,
    status: roomRow.status,
    config: roomRow.config || {},
    questions: roomRow.questions || [],
    currentQuestionIndex: roomRow.current_question_index || 0,
    questionStartedAt: roomRow.question_started_at || null,
    previousRanks: roomRow.previous_ranks || {},
    players,
    answers,
    createdAt: roomRow.created_at,
  };
}

class SupabaseArenaAdapter {
  constructor() {
    this.fallbackToLocal = false;
  }

  _useLocal() {
    return !isSupabaseConfigured || !supabase || this.fallbackToLocal;
  }

  async getRoom(pin) {
    if (this._useLocal()) return localAdapter.getRoom(pin);
    const clean = String(pin || '').replace(/\D/g, '');
    if (clean.length !== 6) return null;

    const { data: roomRow, error } = await supabase
      .from('saber64_live_rooms')
      .select('*')
      .eq('pin', clean)
      .maybeSingle();

    if (error) {
      this.fallbackToLocal = true;
      return localAdapter.getRoom(pin);
    }
    if (!roomRow || roomRow.status === 'closed') return null;

    const { data: participants } = await supabase
      .from('saber64_live_participants')
      .select('*')
      .eq('room_pin', clean);

    return hydrateSupabaseRoom(roomRow, participants || []);
  }

  async createRoom({ source, sources, difficulty = 'facil', count, timePerQuestion, customQuestions = [] }) {
    if (this._useLocal()) {
      return localAdapter.createRoom({
        source,
        sources,
        difficulty,
        count,
        timePerQuestion,
        customQuestions,
      });
    }

    const pin = generateRandomPin();
    const questions = buildQuestionPool({
      source,
      sources,
      difficulty,
      count,
      timePerQuestion,
      customQuestions,
    });
    const config = {
      source,
      sources: sources || [source],
      difficulty,
      count: questions.length,
      timePerQuestion,
      customQuestions:
        source === 'personalizado' || (Array.isArray(sources) && sources.includes('personalizado'))
          ? customQuestions
          : [],
    };

    const { data, error } = await supabase
      .from('saber64_live_rooms')
      .insert({
        pin,
        status: 'lobby',
        config,
        questions,
        current_question_index: 0,
        question_started_at: null,
        previous_ranks: {},
      })
      .select()
      .single();

    if (error) {
      this.fallbackToLocal = true;
      return localAdapter.createRoom({
        source,
        sources,
        difficulty,
        count,
        timePerQuestion,
        customQuestions,
      });
    }

    return hydrateSupabaseRoom(data, []);
  }

  async joinRoom(pin, { id, username, avatarId, isBot = false, linkedPlayerId = null }) {
    if (this._useLocal()) {
      return localAdapter.joinRoom(pin, { id, username, avatarId, isBot, linkedPlayerId });
    }

    const room = await this.getRoom(pin);
    if (!room) {
      return { ok: false, error: 'Sala não encontrada! Confira o PIN de 6 dígitos com o professor.' };
    }
    if (room.status !== 'lobby') {
      return { ok: false, error: 'Esta partida já começou! Aguarde a próxima rodada.' };
    }
    const cleanName = (username || '').trim();
    if (cleanName.length < 2) {
      return { ok: false, error: 'Digite um apelido com pelo menos 2 letras!' };
    }

    const participantId = id || `part-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const { error } = await supabase.from('saber64_live_participants').insert({
      id: participantId,
      room_pin: room.pin,
      username: cleanName,
      avatar_id: avatarId || 'robo',
      is_bot: isBot,
      linked_player_id: linkedPlayerId,
      score: 0,
      streak: 0,
      max_streak: 0,
      correct_count: 0,
      last_round_points: 0,
      last_round_correct: null,
      answers: {},
    });

    if (error) {
      return { ok: false, error: 'Não foi possível entrar na sala agora. Tente novamente!' };
    }

    const updated = await this.getRoom(room.pin);
    return { ok: true, room: updated, participantId };
  }

  async addTestBots(pin, count = 4) {
    if (this._useLocal()) return localAdapter.addTestBots(pin, count);
    const room = await this.getRoom(pin);
    if (!room || room.status !== 'lobby') return null;

    const existing = new Set(Object.values(room.players).map((p) => p.username.toLowerCase()));
    const picks = shuffleArray(BOT_NAMES.filter((n) => !existing.has(n.toLowerCase()))).slice(0, count);

    const rows = picks.map((name, idx) => {
      const av = AVATARS[(Object.keys(room.players).length + idx) % AVATARS.length];
      return {
        id: `bot-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        room_pin: room.pin,
        username: name,
        avatar_id: av.id,
        is_bot: true,
        linked_player_id: null,
        score: 0,
        streak: 0,
        max_streak: 0,
        correct_count: 0,
        last_round_points: 0,
        last_round_correct: null,
        answers: {},
      };
    });

    if (rows.length > 0) {
      await supabase.from('saber64_live_participants').insert(rows);
    }
    return this.getRoom(room.pin);
  }

  async removeParticipant(pin, participantId) {
    if (this._useLocal()) return localAdapter.removeParticipant(pin, participantId);
    await supabase.from('saber64_live_participants').delete().eq('id', participantId);
    return this.getRoom(pin);
  }

  async startCountdown(pin) {
    if (this._useLocal()) return localAdapter.startCountdown(pin);
    await supabase
      .from('saber64_live_rooms')
      .update({ status: 'countdown' })
      .eq('pin', pin);
    return this.getRoom(pin);
  }

  async openQuestion(pin) {
    if (this._useLocal()) return localAdapter.openQuestion(pin);
    await supabase
      .from('saber64_live_participants')
      .update({ last_round_points: 0, last_round_correct: null })
      .eq('room_pin', pin);

    await supabase
      .from('saber64_live_rooms')
      .update({ status: 'question', question_started_at: Date.now() })
      .eq('pin', pin);

    return this.getRoom(pin);
  }

  async submitAnswer(pin, participantId, optionIndex) {
    if (this._useLocal()) return localAdapter.submitAnswer(pin, participantId, optionIndex);

    const { data: roomRow } = await supabase
      .from('saber64_live_rooms')
      .select('*')
      .eq('pin', pin)
      .maybeSingle();

    if (!roomRow || roomRow.status !== 'question') return null;

    const { data: participant } = await supabase
      .from('saber64_live_participants')
      .select('*')
      .eq('id', participantId)
      .maybeSingle();

    if (!participant) return null;

    const qIdx = roomRow.current_question_index;
    const question = (roomRow.questions || [])[qIdx];
    if (!question) return null;

    const existingAnswers = participant.answers || {};
    if (existingAnswers[String(qIdx)]) {
      return this.getRoom(pin);
    }

    const elapsedMs = Date.now() - (roomRow.question_started_at || Date.now());
    const isCorrect = optionIndex === question.correctIndex;
    const nextStreak = isCorrect ? (participant.streak || 0) + 1 : 0;
    const pts = calculateKahootPoints({
      isCorrect,
      elapsedMs,
      timeLimitSec: question.timeLimit || roomRow.config?.timePerQuestion || 20,
      nextStreak,
    });

    const nextAnswers = {
      ...existingAnswers,
      [String(qIdx)]: {
        optionIndex,
        isCorrect,
        pointsEarned: pts.total,
        elapsedMs,
        answeredAt: Date.now(),
      },
    };

    // Atualiza APENAS a linha deste aluno (zero conflito simultâneo!)
    await supabase
      .from('saber64_live_participants')
      .update({
        score: (participant.score || 0) + pts.total,
        streak: nextStreak,
        max_streak: Math.max(participant.max_streak || 0, nextStreak),
        correct_count: (participant.correct_count || 0) + (isCorrect ? 1 : 0),
        last_round_points: pts.total,
        last_round_correct: isCorrect,
        answers: nextAnswers,
      })
      .eq('id', participantId);

    return this.getRoom(pin);
  }

  async finishQuestion(pin) {
    if (this._useLocal()) return localAdapter.finishQuestion(pin);
    const room = await this.getRoom(pin);
    if (!room || room.status !== 'question') return room;

    const qIdx = room.currentQuestionIndex;
    const roundAnswers = room.answers?.[qIdx] || {};
    const unansweredIds = Object.keys(room.players).filter((id) => !roundAnswers[id]);

    if (unansweredIds.length > 0) {
      await supabase
        .from('saber64_live_participants')
        .update({ streak: 0, last_round_points: 0, last_round_correct: false })
        .in('id', unansweredIds);
    }

    await supabase
      .from('saber64_live_rooms')
      .update({ status: 'question_result' })
      .eq('pin', pin);

    return this.getRoom(pin);
  }

  async showLeaderboard(pin) {
    if (this._useLocal()) return localAdapter.showLeaderboard(pin);
    const room = await this.getRoom(pin);
    if (!room) return null;
    const isLast = room.currentQuestionIndex >= room.questions.length - 1;
    await supabase
      .from('saber64_live_rooms')
      .update({ status: isLast ? 'podium' : 'leaderboard' })
      .eq('pin', pin);
    return this.getRoom(pin);
  }

  async advanceToNextQuestion(pin) {
    if (this._useLocal()) return localAdapter.advanceToNextQuestion(pin);
    const room = await this.getRoom(pin);
    if (!room) return null;

    const sorted = getSortedParticipants(room);
    const prevRanks = {};
    sorted.forEach((p, idx) => {
      prevRanks[p.id] = idx + 1;
    });

    const nextIdx = room.currentQuestionIndex + 1;
    if (nextIdx >= room.questions.length) {
      await supabase
        .from('saber64_live_rooms')
        .update({ previous_ranks: prevRanks, status: 'podium' })
        .eq('pin', pin);
    } else {
      await supabase
        .from('saber64_live_rooms')
        .update({
          previous_ranks: prevRanks,
          current_question_index: nextIdx,
          status: 'countdown',
        })
        .eq('pin', pin);
    }

    return this.getRoom(pin);
  }

  async restartRoom(pin) {
    if (this._useLocal()) return localAdapter.restartRoom(pin);
    const room = await this.getRoom(pin);
    if (!room) return null;

    const questions = buildQuestionPool({
      source: room.config.source,
      sources: room.config.sources,
      difficulty: room.config.difficulty || 'facil',
      count: room.config.count,
      timePerQuestion: room.config.timePerQuestion,
      customQuestions: room.config.customQuestions || [],
    });

    await supabase
      .from('saber64_live_participants')
      .update({
        score: 0,
        streak: 0,
        max_streak: 0,
        correct_count: 0,
        last_round_points: 0,
        last_round_correct: null,
        answers: {},
      })
      .eq('room_pin', pin);

    await supabase
      .from('saber64_live_rooms')
      .update({
        status: 'lobby',
        questions,
        current_question_index: 0,
        question_started_at: null,
        previous_ranks: {},
      })
      .eq('pin', pin);

    return this.getRoom(pin);
  }

  async closeRoom(pin) {
    if (this._useLocal()) return localAdapter.closeRoom(pin);
    await supabase.from('saber64_live_rooms').update({ status: 'closed' }).eq('pin', pin);
  }

  subscribeRoom(pin, callback) {
    if (this._useLocal()) return localAdapter.subscribeRoom(pin, callback);
    const cleanPin = String(pin).replace(/\D/g, '');
    let active = true;

    const fetchAndEmit = async () => {
      if (!active) return;
      const latest = await this.getRoom(cleanPin);
      if (active) callback(latest);
    };

    const channel = supabase
      .channel(`saber64_room_${cleanPin}_${Math.random().toString(36).slice(2, 6)}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'saber64_live_rooms', filter: `pin=eq.${cleanPin}` },
        fetchAndEmit
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'saber64_live_participants', filter: `room_pin=eq.${cleanPin}` },
        fetchAndEmit
      )
      .subscribe();

    // Polling de segurança a cada 2.2s (garante funcionamento até em Wi-Fi escolar que bloqueie WebSocket)
    const poll = setInterval(fetchAndEmit, 2200);

    return () => {
      active = false;
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }
}

export const liveArenaService = new SupabaseArenaAdapter();
