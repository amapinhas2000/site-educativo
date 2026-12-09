import React, { useState, useEffect, useRef } from 'react';
import { Volume2, RotateCcw, Sparkles, Music, Wand2 } from 'lucide-react';
import { PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

// =========================================================================
// 1. MEMÓRIA DO PC (PARES COM FOTOS REAIS DE HARDWARE)
// =========================================================================

const MEMORY_PARTS = [
  { id: 'mouse', name: 'MOUSE', article: 'o', image: '/images/hardware/mouse.png' },
  { id: 'teclado', name: 'TECLADO', article: 'o', image: '/images/hardware/teclado.png' },
  { id: 'monitor', name: 'MONITOR', article: 'o', image: '/images/hardware/monitor.png' },
  { id: 'gabinete', name: 'GABINETE', article: 'o', image: '/images/hardware/gabinete.png' },
  { id: 'cpu', name: 'PROCESSADOR', article: 'o', image: '/images/hardware/cpu.png' },
  { id: 'ram', name: 'MEMÓRIA RAM', article: 'a', image: '/images/hardware/ram.png' },
];

function buildMemoryDeck(pairsCount) {
  const chosen = [...MEMORY_PARTS]
    .sort(() => Math.random() - 0.5)
    .slice(0, pairsCount);
  const doubled = [];
  chosen.forEach((part, idx) => {
    doubled.push({ uid: `${part.id}-a-${idx}`, ...part });
    doubled.push({ uid: `${part.id}-b-${idx}`, ...part });
  });
  return doubled.sort(() => Math.random() - 0.5);
}

export function KidsMemoryGame({ speak, onCelebrate }) {
  const [round, setRound] = useState(1);
  const [cards, setCards] = useState(() => buildMemoryDeck(3));
  const [flippedUids, setFlippedUids] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [locked, setLocked] = useState(false);
  const [banner, setBanner] = useState('Clique em duas cartas para encontrar o par igual!');

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const startRound = (nextRound) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const pairsCount = nextRound === 1 ? 3 : 4;
    soundEngine.playClick();
    setRound(nextRound);
    setCards(buildMemoryDeck(pairsCount));
    setFlippedUids([]);
    setMatchedIds([]);
    setLocked(false);
    setBanner(
      pairsCount === 3
        ? 'Encontre os 3 pares das peças do computador!'
        : 'Agora com 4 pares! Encontre todas as peças iguais!'
    );
    speak(
      pairsCount === 3
        ? 'Memória do PC! Clique em duas cartas para achar os pares iguais!'
        : 'Nova rodada com quatro pares! Vamos encontrar todas as peças!'
    );
  };

  const handleCardClick = (card) => {
    if (locked) return;
    if (matchedIds.includes(card.id) || flippedUids.includes(card.uid)) return;

    soundEngine.playClick();
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      const firstCard = cards.find((c) => c.uid === nextFlipped[0]);
      const secondCard = card;

      if (firstCard && firstCard.id === secondCard.id) {
        const nextMatched = [...matchedIds, card.id];
        setMatchedIds(nextMatched);
        setFlippedUids([]);
        const pairsTotal = cards.length / 2;
        const winText = `Muito bem! Você achou ${card.article} ${card.name}!`;
        setBanner(`🎉 ${winText}`);
        speak(winText);

        if (nextMatched.length === pairsTotal) {
          onCelebrate('memory', 25);
        } else {
          soundEngine.playCorrect(nextMatched.length);
        }
      } else {
        setLocked(true);
        setBanner('Quase! Olhe bem as fotos e tente de novo!');
        timerRef.current = setTimeout(() => {
          setFlippedUids([]);
          setLocked(false);
        }, 900);
      }
    }
  };

  const pairsTotal = cards.length / 2;
  const allFound = matchedIds.length === pairsTotal;

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 space-y-4">
      <div className="panel-n64 bg-[#0C1530] text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl">🧠</span>
          <div>
            <h2 className="font-arcade text-base sm:text-lg text-[#FFD700]">
              MEMÓRIA DO PC • RODADA {round}
            </h2>
            <p className="text-xs font-bold text-sky-200">{banner}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speak('Clique em duas cartas para encontrar os pares das peças do computador!')}
            className="btn-n64 btn-n64-yellow px-3 py-1.5 text-xs font-arcade"
          >
            <Volume2 className="w-4 h-4" />
            <span>🔊 OUVIR</span>
          </button>
          <div className="px-3.5 py-1.5 rounded-xl bg-[#FFD700] text-[#0C1530] border-2 border-[#0C1530] font-arcade text-sm flex items-center gap-1.5">
            <PowerStar size={18} filled={matchedIds.length > 0} />
            <span>
              {matchedIds.length}/{pairsTotal}
            </span>
          </div>
        </div>
      </div>

      <div
        className={`grid gap-3.5 sm:gap-4 ${
          cards.length === 6 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'
        }`}
      >
        {cards.map((card) => {
          const isOpen = flippedUids.includes(card.uid) || matchedIds.includes(card.id);
          const isMatched = matchedIds.includes(card.id);

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(card)}
              className={`panel-n64 min-h-[155px] sm:min-h-[180px] p-3 flex flex-col items-center justify-center gap-2 transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer ${
                isMatched
                  ? 'bg-[#DCFCE7] border-[#00A859] ring-4 ring-[#22E584]'
                  : isOpen
                  ? 'bg-white border-[#FFD700] ring-4 ring-[#38BDF8]'
                  : 'bg-gradient-to-br from-[#FB923C] to-[#EA580C] text-white'
              }`}
            >
              {isOpen ? (
                <>
                  <div className="hardware-photo-frame w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 border-slate-200 p-2 flex items-center justify-center">
                    <img
                      src={card.image}
                      alt={card.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="font-arcade text-xs sm:text-sm text-[#0C1530] keep-dark-ink">
                    {card.name}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-5xl leading-none">❓</span>
                  <span className="font-arcade text-xs text-[#FFD700] text-n64-sm-shadow">
                    VIRAR
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {allFound && (
        <div className="panel-n64 bg-gradient-to-r from-[#00C968] to-[#008C45] text-white p-5 text-center space-y-3">
          <div className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow">
            🎉 PARABÉNS! VOCÊ ACHOU TODOS OS PARES!
          </div>
          <button
            type="button"
            onClick={() => startRound(round + 1)}
            className="btn-n64 btn-n64-yellow px-6 py-3 text-sm sm:text-base font-arcade"
          >
            <Sparkles className="w-5 h-5" />
            <span>PRÓXIMA RODADA (4 PARES!)</span>
          </button>
        </div>
      )}
    </section>
  );
}

// =========================================================================
// 2. GUARDA-CAIXAS (ARRASTAR OU CLICAR PARA A CAIXA CERTA)
// =========================================================================

const SORT_ROUNDS = [
  {
    title: 'Separe por Grupo!',
    boxes: [
      { id: 'frutas', label: 'FRUTAS', emoji: '🍎', bg: 'from-[#FF4D5E] to-[#E60012]' },
      { id: 'ceu', label: 'CÉU', emoji: '⭐', bg: 'from-[#FACC15] to-[#D97706]' },
      { id: 'mar', label: 'MAR', emoji: '🐟', bg: 'from-[#38BDF8] to-[#0284C7]' },
    ],
    items: [
      { id: 'i1', emoji: '🍓', name: 'Morango', target: 'frutas' },
      { id: 'i2', emoji: '🌟', name: 'Estrela', target: 'ceu' },
      { id: 'i3', emoji: '🐳', name: 'Baleia', target: 'mar' },
      { id: 'i4', emoji: '🍌', name: 'Banana', target: 'frutas' },
    ],
  },
  {
    title: 'Hora de Organizar Tudo!',
    boxes: [
      { id: 'pc', label: 'COMPUTADOR', emoji: '🖥️', bg: 'from-[#3B82F6] to-[#1D4ED8]' },
      { id: 'bichos', label: 'BICHINHOS', emoji: '🐶', bg: 'from-[#22C55E] to-[#15803D]' },
      { id: 'doces', label: 'LANCHES', emoji: '🧁', bg: 'from-[#EC4899] to-[#BE185D]' },
    ],
    items: [
      { id: 'j1', emoji: '🖱️', name: 'Mouse', target: 'pc' },
      { id: 'j2', emoji: '🐱', name: 'Gatinho', target: 'bichos' },
      { id: 'j3', emoji: '🍩', name: 'Rosquinha', target: 'doces' },
      { id: 'j4', emoji: '⌨️', name: 'Teclado', target: 'pc' },
      { id: 'j5', emoji: '🦁', name: 'Leão', target: 'bichos' },
      { id: 'j6', emoji: '🍦', name: 'Sorvete', target: 'doces' },
    ],
  },
];

export function KidsSortBoxesGame({ speak, onCelebrate }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [placedIds, setPlacedIds] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [feedback, setFeedback] = useState('Arraste uma figura (ou clique nela e depois na caixa certa)!');

  const currentRound = SORT_ROUNDS[roundIdx % SORT_ROUNDS.length];
  const remainingItems = currentRound.items.filter((it) => !placedIds.includes(it.id));
  const allPlaced = remainingItems.length === 0;

  const tryPlaceItem = (itemId, boxId) => {
    const item = currentRound.items.find((it) => it.id === itemId);
    const box = currentRound.boxes.find((b) => b.id === boxId);
    if (!item || !box || placedIds.includes(item.id)) return;

    if (item.target === box.id) {
      const nextPlaced = [...placedIds, item.id];
      setPlacedIds(nextPlaced);
      setSelectedItemId(null);
      const msg = `Isso! ${item.name} vai na caixa ${box.label}!`;
      setFeedback(`🎉 ${msg}`);
      speak(msg);

      if (nextPlaced.length === currentRound.items.length) {
        onCelebrate('sort', 25);
      } else {
        soundEngine.playCorrect(nextPlaced.length);
      }
    } else {
      soundEngine.playClick();
      const msg = `Quase! Onde será que o ${item.name} combina melhor? Tente outra caixa!`;
      setFeedback(`💡 ${msg}`);
      speak('Quase! Tente outra caixinha!');
    }
  };

  const nextRound = () => {
    soundEngine.playClick();
    setRoundIdx((r) => r + 1);
    setPlacedIds([]);
    setSelectedItemId(null);
    setFeedback('Nova rodada! Arraste ou clique em cada figura e leve para a caixa certa!');
    speak('Nova rodada! Vamos guardar todas as figuras nas caixas certas!');
  };

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 space-y-4">
      <div className="panel-n64 bg-[#0C1530] text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl">🧺</span>
          <div>
            <h2 className="font-arcade text-base sm:text-lg text-[#FFD700]">
              GUARDA-CAIXAS • {currentRound.title.toUpperCase()}
            </h2>
            <p className="text-xs font-bold text-sky-200">{feedback}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speak('Arraste cada figura para a caixa certa! Você também pode clicar na figura e depois clicar na caixa!')}
            className="btn-n64 btn-n64-yellow px-3 py-1.5 text-xs font-arcade"
          >
            <Volume2 className="w-4 h-4" />
            <span>🔊 OUVIR</span>
          </button>
          <div className="px-3.5 py-1.5 rounded-xl bg-[#FFD700] text-[#0C1530] border-2 border-[#0C1530] font-arcade text-sm flex items-center gap-1.5">
            <PowerStar size={18} filled={placedIds.length > 0} />
            <span>
              {placedIds.length}/{currentRound.items.length}
            </span>
          </div>
        </div>
      </div>

      {/* Área das figuras soltas */}
      <div className="panel-n64 bg-white p-5 space-y-3">
        <div className="font-arcade text-xs sm:text-sm text-[#0C1530] text-center">
          1. ARRASTE OU CLIQUE EM UMA FIGURA:
        </div>

        {allPlaced ? (
          <div className="p-6 rounded-2xl bg-[#DCFCE7] border-3 border-[#00A859] text-center space-y-3">
            <div className="font-arcade text-xl sm:text-2xl text-[#065F46] keep-dark-ink">
              🎉 TUDO GUARDADO NO LUGAR CERTO!
            </div>
            <button
              type="button"
              onClick={nextRound}
              className="btn-n64 btn-n64-green px-6 py-3 text-sm sm:text-base font-arcade"
            >
              <Sparkles className="w-5 h-5" />
              <span>JOGAR PRÓXIMA RODADA!</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3.5">
            {remainingItems.map((item) => {
              const isSelected = selectedItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', item.id);
                    setSelectedItemId(item.id);
                  }}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedItemId(isSelected ? null : item.id);
                    speak(`${item.name}! Agora clique na caixa certa!`);
                  }}
                  className={`panel-n64 px-5 py-4 flex flex-col items-center gap-1.5 transition-transform hover:scale-105 cursor-grab active:cursor-grabbing ${
                    isSelected
                      ? 'bg-[#FEF3C7] border-[#FFD700] ring-4 ring-[#EC4899] scale-105'
                      : 'bg-[#F8FAFC]'
                  }`}
                >
                  <span className="text-5xl leading-none">{item.emoji}</span>
                  <span className="font-arcade text-xs text-[#0C1530] keep-dark-ink">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3 Caixas coloridas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {currentRound.boxes.map((box) => {
          const inside = currentRound.items.filter(
            (it) => it.target === box.id && placedIds.includes(it.id)
          );
          return (
            <div
              key={box.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const droppedId = e.dataTransfer.getData('text/plain') || selectedItemId;
                if (droppedId) tryPlaceItem(droppedId, box.id);
              }}
              onClick={() => {
                if (selectedItemId) tryPlaceItem(selectedItemId, box.id);
              }}
              className={`panel-n64 bg-gradient-to-br ${box.bg} text-white p-5 min-h-[160px] flex flex-col items-center justify-between gap-3 cursor-pointer transition-transform ${
                selectedItemId ? 'ring-4 ring-[#FFD700] hover:scale-[1.03]' : ''
              }`}
            >
              <div className="text-center">
                <span className="text-4xl leading-none block mb-1">{box.emoji}</span>
                <div className="font-arcade text-base sm:text-lg text-[#FFD700] text-n64-sm-shadow">
                  {box.label}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 min-h-[44px] w-full rounded-xl bg-[#0C1530]/25 p-2">
                {inside.length === 0 ? (
                  <span className="text-xs font-extrabold text-white/80">
                    {selectedItemId ? '👇 Clique aqui para guardar!' : 'Solte aqui'}
                  </span>
                ) : (
                  inside.map((it) => (
                    <span key={it.id} className="text-3xl leading-none">
                      {it.emoji}
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// =========================================================================
// 3. CONTA-ESTRELAS (CONTAR DE 1 A 9 E APERTAR NO TECLADO OU BOTÃO)
// =========================================================================

const COUNT_THEMES = [
  { emoji: '⭐', singular: 'estrela', plural: 'estrelas' },
  { emoji: '🎈', singular: 'balão', plural: 'balões' },
  { emoji: '🖱️', singular: 'mouse', plural: 'mouses' },
  { emoji: '🤖', singular: 'robô', plural: 'robôs' },
];

function createCountRound(prevCount = null) {
  let count = 1 + Math.floor(Math.random() * 9);
  if (count === prevCount) {
    count = (count % 9) + 1;
  }
  const theme = COUNT_THEMES[Math.floor(Math.random() * COUNT_THEMES.length)];
  return { count, theme };
}

export function KidsCountStarsGame({ speak, onCelebrate }) {
  const [round, setRound] = useState(() => createCountRound());
  const [hits, setHits] = useState(0);
  const [feedback, setFeedback] = useState(null); // { ok, text }

  const stateRef = useRef({ round, hits });

  useEffect(() => {
    stateRef.current = { round, hits };
  }, [round, hits]);

  const askRoundVoice = (r = round) => {
    speak(`Quantos ${r.theme.plural} você vê? Aperte o número no teclado!`);
  };

  const handleAnswer = (num) => {
    const cur = stateRef.current;
    if (num === cur.round.count) {
      const nextHits = cur.hits + 1;
      setHits(nextHits);
      const unit = num === 1 ? cur.round.theme.singular : cur.round.theme.plural;
      const msg = `Isso mesmo! ${num === 1 ? 'É' : 'São'} ${num} ${unit}!`;
      setFeedback({ ok: true, text: `🎉 ${msg}` });
      speak(msg);

      if (nextHits === 1 || nextHits % 3 === 0) {
        onCelebrate('count', 20);
      } else {
        soundEngine.playCorrect(nextHits);
      }

      setTimeout(() => {
        const nextR = createCountRound(cur.round.count);
        setRound(nextR);
        setFeedback(null);
        speak(`Agora conte: quantos ${nextR.theme.plural} você vê?`);
      }, 1500);
    } else {
      soundEngine.playClick();
      setFeedback({ ok: false, text: `Você apertou ${num}. Conte devagarinho e tente de novo!` });
      speak(`Você apertou ${num}. Vamos contar de novo bem devagar!`);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key >= '1' && e.key <= '9') {
        handleAnswer(Number(e.key));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 space-y-4">
      <div className="panel-n64 bg-[#0C1530] text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl">🔢</span>
          <div>
            <h2 className="font-arcade text-base sm:text-lg text-[#FFD700]">
              CONTA-ESTRELAS (1 A 9)
            </h2>
            <p className="text-xs font-bold text-sky-200">
              Conte quantas figuras aparecem e aperte o número no teclado ou clique abaixo!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => askRoundVoice()}
            className="btn-n64 btn-n64-yellow px-3 py-1.5 text-xs font-arcade"
          >
            <Volume2 className="w-4 h-4" />
            <span>🔊 OUVIR</span>
          </button>
          <div className="px-3.5 py-1.5 rounded-xl bg-[#FFD700] text-[#0C1530] border-2 border-[#0C1530] font-arcade text-sm flex items-center gap-1.5">
            <PowerStar size={18} filled={hits > 0} />
            <span>{hits}</span>
          </div>
        </div>
      </div>

      {/* Palco de Contagem */}
      <div className="panel-n64 bg-gradient-to-b from-[#ECFEFF] to-[#E0F2FE] p-6 sm:p-8 text-center space-y-5">
        <div className="font-arcade text-lg sm:text-2xl text-[#0E7490] keep-dark-ink">
          QUANTOS {round.theme.plural.toUpperCase()} VOCÊ VÊ?
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 min-h-[120px] py-2">
          {Array.from({ length: round.count }, (_, idx) => (
            <span
              key={idx}
              className="text-5xl sm:text-6xl leading-none drop-shadow animate-bounce-gentle select-none"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              {round.theme.emoji}
            </span>
          ))}
        </div>

        {feedback && (
          <div
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border-3 font-arcade text-sm sm:text-base ${
              feedback.ok
                ? 'bg-[#DCFCE7] border-[#00A859] text-[#065F46] keep-dark-ink'
                : 'bg-[#FEF3C7] border-[#F59E0B] text-[#92400E] keep-dark-ink'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </div>

      {/* Botões grandes 1 a 9 (além do teclado físico) */}
      <div className="panel-n64 bg-white p-4">
        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleAnswer(n)}
              className="btn-n64 btn-n64-blue py-4 text-2xl sm:text-3xl font-arcade justify-center"
            >
              {n}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// =========================================================================
// 4. PIANO 64 (7 TECLAS COLORIDAS — TOCAR LIVRE & SIGA AS CORES)
// =========================================================================

const PIANO_KEYS = [
  { keyNum: '1', note: 'DÓ', freq: 261.63, bg: '#EF4444', border: '#991B1B' },
  { keyNum: '2', note: 'RÉ', freq: 293.66, bg: '#F97316', border: '#9A3412' },
  { keyNum: '3', note: 'MI', freq: 329.63, bg: '#FACC15', border: '#A16207', darkText: true },
  { keyNum: '4', note: 'FÁ', freq: 349.23, bg: '#22C55E', border: '#166534' },
  { keyNum: '5', note: 'SOL', freq: 392.0, bg: '#06B6D4', border: '#155E75' },
  { keyNum: '6', note: 'LÁ', freq: 440.0, bg: '#3B82F6', border: '#1E40AF' },
  { keyNum: '7', note: 'SI', freq: 493.88, bg: '#A855F7', border: '#6B21A8' },
];

export function KidsPianoGame({ speak, onCelebrate }) {
  const [pianoMode, setPianoMode] = useState('free'); // 'free' | 'follow'
  const [litIdx, setLitIdx] = useState(null);
  const [freeNotesCount, setFreeNotesCount] = useState(0);
  const [freeRewarded, setFreeRewarded] = useState(false);

  // Estado do modo Siga as Cores
  const [sequence, setSequence] = useState([]);
  const [userStep, setUserStep] = useState(0);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [followWins, setFollowWins] = useState(0);
  const [statusMsg, setStatusMsg] = useState('Aperte as teclas coloridas ou os números de 1 a 7!');

  const timersRef = useRef([]);
  const pianoStateRef = useRef({});

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const flashKey = (idx, duration = 320) => {
    setLitIdx(idx);
    const t = setTimeout(() => {
      setLitIdx((cur) => (cur === idx ? null : cur));
    }, duration);
    timersRef.current.push(t);
  };

  const playDemoSequence = (seq) => {
    clearTimers();
    setIsPlayingDemo(true);
    setUserStep(0);
    setStatusMsg('👀 Olhe e ouça as cores acendendo...');

    seq.forEach((noteIdx, i) => {
      const t = setTimeout(() => {
        const keyObj = PIANO_KEYS[noteIdx];
        if (keyObj) {
          soundEngine.playPianoNote(keyObj.freq, 0.48);
          flashKey(noteIdx, 420);
        }
      }, 450 + i * 680);
      timersRef.current.push(t);
    });

    const endTimer = setTimeout(() => {
      setIsPlayingDemo(false);
      setStatusMsg('✨ Sua vez! Aperte as mesmas cores na ordem!');
    }, 500 + seq.length * 680);
    timersRef.current.push(endTimer);
  };

  const startFollowRound = (winsCount = followWins) => {
    const length = Math.min(4, 2 + Math.floor(winsCount / 2));
    const nextSeq = Array.from({ length }, () => Math.floor(Math.random() * PIANO_KEYS.length));
    setPianoMode('follow');
    setSequence(nextSeq);
    playDemoSequence(nextSeq);
  };

  const handlePressKey = (idx) => {
    const s = pianoStateRef.current;
    const keyObj = PIANO_KEYS[idx];
    if (!keyObj) return;
    if (s.pianoMode === 'follow' && s.isPlayingDemo) return;

    soundEngine.playPianoNote(keyObj.freq, 0.45);
    flashKey(idx, 260);

    if (s.pianoMode === 'free') {
      const nextCount = s.freeNotesCount + 1;
      setFreeNotesCount(nextCount);
      setStatusMsg(`🎵 Nota ${keyObj.note}! Continue criando sua música!`);
      if (nextCount >= 6 && !s.freeRewarded) {
        setFreeRewarded(true);
        onCelebrate('piano', 20);
      }
      return;
    }

    // Modo Siga as Cores
    const expected = s.sequence[s.userStep];
    if (idx === expected) {
      const nextStep = s.userStep + 1;
      setUserStep(nextStep);
      if (nextStep >= s.sequence.length) {
        const nextWins = s.followWins + 1;
        setFollowWins(nextWins);
        setStatusMsg('🎉 PARABÉNS! Você acertou a música toda!');
        speak('Parabéns! Você seguiu as cores certinho!');
        onCelebrate('piano', 25);
        const t = setTimeout(() => startFollowRound(nextWins), 1800);
        timersRef.current.push(t);
      } else {
        setStatusMsg(`✅ Boa! Faltam ${s.sequence.length - nextStep} cores...`);
      }
    } else {
      setStatusMsg('💡 Ops! Vamos ouvir a sequência de novo bem devagar!');
      speak('Ops! Vamos ouvir de novo!');
      const t = setTimeout(() => playDemoSequence(s.sequence), 1100);
      timersRef.current.push(t);
    }
  };

  useEffect(() => {
    pianoStateRef.current = {
      pianoMode,
      isPlayingDemo,
      freeNotesCount,
      freeRewarded,
      sequence,
      userStep,
      followWins,
    };
  }, [pianoMode, isPlayingDemo, freeNotesCount, freeRewarded, sequence, userStep, followWins]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key >= '1' && e.key <= '7') {
        handlePressKey(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 space-y-4">
      <div className="panel-n64 bg-[#0C1530] text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl">🎹</span>
          <div>
            <h2 className="font-arcade text-base sm:text-lg text-[#FFD700]">
              PIANO 64
            </h2>
            <p className="text-xs font-bold text-sky-200">{statusMsg}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              clearTimers();
              soundEngine.playClick();
              setPianoMode('free');
              setIsPlayingDemo(false);
              setStatusMsg('🎵 Modo Livre! Toque as teclas coloridas ou aperte 1 a 7 no teclado!');
              speak('Modo Livre! Aperte as teclas coloridas para tocar músicas!');
            }}
            className={`btn-n64 px-3.5 py-2 text-xs font-arcade ${
              pianoMode === 'free' ? 'btn-n64-yellow ring-3 ring-[#38BDF8]' : 'btn-n64-white'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>🎵 TOCAR LIVRE</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              speak('Siga as Cores! Olhe quais teclas acendem e repita na mesma ordem!');
              startFollowRound(followWins);
            }}
            className={`btn-n64 px-3.5 py-2 text-xs font-arcade ${
              pianoMode === 'follow' ? 'btn-n64-green ring-3 ring-[#FFD700]' : 'btn-n64-purple'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            <span>✨ SIGA AS CORES</span>
          </button>

          {pianoMode === 'follow' && sequence.length > 0 && (
            <button
              type="button"
              disabled={isPlayingDemo}
              onClick={() => playDemoSequence(sequence)}
              className="btn-n64 btn-n64-blue px-3 py-2 text-xs font-arcade"
            >
              <RotateCcw className="w-4 h-4" />
              <span>OUVIR DE NOVO</span>
            </button>
          )}
        </div>
      </div>

      {/* Teclado Musical de 7 Teclas Gigantes */}
      <div className="panel-n64 bg-gradient-to-b from-[#1E1B4B] to-[#0C1530] p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {PIANO_KEYS.map((k, idx) => {
            const isLit = litIdx === idx;
            return (
              <button
                key={k.keyNum}
                type="button"
                onClick={() => handlePressKey(idx)}
                style={{
                  backgroundColor: k.bg,
                  borderColor: isLit ? '#FFFFFF' : k.border,
                }}
                className={`h-48 sm:h-60 rounded-2xl border-4 shadow-[0_7px_0_rgba(12,21,48,0.85)] flex flex-col items-center justify-between py-4 px-1 transition-all cursor-pointer select-none ${
                  k.darkText ? 'text-[#0C1530]' : 'text-white'
                } ${
                  isLit
                    ? 'scale-95 brightness-125 ring-4 ring-[#FFD700] translate-y-1.5'
                    : 'hover:brightness-110 active:translate-y-1'
                }`}
              >
                <span className="px-2 py-0.5 rounded-lg bg-[#0C1530]/25 font-arcade text-xs sm:text-sm">
                  {k.keyNum}
                </span>
                <span className="font-arcade text-sm sm:text-xl drop-shadow">
                  {k.note}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-center text-xs sm:text-sm font-extrabold text-sky-200">
          {pianoMode === 'free'
            ? '🎹 Dica: você pode clicar nas teclas ou apertar os números 1, 2, 3, 4, 5, 6, 7 no teclado!'
            : `✨ Rodadas vencidas no Siga as Cores: ${followWins} ⭐`}
        </div>
      </div>
    </section>
  );
}
