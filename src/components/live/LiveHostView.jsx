import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Flame,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  Users,
  X,
  BarChart3,
  Edit3,
} from 'lucide-react';
import { WORLDS } from '../../data';
import {
  liveArenaService,
  getSortedParticipants,
} from '../../services/liveArenaService';
import { soundEngine } from '../../utils/soundEngine';
import { ConfettiBurst, PowerStar, RetroAvatar } from '../N64Art';
import { QuestionVisual } from '../QuestionVisual';
import { ARENA_OPTIONS_STYLE } from './arenaConstants';

const SOURCE_OPTIONS = [
  ...WORLDS.map((w) => ({ id: w.id, label: w.subject, sub: w.name, emoji: w.emoji })),
  { id: 'aleatorio', label: 'Modo Aleatório', sub: 'Mistura todos os 5 mundos!', emoji: '🎲' },
  { id: 'personalizado', label: 'Quiz Personalizado', sub: 'Crie suas próprias perguntas', emoji: '✏️' },
];

export function LiveHostView({ onExit }) {
  // Estado de configuração da sala
  const [source, setSource] = useState('informatica');
  const [questionCount, setQuestionCount] = useState(5);
  const [timePerQuestion, setTimePerQuestion] = useState(20);
  const [customQuestions, setCustomQuestions] = useState([
    {
      id: 'custom-starter-1',
      prompt: 'Qual é o nome da nossa plataforma retrô de estudos?',
      options: ['Saber64', 'MegaQuiz', 'PixelEscola', 'SuperAula'],
      correctIndex: 0,
      timeLimit: 20,
    },
  ]);

  // Formulário de nova pergunta personalizada
  const [draftPrompt, setDraftPrompt] = useState('');
  const [draftOptions, setDraftOptions] = useState(['', '', '', '']);
  const [draftCorrect, setDraftCorrect] = useState(0);
  const [draftTime, setDraftTime] = useState(20);
  const [setupError, setSetupError] = useState('');

  // Estado da sala ativa
  const [room, setRoom] = useState(null);
  const [copiedPin, setCopiedPin] = useState(false);
  const [countdownNum, setCountdownNum] = useState(3);
  const [timeLeft, setTimeLeft] = useState(20);

  const botTimersRef = useRef([]);

  const clearBotTimers = () => {
    botTimersRef.current.forEach(clearTimeout);
    botTimersRef.current = [];
  };

  // Inscrição em tempo real na sala criada
  useEffect(() => {
    if (!room?.pin) return undefined;
    const unsub = liveArenaService.subscribeRoom(room.pin, (updated) => {
      if (updated) setRoom(updated);
    });
    return unsub;
  }, [room?.pin]);

  // Limpeza ao desmontar
  useEffect(() => () => clearBotTimers(), []);

  // Controle da contagem regressiva 3, 2, 1
  useEffect(() => {
    if (room?.status !== 'countdown') return undefined;
    const pin = room.pin;
    const t1 = setTimeout(() => {
      setCountdownNum(2);
      soundEngine.playTick();
    }, 850);
    const t2 = setTimeout(() => {
      setCountdownNum(1);
      soundEngine.playTick();
    }, 1700);
    const t3 = setTimeout(() => {
      soundEngine.playTab();
      const opened = liveArenaService.openQuestion(pin);
      if (opened) {
        const q = opened.questions[opened.currentQuestionIndex];
        setTimeLeft(q?.timeLimit || opened.config.timePerQuestion || 20);
        setRoom(opened);
      }
    }, 2550);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [room?.status, room?.pin, room?.currentQuestionIndex]);

  // Simulação automática de respostas dos Bots quando uma questão abre
  useEffect(() => {
    if (room?.status !== 'question') {
      clearBotTimers();
      return undefined;
    }

    const pin = room.pin;
    const qIdx = room.currentQuestionIndex;
    const currentQ = room.questions[qIdx];
    const limitSec = currentQ?.timeLimit || room.config.timePerQuestion || 20;
    const bots = Object.values(room.players || {}).filter((p) => p.isBot);

    clearBotTimers();
    bots.forEach((bot) => {
      const delayMs = Math.round(1400 + Math.random() * Math.max(2500, limitSec * 650));
      const timer = setTimeout(() => {
        const latest = liveArenaService.getRoom(pin);
        if (!latest || latest.status !== 'question' || latest.currentQuestionIndex !== qIdx) return;
        const willBeRight = Math.random() < 0.72;
        let pick = currentQ.correctIndex;
        if (!willBeRight) {
          const wrongs = [0, 1, 2, 3].filter((i) => i !== currentQ.correctIndex);
          pick = wrongs[Math.floor(Math.random() * wrongs.length)];
        }
        const after = liveArenaService.submitAnswer(pin, bot.id, pick);
        if (after) setRoom(after);
      }, delayMs);
      botTimersRef.current.push(timer);
    });

    return () => clearBotTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.status, room?.currentQuestionIndex, room?.pin]);

  // Cronômetro regressivo da questão ativa
  useEffect(() => {
    if (room?.status !== 'question') return undefined;
    const pin = room.pin;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          soundEngine.playWrong();
          const finished = liveArenaService.finishQuestion(pin);
          if (finished) setRoom(finished);
          return 0;
        }
        if (prev <= 6) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [room?.status, room?.pin, room?.currentQuestionIndex]);

  // Auto-encerrar pergunta quando TODOS os jogadores conectados já responderam
  useEffect(() => {
    if (room?.status !== 'question') return undefined;
    const totalPlayers = Object.keys(room.players || {}).length;
    const answeredCount = Object.keys(room.answers?.[room.currentQuestionIndex] || {}).length;
    if (totalPlayers > 0 && answeredCount >= totalPlayers) {
      const t = setTimeout(() => {
        soundEngine.playCorrect(2);
        const finished = liveArenaService.finishQuestion(room.pin);
        if (finished) setRoom(finished);
      }, 650);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [room]);

  // Som de vitória ao entrar no Pódio Final
  useEffect(() => {
    if (room?.status === 'podium') {
      soundEngine.playVictory();
    }
  }, [room?.status]);

  // === HANDLERS DE CONFIGURAÇÃO ===
  const handleAddCustomQuestion = (e) => {
    e.preventDefault();
    if (draftPrompt.trim().length < 4) {
      setSetupError('Digite o enunciado da pergunta personalizada!');
      soundEngine.playWrong();
      return;
    }
    if (draftOptions.some((o) => o.trim().length === 0)) {
      setSetupError('Preencha todas as 4 alternativas (Azul, Vermelho, Amarelo e Verde)!');
      soundEngine.playWrong();
      return;
    }

    setCustomQuestions((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        prompt: draftPrompt.trim(),
        options: draftOptions.map((o) => o.trim()),
        correctIndex: draftCorrect,
        timeLimit: draftTime,
      },
    ]);
    setDraftPrompt('');
    setDraftOptions(['', '', '', '']);
    setDraftCorrect(0);
    setSetupError('');
    soundEngine.playCorrect(1);
  };

  const handleCreateRoom = () => {
    if (source === 'personalizado' && customQuestions.length === 0) {
      setSetupError('Adicione pelo menos 1 pergunta ao seu quiz personalizado!');
      soundEngine.playWrong();
      return;
    }
    soundEngine.playVictory();
    const created = liveArenaService.createRoom({
      source,
      count: source === 'personalizado' ? customQuestions.length : questionCount,
      timePerQuestion,
      customQuestions,
    });
    setRoom(created);
  };

  const handleStartMatch = () => {
    if (!room) return;
    setCountdownNum(3);
    soundEngine.playTick();
    const updated = liveArenaService.startCountdown(room.pin);
    if (updated) setRoom(updated);
  };

  const handleCloseRoom = () => {
    soundEngine.playClick();
    clearBotTimers();
    if (room?.pin) {
      liveArenaService.closeRoom(room.pin);
    }
    setRoom(null);
    onExit();
  };

  // =========================================================================
  // 1. TELA DE CONFIGURAÇÃO DA PARTIDA (PROFESSOR)
  // =========================================================================
  if (!room) {
    return (
      <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-10">
        <div className="flex items-center justify-between gap-2 mb-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onExit();
            }}
            className="btn-n64 btn-n64-white px-4 py-2 text-xs sm:text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>

          <span className="px-3 py-1 rounded-full bg-[#0C1530] border-2 border-[#FFD700] text-[#FFD700] font-arcade text-xs">
            🎓 ANFITRIÃO • CONFIGURAR SALA
          </span>
        </div>

        <div className="card-n64 p-5 sm:p-7 space-y-6">
          <div>
            <h2 className="font-arcade text-2xl sm:text-3xl text-[#0038A8]">
              CONFIGURAR ARENA AO VIVO 64
            </h2>
            <p className="text-sm font-bold text-slate-600 mt-1">
              Escolha a matéria (ou monte um quiz personalizado), defina o tempo e gere o PIN de 6 dígitos para a turma!
            </p>
          </div>

          {setupError && (
            <div className="p-3 rounded-xl bg-[#FEE2E2] border-2 border-[#E60012] text-[#991B1B] text-xs font-extrabold">
              ⚠️ {setupError}
            </div>
          )}

          {/* Fonte das Perguntas */}
          <div>
            <label className="block font-arcade text-xs sm:text-sm text-[#0C1530] mb-2.5">
              1. FONTE DAS PERGUNTAS:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {SOURCE_OPTIONS.map((opt) => {
                const active = source === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSource(opt.id);
                      setSetupError('');
                    }}
                    className={`p-3 rounded-2xl border-[3px] text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FEF3C7] border-[#0C1530] shadow-[0_4px_0_#0C1530] -translate-y-0.5'
                        : 'bg-white border-slate-300 hover:border-[#0038A8]'
                    }`}
                  >
                    <div className="text-2xl mb-1">{opt.emoji}</div>
                    <div className="font-arcade text-xs text-[#0C1530] leading-tight">
                      {opt.label}
                    </div>
                    <div className="text-[11px] font-bold text-slate-600 mt-0.5 leading-tight">
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantidade e Tempo (para matérias ou aleatório) */}
          {source !== 'personalizado' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block font-arcade text-xs sm:text-sm text-[#0C1530] mb-2">
                  2. QUANTIDADE DE PERGUNTAS:
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[5, 10, 15].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setQuestionCount(n);
                      }}
                      className={`btn-n64 py-3 font-arcade text-sm ${
                        questionCount === n ? 'btn-n64-blue' : 'btn-n64-white'
                      }`}
                    >
                      {n} Questões
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-arcade text-xs sm:text-sm text-[#0C1530] mb-2">
                  3. TEMPO POR QUESTÃO:
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[10, 20, 30].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setTimePerQuestion(sec);
                      }}
                      className={`btn-n64 py-3 font-arcade text-sm ${
                        timePerQuestion === sec ? 'btn-n64-yellow' : 'btn-n64-white'
                      }`}
                    >
                      <Timer className="w-4 h-4" />
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Construtor de Quiz Personalizado */
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border-[3px] border-[#0C1530] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-arcade text-sm sm:text-base text-[#0038A8] flex items-center gap-2">
                  <Edit3 className="w-4 h-4" />
                  <span>CRIAR PERGUNTAS PERSONALIZADAS ({customQuestions.length})</span>
                </h3>
              </div>

              <form onSubmit={handleAddCustomQuestion} className="space-y-3">
                <input
                  type="text"
                  value={draftPrompt}
                  onChange={(e) => {
                    setDraftPrompt(e.target.value);
                    setSetupError('');
                  }}
                  placeholder="Digite o enunciado da pergunta..."
                  className="w-full px-3.5 py-2.5 rounded-xl border-[2.5px] border-[#0C1530] bg-white font-bold text-sm"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ARENA_OPTIONS_STYLE.map((st, idx) => (
                    <div
                      key={st.index}
                      className={`flex items-center gap-2 p-2 rounded-xl border-2 border-[#0C1530] ${
                        draftCorrect === idx ? 'ring-3 ring-[#00A859] bg-[#ECFDF5]' : 'bg-white'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-base shrink-0 border border-[#0C1530]"
                        style={{
                          backgroundColor: st.hex,
                          color: idx === 2 ? '#0C1530' : '#FFFFFF',
                        }}
                      >
                        {st.shape}
                      </span>
                      <input
                        type="text"
                        value={draftOptions[idx]}
                        onChange={(e) => {
                          const next = [...draftOptions];
                          next[idx] = e.target.value;
                          setDraftOptions(next);
                        }}
                        placeholder={`Alternativa ${st.label}`}
                        className="flex-1 min-w-0 bg-transparent font-bold text-xs sm:text-sm focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setDraftCorrect(idx);
                        }}
                        title="Marcar como resposta correta"
                        className={`px-2 py-1 rounded-lg text-[10px] font-black border border-[#0C1530] cursor-pointer ${
                          draftCorrect === idx
                            ? 'bg-[#00A859] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {draftCorrect === idx ? '✔ CERTA' : 'Certa?'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-700">Tempo:</span>
                    {[10, 20, 30].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setDraftTime(sec)}
                        className={`px-2.5 py-1 rounded-lg border-2 border-[#0C1530] text-xs font-black cursor-pointer ${
                          draftTime === sec ? 'bg-[#FFD700] text-[#0C1530]' : 'bg-white text-slate-700'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="btn-n64 btn-n64-blue px-4 py-2 text-xs font-arcade"
                  >
                    <Plus className="w-4 h-4" />
                    <span>ADICIONAR PERGUNTA</span>
                  </button>
                </div>
              </form>

              {/* Lista de perguntas adicionadas */}
              {customQuestions.length > 0 && (
                <div className="space-y-2 max-h-48 overflow-y-auto pt-2 border-t-2 border-slate-200">
                  {customQuestions.map((cq, idx) => (
                    <div
                      key={cq.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border-2 border-[#0C1530]/20"
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-xs sm:text-sm text-[#0C1530] truncate">
                          {idx + 1}. {cq.prompt}
                        </div>
                        <div className="text-[11px] font-bold text-[#00A859]">
                          Correta: {ARENA_OPTIONS_STYLE[cq.correctIndex].shape}{' '}
                          {cq.options[cq.correctIndex]} • {cq.timeLimit}s
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomQuestions((prev) => prev.filter((item) => item.id !== cq.id))
                        }
                        className="btn-n64 btn-n64-red !p-1.5"
                        title="Remover pergunta"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleCreateRoom}
            className="btn-n64 btn-n64-green w-full py-4 font-arcade text-lg sm:text-xl"
          >
            <Sparkles className="w-6 h-6" />
            <span>GERAR PIN E ABRIR SALA AO VIVO!</span>
          </button>
        </div>
      </section>
    );
  }

  // Dados derivados da sala ativa
  const participants = getSortedParticipants(room);
  const currentQ = room.questions[room.currentQuestionIndex];
  const roundAnswers = room.answers?.[room.currentQuestionIndex] || {};
  const answeredCount = Object.keys(roundAnswers).length;
  const totalPlayers = participants.length;
  const formattedPin = `${room.pin.slice(0, 3)} ${room.pin.slice(3)}`;

  // =========================================================================
  // 2. SALA DE ESPERA (LOBBY DO TELÃO)
  // =========================================================================
  if (room.status === 'lobby') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10">
        {/* Marquee Gigante do PIN */}
        <div className="card-n64-dark text-white p-6 sm:p-8 mb-6 text-center relative overflow-hidden">
          <button
            type="button"
            onClick={handleCloseRoom}
            className="btn-n64 btn-n64-red px-3 py-1.5 text-xs absolute top-4 right-4"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Encerrar</span>
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-xs font-black mb-3">
            <span>🎮 ENTRE NA ARENA AO VIVO 64 COM O PIN:</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 my-2">
            <div className="px-6 sm:px-10 py-4 rounded-3xl bg-[#0038A8] border-[4px] border-[#FFD700] shadow-[0_8px_0_#040919] font-pixel text-4xl sm:text-6xl text-[#FFD700] tracking-widest select-all">
              {formattedPin}
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(room.pin).catch(() => {});
                soundEngine.playClick();
                setCopiedPin(true);
                setTimeout(() => setCopiedPin(false), 2000);
              }}
              className="btn-n64 btn-n64-yellow px-4 py-3 font-arcade text-xs sm:text-sm"
            >
              {copiedPin ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              <span>{copiedPin ? 'PIN COPIADO!' : 'COPIAR PIN'}</span>
            </button>
          </div>

          <p className="text-xs sm:text-sm font-bold text-white/85 mt-3">
            💡 Para testar agora mesmo: abra outra aba neste navegador em <strong>localhost:5173</strong>, clique em <strong>Arena Ao Vivo</strong> e digite o PIN acima (ou adicione Bots de Teste abaixo)!
          </p>
        </div>

        {/* Jogadores Conectados + Controles */}
        <div className="card-n64 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-[#0038A8] text-white border-[3px] border-[#0C1530] font-arcade text-base flex items-center gap-2">
                <Users className="w-5 h-5 text-[#FFD700]" />
                <span>{totalPlayers} JOGADORES</span>
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-slate-600">
                {room.questions.length} perguntas • {room.config.timePerQuestion}s/rodada
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCorrect(1);
                  const updated = liveArenaService.addTestBots(room.pin, 4);
                  if (updated) setRoom(updated);
                }}
                className="btn-n64 btn-n64-purple px-4 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <Bot className="w-4 h-4" />
                <span>ADICIONAR BOTS DE TESTE</span>
              </button>

              <button
                type="button"
                disabled={totalPlayers === 0}
                onClick={handleStartMatch}
                className="btn-n64 btn-n64-green px-6 py-3 font-arcade text-sm sm:text-base"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>INICIAR PARTIDA!</span>
              </button>
            </div>
          </div>

          {totalPlayers === 0 ? (
            <div className="py-12 text-center rounded-2xl bg-slate-100 border-[3px] border-dashed border-slate-300">
              <div className="text-4xl mb-2 animate-bounce-gentle">⏳</div>
              <div className="font-arcade text-base text-[#0C1530]">
                AGUARDANDO ALUNOS ENTRAREM NA SALA...
              </div>
              <p className="text-xs font-bold text-slate-500 mt-1">
                Assim que digitarem o PIN <strong>{formattedPin}</strong>, os avatares aparecem aqui em tempo real!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {participants.map((p) => (
                <div
                  key={p.id}
                  className="relative flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#EFF6FF] border-[3px] border-[#0C1530] shadow-[0_3px_0_#0C1530] animate-star-pop"
                >
                  <RetroAvatar avatarId={p.avatarId} size={42} />
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-sm text-[#0C1530] truncate">
                      {p.username}
                    </div>
                    {p.isBot && (
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-purple-200 text-purple-900">
                        BOT
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      const updated = liveArenaService.removeParticipant(room.pin, p.id);
                      if (updated) setRoom(updated);
                    }}
                    className="text-slate-400 hover:text-[#E60012] cursor-pointer p-1"
                    title="Remover da sala"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 3. CONTAGEM REGRESSIVA (3, 2, 1)
  // =========================================================================
  if (room.status === 'countdown') {
    return (
      <section className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="card-n64-dark text-white p-10 sm:p-14">
          <div className="font-arcade text-lg sm:text-2xl text-[#38BDF8] mb-4">
            PERGUNTA {room.currentQuestionIndex + 1} DE {room.questions.length}
          </div>
          <div
            key={countdownNum}
            className="font-arcade text-8xl sm:text-9xl text-[#FFD700] text-n64-shadow animate-star-pop my-4"
          >
            {countdownNum}
          </div>
          <div className="font-arcade text-xl text-white">PREPARE-SE! ⚡</div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 4. EXIBIÇÃO DA PERGUNTA AO VIVO (TELÃO)
  // =========================================================================
  if (room.status === 'question' && currentQ) {
    const limit = currentQ.timeLimit || room.config.timePerQuestion || 20;
    const pct = Math.round((timeLeft / limit) * 100);

    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-8">
        {/* Topo do Telão */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3.5 py-1.5 rounded-xl bg-[#0C1530] text-[#FFD700] border-2 border-[#FFD700] font-arcade text-xs sm:text-sm">
              PERGUNTA {room.currentQuestionIndex + 1} / {room.questions.length}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-white border-2 border-[#0C1530] text-[#0C1530] font-extrabold text-xs sm:text-sm">
              {currentQ.subjectLabel}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-[#0038A8] text-white border-2 border-[#0C1530] font-pixel text-xs">
              PIN: {formattedPin}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="px-4 py-1.5 rounded-xl bg-[#00A859] text-white border-[2.5px] border-[#0C1530] font-arcade text-sm flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>
                {answeredCount} / {totalPlayers} RESPOSTAS
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                const finished = liveArenaService.finishQuestion(room.pin);
                if (finished) setRoom(finished);
              }}
              className="btn-n64 btn-n64-red px-3.5 py-1.5 text-xs font-arcade"
            >
              ENCERRAR TEMPO
            </button>
          </div>
        </div>

        {/* Barra de Tempo Gigante */}
        <div className="flex items-center gap-3 mb-4">
          <div
            className={`px-4 py-2 rounded-2xl border-[3px] border-[#0C1530] font-pixel text-lg sm:text-2xl shrink-0 ${
              timeLeft <= 5
                ? 'bg-[#E60012] text-white animate-pulse'
                : 'bg-[#FFD700] text-[#0C1530]'
            }`}
          >
            {timeLeft}s
          </div>
          <div className="n64-progress-track h-5 flex-1">
            <div
              className={`n64-progress-fill ${
                timeLeft <= 5
                  ? 'bg-[#E60012]'
                  : timeLeft <= Math.ceil(limit * 0.5)
                  ? 'bg-[#F59E0B]'
                  : 'bg-[#00A859]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Card da Pergunta */}
        <div className="card-n64 p-5 sm:p-6 mb-4">
          {currentQ.visual && (
            <div className="mb-4 max-w-2xl mx-auto">
              <QuestionVisual visual={currentQ.visual} />
            </div>
          )}
          <h2 className="font-extrabold text-xl sm:text-3xl text-[#0C1530] text-center leading-snug">
            {currentQ.prompt}
          </h2>
        </div>

        {/* 4 Alternativas nas cores N64 com Formas Geométricas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {currentQ.options.map((opt, idx) => {
            const st = ARENA_OPTIONS_STYLE[idx];
            return (
              <div
                key={idx}
                className={`btn-n64 ${st.btnClass} !cursor-default p-4 sm:p-5 !justify-start text-left min-h-[82px]`}
              >
                <span className="w-12 h-12 rounded-2xl bg-[#0C1530]/25 border-2 border-[#0C1530]/40 flex items-center justify-center text-3xl font-black shrink-0">
                  {st.shape}
                </span>
                <span className="font-extrabold text-base sm:text-xl leading-snug">{opt}</span>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 5. RESULTADO DA QUESTÃO + GRÁFICO DE BARRAS RETRÔ
  // =========================================================================
  if (room.status === 'question_result' && currentQ) {
    const counts = [0, 0, 0, 0];
    Object.values(roundAnswers).forEach((ans) => {
      if (ans.optionIndex >= 0 && ans.optionIndex < 4) {
        counts[ans.optionIndex] += 1;
      }
    });
    const maxCount = Math.max(1, ...counts);
    const isLast = room.currentQuestionIndex >= room.questions.length - 1;

    return (
      <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-10">
        <div className="card-n64 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00A859] text-white border-2 border-[#0C1530] font-arcade text-xs">
              <BarChart3 className="w-4 h-4" />
              <span>RESULTADO DA RODADA {room.currentQuestionIndex + 1}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                const updated = liveArenaService.showLeaderboard(room.pin);
                if (updated) setRoom(updated);
              }}
              className="btn-n64 btn-n64-yellow px-5 py-2.5 font-arcade text-sm"
            >
              <span>{isLast ? 'VER PÓDIO FINAL 🏆' : 'VER PLACAR TOP 5'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <h3 className="font-extrabold text-lg sm:text-2xl text-[#0C1530] text-center mb-6">
            {currentQ.prompt}
          </h3>

          {/* Gráfico de Barras Retrô N64 */}
          <div className="grid grid-cols-4 gap-3 sm:gap-5 items-end h-52 max-w-2xl mx-auto px-2 pb-3 border-b-[4px] border-[#0C1530] mb-6">
            {ARENA_OPTIONS_STYLE.map((st, idx) => {
              const isRight = idx === currentQ.correctIndex;
              const barPct = Math.round((counts[idx] / maxCount) * 100);
              return (
                <div key={idx} className="flex flex-col items-center justify-end h-full">
                  <div className="font-arcade text-sm sm:text-lg text-[#0C1530] mb-1 flex items-center gap-1">
                    <span>{counts[idx]}</span>
                    {isRight && <CheckCircle2 className="w-5 h-5 text-[#00A859]" />}
                  </div>
                  <div
                    className={`w-full rounded-t-2xl border-[3px] border-b-0 border-[#0C1530] bg-gradient-to-b ${st.barBg} transition-all duration-500 flex items-center justify-center ${
                      isRight ? 'ring-4 ring-[#00A859]/60' : 'opacity-65'
                    }`}
                    style={{ height: `${Math.max(14, barPct)}%` }}
                  >
                    <span
                      className={`text-2xl sm:text-3xl font-black ${
                        idx === 2 ? 'text-[#0C1530]' : 'text-white'
                      }`}
                    >
                      {st.shape}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Destaque da resposta correta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQ.options.map((opt, idx) => {
              const st = ARENA_OPTIONS_STYLE[idx];
              const isRight = idx === currentQ.correctIndex;
              return (
                <div
                  key={idx}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border-[3px] border-[#0C1530] ${
                    isRight
                      ? 'bg-[#DCFCE7] ring-4 ring-[#00A859] shadow-[0_4px_0_#0C1530]'
                      : 'bg-slate-100 opacity-55'
                  }`}
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-black border-2 border-[#0C1530] shrink-0"
                    style={{
                      backgroundColor: st.hex,
                      color: idx === 2 ? '#0C1530' : '#FFFFFF',
                    }}
                  >
                    {st.shape}
                  </span>
                  <span className="font-extrabold text-sm sm:text-base text-[#0C1530] flex-1">
                    {opt}
                  </span>
                  {isRight && (
                    <span className="px-2.5 py-1 rounded-full bg-[#00A859] text-white text-xs font-black">
                      ✔ CORRETA
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 6. PLACAR INTERMEDIÁRIO (TOP 5 COM VARIAÇÃO DE POSIÇÃO)
  // =========================================================================
  if (room.status === 'leaderboard') {
    const top5 = participants.slice(0, 5);
    const maxScore = Math.max(100, top5[0]?.score || 100);

    return (
      <section className="max-w-4xl mx-auto px-3 sm:px-5 pb-10">
        <div className="card-n64-dark text-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <span className="px-3 py-1 rounded-full bg-[#FFD700] text-[#0C1530] font-black text-xs border-2 border-[#0C1530]">
                🏆 PLACAR INTERMEDIÁRIO
              </span>
              <h2 className="font-arcade text-2xl sm:text-3xl text-[#FFD700] text-n64-shadow mt-2">
                TOP 5 DA ARENA
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setCountdownNum(3);
                soundEngine.playTick();
                const updated = liveArenaService.advanceToNextQuestion(room.pin);
                if (updated) setRoom(updated);
              }}
              className="btn-n64 btn-n64-green px-6 py-3 font-arcade text-sm sm:text-base"
            >
              <span>PRÓXIMA PERGUNTA</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3">
            {top5.map((p, idx) => {
              const rank = idx + 1;
              const prevRank = room.previousRanks?.[p.id];
              const delta = prevRank ? prevRank - rank : 0;
              const barPct = Math.round((p.score / maxScore) * 100);

              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border-[3px] border-[#0C1530] ${
                    rank === 1
                      ? 'bg-gradient-to-r from-[#FFD700] to-[#F59E0B] text-[#0C1530]'
                      : 'bg-[#1A2F6E] text-white'
                  }`}
                >
                  <span className="w-10 h-10 rounded-xl bg-[#0C1530] text-[#FFD700] font-arcade text-base flex items-center justify-center shrink-0">
                    {rank}º
                  </span>
                  <RetroAvatar avatarId={p.avatarId} size={44} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-arcade text-sm sm:text-base truncate">
                        {p.username}
                      </span>
                      {p.streak >= 2 && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FF6B00] text-white text-[10px] font-black border border-[#0C1530]">
                          <Flame className="w-3 h-3 fill-[#FFD700]" />
                          {p.streak}x
                        </span>
                      )}
                      {prevRank && delta !== 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                            delta > 0
                              ? 'bg-[#00A859] text-white'
                              : 'bg-[#E60012] text-white'
                          }`}
                        >
                          {delta > 0 ? `▲ +${delta}` : `▼ ${delta}`}
                        </span>
                      )}
                    </div>
                    <div className="n64-progress-track h-2.5 mt-1.5">
                      <div
                        className="n64-progress-fill bg-gradient-to-r from-[#38BDF8] to-[#22E584]"
                        style={{ width: `${Math.max(8, barPct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-pixel text-sm sm:text-base">{p.score}</div>
                    {p.lastRoundPoints > 0 && (
                      <div
                        className={`text-[11px] font-black ${
                          rank === 1 ? 'text-[#065F46]' : 'text-[#22E584]'
                        }`}
                      >
                        +{p.lastRoundPoints}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // 7. PÓDIO FINAL ANIMADO (1º OURO, 2º PRATA, 3º BRONZE)
  // =========================================================================
  const top1 = participants[0] || null;
  const top2 = participants[1] || null;
  const top3 = participants[2] || null;

  const renderPodium = (player, place) => {
    const cfg = {
      1: {
        order: 'order-1 sm:order-2',
        h: 'h-40 sm:h-48',
        bg: 'from-[#FFF066] via-[#FFD700] to-[#D97706]',
        label: '1º OURO',
        size: 80,
      },
      2: {
        order: 'order-2 sm:order-1',
        h: 'h-30 sm:h-36',
        bg: 'from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8]',
        label: '2º PRATA',
        size: 66,
      },
      3: {
        order: 'order-3 sm:order-3',
        h: 'h-24 sm:h-30',
        bg: 'from-[#FDBA74] via-[#EA580C] to-[#9A3412]',
        label: '3º BRONZE',
        size: 60,
      },
    }[place];

    if (!player) return <div className={cfg.order} />;

    return (
      <div className={`${cfg.order} flex flex-col items-center justify-end animate-star-pop`}>
        {place === 1 && (
          <Crown className="w-11 h-11 text-[#FFD700] fill-[#FFD700] mb-1 animate-bounce-gentle" />
        )}
        <RetroAvatar avatarId={player.avatarId} size={cfg.size} className="mb-2" />
        <div className="font-arcade text-base text-white text-n64-sm-shadow truncate max-w-[150px]">
          {player.username}
        </div>
        <div className="font-pixel text-xs text-[#FFD700] mb-2">{player.score} pts</div>
        <div
          className={`w-full ${cfg.h} rounded-t-2xl border-[3.5px] border-b-0 border-[#0C1530] bg-gradient-to-b ${cfg.bg} flex flex-col items-center justify-center text-[#0C1530] p-2`}
        >
          <span className="font-arcade text-2xl">{place}º</span>
          <span className="text-xs font-black">{cfg.label}</span>
          <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0C1530]/80 text-[#FFD700] text-[11px] font-black">
            <PowerStar size={13} />
            <span>
              {player.correctCount}/{room.questions.length}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-12">
      <ConfettiBurst active />

      <div className="card-n64-dark text-white p-6 sm:p-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFD700] text-[#0C1530] font-black text-xs border-2 border-[#0C1530] mb-3">
          <Trophy className="w-4 h-4" />
          <span>FIM DA PARTIDA • ARENA AO VIVO 64</span>
        </div>

        <h2 className="font-arcade text-3xl sm:text-5xl text-[#FFD700] text-n64-shadow mb-6">
          PÓDIO DOS CAMPEÕES!
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end max-w-3xl mx-auto pt-4 border-b-[4px] border-[#FFD700] mb-8">
          {renderPodium(top2, 2)}
          {renderPodium(top1, 1)}
          {renderPodium(top3, 3)}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              const restarted = liveArenaService.restartRoom(room.pin);
              if (restarted) setRoom(restarted);
            }}
            className="btn-n64 btn-n64-green px-6 py-3.5 font-arcade text-sm sm:text-base"
          >
            <RotateCcw className="w-5 h-5" />
            <span>JOGAR NOVAMENTE (MESMO PIN)</span>
          </button>

          <button
            type="button"
            onClick={handleCloseRoom}
            className="btn-n64 btn-n64-red px-6 py-3.5 font-arcade text-sm sm:text-base"
          >
            <Shuffle className="w-5 h-5" />
            <span>ENCERRAR SALA</span>
          </button>
        </div>
      </div>
    </section>
  );
}
