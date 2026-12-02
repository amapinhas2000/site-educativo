/**
 * Camada de Tempo Real da Arena Ao Vivo 64 (estilo Kahoot!)
 * ---------------------------------------------------------
 * Adaptador local usando BroadcastChannel + localStorage para funcionar
 * em tempo real entre abas do navegador (Professor no telão + Alunos em outras abas).
 * Interface isolada e pronta para plugar Supabase Realtime ou Firebase Firestore depois.
 */

import { WORLDS, getStageQuestions } from '../data';
import { AVATARS } from '../data/avatars';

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

let broadcastChannel = null;
function getChannel() {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  if (!broadcastChannel) {
    broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
  }
  return broadcastChannel;
}

function readRooms() {
  try {
    const raw = localStorage.getItem(ROOMS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeRooms(rooms) {
  localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms));
}

function broadcastRoomUpdate(pin, room) {
  const ch = getChannel();
  if (ch) {
    ch.postMessage({ type: 'ROOM_UPDATE', pin, room, ts: Date.now() });
  }
}

function saveRoom(room) {
  const rooms = readRooms();
  rooms[room.pin] = room;
  writeRooms(rooms);
  broadcastRoomUpdate(room.pin, room);
  return room;
}

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generatePin(existingRooms) {
  let pin = '';
  do {
    pin = String(Math.floor(100000 + Math.random() * 900000));
  } while (existingRooms[pin]);
  return pin;
}

/**
 * Monta o conjunto de perguntas para uma sala ao vivo
 */
export function buildQuestionPool({
  source = 'informatica',
  count = 10,
  timePerQuestion = 20,
  customQuestions = [],
}) {
  if (source === 'personalizado') {
    return customQuestions.map((q, idx) => ({
      id: q.id || `custom-${idx + 1}`,
      prompt: q.prompt.trim(),
      options: q.options.map((o) => o.trim()),
      correctIndex: q.correctIndex,
      timeLimit: Number(q.timeLimit) || timePerQuestion,
      subjectLabel: 'Quiz Personalizado',
      visual: null,
    }));
  }

  let rawPool = [];

  if (source === 'aleatorio') {
    WORLDS.forEach((world) => {
      for (let stage = 1; stage <= 4; stage += 1) {
        const qs = getStageQuestions(world.id, stage);
        qs.forEach((q) => {
          rawPool.push({
            ...q,
            subjectLabel: `${world.emoji} ${world.subject}`,
          });
        });
      }
    });
  } else {
    const world = WORLDS.find((w) => w.id === source) || WORLDS[0];
    for (let stage = 1; stage <= 4; stage += 1) {
      const qs = getStageQuestions(world.id, stage);
      qs.forEach((q) => {
        rawPool.push({
          ...q,
          subjectLabel: `${world.emoji} ${world.subject}`,
        });
      });
    }
  }

  const selected = shuffleArray(rawPool).slice(0, count);
  return selected.map((q, idx) => ({
    id: `${q.id || 'q'}-live-${idx}`,
    prompt: q.prompt,
    options: q.options.slice(0, 4),
    correctIndex: q.correctIndex,
    timeLimit: timePerQuestion,
    subjectLabel: q.subjectLabel,
    visual: q.visual || null,
  }));
}

/**
 * Calcula pontuação estilo Kahoot:
 * - Até 1000 pontos por questão (500 base + até 500 por velocidade)
 * - + Bônus de sequência (combo/streak) a partir de 2 acertos seguidos
 */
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

/**
 * Converte pontuação da Arena Ao Vivo em XP para o perfil Saber64
 */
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

class LocalLiveArenaService {
  createRoom({ source, count, timePerQuestion, customQuestions = [] }) {
    const rooms = readRooms();
    const pin = generatePin(rooms);
    const questions = buildQuestionPool({ source, count, timePerQuestion, customQuestions });

    const room = {
      pin,
      status: 'lobby', // lobby | countdown | question | question_result | leaderboard | podium | closed
      config: {
        source,
        count: questions.length,
        timePerQuestion,
        customQuestions: source === 'personalizado' ? customQuestions : [],
      },
      questions,
      currentQuestionIndex: 0,
      questionStartedAt: null,
      players: {},
      answers: {}, // { [questionIndex]: { [participantId]: { optionIndex, isCorrect, pointsEarned, elapsedMs } } }
      previousRanks: {}, // { [participantId]: 1-based rank }
      createdAt: Date.now(),
    };

    return saveRoom(room);
  }

  getRoom(pin) {
    if (!pin) return null;
    const clean = String(pin).replace(/\D/g, '');
    const rooms = readRooms();
    const room = rooms[clean];
    if (!room || room.status === 'closed') return null;
    return room;
  }

  joinRoom(pin, { id, username, avatarId, isBot = false, linkedPlayerId = null }) {
    const room = this.getRoom(pin);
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

    const participantId =
      id || `part-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const updated = {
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
    };

    saveRoom(updated);
    return { ok: true, room: updated, participantId };
  }

  addTestBots(pin, count = 4) {
    const room = this.getRoom(pin);
    if (!room || room.status !== 'lobby') return null;

    const existingNames = new Set(
      Object.values(room.players).map((p) => p.username.toLowerCase())
    );
    const available = BOT_NAMES.filter((n) => !existingNames.has(n.toLowerCase()));
    const picks = shuffleArray(available).slice(0, count);

    let current = room;
    picks.forEach((name, idx) => {
      const av = AVATARS[(Object.keys(current.players).length + idx) % AVATARS.length];
      const res = this.joinRoom(pin, {
        id: `bot-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        username: name,
        avatarId: av.id,
        isBot: true,
      });
      if (res.ok) current = res.room;
    });

    return current;
  }

  removeParticipant(pin, participantId) {
    const room = this.getRoom(pin);
    if (!room) return null;
    const nextPlayers = { ...room.players };
    delete nextPlayers[participantId];
    return saveRoom({ ...room, players: nextPlayers });
  }

  startCountdown(pin) {
    const room = this.getRoom(pin);
    if (!room) return null;
    return saveRoom({
      ...room,
      status: 'countdown',
      countdownStartedAt: Date.now(),
    });
  }

  openQuestion(pin) {
    const room = this.getRoom(pin);
    if (!room) return null;
    const qIdx = room.currentQuestionIndex;

    const resetPlayers = {};
    Object.values(room.players).forEach((p) => {
      resetPlayers[p.id] = {
        ...p,
        lastRoundPoints: 0,
        lastRoundCorrect: null,
      };
    });

    return saveRoom({
      ...room,
      status: 'question',
      questionStartedAt: Date.now(),
      players: resetPlayers,
      answers: {
        ...room.answers,
        [qIdx]: room.answers[qIdx] || {},
      },
    });
  }

  submitAnswer(pin, participantId, optionIndex) {
    const room = this.getRoom(pin);
    if (!room || room.status !== 'question') return null;

    const qIdx = room.currentQuestionIndex;
    const question = room.questions[qIdx];
    const player = room.players[participantId];
    if (!question || !player) return null;

    const roundAnswers = room.answers[qIdx] || {};
    if (roundAnswers[participantId]) {
      return room; // já respondeu esta rodada
    }

    const elapsedMs = Date.now() - (room.questionStartedAt || Date.now());
    const isCorrect = optionIndex === question.correctIndex;
    const nextStreak = isCorrect ? (player.streak || 0) + 1 : 0;
    const pts = calculateKahootPoints({
      isCorrect,
      elapsedMs,
      timeLimitSec: question.timeLimit || room.config.timePerQuestion || 20,
      nextStreak,
    });

    const updatedPlayer = {
      ...player,
      score: (player.score || 0) + pts.total,
      streak: nextStreak,
      maxStreak: Math.max(player.maxStreak || 0, nextStreak),
      correctCount: (player.correctCount || 0) + (isCorrect ? 1 : 0),
      lastRoundPoints: pts.total,
      lastRoundCorrect: isCorrect,
    };

    const updatedRoom = {
      ...room,
      players: {
        ...room.players,
        [participantId]: updatedPlayer,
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
    };

    return saveRoom(updatedRoom);
  }

  finishQuestion(pin) {
    const room = this.getRoom(pin);
    if (!room || room.status !== 'question') return room;

    const qIdx = room.currentQuestionIndex;
    const roundAnswers = room.answers[qIdx] || {};
    const updatedPlayers = {};

    Object.values(room.players).forEach((p) => {
      if (!roundAnswers[p.id]) {
        updatedPlayers[p.id] = {
          ...p,
          streak: 0,
          lastRoundPoints: 0,
          lastRoundCorrect: false,
        };
      } else {
        updatedPlayers[p.id] = p;
      }
    });

    return saveRoom({
      ...room,
      status: 'question_result',
      players: updatedPlayers,
    });
  }

  showLeaderboard(pin) {
    const room = this.getRoom(pin);
    if (!room) return null;
    const isLast = room.currentQuestionIndex >= room.questions.length - 1;
    return saveRoom({
      ...room,
      status: isLast ? 'podium' : 'leaderboard',
    });
  }

  advanceToNextQuestion(pin) {
    const room = this.getRoom(pin);
    if (!room) return null;

    // Salva ranking atual como anterior para mostrar variação ▲/▼ na próxima rodada
    const sorted = getSortedParticipants(room);
    const prevRanks = {};
    sorted.forEach((p, idx) => {
      prevRanks[p.id] = idx + 1;
    });

    const nextIdx = room.currentQuestionIndex + 1;
    if (nextIdx >= room.questions.length) {
      return saveRoom({
        ...room,
        previousRanks: prevRanks,
        status: 'podium',
      });
    }

    return saveRoom({
      ...room,
      previousRanks: prevRanks,
      currentQuestionIndex: nextIdx,
      status: 'countdown',
      countdownStartedAt: Date.now(),
    });
  }

  restartRoom(pin) {
    const room = this.getRoom(pin);
    if (!room) return null;

    const questions = buildQuestionPool({
      source: room.config.source,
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

    return saveRoom({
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

  closeRoom(pin) {
    const rooms = readRooms();
    if (rooms[pin]) {
      const closed = { ...rooms[pin], status: 'closed' };
      delete rooms[pin];
      writeRooms(rooms);
      broadcastRoomUpdate(pin, closed);
    }
  }

  subscribeRoom(pin, callback) {
    const cleanPin = String(pin).replace(/\D/g, '');
    const ch = getChannel();

    const handleChannelMsg = (event) => {
      const data = event.data;
      if (data && data.type === 'ROOM_UPDATE' && data.pin === cleanPin) {
        callback(data.room?.status === 'closed' ? null : data.room);
      }
    };

    const handleStorage = (event) => {
      if (event.key === ROOMS_STORAGE_KEY) {
        callback(this.getRoom(cleanPin));
      }
    };

    if (ch) {
      ch.addEventListener('message', handleChannelMsg);
    }
    window.addEventListener('storage', handleStorage);

    return () => {
      if (ch) {
        ch.removeEventListener('message', handleChannelMsg);
      }
      window.removeEventListener('storage', handleStorage);
    };
  }
}

export const liveArenaService = new LocalLiveArenaService();
