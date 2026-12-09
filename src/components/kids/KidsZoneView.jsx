import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Volume2,
  Sparkles,
  RotateCcw,
  Eraser,
  CheckCircle2,
} from 'lucide-react';
import { ConfettiBurst, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';
import { speakTextPTBR, stopSpeaking } from '../../utils/speechHelper';
import {
  KidsMemoryGame,
  KidsSortBoxesGame,
  KidsCountStarsGame,
  KidsPianoGame,
} from './KidsExtraGames';

// =========================================================================
// DADOS DAS ATIVIDADES DO MODO KIDS (4–7 ANOS)
// =========================================================================

const BALLOON_COLORS = [
  { bg: '#FF4D5E', border: '#991B1B', emoji: '🎈' },
  { bg: '#FFD700', border: '#92400E', emoji: '⭐' },
  { bg: '#38BDF8', border: '#0369A1', emoji: '🎈' },
  { bg: '#22E584', border: '#065F46', emoji: '🌟' },
  { bg: '#C084FC', border: '#6B21A8', emoji: '🎈' },
  { bg: '#FB923C', border: '#9A3412', emoji: '✨' },
];

const KEY_SETS = {
  vogais: { label: 'Vogais (A E I O U)', keys: ['A', 'E', 'I', 'O', 'U'] },
  alfabeto: {
    label: 'Alfabeto (A–Z)',
    keys: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  },
  numeros: {
    label: 'Números (0–9)',
    keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  },
};

const SIMPLE_KEYBOARD_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const KIDS_HARDWARE_ITEMS = [
  {
    id: 'mouse',
    name: 'MOUSE',
    article: 'o',
    image: '/images/hardware/mouse.png',
    speakWin: 'Isso mesmo! Esse é o Mouse, ele mexe a setinha na tela!',
    basic: true,
  },
  {
    id: 'teclado',
    name: 'TECLADO',
    article: 'o',
    image: '/images/hardware/teclado.png',
    speakWin: 'Muito bem! Esse é o Teclado, onde apertamos as letras e números!',
    basic: true,
  },
  {
    id: 'monitor',
    name: 'MONITOR',
    article: 'o',
    image: '/images/hardware/monitor.png',
    speakWin: 'Parabéns! Esse é o Monitor, a tela onde vemos os desenhos e jogos!',
    basic: true,
  },
  {
    id: 'gabinete',
    name: 'GABINETE',
    article: 'o',
    image: '/images/hardware/gabinete.png',
    speakWin: 'Acertou! Esse é o Gabinete, a caixinha que guarda as peças do computador!',
    basic: true,
  },
  {
    id: 'cooler',
    name: 'VENTOINHA',
    article: 'a',
    image: '/images/hardware/cooler.png',
    speakWin: 'Demais! Essa é a Ventoinha, ela faz ventinho para esfriar o computador!',
    basic: false,
  },
  {
    id: 'cpu',
    name: 'CÉREBRO DO PC',
    article: 'o',
    image: '/images/hardware/cpu.png',
    speakWin: 'Show! Essa pecinha é o Cérebro do computador, que faz tudo funcionar!',
    basic: false,
  },
];

const PAINT_PALETTE = [
  { id: 'red', name: 'Vermelho', hex: '#EF4444' },
  { id: 'yellow', name: 'Amarelo', hex: '#FACC15' },
  { id: 'blue', name: 'Azul', hex: '#3B82F6' },
  { id: 'green', name: 'Verde', hex: '#22C55E' },
  { id: 'purple', name: 'Roxo', hex: '#A855F7' },
  { id: 'orange', name: 'Laranja', hex: '#FB923C' },
];

// Guias 6x6 (null = fundo branco livre, cor hex = guia suave para pintar)
const PAINT_TEMPLATES = [
  {
    id: 'coracao',
    label: '❤️ Coração',
    grid: [
      null, '#EF4444', null, null, '#EF4444', null,
      '#EF4444', '#EF4444', '#EF4444', '#EF4444', '#EF4444', '#EF4444',
      '#EF4444', '#EF4444', '#EF4444', '#EF4444', '#EF4444', '#EF4444',
      null, '#EF4444', '#EF4444', '#EF4444', '#EF4444', null,
      null, null, '#EF4444', '#EF4444', null, null,
      null, null, null, null, null, null,
    ],
  },
  {
    id: 'casinha',
    label: '🏠 Casinha',
    grid: [
      null, null, '#EF4444', '#EF4444', null, null,
      null, '#EF4444', '#EF4444', '#EF4444', '#EF4444', null,
      '#EF4444', '#EF4444', '#EF4444', '#EF4444', '#EF4444', '#EF4444',
      null, '#FACC15', '#3B82F6', '#FACC15', '#FACC15', null,
      null, '#FACC15', '#FACC15', '#FACC15', '#FB923C', null,
      '#22C55E', '#22C55E', '#22C55E', '#22C55E', '#22C55E', '#22C55E',
    ],
  },
  {
    id: 'estrela',
    label: '⭐ Estrela',
    grid: [
      null, null, '#FACC15', '#FACC15', null, null,
      null, null, '#FACC15', '#FACC15', null, null,
      '#FACC15', '#FACC15', '#FACC15', '#FACC15', '#FACC15', '#FACC15',
      null, '#FACC15', '#FACC15', '#FACC15', '#FACC15', null,
      null, '#FACC15', null, null, '#FACC15', null,
      '#FACC15', null, null, null, null, '#FACC15',
    ],
  },
  {
    id: 'robo',
    label: '🤖 Robô',
    grid: [
      null, null, '#FACC15', '#FACC15', null, null,
      null, '#3B82F6', '#3B82F6', '#3B82F6', '#3B82F6', null,
      null, '#3B82F6', '#22C55E', '#22C55E', '#3B82F6', null,
      '#A855F7', '#3B82F6', '#3B82F6', '#3B82F6', '#3B82F6', '#A855F7',
      null, '#3B82F6', '#FACC15', '#FACC15', '#3B82F6', null,
      null, '#3B82F6', null, null, '#3B82F6', null,
    ],
  },
  {
    id: 'livre',
    label: '🎨 Livre',
    grid: Array(36).fill(null),
  },
];

function createBalloon(id) {
  const style = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
  return {
    id,
    x: 10 + Math.floor(Math.random() * 76),
    y: 16 + Math.floor(Math.random() * 64),
    ...style,
  };
}

function pickRandom(arr, exclude = null) {
  const filtered = exclude ? arr.filter((x) => x !== exclude) : arr;
  const pool = filtered.length > 0 ? filtered : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildHardwareRound(includeExtra) {
  const pool = includeExtra
    ? KIDS_HARDWARE_ITEMS
    : KIDS_HARDWARE_ITEMS.filter((i) => i.basic);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const choices = shuffled.slice(0, 3);
  const target = choices[Math.floor(Math.random() * choices.length)];
  return { choices, target };
}

export function KidsZoneView({ currentPlayer, onSaveKidsResult, onExit }) {
  const [activity, setActivity] = useState('hub'); // 'hub' | 'pop' | 'keys' | 'hardware' | 'paint'
  const [confetti, setConfetti] = useState(false);

  // 1. Estoura-Estrelas
  const [balloons, setBalloons] = useState(() => [
    createBalloon('b1'),
    createBalloon('b2'),
    createBalloon('b3'),
    createBalloon('b4'),
  ]);
  const [poppedCount, setPoppedCount] = useState(0);
  const [popBurst, setPopBurst] = useState(null);

  // 2. Caça-Letras
  const [keySetId, setKeySetId] = useState('vogais');
  const [targetKey, setTargetKey] = useState('A');
  const [keyHits, setKeyHits] = useState(0);
  const [keyFeedback, setKeyFeedback] = useState('');

  // 3. Acha a Peça
  const [includeExtraHw, setIncludeExtraHw] = useState(false);
  const [hwRound, setHwRound] = useState(() => buildHardwareRound(false));
  const [hwHits, setHwHits] = useState(0);
  const [hwFeedback, setHwFeedback] = useState(null); // { ok: boolean, text: string }

  // 4. Pinta-Quadros
  const [templateId, setTemplateId] = useState('coracao');
  const [selectedColor, setSelectedColor] = useState(PAINT_PALETTE[0].hex);
  const [paintCells, setPaintCells] = useState(() => Array(36).fill(null));
  const [isDrawing, setIsDrawing] = useState(false);
  const [paintDoneBanner, setPaintDoneBanner] = useState(false);

  const balloonSeqRef = useRef(5);
  const targetKeyRef = useRef(targetKey);
  const keySetIdRef = useRef(keySetId);
  const keyHitsRef = useRef(keyHits);

  useEffect(() => {
    targetKeyRef.current = targetKey;
    keySetIdRef.current = keySetId;
    keyHitsRef.current = keyHits;
  }, [targetKey, keySetId, keyHits]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const triggerCelebration = (activityId, xpEarned = 20) => {
    setConfetti(true);
    soundEngine.playVictory();
    onSaveKidsResult?.({ activityId, stars: 3, xpEarned });
    setTimeout(() => setConfetti(false), 2200);
  };

  const speak = (text) => {
    stopSpeaking();
    speakTextPTBR(text);
  };

  // --- Atividade 1: Estoura-Estrelas ---
  const openPopActivity = () => {
    soundEngine.playClick();
    setPoppedCount(0);
    setBalloons([
      createBalloon('b1'),
      createBalloon('b2'),
      createBalloon('b3'),
      createBalloon('b4'),
    ]);
    setActivity('pop');
    speak('Estoura Estrelas! Clique nos balões e estrelas coloridos para estourar!');
  };

  const handlePopBalloon = (b) => {
    const nextCount = poppedCount + 1;
    soundEngine.playCorrect(nextCount);
    setPoppedCount(nextCount);
    setPopBurst({ x: b.x, y: b.y, id: Date.now() });
    setTimeout(() => setPopBurst(null), 350);

    balloonSeqRef.current += 1;
    const replacement = createBalloon(`b-${balloonSeqRef.current}`);
    setBalloons((prev) => prev.map((item) => (item.id === b.id ? replacement : item)));

    if (nextCount % 10 === 0) {
      triggerCelebration('pop', 25);
      speak(`Parabéns! Você estourou ${nextCount} estrelas!`);
    }
  };

  // --- Atividade 2: Caça-Letras no Teclado ---
  const openKeysActivity = (setId = 'vogais') => {
    soundEngine.playClick();
    const first = KEY_SETS[setId].keys[0];
    setKeySetId(setId);
    setTargetKey(first);
    setKeyHits(0);
    setKeyFeedback('');
    setActivity('keys');
    const prefix = setId === 'numeros' ? 'o número' : 'a letra';
    speak(`Caça Letras! Aperte ${prefix} ${first} no teclado!`);
  };

  const handleKeyPressKids = (pressedRaw) => {
    const pressed = pressedRaw.toUpperCase();
    const expected = targetKeyRef.current;
    const setId = keySetIdRef.current;

    if (pressed === expected) {
      const nextHits = keyHitsRef.current + 1;
      soundEngine.playCorrect(nextHits);
      setKeyHits(nextHits);
      setKeyFeedback(`⭐ Isso mesmo! Você apertou ${expected}!`);

      const nextKey = pickRandom(KEY_SETS[setId].keys, expected);
      setTargetKey(nextKey);
      const prefix = setId === 'numeros' ? 'o número' : 'a letra';

      if (nextHits % 5 === 0) {
        triggerCelebration('keys', 25);
        speak(`Muito bem! Agora aperte ${prefix} ${nextKey}!`);
      } else {
        speak(`Boa! Agora aperte ${prefix} ${nextKey}!`);
      }
    } else if (/^[A-Z0-9]$/.test(pressed)) {
      soundEngine.playClick();
      setKeyFeedback(`Quase! Você apertou ${pressed}. Procure a tecla amarela ${expected}!`);
    }
  };

  useEffect(() => {
    if (activity !== 'keys') return undefined;
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[a-zA-Z0-9]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPressKids(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activity]);

  // --- Atividade 3: Acha a Peça ---
  const openHardwareActivity = (extra = false) => {
    soundEngine.playClick();
    const round = buildHardwareRound(extra);
    setIncludeExtraHw(extra);
    setHwRound(round);
    setHwHits(0);
    setHwFeedback(null);
    setActivity('hardware');
    speak(`Clique n${round.target.article} ${round.target.name}!`);
  };

  const handleChooseHardware = (item) => {
    if (hwFeedback?.ok) return;
    if (item.id === hwRound.target.id) {
      const nextHits = hwHits + 1;
      soundEngine.playCorrect(nextHits);
      setHwHits(nextHits);
      setHwFeedback({ ok: true, text: item.speakWin });
      speak(item.speakWin);
      if (nextHits % 4 === 0) {
        triggerCelebration('hardware', 30);
      }
    } else {
      soundEngine.playClick();
      const hint = `Esse é ${item.article} ${item.name}! Vamos procurar ${hwRound.target.article} ${hwRound.target.name}!`;
      setHwFeedback({ ok: false, text: hint });
      speak(hint);
    }
  };

  const handleNextHardwareRound = () => {
    soundEngine.playClick();
    const round = buildHardwareRound(includeExtraHw);
    setHwRound(round);
    setHwFeedback(null);
    speak(`Clique n${round.target.article} ${round.target.name}!`);
  };

  // --- Atividade 4: Pinta-Quadros ---
  const openPaintActivity = () => {
    soundEngine.playClick();
    setTemplateId('coracao');
    setPaintCells(Array(36).fill(null));
    setPaintDoneBanner(false);
    setActivity('paint');
    speak('Pinta Quadros! Escolha uma cor e clique ou arraste o mouse para pintar o desenho!');
  };

  const paintCellAt = (idx) => {
    setPaintCells((prev) => {
      if (prev[idx] === selectedColor) return prev;
      const copy = [...prev];
      copy[idx] = selectedColor;
      return copy;
    });
  };

  const handleFinishPainting = () => {
    setPaintDoneBanner(true);
    triggerCelebration('paint', 25);
    speak('Que desenho lindo! Parabéns artista!');
  };

  const kidsProgress = currentPlayer?.progress?.kids || {};

  // =========================================================================
  // CABEÇALHO SIMPLIFICADO DO MODO KIDS
  // =========================================================================
  const renderKidsHeader = () => (
    <div className="max-w-5xl mx-auto px-3 sm:px-5 pt-3 pb-2 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        {activity !== 'hub' && (
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              soundEngine.playTab();
              setActivity('hub');
            }}
            className="btn-n64 btn-n64-yellow px-3.5 py-2 text-xs sm:text-sm font-arcade"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>INÍCIO KIDS</span>
          </button>
        )}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-[#0C1530]/85 border-3 border-[#FFD700] text-[#FFD700] font-arcade text-sm sm:text-base">
          <span>🧸</span>
          <span>KIDS 64</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          stopSpeaking();
          soundEngine.playClick();
          onExit?.();
        }}
        className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold transition-colors cursor-pointer"
        title="Voltar para o Saber64 completo"
      >
        Sair do Modo Kids
      </button>
    </div>
  );

  // =========================================================================
  // TELA INICIAL DO MODO KIDS: 4 CARTÕES GIGANTES + ÁUDIO 🔊
  // =========================================================================
  if (activity === 'hub') {
    const cards = [
      {
        id: 'pop',
        emoji: '🎈',
        title: 'ESTOURAR ESTRELAS',
        subtitle: 'Clique nos balões e estrelas!',
        speakText: 'Estourar Estrelas! Clique nos balões e estrelas coloridos para estourar!',
        bg: 'from-[#FF4D5E] to-[#E60012]',
        onOpen: openPopActivity,
      },
      {
        id: 'keys',
        emoji: '🔤',
        title: 'CAÇA-LETRAS',
        subtitle: 'Encontre a letra no teclado!',
        speakText: 'Caça Letras! Veja a letra grande na tela e aperte ela no teclado!',
        bg: 'from-[#3B82F6] to-[#0038A8]',
        onOpen: () => openKeysActivity('vogais'),
      },
      {
        id: 'hardware',
        emoji: '🖥️',
        title: 'ACHA A PEÇA',
        subtitle: 'Clique na foto certa do PC!',
        speakText: 'Acha a Peça! Ouça o nome da peça do computador e clique na foto certa!',
        bg: 'from-[#00C968] to-[#008C45]',
        onOpen: () => openHardwareActivity(false),
      },
      {
        id: 'paint',
        emoji: '🎨',
        title: 'PINTA-QUADROS',
        subtitle: 'Pinte desenhos com o mouse!',
        speakText: 'Pinta Quadros! Escolha as cores e pinte desenhos divertidos com o mouse!',
        bg: 'from-[#A855F7] to-[#6B21A8]',
        onOpen: openPaintActivity,
      },
      {
        id: 'memory',
        emoji: '🧠',
        title: 'MEMÓRIA DO PC',
        subtitle: 'Encontre os pares das peças!',
        speakText: 'Memória do PC! Vire duas cartas para encontrar os pares das peças do computador!',
        bg: 'from-[#FB923C] to-[#EA580C]',
        onOpen: () => {
          soundEngine.playClick();
          setActivity('memory');
          speak('Memória do PC! Clique em duas cartas para encontrar os pares das peças do computador!');
        },
      },
      {
        id: 'sort',
        emoji: '🧺',
        title: 'GUARDA-CAIXAS',
        subtitle: 'Arraste cada figura para a caixa certa!',
        speakText: 'Guarda Caixas! Arraste ou clique em cada figura para guardar na caixa certa!',
        bg: 'from-[#EC4899] to-[#BE185D]',
        onOpen: () => {
          soundEngine.playClick();
          setActivity('sort');
          speak('Guarda Caixas! Arraste cada figura para a caixa certa, ou clique na figura e depois na caixa!');
        },
      },
      {
        id: 'count',
        emoji: '🔢',
        title: 'CONTA-ESTRELAS',
        subtitle: 'Conte e aperte o número no teclado!',
        speakText: 'Conta Estrelas! Conte quantas figuras aparecem e aperte o número no teclado!',
        bg: 'from-[#06B6D4] to-[#0E7490]',
        onOpen: () => {
          soundEngine.playClick();
          setActivity('count');
          speak('Conta Estrelas! Conte quantas figuras você vê e aperte o número no teclado!');
        },
      },
      {
        id: 'piano',
        emoji: '🎹',
        title: 'PIANO 64',
        subtitle: 'Toque músicas e siga as cores!',
        speakText: 'Piano 64! Aperte as teclas coloridas para tocar músicas ou brincar de Siga as Cores!',
        bg: 'from-[#6366F1] to-[#3730A3]',
        onOpen: () => {
          soundEngine.playClick();
          setActivity('piano');
          speak('Piano 64! Aperte as teclas coloridas ou os números de um a sete para tocar músicas!');
        },
      },
    ];

    return (
      <div className="min-h-screen pb-10">
        <ConfettiBurst active={confetti} />
        {renderKidsHeader()}

        <section className="max-w-5xl mx-auto px-3 sm:px-5 pt-2 space-y-5">
          <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#1E3A8A] to-[#0C1530] text-white p-5 text-center space-y-2">
            <h1 className="font-arcade text-2xl sm:text-4xl text-[#FFD700] text-n64-shadow">
              🧸 BEM-VINDO AO KIDS 64!
            </h1>
            <p className="text-sm sm:text-base font-bold text-sky-100">
              Escolha um dos 8 joguinhos gigantes abaixo para começar!
            </p>
            <button
              type="button"
              onClick={() =>
                speak('Bem-vindo ao Kids 64! Escolha um dos oito joguinhos coloridos na tela para brincar e aprender!')
              }
              className="btn-n64 btn-n64-yellow px-4 py-2 text-xs sm:text-sm font-arcade mt-1"
            >
              <Volume2 className="w-5 h-5" />
              <span>🔊 OUVIR INSTRUÇÕES</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {cards.map((card) => {
              const played = Boolean(kidsProgress[card.id]);
              return (
                <div
                  key={card.id}
                  className={`panel-n64 bg-gradient-to-br ${card.bg} text-white p-5 sm:p-6 flex flex-col justify-between gap-4 relative`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-5xl sm:text-6xl leading-none drop-shadow">
                      {card.emoji}
                    </span>

                    <div className="flex items-center gap-2">
                      {played && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFD700] text-[#0C1530] text-xs font-black border-2 border-[#0C1530]">
                          <PowerStar size={14} filled />
                          JÁ JOGOU!
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          speak(card.speakText);
                        }}
                        className="btn-n64 btn-n64-yellow p-2.5"
                        title="Ouvir em voz alta"
                        aria-label={`Ouvir ${card.title}`}
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow">
                      {card.title}
                    </h2>
                    <p className="text-sm sm:text-base font-extrabold text-white/95 mt-1">
                      {card.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={card.onOpen}
                    className="btn-n64 btn-n64-yellow w-full py-3.5 text-base sm:text-lg font-arcade justify-center"
                  >
                    <Sparkles className="w-5 h-5" />
                    <span>BRINCAR AGORA!</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // ATIVIDADES 5 A 8: MEMÓRIA DO PC, GUARDA-CAIXAS, CONTA-ESTRELAS E PIANO 64
  // =========================================================================
  if (
    activity === 'memory' ||
    activity === 'sort' ||
    activity === 'count' ||
    activity === 'piano'
  ) {
    return (
      <div className="min-h-screen pb-8">
        <ConfettiBurst active={confetti} />
        {renderKidsHeader()}
        {activity === 'memory' && (
          <KidsMemoryGame speak={speak} onCelebrate={triggerCelebration} />
        )}
        {activity === 'sort' && (
          <KidsSortBoxesGame speak={speak} onCelebrate={triggerCelebration} />
        )}
        {activity === 'count' && (
          <KidsCountStarsGame speak={speak} onCelebrate={triggerCelebration} />
        )}
        {activity === 'piano' && (
          <KidsPianoGame speak={speak} onCelebrate={triggerCelebration} />
        )}
      </div>
    );
  }

  // =========================================================================
  // ATIVIDADE 1: ESTOURA-ESTRELAS (CLIQUE SEM PRESSÃO)
  // =========================================================================
  if (activity === 'pop') {
    return (
      <div className="min-h-screen pb-8">
        <ConfettiBurst active={confetti} />
        {renderKidsHeader()}

        <section className="max-w-5xl mx-auto px-3 sm:px-5 space-y-3">
          <div className="panel-n64 bg-[#0C1530] text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl">🎈</span>
              <div>
                <h2 className="font-arcade text-base sm:text-lg text-[#FFD700]">
                  ESTOURAR ESTRELAS
                </h2>
                <p className="text-xs font-bold text-sky-200">
                  Clique nos balões e estrelas! Sem tempo, sem pressa!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speak('Clique nos balões e estrelas coloridos para estourar!')}
                className="btn-n64 btn-n64-yellow px-3 py-1.5 text-xs font-arcade"
              >
                <Volume2 className="w-4 h-4" />
                <span>🔊 OUVIR</span>
              </button>
              <div className="px-3.5 py-1.5 rounded-xl bg-[#FFD700] text-[#0C1530] border-2 border-[#0C1530] font-arcade text-sm flex items-center gap-1.5">
                <PowerStar size={18} filled />
                <span>{poppedCount}</span>
              </div>
            </div>
          </div>

          <div className="panel-n64 relative h-[410px] sm:h-[460px] bg-gradient-to-b from-[#38BDF8] via-[#60A5FA] to-[#1D4ED8] overflow-hidden select-none">
            {balloons.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => handlePopBalloon(b)}
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  backgroundColor: b.bg,
                  borderColor: b.border,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 shadow-[0_6px_0_rgba(12,21,48,0.45)] flex items-center justify-center text-5xl sm:text-6xl hover:scale-110 active:scale-90 transition-transform animate-bounce-gentle cursor-pointer"
                aria-label="Estourar balão ou estrela"
              >
                {b.emoji}
              </button>
            ))}

            {popBurst && (
              <div
                key={popBurst.id}
                style={{ left: `${popBurst.x}%`, top: `${popBurst.y}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border-4 border-[#FFD700] bg-white/50 animate-ping"
              />
            )}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // ATIVIDADE 2: CAÇA-LETRAS NO TECLADO
  // =========================================================================
  if (activity === 'keys') {
    const prefix = keySetId === 'numeros' ? 'o número' : 'a letra';
    return (
      <div className="min-h-screen pb-8">
        <ConfettiBurst active={confetti} />
        {renderKidsHeader()}

        <section className="max-w-5xl mx-auto px-3 sm:px-5 space-y-3.5">
          <div className="panel-n64 bg-[#0C1530] text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {Object.entries(KEY_SETS).map(([id, cfg]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => openKeysActivity(id)}
                  className={`btn-n64 px-3 py-1.5 text-xs font-arcade ${
                    keySetId === id ? 'btn-n64-yellow' : 'btn-n64-white'
                  }`}
                >
                  {cfg.label}
                </button>
              ))}
            </div>

            <div className="px-3.5 py-1.5 rounded-xl bg-[#FFD700] text-[#0C1530] border-2 border-[#0C1530] font-arcade text-sm flex items-center gap-1.5">
              <PowerStar size={18} filled />
              <span>{keyHits}</span>
            </div>
          </div>

          {/* Letra Gigante + Botão Ouvir */}
          <div className="panel-n64 bg-white p-5 text-center space-y-3">
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <span className="font-arcade text-lg sm:text-2xl text-[#0038A8]">
                APERTE {prefix.toUpperCase()} NO TECLADO:
              </span>
              <button
                type="button"
                onClick={() => speak(`Aperte ${prefix} ${targetKey} no teclado!`)}
                className="btn-n64 btn-n64-yellow px-3.5 py-2 text-xs font-arcade"
              >
                <Volume2 className="w-4 h-4" />
                <span>🔊 OUVIR</span>
              </button>
            </div>

            <div className="inline-flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-[#FFD700] border-4 border-[#0C1530] shadow-[0_7px_0_#0C1530] font-arcade text-6xl sm:text-7xl text-[#0C1530] keep-dark-ink">
              {targetKey}
            </div>

            <div className="min-h-[28px] text-sm font-extrabold text-[#00A859]">
              {keyFeedback || 'Olhe a tecla amarela piscando no teclado abaixo!'}
            </div>
          </div>

          {/* Teclado Visual Simplificado */}
          <div className="terminal-tips-box p-3.5 sm:p-4 space-y-2">
            {SIMPLE_KEYBOARD_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1.5 sm:gap-2 flex-wrap">
                {row.map((k) => {
                  const isTarget = k === targetKey;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleKeyPressKids(k)}
                      className={`w-9 h-10 sm:w-12 sm:h-12 rounded-xl border-3 font-arcade text-sm sm:text-lg transition-all cursor-pointer ${
                        isTarget
                          ? 'bg-[#FFD700] text-[#0C1530] border-white ring-4 ring-[#FFD700]/70 scale-110 animate-bounce keep-dark-ink'
                          : 'bg-[#1E293B] text-slate-200 border-[#475569] hover:bg-[#334155]'
                      }`}
                    >
                      {k}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // ATIVIDADE 3: ACHA A PEÇA (FOTOS REAIS + VOZ)
  // =========================================================================
  if (activity === 'hardware') {
    return (
      <div className="min-h-screen pb-8">
        <ConfettiBurst active={confetti} />
        {renderKidsHeader()}

        <section className="max-w-5xl mx-auto px-3 sm:px-5 space-y-4">
          <div className="panel-n64 bg-[#0C1530] text-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  speak(`Clique n${hwRound.target.article} ${hwRound.target.name}!`)
                }
                className="btn-n64 btn-n64-yellow p-3"
                title="Ouvir pergunta novamente"
              >
                <Volume2 className="w-6 h-6" />
              </button>
              <div>
                <div className="text-xs font-extrabold text-sky-200">OUÇA E CLIQUE NA FOTO:</div>
                <h2 className="font-arcade text-xl sm:text-2xl text-[#FFD700]">
                  CLIQUE N{hwRound.target.article.toUpperCase()} {hwRound.target.name}!
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openHardwareActivity(!includeExtraHw)}
                className="btn-n64 btn-n64-white px-3 py-1.5 text-xs font-arcade"
              >
                {includeExtraHw ? 'Só 4 Básicas' : '+ Mais Peças'}
              </button>
              <div className="px-3.5 py-1.5 rounded-xl bg-[#FFD700] text-[#0C1530] border-2 border-[#0C1530] font-arcade text-sm flex items-center gap-1.5">
                <PowerStar size={18} filled />
                <span>{hwHits}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {hwRound.choices.map((item) => {
              const isWinner = hwFeedback?.ok && item.id === hwRound.target.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleChooseHardware(item)}
                  className={`panel-n64 bg-white p-4 flex flex-col items-center gap-3 transition-transform hover:-translate-y-1 cursor-pointer ${
                    isWinner ? 'ring-4 ring-[#22E584] scale-[1.02]' : ''
                  }`}
                >
                  <div className="hardware-photo-frame w-full h-44 sm:h-52 rounded-2xl border-2 border-slate-200 p-3 flex items-center justify-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="font-arcade text-base sm:text-lg text-[#0C1530]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>

          {hwFeedback && (
            <div
              className={`panel-n64 p-4 flex flex-wrap items-center justify-between gap-3 ${
                hwFeedback.ok
                  ? 'bg-[#DCFCE7] border-[#00A859] text-[#065F46]'
                  : 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E]'
              }`}
            >
              <div className="flex items-center gap-2 font-extrabold text-sm sm:text-base">
                {hwFeedback.ok && <CheckCircle2 className="w-6 h-6 text-[#00A859] shrink-0" />}
                <span>{hwFeedback.text}</span>
              </div>

              {hwFeedback.ok && (
                <button
                  type="button"
                  onClick={handleNextHardwareRound}
                  className="btn-n64 btn-n64-green px-5 py-2.5 text-sm font-arcade"
                >
                  PRÓXIMA PEÇA →
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // ATIVIDADE 4: PINTA-QUADROS 6×6 (CLIQUE E ARRASTE)
  // =========================================================================
  const activeTemplate =
    PAINT_TEMPLATES.find((t) => t.id === templateId) || PAINT_TEMPLATES[0];

  return (
    <div
      className="min-h-screen pb-10 select-none"
      onMouseUp={() => setIsDrawing(false)}
      onMouseLeave={() => setIsDrawing(false)}
    >
      <ConfettiBurst active={confetti} />
      {renderKidsHeader()}

      <section className="max-w-4xl mx-auto px-3 sm:px-5 space-y-4">
        <div className="panel-n64 bg-[#0C1530] text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {PAINT_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTemplateId(tpl.id);
                  setPaintCells(Array(36).fill(null));
                  setPaintDoneBanner(false);
                }}
                className={`btn-n64 px-3 py-1.5 text-xs font-arcade ${
                  templateId === tpl.id ? 'btn-n64-yellow' : 'btn-n64-white'
                }`}
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              speak('Escolha uma cor e clique ou arraste o mouse nos quadradinhos para pintar!')
            }
            className="btn-n64 btn-n64-yellow px-3 py-1.5 text-xs font-arcade"
          >
            <Volume2 className="w-4 h-4" />
            <span>🔊 OUVIR</span>
          </button>
        </div>

        <div className="panel-n64 bg-white p-4 sm:p-5 space-y-4">
          {/* Paleta de 6 cores + Borracha + Limpar */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {PAINT_PALETTE.map((c) => {
              const active = selectedColor === c.hex;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedColor(c.hex);
                  }}
                  style={{ backgroundColor: c.hex }}
                  className={`w-12 h-12 rounded-2xl border-4 transition-transform cursor-pointer ${
                    active
                      ? 'border-[#0C1530] ring-4 ring-[#FFD700] scale-110'
                      : 'border-[#0C1530]/60 hover:scale-105'
                  }`}
                  title={c.name}
                  aria-label={`Cor ${c.name}`}
                />
              );
            })}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedColor(null);
              }}
              className={`btn-n64 px-3 py-2.5 text-xs font-arcade ${
                selectedColor === null ? 'btn-n64-yellow' : 'btn-n64-white'
              }`}
              title="Borracha"
            >
              <Eraser className="w-4 h-4" />
              <span>BORRACHA</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPaintCells(Array(36).fill(null));
                setPaintDoneBanner(false);
              }}
              className="btn-n64 btn-n64-red px-3 py-2.5 text-xs font-arcade"
            >
              <RotateCcw className="w-4 h-4" />
              <span>LIMPAR</span>
            </button>
          </div>

          {/* Grade 6x6 clicável e arrastável */}
          <div className="max-w-md mx-auto grid grid-cols-6 gap-1.5 p-3 rounded-2xl bg-slate-100 border-4 border-[#0C1530]">
            {paintCells.map((cellColor, idx) => {
              const guideColor = activeTemplate.grid[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onMouseDown={() => {
                    setIsDrawing(true);
                    soundEngine.playClick();
                    paintCellAt(idx);
                  }}
                  onMouseEnter={() => {
                    if (isDrawing) paintCellAt(idx);
                  }}
                  onClick={() => paintCellAt(idx)}
                  style={{
                    backgroundColor: cellColor || '#FFFFFF',
                  }}
                  className="aspect-square rounded-xl border-2 border-slate-300 relative overflow-hidden cursor-pointer transition-transform active:scale-95"
                  aria-label={`Quadrado ${idx + 1}`}
                >
                  {!cellColor && guideColor && (
                    <span
                      style={{ backgroundColor: guideColor }}
                      className="absolute inset-2.5 rounded-full opacity-35 pointer-events-none"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleFinishPainting}
              className="btn-n64 btn-n64-green px-6 py-3 text-sm sm:text-base font-arcade"
            >
              <Sparkles className="w-5 h-5" />
              <span>✨ TERMINEI MEU DESENHO!</span>
            </button>
          </div>

          {paintDoneBanner && (
            <div className="rounded-2xl bg-[#DCFCE7] border-3 border-[#00A859] p-3 text-center font-arcade text-sm sm:text-base text-[#065F46]">
              🎉 PARABÉNS, ARTISTA 64! +25 XP SALVOS!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
