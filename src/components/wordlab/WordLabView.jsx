import React, { useState, useEffect, useRef } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
  FileText,
  List,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  WORD_MANUAL_TIPS,
  TEXT_COLORS,
  TEXT_SIZES,
  WORD_LEVELS,
  WORD_MISSIONS,
  createFreeSheetBlocks,
} from '../../data/wordLabData';
import { ConfettiBurst, GoldCoin, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

const EMPTY_MISSIONS = [];

function getColorHex(colorId) {
  return TEXT_COLORS.find((c) => c.id === colorId)?.hex || '#0F172A';
}

function getSizeMeta(sizeId) {
  return TEXT_SIZES.find((s) => s.id === sizeId) || TEXT_SIZES[1];
}

function exportSheetToPng(blocks, docName = 'meu-documento-64') {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1150;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fundo branco A4 limpo
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Moldura sutil
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  let y = 96;
  const leftX = 76;
  const maxWidth = canvas.width - 152;

  blocks.forEach((blk) => {
    const sizeMeta = getSizeMeta(blk.size);
    const fontSize = sizeMeta.px;
    const lineHeight = Math.round(fontSize * 1.48);
    const fontStyle = `${blk.italic ? 'italic ' : ''}${blk.bold ? 'bold ' : ''}${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.font = fontStyle;
    ctx.fillStyle = getColorHex(blk.color);
    ctx.textAlign = blk.align === 'center' ? 'center' : blk.align === 'right' ? 'right' : 'left';

    const drawX =
      blk.align === 'center'
        ? canvas.width / 2
        : blk.align === 'right'
        ? canvas.width - leftX
        : leftX;

    const rawLines = (blk.text || '').split('\n');
    rawLines.forEach((rawLine) => {
      const prefix = blk.isList ? '•  ' : '';
      const words = `${prefix}${rawLine}`.split(' ');
      let line = '';
      words.forEach((word) => {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          ctx.fillText(line, drawX, y);
          if (blk.underline) {
            const w = ctx.measureText(line).width;
            const ux =
              blk.align === 'center'
                ? drawX - w / 2
                : blk.align === 'right'
                ? drawX - w
                : drawX;
            ctx.fillRect(ux, y + 4, w, 2);
          }
          y += lineHeight;
          line = word;
        } else {
          line = test;
        }
      });
      if (line) {
        ctx.fillText(line, drawX, y);
        if (blk.underline) {
          const w = ctx.measureText(line).width;
          const ux =
            blk.align === 'center'
              ? drawX - w / 2
              : blk.align === 'right'
              ? drawX - w
              : drawX;
          ctx.fillRect(ux, y + 4, w, 2);
        }
        y += lineHeight;
      }
    });

    y += 22;
  });

  // Rodapé discreto
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'center';
  ctx.fillText('Criado no Mini Word 64 — Saber64 Laboratório de Informática', canvas.width / 2, canvas.height - 46);

  const link = document.createElement('a');
  const slug = docName.replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase() || 'documento-64';
  link.download = `${slug}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function WordLabView({ currentPlayer, onSaveWordLabResult, onExit }) {
  const [view, setView] = useState('hub'); // 'hub' | 'play' | 'result'
  const [activeLevelId, setActiveLevelId] = useState('word-1'); // 'word-1' | 'word-2' | 'word-3' | 'free'
  const [missionIdx, setMissionIdx] = useState(0);

  // Estado do documento atual
  const [blocks, setBlocks] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [savedDoc, setSavedDoc] = useState(false);
  const [saveToast, setSaveToast] = useState('');
  const [resultSummary, setResultSummary] = useState(null);

  const shortcutsRef = useRef({});

  const isFree = activeLevelId === 'free';
  const currentLevel = WORD_LEVELS.find((l) => l.id === activeLevelId) || WORD_LEVELS[0];
  const missions = isFree ? EMPTY_MISSIONS : WORD_MISSIONS[activeLevelId] || EMPTY_MISSIONS;
  const currentMission = isFree ? null : missions[missionIdx] || null;

  const wordProgress = currentPlayer?.progress?.wordlab || {};
  const totalStarsEarned = WORD_LEVELS.reduce(
    (sum, lvl) => sum + (wordProgress[lvl.id]?.stars || 0),
    0
  );

  const loadMission = (mission) => {
    const cloned = mission.blocks.map((b) => ({ ...b }));
    setBlocks(cloned);
    setSelectedBlockId(cloned[0]?.id || null);
    setSavedDoc(false);
    setSaveToast('');
  };

  const startLevel = (lvlId) => {
    soundEngine.playClick();
    setActiveLevelId(lvlId);
    setMissionIdx(0);
    setResultSummary(null);
    if (lvlId === 'free') {
      const freeBlocks = createFreeSheetBlocks(currentPlayer?.username || '');
      setBlocks(freeBlocks);
      setSelectedBlockId(freeBlocks[0]?.id || null);
      setSavedDoc(false);
      setSaveToast('');
    } else {
      const list = WORD_MISSIONS[lvlId] || [];
      if (list[0]) loadMission(list[0]);
    }
    setView('play');
  };

  const updateSelectedBlock = (patchFn) => {
    if (!selectedBlockId) return;
    soundEngine.playClick();
    setBlocks((prev) =>
      prev.map((b) => (b.id === selectedBlockId ? { ...b, ...patchFn(b) } : b))
    );
  };

  const handleSaveDocument = () => {
    soundEngine.playCorrect(2);
    setSavedDoc(true);
    setSaveToast('💾 Documento salvo com sucesso!');
    setTimeout(() => setSaveToast(''), 2500);
  };

  const handleAddFreeParagraph = () => {
    soundEngine.playClick();
    const id = `p-${Date.now()}`;
    setBlocks((prev) => [
      ...prev,
      {
        id,
        label: `Parágrafo ${prev.length + 1}`,
        text: 'Novo parágrafo...',
        bold: false,
        italic: false,
        underline: false,
        size: 'md',
        color: 'black',
        align: 'left',
        isList: false,
        editable: true,
      },
    ]);
    setSelectedBlockId(id);
  };

  useEffect(() => {
    shortcutsRef.current = { selectedBlockId };
  }, [selectedBlockId]);

  // Atalhos reais Ctrl+B, Ctrl+I, Ctrl+U e Ctrl+S
  useEffect(() => {
    if (view !== 'play') return undefined;
    const onKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const lower = e.key.toLowerCase();
      if (lower === 'b' || lower === 'i' || lower === 'u' || lower === 's') {
        e.preventDefault();
        if (lower === 's') {
          handleSaveDocument();
          return;
        }
        const selId = shortcutsRef.current.selectedBlockId;
        if (!selId) return;
        soundEngine.playClick();
        setBlocks((prev) =>
          prev.map((b) => {
            if (b.id !== selId) return b;
            if (lower === 'b') return { ...b, bold: !b.bold };
            if (lower === 'i') return { ...b, italic: !b.italic };
            if (lower === 'u') return { ...b, underline: !b.underline };
            return b;
          })
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view]);

  // Avalia o checklist ao vivo
  const blocksMap = {};
  blocks.forEach((b) => {
    blocksMap[b.id] = b;
  });
  const checkResults = currentMission
    ? currentMission.checks.map((chk) => ({
        ...chk,
        done: Boolean(chk.test(blocksMap, { saved: savedDoc })),
      }))
    : [];
  const allChecksPassed = checkResults.length > 0 && checkResults.every((c) => c.done);

  const handleAdvanceMission = () => {
    if (!currentMission) return;
    const nextIdx = missionIdx + 1;
    if (nextIdx >= missions.length) {
      const stars = 3;
      const xpEarned = currentLevel.xpBase + 45;
      soundEngine.playVictory();
      const summary = {
        levelId: currentLevel.id,
        passed: true,
        stars,
        xpEarned,
        missionsDone: missions.length,
      };
      setResultSummary(summary);
      onSaveWordLabResult?.(summary);
      setView('result');
    } else {
      soundEngine.playCorrect(nextIdx + 1);
      setMissionIdx(nextIdx);
      loadMission(missions[nextIdx]);
    }
  };

  // =========================================================
  // TELA 1: HUB DO MINI WORD 64 (MANUAL + 3 NÍVEIS + FOLHA LIVRE)
  // =========================================================
  if (view === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10 space-y-4">
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#1D4ED8] to-[#0038A8] text-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#FFD700] border-3 border-[#0C1530] flex items-center justify-center shadow-[0_3px_0_#0C1530] shrink-0">
                <FileText className="w-8 h-8 text-[#0C1530]" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  OFICINA DE FORMATAÇÃO DE TEXTO
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  MINI WORD 64
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Aprenda Negrito, Itálico, Sublinhado, Cores, Tamanhos, Alinhamento e Listas em uma folha A4 real!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/{WORD_LEVELS.length * 3}
                </span>
              </div>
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

        {/* Manual em Estilo Terminal Escuro */}
        <div className="terminal-tips-box p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-5 h-5 text-[#38BDF8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              MANUAL DO EDITOR DE TEXTO — DICAS RÁPIDAS
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {WORD_MANUAL_TIPS.map((tip) => (
              <div key={tip.id} className="terminal-tip-item p-3 space-y-1">
                <div className="text-xl leading-none">{tip.emoji}</div>
                <div className="font-extrabold text-xs sm:text-sm text-[#38BDF8]">
                  {tip.title}
                </div>
                <p className="text-[11px] font-semibold text-slate-300 leading-snug">
                  {tip.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Níveis Progressivos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WORD_LEVELS.map((lvl) => {
            const saved = wordProgress[lvl.id] || {};
            const stars = saved.stars || 0;
            return (
              <div
                key={lvl.id}
                className="panel-n64 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className={`bg-gradient-to-r ${lvl.color} text-white p-4 border-b-4 border-[#0C1530]`}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                        {lvl.badge}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((i) => (
                          <PowerStar key={i} size={17} filled={i < stars} />
                        ))}
                      </div>
                    </div>
                    <h3 className="font-arcade text-sm sm:text-base text-n64-sm-shadow leading-snug">
                      {lvl.title}
                    </h3>
                  </div>

                  <div className="p-4 space-y-2">
                    <p className="text-xs sm:text-sm font-bold text-slate-700 leading-snug">
                      {lvl.subtitle}
                    </p>
                    <span className="inline-block px-2 py-0.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-[11px] font-extrabold">
                      ⭐ +{lvl.xpBase} XP base
                    </span>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => startLevel(lvl.id)}
                    className="btn-n64 btn-n64-yellow w-full py-2.5 text-xs sm:text-sm font-arcade justify-center"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>INICIAR NÍVEL {lvl.number}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Destaque: Modo Folha Livre */}
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#1E293B] to-[#0F172A] text-white p-4 flex flex-wrap items-center justify-between gap-3 border-3 border-[#38BDF8]">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📄</span>
            <div>
              <h3 className="font-arcade text-sm sm:text-base text-[#38BDF8]">
                MODO FOLHA LIVRE (CRIE E BAIXE EM PNG!)
              </h3>
              <p className="text-xs font-bold text-slate-300">
                Escreva sua própria história, cartaz ou capa de trabalho, formate do seu jeito e imprima ou baixe como imagem PNG!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => startLevel('free')}
            className="btn-n64 btn-n64-blue px-5 py-2.5 text-xs sm:text-sm font-arcade"
          >
            <FileText className="w-4 h-4" />
            <span>📄 ABRIR FOLHA LIVRE</span>
          </button>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 2: RESULTADO FINAL DO NÍVEL
  // =========================================================
  if (view === 'result' && resultSummary) {
    const nextLvl = WORD_LEVELS.find((l) => l.number === currentLevel.number + 1);
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10 pt-2">
        <ConfettiBurst active />
        <div className="card-n64 p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1530] text-[#FFD700] font-arcade text-xs">
            <span>📄 MINI WORD 64 • {currentLevel.title}</span>
          </div>

          <h2 className="font-arcade text-3xl sm:text-4xl text-[#FFD700] text-n64-shadow">
            DOCUMENTOS APROVADOS! 🎉
          </h2>

          <div className="flex items-center justify-center gap-3 my-3">
            {[1, 2, 3].map((n) => (
              <PowerStar key={n} size={52} filled={resultSummary.stars >= n} />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
            <div className="p-3 rounded-2xl bg-[#ECFDF5] border-2 border-[#0C1530]">
              <div className="text-[11px] font-black text-slate-500 uppercase">Documentos</div>
              <div className="font-arcade text-xl text-[#00A859]">
                {resultSummary.missionsDone}/{resultSummary.missionsDone} ✅
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-[#FEF2F2] border-2 border-[#0C1530]">
              <div className="text-[11px] font-black text-slate-500 uppercase">XP Ganho</div>
              <div className="font-arcade text-xl text-[#E60012] flex items-center justify-center gap-1">
                <GoldCoin size={20} />+{resultSummary.xpEarned}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setView('hub');
              }}
              className="btn-n64 btn-n64-white px-4 py-2.5 text-xs sm:text-sm font-arcade"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>VOLTAR</span>
            </button>
            <button
              type="button"
              onClick={() => startLevel(currentLevel.id)}
              className="btn-n64 btn-n64-yellow px-4 py-2.5 text-xs sm:text-sm font-arcade"
            >
              <RotateCcw className="w-4 h-4" />
              <span>REPETIR</span>
            </button>
            {nextLvl && (
              <button
                type="button"
                onClick={() => startLevel(nextLvl.id)}
                className="btn-n64 btn-n64-green px-5 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <span>NÍVEL {nextLvl.number}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 3: EDITOR MINI WORD 64 ATIVO (BARRA + FOLHA A4 + CHECKLIST)
  // =========================================================
  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || blocks[0] || null;

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10 space-y-3">
      {/* Cabeçalho da missão / folha livre */}
      <div className="panel-n64 bg-[#0C1530] text-white px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTab();
              setView('hub');
            }}
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            MENU
          </button>

          {isFree ? (
            <div>
              <div className="font-arcade text-xs sm:text-sm text-[#38BDF8]">
                📄 FOLHA LIVRE — MINI WORD 64
              </div>
              <div className="text-[11px] font-bold text-slate-300">
                Clique em qualquer bloco da folha para escrever e use a barra de ferramentas para formatar!
              </div>
            </div>
          ) : (
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-[#FFD700] text-[#0C1530] font-arcade text-[10px]">
                  MISSÃO {missionIdx + 1}/{missions.length}
                </span>
                <span className="font-arcade text-xs sm:text-sm text-[#FFD700]">
                  {currentMission?.title}
                </span>
              </div>
              <p className="text-xs font-bold text-sky-100 mt-0.5">
                {currentMission?.story}
              </p>
            </div>
          )}
        </div>

        {isFree && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleAddFreeParagraph}
              className="btn-n64 btn-n64-yellow px-3 py-1.5 text-[11px] font-arcade"
            >
              <Plus className="w-3.5 h-3.5" />
              PARÁGRAFO
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                exportSheetToPng(blocks, `mini-word-${currentPlayer?.username || 'aluno'}`);
              }}
              className="btn-n64 btn-n64-green px-3 py-1.5 text-[11px] font-arcade"
            >
              <Download className="w-3.5 h-3.5" />
              BAIXAR PNG
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                window.print();
              }}
              className="btn-n64 btn-n64-blue px-3 py-1.5 text-[11px] font-arcade"
            >
              <Printer className="w-3.5 h-3.5" />
              IMPRIMIR
            </button>
          </div>
        )}
      </div>

      {/* BARRA DE FERRAMENTAS CLÁSSICA ESTILO WORD */}
      <div className="panel-n64 bg-white p-2.5 sm:p-3 flex flex-wrap items-center gap-2 text-xs">
        {/* Bloco selecionado */}
        {selectedBlock && (
          <span className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] border border-[#3B82F6] text-[#1E3A8A] keep-dark-ink font-extrabold text-[11px]">
            Editando: {selectedBlock.label}
          </span>
        )}

        {/* N, I, S */}
        <div className="flex items-center gap-1 border-r border-slate-300 pr-2">
          <button
            type="button"
            title="Negrito (Ctrl+B)"
            onClick={() => updateSelectedBlock((b) => ({ bold: !b.bold }))}
            className={`w-8 h-8 rounded-lg border-2 font-black text-sm cursor-pointer ${
              selectedBlock?.bold
                ? 'bg-[#2563EB] text-white border-[#0C1530]'
                : 'bg-slate-100 text-[#0C1530] border-slate-300 hover:bg-slate-200'
            }`}
          >
            N
          </button>
          <button
            type="button"
            title="Itálico (Ctrl+I)"
            onClick={() => updateSelectedBlock((b) => ({ italic: !b.italic }))}
            className={`w-8 h-8 rounded-lg border-2 italic font-serif font-bold text-sm cursor-pointer ${
              selectedBlock?.italic
                ? 'bg-[#2563EB] text-white border-[#0C1530]'
                : 'bg-slate-100 text-[#0C1530] border-slate-300 hover:bg-slate-200'
            }`}
          >
            I
          </button>
          <button
            type="button"
            title="Sublinhado (Ctrl+U)"
            onClick={() => updateSelectedBlock((b) => ({ underline: !b.underline }))}
            className={`w-8 h-8 rounded-lg border-2 underline font-bold text-sm cursor-pointer ${
              selectedBlock?.underline
                ? 'bg-[#2563EB] text-white border-[#0C1530]'
                : 'bg-slate-100 text-[#0C1530] border-slate-300 hover:bg-slate-200'
            }`}
          >
            S
          </button>
        </div>

        {/* Tamanho */}
        <div className="flex items-center gap-1 border-r border-slate-300 pr-2">
          {TEXT_SIZES.map((sz) => (
            <button
              key={sz.id}
              type="button"
              title={`Tamanho ${sz.label}`}
              onClick={() => updateSelectedBlock(() => ({ size: sz.id }))}
              className={`px-2 py-1 rounded-lg border-2 font-extrabold text-[11px] cursor-pointer ${
                selectedBlock?.size === sz.id
                  ? 'bg-[#00A859] text-white border-[#0C1530]'
                  : 'bg-slate-100 text-[#0C1530] border-slate-300 hover:bg-slate-200'
              }`}
            >
              {sz.label}
            </button>
          ))}
        </div>

        {/* Cores */}
        <div className="flex items-center gap-1.5 border-r border-slate-300 pr-2">
          {TEXT_COLORS.map((col) => (
            <button
              key={col.id}
              type="button"
              title={`Cor ${col.label}`}
              aria-label={`Cor ${col.label}`}
              onClick={() => updateSelectedBlock(() => ({ color: col.id }))}
              style={{ backgroundColor: col.hex }}
              className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                selectedBlock?.color === col.id
                  ? 'border-[#FFD700] ring-2 ring-[#0C1530] scale-110'
                  : 'border-white ring-1 ring-slate-300 hover:scale-105'
              }`}
            />
          ))}
        </div>

        {/* Alinhamento */}
        <div className="flex items-center gap-1 border-r border-slate-300 pr-2">
          {[
            { id: 'left', icon: AlignLeft, label: 'Alinhar à Esquerda' },
            { id: 'center', icon: AlignCenter, label: 'Centralizar' },
            { id: 'right', icon: AlignRight, label: 'Alinhar à Direita' },
          ].map((al) => {
            const Icon = al.icon;
            return (
              <button
                key={al.id}
                type="button"
                title={al.label}
                aria-label={al.label}
                onClick={() => updateSelectedBlock(() => ({ align: al.id }))}
                className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center cursor-pointer ${
                  selectedBlock?.align === al.id
                    ? 'bg-[#7C3AED] text-white border-[#0C1530]'
                    : 'bg-slate-100 text-[#0C1530] border-slate-300 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>

        {/* Lista com Marcadores */}
        <button
          type="button"
          title="Lista com Marcadores (•)"
          onClick={() => updateSelectedBlock((b) => ({ isList: !b.isList }))}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border-2 font-extrabold text-[11px] cursor-pointer ${
            selectedBlock?.isList
              ? 'bg-[#D97706] text-white border-[#0C1530]'
              : 'bg-slate-100 text-[#0C1530] border-slate-300 hover:bg-slate-200'
          }`}
        >
          <List className="w-4 h-4" />
          <span>Lista (•)</span>
        </button>

        {/* Salvar */}
        <button
          type="button"
          onClick={handleSaveDocument}
          className="ml-auto btn-n64 btn-n64-green px-3 py-1.5 text-[11px] font-arcade"
        >
          <Save className="w-3.5 h-3.5" />
          <span>💾 SALVAR</span>
        </button>
      </div>

      {saveToast && (
        <div className="panel-n64 bg-[#DCFCE7] border-[#00A859] px-3.5 py-2 text-xs font-arcade text-[#065F46] keep-dark-ink">
          {saveToast}
        </div>
      )}

      {/* ÁREA PRINCIPAL: FOLHA A4 BRANCA + CHECKLIST AO VIVO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Folha A4 (sempre fundo branco limpo mesmo no Modo Escuro!) */}
        <div className={isFree ? 'lg:col-span-12' : 'lg:col-span-8'}>
          <div className="hardware-photo-frame rounded-2xl border-4 border-[#0C1530] shadow-[0_8px_0_#0C1530] p-5 sm:p-8 min-h-[390px] space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-[11px] font-bold text-slate-400">
              <span>📄 {isFree ? 'folha_livre.docx' : currentMission?.docName}</span>
              <span>Clique em um bloco para selecionar e formatar</span>
            </div>

            {blocks.map((blk) => {
              const isSelected = blk.id === selectedBlock?.id;
              const sizeMeta = getSizeMeta(blk.size);
              const alignClass =
                blk.align === 'center'
                  ? 'text-center'
                  : blk.align === 'right'
                  ? 'text-right'
                  : 'text-left';

              const textStyle = {
                color: getColorHex(blk.color),
                fontWeight: blk.bold ? 800 : 500,
                fontStyle: blk.italic ? 'italic' : 'normal',
                textDecoration: blk.underline ? 'underline' : 'none',
              };

              return (
                <div
                  key={blk.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedBlockId(blk.id);
                  }}
                  className={`rounded-xl p-3.5 border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#2563EB] bg-[#EFF6FF]/60 ring-2 ring-[#93C5FD]'
                      : 'border-dashed border-slate-300 hover:border-[#3B82F6] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                        isSelected
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {blk.label}
                    </span>
                    {isSelected && (
                      <span className="text-[10px] font-extrabold text-[#1D4ED8]">
                        ✓ Selecionado
                      </span>
                    )}
                  </div>

                  {blk.editable ? (
                    <textarea
                      rows={blk.id === 'body' ? 4 : 2}
                      value={blk.text}
                      placeholder={blk.placeholder || 'Digite aqui...'}
                      onFocus={() => setSelectedBlockId(blk.id)}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBlocks((prev) =>
                          prev.map((item) => (item.id === blk.id ? { ...item, text: val } : item))
                        );
                      }}
                      style={textStyle}
                      className={`w-full bg-transparent resize-none focus:outline-none leading-relaxed ${sizeMeta.className} ${alignClass}`}
                    />
                  ) : blk.isList ? (
                    <ul
                      style={textStyle}
                      className={`list-disc list-inside space-y-1 leading-relaxed ${sizeMeta.className} ${alignClass}`}
                    >
                      {blk.text.split('\n').map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  ) : (
                    <div
                      style={textStyle}
                      className={`whitespace-pre-line leading-relaxed ${sizeMeta.className} ${alignClass}`}
                    >
                      {blk.text}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Painel de Checklist ao Vivo (apenas nos 3 níveis de missão) */}
        {!isFree && (
          <div className="lg:col-span-4 panel-n64 bg-[#0C1530] text-white p-4 space-y-3">
            <h2 className="font-arcade text-sm text-[#FFD700]">
              ✅ CHECKLIST DA MISSÃO
            </h2>
            <p className="text-xs font-bold text-sky-200">
              Clique no bloco na folha ao lado e aplique cada item abaixo:
            </p>

            <div className="space-y-2">
              {checkResults.map((chk) => (
                <div
                  key={chk.id}
                  className={`p-2.5 rounded-xl border-2 flex items-start gap-2 text-xs font-extrabold transition-all ${
                    chk.done
                      ? 'bg-[#065F46]/60 border-[#22E584] text-[#DCFCE7]'
                      : 'bg-white/10 border-white/20 text-slate-200'
                  }`}
                >
                  {chk.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#22E584] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span>{chk.label}</span>
                </div>
              ))}
            </div>

            {allChecksPassed && (
              <div className="pt-2 space-y-2">
                <div className="p-2.5 rounded-xl bg-[#DCFCE7] border-2 border-[#00A859] text-[#065F46] keep-dark-ink font-arcade text-xs text-center">
                  🎉 TODOS OS ITENS CONCLUÍDOS!
                </div>
                <button
                  type="button"
                  onClick={handleAdvanceMission}
                  className="btn-n64 btn-n64-green w-full py-3 text-xs sm:text-sm font-arcade justify-center"
                >
                  <span>
                    {missionIdx + 1 >= missions.length
                      ? 'CONCLUIR NÍVEL!'
                      : 'PRÓXIMA MISSÃO'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
