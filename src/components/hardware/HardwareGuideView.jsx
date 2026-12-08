import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Cpu,
  Eye,
  HardDrive,
  Keyboard,
  Monitor,
  MousePointer2,
  PcCase,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  HARDWARE_CATALOG,
  HARDWARE_CATEGORIES,
} from '../../data/hardwareCatalog';
import { PcPartSVG } from '../pcbuilder/PcPartSVG';
import { GoldCoin } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

const HW_VS_SW_QUIZ = [
  { id: 'q1', emoji: '🖱️', label: 'Mouse', answer: 'hardware', tip: 'Você consegue pegar o mouse na mão — então é HARDWARE!' },
  { id: 'q2', emoji: '🎮', label: 'Jogo de Corrida', answer: 'software', tip: 'O jogo roda na tela e não dá para pegar na mão — é SOFTWARE!' },
  { id: 'q3', emoji: '⌨️', label: 'Teclado', answer: 'hardware', tip: 'O teclado é físico e dá para apertar com os dedos — é HARDWARE!' },
  { id: 'q4', emoji: '🎨', label: 'Programa de Desenho (Paint)', answer: 'software', tip: 'O Paint é um programa dentro do computador — é SOFTWARE!' },
  { id: 'q5', emoji: '🖥️', label: 'Tela (Monitor)', answer: 'hardware', tip: 'A tela fica na mesa e podemos tocar — é HARDWARE!' },
  { id: 'q6', emoji: '🌐', label: 'Navegador / YouTube', answer: 'software', tip: 'Sites e aplicativos funcionam na tela — são SOFTWARE!' },
];

function FallbackPeripheralIcon({ id, size = 56 }) {
  const iconClass = 'text-[#0038A8]';
  switch (id) {
    case 'hd':
      return <HardDrive style={{ width: size, height: size }} className={iconClass} />;
    case 'gabinete':
      return <PcCase style={{ width: size, height: size }} className={iconClass} />;
    case 'monitor':
      return <Monitor style={{ width: size, height: size }} className={iconClass} />;
    case 'teclado':
      return <Keyboard style={{ width: size, height: size }} className={iconClass} />;
    case 'mouse':
      return <MousePointer2 style={{ width: size, height: size }} className={iconClass} />;
    default:
      return <Cpu style={{ width: size, height: size }} className={iconClass} />;
  }
}

/**
 * Exibe a foto real do hardware (/images/hardware/...) com fallback SVG automático
 * caso o arquivo ainda não tenha sido gerado.
 */
function HardwarePhoto({ item, sizeClass = 'h-32', svgSize = 60 }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`w-full ${sizeClass} hardware-photo-frame rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center p-2 overflow-hidden relative`}
    >
      {!failed ? (
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain"
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-1 text-center">
          {item.svgPartId ? (
            <PcPartSVG partId={item.svgPartId} size={svgSize} />
          ) : (
            <FallbackPeripheralIcon id={item.id} size={Math.round(svgSize * 0.8)} />
          )}
          <span className="text-[9px] font-black uppercase tracking-wide text-slate-400">
            Ilustração Vetorial
          </span>
        </div>
      )}
    </div>
  );
}

export function HardwareGuideView({
  currentPlayer,
  onMarkHardwareStudied,
  onGoToBuildPc,
  onOpenTechCard,
  onExit,
}) {
  const [category, setCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState(null); // { ok: boolean, text: string } | null

  const currentQuizItem = HW_VS_SW_QUIZ[quizIdx];

  const handleAnswerHwSw = (choice) => {
    const ok = choice === currentQuizItem.answer;
    if (ok) {
      soundEngine.playCorrect(2);
    } else {
      soundEngine.playWrong();
    }
    setQuizFeedback({
      ok,
      text: ok ? `✅ Acertou! ${currentQuizItem.tip}` : `💡 Quase! ${currentQuizItem.tip}`,
    });
  };

  const handleNextQuizItem = () => {
    soundEngine.playClick();
    setQuizIdx((prev) => (prev + 1) % HW_VS_SW_QUIZ.length);
    setQuizFeedback(null);
  };

  const studiedMap = currentPlayer?.progress?.hardware || {};
  const studiedCount = HARDWARE_CATALOG.filter((item) => Boolean(studiedMap[item.id])).length;

  const filteredItems =
    category === 'all'
      ? HARDWARE_CATALOG
      : HARDWARE_CATALOG.filter((item) => item.category === category);

  const handleOpenItem = (item) => {
    soundEngine.playClick();
    setSelectedItem(item);
  };

  const handleMarkStudied = (itemId) => {
    if (studiedMap[itemId]) return;
    soundEngine.playCorrect(3);
    onMarkHardwareStudied?.(itemId);
  };

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10 space-y-4">
      {/* Banner principal */}
      <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#0F4C81] to-[#0C1530] text-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#FFD700] border-3 border-[#0C1530] flex items-center justify-center shadow-[0_3px_0_#0C1530] shrink-0">
              <BookOpen className="w-8 h-8 text-[#0C1530]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                <Sparkles className="w-3 h-3" />
                GUIA VISUAL INTERATIVO DE HARDWARE
              </div>
              <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                CONHECENDO O PC 64
              </h1>
              <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                Clique em cada peça para descobrir para que serve, como reconhecer na vida real e ganhar +15 XP!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 font-arcade text-xs text-[#FFD700]">
              📚 {studiedCount}/{HARDWARE_CATALOG.length} ESTUDADAS
            </div>
            {onOpenTechCard && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  onOpenTechCard();
                }}
                className="btn-n64 btn-n64-yellow px-3 py-1.5 text-xs font-arcade"
                title="Ver e baixar sua Carteirinha de Técnico 64"
              >
                <span>🪪 CARTEIRINHA</span>
              </button>
            )}
            {onGoToBuildPc && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  onGoToBuildPc();
                }}
                className="btn-n64 btn-n64-green px-3 py-1.5 text-xs font-arcade"
              >
                <Wrench className="w-3.5 h-3.5" />
                MONTE SEU PC 64
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                onExit?.();
              }}
              className="btn-n64 btn-n64-white px-3 py-1.5 text-xs font-arcade"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              MUNDOS
            </button>
          </div>
        </div>
      </div>

      {/* Seção Didática: Hardware vs. Software (Explicação Simples + Mini Teste) */}
      <div className="terminal-tips-box p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#FFD700]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              HARDWARE vs. SOFTWARE — QUAL É A DIFERENÇA?
            </h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#1E293B] border border-[#38BDF8]/60 text-[10px] font-black text-[#38BDF8]">
            AULA ZERO • BEM FÁCIL!
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Card Hardware */}
          <div className="terminal-tip-item p-3.5 space-y-2 border-l-4 border-l-[#22E584]">
            <div className="flex items-center gap-2">
              <span className="text-2xl leading-none">🖐️</span>
              <div>
                <h3 className="font-arcade text-sm text-[#22E584]">
                  HARDWARE = VOCÊ PODE TOCAR!
                </h3>
                <div className="text-[11px] font-bold text-slate-300">
                  É o &ldquo;corpo&rdquo; físico do computador
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-200 leading-relaxed">
              Tudo aquilo que você consegue <strong>ver e pegar com a mão</strong> é Hardware!
              Se cair no chão faz barulho, é Hardware!
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {['🖱️ Mouse', '⌨️ Teclado', '🖥️ Monitor', '🗄️ Gabinete', '🎧 Fone', '🧠 Peças internas'].map((ex) => (
                <span
                  key={ex}
                  className="px-2 py-0.5 rounded-lg bg-[#0F172A] border border-[#22E584]/40 text-[11px] font-bold text-[#86EFAC]"
                >
                  {ex}
                </span>
              ))}
            </div>
          </div>

          {/* Card Software */}
          <div className="terminal-tip-item p-3.5 space-y-2 border-l-4 border-l-[#38BDF8]">
            <div className="flex items-center gap-2">
              <span className="text-2xl leading-none">🧠</span>
              <div>
                <h3 className="font-arcade text-sm text-[#38BDF8]">
                  SOFTWARE = OS PROGRAMAS NA TELA!
                </h3>
                <div className="text-[11px] font-bold text-slate-300">
                  São os &ldquo;pensamentos&rdquo;, jogos e aplicativos
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-200 leading-relaxed">
              São os <strong>programas, joguinhos e aplicativos</strong> que aparecem funcionando
              na tela — você enxerga, mas <strong>não dá para pegar com a mão</strong>!
            </p>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {['🎮 Jogos', '🎨 Paint', '🌐 Google Chrome', '📝 Word / Docs', '📱 Aplicativos', '📺 YouTube'].map((ex) => (
                <span
                  key={ex}
                  className="px-2 py-0.5 rounded-lg bg-[#0F172A] border border-[#38BDF8]/40 text-[11px] font-bold text-[#7DD3FC]"
                >
                  {ex}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Mini Desafio Interativo de 1 Clique */}
        <div className="rounded-2xl bg-[#0B1220] border-2 border-[#334155] p-3 sm:p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <div className="text-[10px] font-black uppercase tracking-wider text-[#FFD700]">
              🎯 TESTE RÁPIDO ({quizIdx + 1}/{HW_VS_SW_QUIZ.length}) — PRATIQUE AGORA!
            </div>
            <div className="font-arcade text-sm sm:text-base text-white mt-0.5">
              {currentQuizItem.emoji} {currentQuizItem.label} é Hardware ou Software?
            </div>
            {quizFeedback && (
              <div
                className={`text-xs font-extrabold mt-1 ${
                  quizFeedback.ok ? 'text-[#22E584]' : 'text-[#FDE047]'
                }`}
              >
                {quizFeedback.text}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
            {!quizFeedback ? (
              <>
                <button
                  type="button"
                  onClick={() => handleAnswerHwSw('hardware')}
                  className="btn-n64 btn-n64-green px-3.5 py-2 text-xs font-arcade"
                >
                  🖐️ HARDWARE
                </button>
                <button
                  type="button"
                  onClick={() => handleAnswerHwSw('software')}
                  className="btn-n64 btn-n64-blue px-3.5 py-2 text-xs font-arcade"
                >
                  🧠 SOFTWARE
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleNextQuizItem}
                className="btn-n64 btn-n64-yellow px-4 py-2 text-xs font-arcade"
              >
                PRÓXIMO EXEMPLO →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filtros de categoria */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-2">
          {HARDWARE_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCategory(cat.id);
                }}
                className={`btn-n64 px-3.5 py-1.5 text-xs font-arcade ${
                  active ? 'btn-n64-yellow ring-2 ring-[#0C1530]' : 'btn-n64-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-extrabold text-white/90">
          Clique em qualquer cartão para ampliar e estudar!
        </span>
      </div>

      {/* Grade de peças */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {filteredItems.map((item) => {
          const isStudied = Boolean(studiedMap[item.id]);
          const isInternal = item.category === 'interna';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleOpenItem(item)}
              className={`panel-n64 bg-white p-3 text-left flex flex-col justify-between gap-2.5 transition-transform hover:-translate-y-1 cursor-pointer relative ${
                isStudied ? 'ring-3 ring-[#22E584]' : ''
              }`}
            >
              <div className="space-y-2 w-full">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-black border ${
                      isInternal
                        ? 'bg-[#EFF6FF] border-[#3B82F6] text-[#1E3A8A]'
                        : 'bg-[#F3E8FF] border-[#A855F7] text-[#581C87]'
                    }`}
                  >
                    {isInternal ? 'PEÇA INTERNA' : 'PERIFÉRICO'}
                  </span>

                  {isStudied ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#16A34A] text-[#14532D] text-[9px] font-black">
                      <CheckCircle2 className="w-3 h-3" />
                      ESTUDADA
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-[9px] font-black">
                      +15 XP
                    </span>
                  )}
                </div>

                <HardwarePhoto key={item.image} item={item} sizeClass="h-32" svgSize={58} />

                <div>
                  <h2 className="font-arcade text-xs sm:text-sm text-[#0C1530] leading-snug">
                    {item.name}
                  </h2>
                  <p className="text-xs font-semibold text-slate-600 mt-1 line-clamp-2 leading-snug">
                    {item.shortRole}
                  </p>
                </div>
              </div>

              <div className="pt-1 border-t border-slate-200 flex items-center justify-between text-[11px] font-extrabold text-[#0038A8]">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  Ver detalhes
                </span>
                <span>→</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Modal ampliado da peça selecionada */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-[#0C1530]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          onClick={() => setSelectedItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="panel-n64 bg-white max-w-2xl w-full max-h-[92vh] overflow-y-auto"
          >
            {/* Cabeçalho do modal */}
            <div className="bg-gradient-to-r from-[#0038A8] to-[#0C1530] text-white p-4 border-b-4 border-[#0C1530] flex items-center justify-between gap-3">
              <div>
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  {selectedItem.category === 'interna'
                    ? 'PEÇA INTERNA DO PC'
                    : 'EXTERNA / PERIFÉRICO'}
                </span>
                <h2 className="font-arcade text-lg sm:text-xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  {selectedItem.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedItem(null);
                }}
                className="btn-n64 btn-n64-white p-2"
                aria-label="Fechar detalhes"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Corpo do modal */}
            <div className="p-4 sm:p-5 space-y-4">
              <HardwarePhoto
                key={`modal-${selectedItem.image}`}
                item={selectedItem}
                sizeClass="h-48 sm:h-56"
                svgSize={96}
              />

              <div className="space-y-2.5 terminal-tips-box p-3.5">
                <div className="terminal-tip-item p-3">
                  <div className="font-arcade text-xs text-[#38BDF8] mb-1">
                    💡 PARA QUE SERVE?
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-100 leading-relaxed">
                    {selectedItem.whatIs}
                  </p>
                </div>

                <div className="terminal-tip-item p-3">
                  <div className="font-arcade text-xs text-[#FFD700] mb-1">
                    👀 COMO RECONHECER NA VIDA REAL?
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-100 leading-relaxed">
                    {selectedItem.howToRecognize}
                  </p>
                </div>

                <div className="terminal-tip-item p-3">
                  <div className="font-arcade text-xs text-[#22E584] mb-1">
                    ⚡ NO DIA A DIA
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-100 leading-relaxed">
                    {selectedItem.dailyExample}
                  </p>
                </div>
              </div>

              {/* Ações do modal */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t-2 border-slate-200">
                {studiedMap[selectedItem.id] ? (
                  <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DCFCE7] border-2 border-[#00A859] text-[#065F46] font-arcade text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    PEÇA JÁ ESTUDADA! (+15 XP RECEBIDO)
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleMarkStudied(selectedItem.id)}
                    className="btn-n64 btn-n64-yellow px-4 py-2.5 text-xs sm:text-sm font-arcade"
                  >
                    <GoldCoin size={18} />
                    <span>MARCAR COMO ESTUDADO (+15 XP)</span>
                  </button>
                )}

                {onGoToBuildPc && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTab();
                      setSelectedItem(null);
                      onGoToBuildPc();
                    }}
                    className="btn-n64 btn-n64-green px-4 py-2.5 text-xs sm:text-sm font-arcade"
                  >
                    <Zap className="w-4 h-4" />
                    <span>PRATICAR NO MONTE SEU PC 64!</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
