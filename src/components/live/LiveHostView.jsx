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
  Music,
  Volume2,
  Save,
  FolderOpen,
  AlertTriangle,
} from 'lucide-react';
import QRCode from 'qrcode';
import { WORLDS } from '../../data';
import {
  liveArenaService,
  getSortedParticipants,
} from '../../services/liveArenaService';
import { customQuizService } from '../../services/customQuizService';
import { soundEngine } from '../../utils/soundEngine';
import { speakTextPTBR, isSpeechSupported, stopSpeaking } from '../../utils/speechHelper';
import { ConfettiBurst, PowerStar, RetroAvatar } from '../N64Art';
import { QuestionVisual } from '../QuestionVisual';
import { ARENA_OPTIONS_STYLE } from './arenaConstants';

const SOURCE_OPTIONS = [
  ...WORLDS.map((w) => ({ id: w.id, label: w.subject, sub: w.name, emoji: w.emoji })),
  { id: 'aleatorio', label: 'Modo Aleatório', sub: 'Mistura todos os 5 mundos!', emoji: '🎲' },
  { id: 'personalizado', label: 'Quiz Personalizado', sub: 'Crie suas próprias perguntas', emoji: '✏️' },
];

const WORLD_IDS = WORLDS.map((w) => w.id);

export function LiveHostView({ onExit }) {
  // Estado de configuração da sala (seleção múltipla de fontes + dificuldade!)
  const [selectedSources, setSelectedSources] = useState(['informatica']);
  const [difficulty, setDifficulty] = useState('facil');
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

  // Estado de quizzes salvos no Supabase
  const [savedQuizzes, setSavedQuizzes] = useState([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizSavedMsg, setQuizSavedMsg] = useState('');

  // Estado da sala ativa
  const [room, setRoom] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [musicOn, setMusicOn] = useState(() => soundEngine.isArenaMusicPlaying());
  const [copiedPin, setCopiedPin] = useState(false);
  const [countdownNum, setCountdownNum] = useState(3);
  const [timeLeft, setTimeLeft] = useState(20);
  // Estágio de suspense do Pódio Final: 0=tambores, 1=3º Bronze, 2=2º Prata, 3=suspense 1º, 4=1º CAMPEÃO!
  const [podiumStep, setPodiumStep] = useState(0);

  const botTimersRef = useRef([]);

  const clearBotTimers = () => {
    botTimersRef.current.forEach(clearTimeout);
    botTimersRef.current = [];
  };

  // Carrega quizzes personalizados salvos na nuvem
  useEffect(() => {
    let active = true;
    customQuizService.listQuizzes().then((list) => {
      if (active) setSavedQuizzes(list);
    });
    return () => {
      active = false;
    };
  }, []);

  // Gera QR Code automaticamente quando a sala é criada
  useEffect(() => {
    if (!room?.pin) return undefined;
    let active = true;
    const joinUrl = `${window.location.origin}/?arena=${room.pin}`;
    QRCode.toDataURL(joinUrl, {
      width: 184,
      margin: 1,
      color: { dark: '#0C1530', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [room?.pin]);

  // Inscrição em tempo real na sala criada
  useEffect(() => {
    if (!room?.pin) return undefined;
    const unsub = liveArenaService.subscribeRoom(room.pin, (updated) => {
      if (updated) setRoom(updated);
    });
    return unsub;
  }, [room?.pin]);

  // Limpeza ao desmontar
  useEffect(
    () => () => {
      clearBotTimers();
      soundEngine.stopArenaMusic();
      stopSpeaking();
    },
    []
  );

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
    const t3 = setTimeout(async () => {
      soundEngine.playTab();
      const opened = await liveArenaService.openQuestion(pin);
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
      const timer = setTimeout(async () => {
        const latest = await liveArenaService.getRoom(pin);
        if (!latest || latest.status !== 'question' || latest.currentQuestionIndex !== qIdx) return;
        const willBeRight = Math.random() < 0.72;
        let pick = currentQ.correctIndex;
        if (!willBeRight) {
          const wrongs = [0, 1, 2, 3].filter((i) => i !== currentQ.correctIndex);
          pick = wrongs[Math.floor(Math.random() * wrongs.length)];
        }
        const after = await liveArenaService.submitAnswer(pin, bot.id, pick);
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
          liveArenaService.finishQuestion(pin).then((finished) => {
            if (finished) setRoom(finished);
          });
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
      const t = setTimeout(async () => {
        soundEngine.playCorrect(2);
        const finished = await liveArenaService.finishQuestion(room.pin);
        if (finished) setRoom(finished);
      }, 650);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [room]);

  // Cerimônia dramática de revelação do Pódio Final (3º -> 2º -> Suspense -> 1º CAMPEÃO!)
  useEffect(() => {
    if (room?.status !== 'podium') return undefined;

    soundEngine.playDrumroll(1.3);
    const t1 = setTimeout(() => {
      setPodiumStep(1); // 3º lugar (Bronze)
      soundEngine.playStar(0);
    }, 1450);

    const t2 = setTimeout(() => {
      soundEngine.playDrumroll(0.95);
    }, 2350);

    const t3 = setTimeout(() => {
      setPodiumStep(2); // 2º lugar (Prata)
      soundEngine.playStar(1);
    }, 3350);

    const t4 = setTimeout(() => {
      setPodiumStep(3); // Suspense máximo para o Campeão!
      soundEngine.playDrumroll(1.45);
    }, 4350);

    const t5 = setTimeout(() => {
      setPodiumStep(4); // 1º LUGAR — CAMPEÃO + Confete + Fanfarra!
      soundEngine.playVictory();
      setTimeout(() => soundEngine.playLevelUp(), 850);
    }, 5900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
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

  const hasCustomSelected = selectedSources.includes('personalizado');
  const onlyCustomSelected = selectedSources.length === 1 && hasCustomSelected;
  const allWorldsSelected = WORLD_IDS.every((id) => selectedSources.includes(id));

  const toggleSource = (id) => {
    soundEngine.playClick();
    setSetupError('');

    if (id === 'aleatorio') {
      // Seleciona todas as 5 matérias de uma vez
      setSelectedSources((prev) =>
        WORLD_IDS.every((wId) => prev.includes(wId)) ? ['informatica'] : [...WORLD_IDS]
      );
      return;
    }

    setSelectedSources((prev) => {
      if (prev.includes(id)) {
        const next = prev.filter((item) => item !== id);
        return next.length > 0 ? next : prev; // mantém ao menos 1 fonte selecionada
      }
      return [...prev, id];
    });
  };

  const handleCreateRoom = async () => {
    if (selectedSources.length === 0) {
      setSetupError('Selecione pelo menos 1 fonte de perguntas!');
      soundEngine.playWrong();
      return;
    }
    if (hasCustomSelected && customQuestions.length === 0) {
      setSetupError('Adicione pelo menos 1 pergunta ao seu Quiz Personalizado (ou desmarque-o)!');
      soundEngine.playWrong();
      return;
    }
    soundEngine.playVictory();
    const created = await liveArenaService.createRoom({
      source: onlyCustomSelected ? 'personalizado' : selectedSources[0],
      sources: selectedSources,
      difficulty,
      count: onlyCustomSelected ? customQuestions.length : questionCount,
      timePerQuestion,
      customQuestions,
    });
    setRoom(created);
  };

  const handleStartMatch = async () => {
    if (!room) return;
    setCountdownNum(3);
    soundEngine.playTick();
    const updated = await liveArenaService.startCountdown(room.pin);
    if (updated) setRoom(updated);
  };

  const handleCloseRoom = async () => {
    soundEngine.playClick();
    soundEngine.stopArenaMusic();
    setMusicOn(false);
    stopSpeaking();
    clearBotTimers();
    if (room?.pin) {
      await liveArenaService.closeRoom(room.pin);
    }
    setRoom(null);
    onExit();
  };

  const handleToggleMusic = () => {
    if (soundEngine.isArenaMusicPlaying()) {
      soundEngine.stopArenaMusic();
      setMusicOn(false);
    } else {
      soundEngine.startArenaMusic();
      setMusicOn(soundEngine.isArenaMusicPlaying());
    }
  };

  const handleSaveCustomQuiz = async () => {
    const res = await customQuizService.saveQuiz({
      title: quizTitle,
      questions: customQuestions,
    });
    if (!res.ok) {
      setSetupError(res.error);
      soundEngine.playWrong();
      return;
    }
    soundEngine.playCorrect(2);
    setQuizTitle('');
    setSavedQuizzes((prev) => [res.quiz, ...prev]);
    setQuizSavedMsg(`Quiz "${res.quiz.title}" salvo no Supabase!`);
    setTimeout(() => setQuizSavedMsg(''), 3000);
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

          {/* Fonte das Perguntas (Seleção Múltipla!) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <label className="block font-arcade text-xs sm:text-sm text-[#0C1530]">
                1. FONTES DAS PERGUNTAS (ESCOLHA 1 OU COMBINE VÁRIAS):
              </label>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] border-2 border-[#0038A8] text-[#0038A8] text-xs font-black">
                {selectedSources.length}{' '}
                {selectedSources.length === 1 ? 'fonte marcada' : 'fontes marcadas'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {SOURCE_OPTIONS.map((opt) => {
                const active =
                  opt.id === 'aleatorio'
                    ? allWorldsSelected
                    : selectedSources.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleSource(opt.id)}
                    className={`relative p-3 rounded-2xl border-[3px] text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FEF3C7] border-[#0C1530] shadow-[0_4px_0_#0C1530] -translate-y-0.5'
                        : 'bg-white border-slate-300 hover:border-[#0038A8]'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#00A859] border-2 border-[#0C1530] text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                    <div className="text-2xl mb-1">{opt.emoji}</div>
                    <div className="font-arcade text-xs text-[#0C1530] leading-tight pr-6">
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

          {/* Dificuldade, Quantidade e Tempo (sempre visível quando há matérias selecionadas) */}
          {!onlyCustomSelected && (
            <div className="space-y-4">
              <div>
                <label className="block font-arcade text-xs sm:text-sm text-[#0C1530] mb-2">
                  2. NÍVEL DE DIFICULDADE:
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'facil', label: '🟢 FÁCIL', sub: 'Fases 1 e 2 (Iniciante)', activeClass: 'btn-n64-green' },
                    { id: 'medio', label: '🟡 MÉDIO', sub: 'Fases 2, 3 e 4', activeClass: 'btn-n64-yellow' },
                    { id: 'dificil', label: '🔴 DIFÍCIL', sub: 'Fases 4 e 5 (Desafio)', activeClass: 'btn-n64-red' },
                  ].map((lvl) => {
                    const active = difficulty === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setDifficulty(lvl.id);
                        }}
                        className={`btn-n64 flex-col py-2.5 px-2 text-center ${
                          active ? `${lvl.activeClass} ring-3 ring-[#FFD700]` : 'btn-n64-white'
                        }`}
                      >
                        <span className="font-arcade text-xs sm:text-sm leading-tight">
                          {lvl.label}
                        </span>
                        <span
                          className={`text-[10px] font-bold leading-tight mt-0.5 ${
                            active ? 'opacity-95' : 'text-slate-500'
                          }`}
                        >
                          {lvl.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-arcade text-xs sm:text-sm text-[#0C1530] mb-2">
                    3. QUANTIDADE DE PERGUNTAS:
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
                    4. TEMPO POR QUESTÃO:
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
            </div>
          )}

          {/* Construtor de Quiz Personalizado (aparece sempre que 'Quiz Personalizado' estiver marcado) */}
          {hasCustomSelected && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border-[3px] border-[#0C1530] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-arcade text-sm sm:text-base text-[#0038A8] flex items-center gap-2">
                  <Edit3 className="w-4 h-4" />
                  <span>CRIAR PERGUNTAS PERSONALIZADAS ({customQuestions.length})</span>
                </h3>
              </div>

              {quizSavedMsg && (
                <div className="p-2.5 rounded-xl bg-[#DCFCE7] border-2 border-[#00A859] text-[#14532D] text-xs font-extrabold">
                  ✅ {quizSavedMsg}
                </div>
              )}

              {/* Quizzes salvos anteriormente pelo professor */}
              {savedQuizzes.length > 0 && (
                <div className="p-3 rounded-xl bg-[#EFF6FF] border-2 border-[#0038A8]/40 space-y-2">
                  <div className="text-xs font-black text-[#0038A8] flex items-center gap-1.5">
                    <FolderOpen className="w-4 h-4" />
                    <span>QUIZZES SALVOS NA NUVEM ({savedQuizzes.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {savedQuizzes.map((sq) => (
                      <div
                        key={sq.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border-2 border-[#0C1530] text-xs font-extrabold"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setCustomQuestions(sq.questions || []);
                            setQuizSavedMsg(`Quiz "${sq.title}" carregado!`);
                            setTimeout(() => setQuizSavedMsg(''), 2500);
                          }}
                          className="text-[#0038A8] hover:underline cursor-pointer"
                        >
                          📂 {sq.title} ({(sq.questions || []).length}q)
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            soundEngine.playClick();
                            await customQuizService.deleteQuiz(sq.id);
                            setSavedQuizzes((prev) => prev.filter((item) => item.id !== sq.id));
                          }}
                          className="text-slate-400 hover:text-[#E60012] cursor-pointer"
                          title="Excluir quiz salvo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Salvar quiz atual na nuvem */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={quizTitle}
                  onChange={(e) => {
                    setQuizTitle(e.target.value);
                    setSetupError('');
                  }}
                  placeholder="Nome para salvar este quiz (ex: Revisão 6º Ano)"
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border-2 border-[#0C1530] bg-white font-bold text-xs sm:text-sm"
                />
                <button
                  type="button"
                  onClick={handleSaveCustomQuiz}
                  className="btn-n64 btn-n64-green px-3.5 py-2 text-xs font-arcade"
                >
                  <Save className="w-4 h-4" />
                  <span>SALVAR QUIZ</span>
                </button>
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
        {/* Marquee Gigante do PIN + QR Code */}
        <div className="card-n64-dark text-white p-6 sm:p-8 mb-6 text-center relative overflow-hidden">
          <div className="flex items-center gap-2 absolute top-4 right-4">
            <button
              type="button"
              onClick={handleToggleMusic}
              className={`btn-n64 px-3 py-1.5 text-xs ${
                musicOn ? 'btn-n64-green' : 'btn-n64-white'
              }`}
              title="Ligar/Desligar Música Retrô da Arena"
            >
              <Music className="w-4 h-4" />
              <span className="hidden sm:inline">{musicOn ? 'Música ON' : 'Música'}</span>
            </button>
            <button
              type="button"
              onClick={handleCloseRoom}
              className="btn-n64 btn-n64-red px-3 py-1.5 text-xs"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Encerrar</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] text-xs font-black mb-4">
            <span>🎮 ENTRE NA ARENA AO VIVO 64 PELO PIN OU QR CODE:</span>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-center gap-5 sm:gap-8 my-2">
            {/* QR Code para alunos entrarem apontando a câmera */}
            {qrDataUrl && (
              <div className="flex flex-col items-center bg-white p-2.5 rounded-2xl border-[4px] border-[#FFD700] shadow-[0_6px_0_#040919]">
                <img
                  src={qrDataUrl}
                  alt={`QR Code para entrar na sala ${room.pin}`}
                  className="w-36 h-36 sm:w-40 sm:h-40 rounded-lg"
                />
                <span className="mt-1 text-[10px] font-black text-[#0C1530] uppercase">
                  📱 Aponte a câmera!
                </span>
              </div>
            )}

            <div className="flex flex-col items-center gap-3">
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
                className="btn-n64 btn-n64-yellow px-4 py-2.5 font-arcade text-xs sm:text-sm"
              >
                {copiedPin ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedPin ? 'PIN COPIADO!' : 'COPIAR PIN'}</span>
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm font-bold text-white/85 mt-3">
            🌐 Os alunos podem entrar de qualquer celular ou computador acessando <strong>saber64.vercel.app</strong> → <strong>Arena Ao Vivo</strong> e digitando o PIN acima!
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
                onClick={async () => {
                  soundEngine.playCorrect(1);
                  const updated = await liveArenaService.addTestBots(room.pin, 4);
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
                    onClick={async () => {
                      soundEngine.playClick();
                      const updated = await liveArenaService.removeParticipant(room.pin, p.id);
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
              onClick={async () => {
                soundEngine.playClick();
                const finished = await liveArenaService.finishQuestion(room.pin);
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
        <div className="card-n64 p-5 sm:p-6 mb-4 relative">
          {isSpeechSupported() && (
            <button
              type="button"
              onClick={() => speakTextPTBR(currentQ.prompt)}
              className="btn-n64 btn-n64-yellow !p-2 absolute top-3 right-3"
              title="Ler pergunta em voz alta"
              aria-label="Ler pergunta em voz alta"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          )}
          {currentQ.visual && (
            <div className="mb-4 max-w-2xl mx-auto">
              <QuestionVisual visual={currentQ.visual} />
            </div>
          )}
          <h2 className="font-extrabold text-xl sm:text-3xl text-[#0C1530] text-center leading-snug pr-8">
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
              onClick={async () => {
                soundEngine.playTab();
                setPodiumStep(0);
                const updated = await liveArenaService.showLeaderboard(room.pin);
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
  // 6. PLACAR INTERMEDIÁRIO (NAS ÚLTIMAS 3 RODADAS MOSTRA O PÓDIO DE VERDADE!)
  // =========================================================================
  if (room.status === 'leaderboard') {
    const top5 = participants.slice(0, 5);
    const maxScore = Math.max(100, top5[0]?.score || 100);
    const remainingQuestions = room.questions.length - (room.currentQuestionIndex + 1);
    const isFinalStretch = remainingQuestions <= 3;

    const lbTop1 = top5[0] || null;
    const lbTop2 = top5[1] || null;
    const lbTop3 = top5[2] || null;
    const chasers = top5.slice(3);
    const gap1to2 = lbTop1 && lbTop2 ? Math.max(0, lbTop1.score - lbTop2.score) : 0;

    const renderMidPodiumSlot = (player, place) => {
      const cfg = {
        1: {
          order: 'order-1 sm:order-2',
          h: 'h-34 sm:h-40',
          bg: 'from-[#FFF066] via-[#FFD700] to-[#D97706]',
          label: '1º OURO',
          size: 72,
        },
        2: {
          order: 'order-2 sm:order-1',
          h: 'h-26 sm:h-30',
          bg: 'from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8]',
          label: '2º PRATA',
          size: 60,
        },
        3: {
          order: 'order-3 sm:order-3',
          h: 'h-22 sm:h-24',
          bg: 'from-[#FDBA74] via-[#EA580C] to-[#9A3412]',
          label: '3º BRONZE',
          size: 56,
        },
      }[place];

      if (!player) return <div className={cfg.order} />;

      const prevRank = room.previousRanks?.[player.id];
      const delta = prevRank ? prevRank - place : 0;

      return (
        <div className={`${cfg.order} flex flex-col items-center justify-end animate-podium-rise`}>
          {place === 1 && (
            <Crown className="w-9 h-9 text-[#FFD700] fill-[#FFD700] mb-1 animate-bounce-gentle" />
          )}
          <div className="relative mb-1.5">
            <RetroAvatar avatarId={player.avatarId} size={cfg.size} />
            {prevRank && delta !== 0 && (
              <span
                className={`absolute -top-2 -right-3 px-1.5 py-0.5 rounded-full text-[10px] font-black border-2 border-[#0C1530] ${
                  delta > 0 ? 'bg-[#00A859] text-white' : 'bg-[#E60012] text-white'
                }`}
              >
                {delta > 0 ? `▲+${delta}` : `▼${delta}`}
              </span>
            )}
          </div>
          <div className="font-arcade text-sm sm:text-base text-white text-n64-sm-shadow truncate max-w-[140px]">
            {player.username}
          </div>
          <div className="font-pixel text-xs text-[#FFD700] mb-1.5 flex items-center gap-1">
            <span>{player.score}</span>
            {player.lastRoundPoints > 0 && (
              <span className="text-[10px] text-[#22E584]">(+{player.lastRoundPoints})</span>
            )}
          </div>
          <div
            className={`w-full ${cfg.h} rounded-t-2xl border-[3.5px] border-b-0 border-[#0C1530] bg-gradient-to-b ${cfg.bg} flex flex-col items-center justify-center text-[#0C1530] p-2 ${
              place === 1 ? 'animate-champion-glow' : ''
            }`}
          >
            <span className="font-arcade text-xl sm:text-2xl">{place}º</span>
            <span className="text-[10px] font-black">{cfg.label}</span>
            {player.streak >= 2 && (
              <span className="mt-1 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FF6B00] text-white text-[10px] font-black border border-[#0C1530]">
                <Flame className="w-3 h-3 fill-[#FFD700]" />
                {player.streak}x
              </span>
            )}
          </div>
        </div>
      );
    };

    return (
      <section className="max-w-4xl mx-auto px-3 sm:px-5 pb-10">
        <div className="card-n64-dark text-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              {isFinalStretch ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E60012] text-white font-black text-xs border-2 border-[#FFD700] animate-pulse">
                  <Flame className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
                  <span>
                    RETA FINAL!{' '}
                    {remainingQuestions === 1
                      ? 'ÚLTIMA PERGUNTA DECISIVA!'
                      : `FALTAM SÓ ${remainingQuestions} PERGUNTAS!`}
                  </span>
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-[#FFD700] text-[#0C1530] font-black text-xs border-2 border-[#0C1530]">
                  🏆 PLACAR INTERMEDIÁRIO
                </span>
              )}
              <h2 className="font-arcade text-2xl sm:text-3xl text-[#FFD700] text-n64-shadow mt-2">
                {isFinalStretch ? 'DISPUTA PELO PÓDIO!' : 'TOP 5 DA ARENA'}
              </h2>
              {isFinalStretch && lbTop1 && lbTop2 && (
                <p className="text-xs sm:text-sm font-bold text-[#38BDF8] mt-0.5">
                  ⚡ Diferença entre 1º e 2º lugar: apenas <strong>{gap1to2} pontos</strong> — tudo pode virar!
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={async () => {
                setCountdownNum(3);
                setPodiumStep(0);
                soundEngine.playTick();
                const updated = await liveArenaService.advanceToNextQuestion(room.pin);
                if (updated) setRoom(updated);
              }}
              className="btn-n64 btn-n64-green px-6 py-3 font-arcade text-sm sm:text-base"
            >
              <span>
                {remainingQuestions === 1 ? 'ÚLTIMA PERGUNTA! 🔥' : 'PRÓXIMA PERGUNTA'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          {isFinalStretch ? (
            <>
              {/* Pódio de Verdade nas últimas 3 rodadas! */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end max-w-2xl mx-auto pt-6 border-b-[4px] border-[#FFD700] mb-5">
                {renderMidPodiumSlot(lbTop2, 2)}
                {renderMidPodiumSlot(lbTop1, 1)}
                {renderMidPodiumSlot(lbTop3, 3)}
              </div>

              {/* 4º e 5º na cola do pódio */}
              {chasers.length > 0 && (
                <div className="space-y-2 max-w-2xl mx-auto">
                  <div className="text-[11px] font-black uppercase text-white/70 text-center">
                    🔥 Na cola do Pódio:
                  </div>
                  {chasers.map((p, idx) => {
                    const rank = idx + 4;
                    const gapToPodium = lbTop3 ? Math.max(0, lbTop3.score - p.score) : 0;
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#1A2F6E] border-2 border-[#0C1530]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-lg bg-[#0C1530] text-[#FFD700] font-arcade text-sm flex items-center justify-center shrink-0">
                            {rank}º
                          </span>
                          <RetroAvatar avatarId={p.avatarId} size={36} />
                          <span className="font-arcade text-sm truncate">{p.username}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-pixel text-xs text-[#FFD700]">{p.score} pts</span>
                          {gapToPodium > 0 && (
                            <div className="text-[10px] font-bold text-[#38BDF8]">
                              -{gapToPodium} pts do pódio
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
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
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // 7. PÓDIO FINAL COM SUSPENSE (3º BRONZE -> 2º PRATA -> 1º OURO CAMPEÃO!)
  // =========================================================================
  const top1 = participants[0] || null;
  const top2 = participants[1] || null;
  const top3 = participants[2] || null;

  const isPlaceRevealed = (place) => {
    if (place === 3) return podiumStep >= 1;
    if (place === 2) return podiumStep >= 2;
    if (place === 1) return podiumStep >= 4;
    return false;
  };

  const renderPodium = (player, place) => {
    const cfg = {
      1: {
        order: 'order-1 sm:order-2',
        h: 'h-44 sm:h-52',
        bg: 'from-[#FFF066] via-[#FFD700] to-[#D97706]',
        label: '1º OURO',
        size: 86,
      },
      2: {
        order: 'order-2 sm:order-1',
        h: 'h-32 sm:h-38',
        bg: 'from-[#F1F5F9] via-[#CBD5E1] to-[#94A3B8]',
        label: '2º PRATA',
        size: 68,
      },
      3: {
        order: 'order-3 sm:order-3',
        h: 'h-26 sm:h-30',
        bg: 'from-[#FDBA74] via-[#EA580C] to-[#9A3412]',
        label: '3º BRONZE',
        size: 62,
      },
    }[place];

    if (!player) return <div className={cfg.order} />;

    const revealed = isPlaceRevealed(place);
    const waitingChampion = place === 1 && podiumStep === 3;

    if (!revealed) {
      return (
        <div className={`${cfg.order} flex flex-col items-center justify-end`}>
          <div
            className={`w-16 h-16 rounded-2xl border-[3px] border-dashed flex items-center justify-center font-arcade text-2xl mb-3 ${
              waitingChampion
                ? 'border-[#FFD700] bg-[#FFD700]/20 text-[#FFD700] animate-bounce'
                : 'border-white/30 bg-white/5 text-white/40'
            }`}
          >
            {waitingChampion ? '👑' : '?'}
          </div>
          <div
            className={`w-full ${cfg.h} rounded-t-2xl border-[3.5px] border-b-0 border-[#0C1530] bg-white/10 flex flex-col items-center justify-center p-2 ${
              waitingChampion ? 'ring-4 ring-[#FFD700] animate-pulse' : 'opacity-50'
            }`}
          >
            <span className="font-arcade text-xl text-white/70">{place}º</span>
            <span className="text-[10px] font-black text-[#FFD700]">
              {waitingChampion ? 'RUFEM OS TAMBORES!' : 'AGUARDE...'}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className={`${cfg.order} flex flex-col items-center justify-end animate-podium-rise`}>
        {place === 1 && (
          <Crown className="w-12 h-12 text-[#FFD700] fill-[#FFD700] mb-1.5 animate-bounce-gentle drop-shadow-[0_4px_0_#0C1530]" />
        )}
        <RetroAvatar
          avatarId={player.avatarId}
          size={cfg.size}
          className={`mb-2 ${place === 1 ? 'ring-4 ring-[#FFD700]' : ''}`}
        />
        <div className="font-arcade text-base sm:text-lg text-white text-n64-sm-shadow truncate max-w-[155px]">
          {player.username}
        </div>
        <div className="font-pixel text-xs text-[#FFD700] mb-2">{player.score} pts</div>
        <div
          className={`w-full ${cfg.h} rounded-t-2xl border-[3.5px] border-b-0 border-[#0C1530] bg-gradient-to-b ${cfg.bg} flex flex-col items-center justify-center text-[#0C1530] p-2 ${
            place === 1 ? 'animate-champion-glow' : ''
          }`}
        >
          <span className="font-arcade text-2xl sm:text-3xl">{place}º</span>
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

  const suspenseHeadline =
    podiumStep === 0
      ? '🥁 RUFEM OS TAMBORES...'
      : podiumStep === 1
      ? '🥉 3º LUGAR REVELADO!'
      : podiumStep === 2
      ? '🥈 2º LUGAR REVELADO!'
      : podiumStep === 3
      ? '👑 E O GRANDE CAMPEÃO É...'
      : `🏆 CAMPEÃO: ${top1 ? top1.username.toUpperCase() : 'PÓDIO DOS CAMPEÕES!'}`;

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-12">
      <ConfettiBurst active={podiumStep >= 4} />

      <div className="card-n64-dark text-white p-6 sm:p-8 text-center relative">
        {podiumStep < 4 && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playVictory();
              setPodiumStep(4);
            }}
            className="btn-n64 btn-n64-white px-3 py-1.5 text-[11px] absolute top-4 right-4 opacity-80 hover:opacity-100"
          >
            Pular suspense ⏭
          </button>
        )}

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFD700] text-[#0C1530] font-black text-xs border-2 border-[#0C1530] mb-3">
          <Trophy className="w-4 h-4" />
          <span>FIM DA PARTIDA • ARENA AO VIVO 64</span>
        </div>

        <h2
          key={podiumStep}
          className="font-arcade text-2xl sm:text-5xl text-[#FFD700] text-n64-shadow mb-4 animate-star-pop"
        >
          {suspenseHeadline}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end max-w-3xl mx-auto pt-10 border-b-[4px] border-[#FFD700] mb-7">
          {renderPodium(top2, 2)}
          {renderPodium(top1, 1)}
          {renderPodium(top3, 3)}
        </div>

        {/* Relatório Pedagógico: Perguntas que a turma mais errou */}
        {(() => {
          const stats = (room.questions || []).map((q, idx) => {
            const ansMap = room.answers?.[idx] || room.answers?.[String(idx)] || {};
            const ansList = Object.values(ansMap);
            const total = ansList.length;
            const rights = ansList.filter((a) => a.isCorrect).length;
            const accuracy = total > 0 ? Math.round((rights / total) * 100) : 0;
            return { idx, prompt: q.prompt, correctOpt: q.options[q.correctIndex], accuracy, total, rights };
          });
          const hardest = [...stats]
            .filter((s) => s.total > 0 && s.accuracy < 100)
            .sort((a, b) => a.accuracy - b.accuracy)
            .slice(0, 3);

          if (hardest.length === 0) return null;

          return (
            <div className="text-left max-w-3xl mx-auto mb-7 p-4 sm:p-5 rounded-2xl bg-[#1A2F6E] border-[3px] border-[#FFD700]">
              <div className="font-arcade text-sm sm:text-base text-[#FFD700] flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5" />
                <span>DIAGNÓSTICO DA TURMA — PARA REVISAR EM AULA</span>
              </div>
              <div className="space-y-2.5">
                {hardest.map((item) => (
                  <div
                    key={item.idx}
                    className="p-3 rounded-xl bg-[#0C1530]/75 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold text-xs sm:text-sm text-white">
                        Q{item.idx + 1}: {item.prompt}
                      </div>
                      <div className="text-[11px] font-bold text-[#22E584] mt-0.5">
                        ✔ Resposta correta: {item.correctOpt}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-xl font-arcade text-xs shrink-0 self-start sm:self-center ${
                        item.accuracy < 50
                          ? 'bg-[#E60012] text-white'
                          : 'bg-[#F59E0B] text-[#0C1530]'
                      }`}
                    >
                      {item.accuracy}% acertaram ({item.rights}/{item.total})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={async () => {
              soundEngine.playTab();
              const restarted = await liveArenaService.restartRoom(room.pin);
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
