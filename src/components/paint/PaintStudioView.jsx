import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
  Grid,
  Palette,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  PAINT_TOOLS,
  PAINT_STROKES,
  PAINT_COLORS,
  PAINT_MANUAL_TIPS,
  PAINT_CHALLENGES,
} from '../../data/paintChallenges';
import { ConfettiBurst, GoldCoin, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

const CANVAS_W = 800;
const CANVAS_H = 480;
const MAX_HISTORY = 20;

function hexToRgba(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  return [r, g, b, 255];
}

/**
 * Flood fill iterativo eficiente com guarda de visitados e limite máximo (zero loop infinito)
 */
function floodFillCanvas(ctx, startX, startY, fillHex) {
  const x0 = Math.floor(startX);
  const y0 = Math.floor(startY);
  if (x0 < 0 || x0 >= CANVAS_W || y0 < 0 || y0 >= CANVAS_H) return false;

  const imgData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
  const data = imgData.data;
  const [fr, fg, fb, fa] = hexToRgba(fillHex);

  const startIdx = (y0 * CANVAS_W + x0) * 4;
  const sr = data[startIdx];
  const sg = data[startIdx + 1];
  const sb = data[startIdx + 2];

  if (Math.abs(sr - fr) <= 12 && Math.abs(sg - fg) <= 12 && Math.abs(sb - fb) <= 12) {
    return false;
  }

  const visited = new Uint8Array(CANVAS_W * CANVAS_H);
  const stack = [x0, y0];
  let safety = 0;
  const maxSteps = CANVAS_W * CANVAS_H + 10;

  const matchesStart = (idx4) =>
    Math.abs(data[idx4] - sr) <= 36 &&
    Math.abs(data[idx4 + 1] - sg) <= 36 &&
    Math.abs(data[idx4 + 2] - sb) <= 36;

  while (stack.length > 0 && safety < maxSteps) {
    safety += 1;
    const y = stack.pop();
    const x = stack.pop();
    if (x < 0 || x >= CANVAS_W || y < 0 || y >= CANVAS_H) continue;

    const pIdx = y * CANVAS_W + x;
    if (visited[pIdx]) continue;
    const idx4 = pIdx * 4;
    if (!matchesStart(idx4)) continue;

    visited[pIdx] = 1;
    data[idx4] = fr;
    data[idx4 + 1] = fg;
    data[idx4 + 2] = fb;
    data[idx4 + 3] = fa;

    if (x + 1 < CANVAS_W && !visited[pIdx + 1]) stack.push(x + 1, y);
    if (x - 1 >= 0 && !visited[pIdx - 1]) stack.push(x - 1, y);
    if (y + 1 < CANVAS_H && !visited[pIdx + CANVAS_W]) stack.push(x, y + 1);
    if (y - 1 >= 0 && !visited[pIdx - CANVAS_W]) stack.push(x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
  return true;
}

/**
 * Mini modelo de referência em SVG leve para os 8 desafios guiados
 */
function ChallengeReferenceSVG({ challengeId }) {
  return (
    <svg
      viewBox="0 0 120 76"
      className="w-full h-24 rounded-xl bg-white border-2 border-slate-300"
      aria-hidden="true"
    >
      {challengeId === 'paint-1' && (
        <g>
          <rect x="34" y="34" width="52" height="34" fill="#FEF08A" stroke="#0F172A" strokeWidth="3" />
          <polygon points="28,34 60,10 92,34" fill="#EF4444" stroke="#0F172A" strokeWidth="3" />
          <rect x="52" y="48" width="16" height="20" fill="#92400E" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="96" cy="18" r="9" fill="#FACC15" />
        </g>
      )}
      {challengeId === 'paint-2' && (
        <g>
          <rect x="14" y="10" width="92" height="56" rx="4" fill="#16A34A" stroke="#0F172A" strokeWidth="2.5" />
          <polygon points="60,16 98,38 60,60 22,38" fill="#FACC15" />
          <circle cx="60" cy="38" r="13" fill="#1E3A8A" />
          <path d="M48 36 Q60 32 72 40" stroke="#FFFFFF" strokeWidth="3" fill="none" />
        </g>
      )}
      {challengeId === 'paint-3' && (
        <g>
          <rect x="24" y="10" width="72" height="44" rx="4" fill="#334155" stroke="#0F172A" strokeWidth="3" />
          <rect x="30" y="16" width="60" height="32" fill="#38BDF8" />
          <rect x="52" y="54" width="16" height="8" fill="#64748B" />
          <rect x="38" y="62" width="44" height="6" rx="3" fill="#0F172A" />
        </g>
      )}
      {challengeId === 'paint-4' && (
        <g>
          <line x1="60" y1="6" x2="60" y2="16" stroke="#0F172A" strokeWidth="3" />
          <circle cx="60" cy="6" r="3.5" fill="#EF4444" />
          <rect x="40" y="16" width="40" height="24" rx="5" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="51" cy="28" r="4" fill="#FACC15" />
          <circle cx="69" cy="28" r="4" fill="#FACC15" />
          <rect x="34" y="42" width="52" height="26" rx="5" fill="#2563EB" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="20" y1="52" x2="34" y2="52" stroke="#0F172A" strokeWidth="4" />
          <line x1="86" y1="52" x2="100" y2="52" stroke="#0F172A" strokeWidth="4" />
        </g>
      )}
      {challengeId === 'paint-5' && (
        <g>
          <rect x="0" y="0" width="120" height="76" fill="#E0F2FE" />
          <circle cx="30" cy="26" r="14" fill="#FACC15" stroke="#F97316" strokeWidth="2.5" />
          <circle cx="76" cy="36" r="12" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="90" cy="36" r="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <rect x="0" y="60" width="120" height="16" fill="#22C55E" />
        </g>
      )}
      {challengeId === 'paint-6' && (
        <g>
          <rect x="44" y="8" width="32" height="60" rx="6" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
          <circle cx="60" cy="21" r="7" fill="#EF4444" />
          <circle cx="60" cy="38" r="7" fill="#FACC15" />
          <circle cx="60" cy="55" r="7" fill="#22C55E" />
        </g>
      )}
      {challengeId === 'paint-7' && (
        <g>
          <rect x="20" y="20" width="80" height="38" rx="16" fill="#334155" stroke="#0F172A" strokeWidth="3" />
          <rect x="34" y="34" width="14" height="5" fill="#E2E8F0" />
          <rect x="38.5" y="29.5" width="5" height="14" fill="#E2E8F0" />
          <circle cx="74" cy="34" r="4.5" fill="#22C55E" />
          <circle cx="84" cy="40" r="4.5" fill="#EF4444" />
          <circle cx="74" cy="46" r="4.5" fill="#FACC15" />
          <circle cx="64" cy="40" r="4.5" fill="#3B82F6" />
        </g>
      )}
      {challengeId === 'paint-8' && (
        <g>
          <circle cx="60" cy="30" r="18" fill="#FDE68A" stroke="#0F172A" strokeWidth="2.5" />
          <circle cx="53" cy="28" r="3" fill="#0F172A" />
          <circle cx="67" cy="28" r="3" fill="#0F172A" />
          <path d="M52 37 Q60 44 68 37" stroke="#0F172A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <rect x="38" y="49" width="44" height="22" rx="10" fill="#7C3AED" stroke="#0F172A" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}

export function PaintStudioView({ currentPlayer, onSavePaintResult, onExit }) {
  const [view, setView] = useState('hub'); // 'hub' | 'studio' | 'result'
  const [activeChallengeId, setActiveChallengeId] = useState('free'); // 'free' | 'paint-1'..'paint-8'

  // Ferramentas e estado do pincel
  const [tool, setTool] = useState('brush');
  const [strokeId, setStrokeId] = useState('medium');
  const [colorHex, setColorHex] = useState('#2563EB');
  const [showGrid, setShowGrid] = useState(false);
  const [historyLen, setHistoryLen] = useState(1);

  // Rastreamento automático de ferramentas/cores para os desafios guiados
  const [usage, setUsage] = useState(() => ({
    tools: new Set(),
    colors: new Set(),
    actions: 0,
  }));
  const [resultSummary, setResultSummary] = useState(null);

  const mainCanvasRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const historyRef = useRef([]);
  const drawingRef = useRef({ active: false, startX: 0, startY: 0, lastX: 0, lastY: 0 });

  const isFree = activeChallengeId === 'free';
  const currentChallenge =
    PAINT_CHALLENGES.find((c) => c.id === activeChallengeId) || null;
  const paintProgress = currentPlayer?.progress?.paint || {};
  const totalStarsEarned = PAINT_CHALLENGES.reduce(
    (sum, c) => sum + (paintProgress[c.id]?.stars || 0),
    0
  );

  const strokeSize =
    PAINT_STROKES.find((s) => s.id === strokeId)?.size || 8;

  const pushHistory = () => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const next = [...historyRef.current, snap];
    if (next.length > MAX_HISTORY) next.shift();
    historyRef.current = next;
    setHistoryLen(next.length);
  };

  const resetCanvasBlank = () => {
    const canvas = mainCanvasRef.current;
    const preview = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    if (preview) {
      const pCtx = preview.getContext('2d');
      pCtx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
    }
    const snap = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    historyRef.current = [snap];
    setHistoryLen(1);
  };

  useEffect(() => {
    if (view === 'studio') {
      resetCanvasBlank();
    }
  }, [view, activeChallengeId]);

  const handleUndo = () => {
    if (historyRef.current.length <= 1) return;
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    soundEngine.playClick();
    historyRef.current.pop();
    const prevSnap = historyRef.current[historyRef.current.length - 1];
    if (prevSnap) {
      ctx.putImageData(prevSnap, 0, 0);
    }
    setHistoryLen(historyRef.current.length);
  };

  // Atalho Ctrl+Z para Desfazer
  useEffect(() => {
    if (view !== 'studio') return undefined;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view]);

  const openStudio = (challengeId) => {
    soundEngine.playClick();
    setActiveChallengeId(challengeId);
    setUsage({ tools: new Set(), colors: new Set(), actions: 0 });
    setResultSummary(null);
    setView('studio');
  };

  const recordToolAction = (usedTool, usedColor) => {
    setUsage((prev) => {
      const nextTools = new Set(prev.tools);
      nextTools.add(usedTool);
      const nextColors = new Set(prev.colors);
      if (usedTool !== 'eraser') nextColors.add(usedColor);
      return {
        tools: nextTools,
        colors: nextColors,
        actions: prev.actions + 1,
      };
    });
  };

  const getCanvasCoords = (e) => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const drawShape = (ctx, shapeTool, x1, y1, x2, y2, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (shapeTool === 'line') {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    } else if (shapeTool === 'rect') {
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      return;
    } else if (shapeTool === 'circle') {
      const rx = Math.abs(x2 - x1) / 2;
      const ry = Math.abs(y2 - y1) / 2;
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    }
    ctx.stroke();
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCanvasCoords(e);

    if (tool === 'bucket') {
      const filled = floodFillCanvas(ctx, x, y, colorHex);
      if (filled) {
        soundEngine.playClick();
        pushHistory();
        recordToolAction('bucket', colorHex);
      }
      return;
    }

    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = { active: true, startX: x, startY: y, lastX: x, lastY: y };

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      const drawWidth =
        tool === 'pencil'
          ? Math.max(2, Math.round(strokeSize * 0.55))
          : tool === 'eraser'
          ? strokeSize * 2.2
          : strokeSize;
      ctx.fillStyle = tool === 'eraser' ? '#FFFFFF' : colorHex;
      ctx.beginPath();
      ctx.arc(x, y, drawWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current.active) return;
    const { x, y } = getCanvasCoords(e);
    const { startX, startY, lastX, lastY } = drawingRef.current;

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      const ctx = mainCanvasRef.current?.getContext('2d');
      if (!ctx) return;
      const drawWidth =
        tool === 'pencil'
          ? Math.max(2, Math.round(strokeSize * 0.55))
          : tool === 'eraser'
          ? strokeSize * 2.2
          : strokeSize;
      ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : colorHex;
      ctx.lineWidth = drawWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
      drawingRef.current.lastX = x;
      drawingRef.current.lastY = y;
      return;
    }

    // Preview ao vivo para Linha, Quadrado e Círculo
    const pCtx = previewCanvasRef.current?.getContext('2d');
    if (!pCtx) return;
    pCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    drawShape(pCtx, tool, startX, startY, x, y, colorHex, strokeSize);
  };

  const handlePointerUp = (e) => {
    if (!drawingRef.current.active) return;
    const { x, y } = getCanvasCoords(e);
    const { startX, startY } = drawingRef.current;
    drawingRef.current.active = false;

    if (tool === 'line' || tool === 'rect' || tool === 'circle') {
      const pCtx = previewCanvasRef.current?.getContext('2d');
      pCtx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      const ctx = mainCanvasRef.current?.getContext('2d');
      if (ctx) {
        drawShape(ctx, tool, startX, startY, x, y, colorHex, strokeSize);
      }
    }

    pushHistory();
    recordToolAction(tool, colorHex);
  };

  const handleClearCanvas = () => {
    soundEngine.playClick();
    const ctx = mainCanvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    pushHistory();
  };

  const handleDownloadPng = () => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    soundEngine.playCorrect(2);
    const slug = (currentPlayer?.username || 'aluno')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .toLowerCase();
    const link = document.createElement('a');
    link.download = `paint64-${slug}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCompleteChallenge = () => {
    if (!currentChallenge) return;
    const reqResults = currentChallenge.requirements.map((r) => r.check(usage));
    const metCount = reqResults.filter(Boolean).length;
    const totalReq = reqResults.length;
    const stars = metCount === totalReq ? 3 : metCount >= Math.ceil(totalReq / 2) ? 2 : 1;
    const xpEarned = currentChallenge.xpBase + stars * 15;

    soundEngine.playVictory();
    const summary = {
      challengeId: currentChallenge.id,
      passed: true,
      stars,
      xpEarned,
      metCount,
      totalReq,
    };
    setResultSummary(summary);
    onSavePaintResult?.(summary);
    setView('result');
  };

  // =========================================================
  // TELA 1: HUB (MANUAL ESCURO + 8 DESAFIOS + ESTÚDIO LIVRE)
  // =========================================================
  if (view === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10 space-y-4">
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#DB2777] to-[#7C3AED] text-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#FFD700] border-3 border-[#0C1530] flex items-center justify-center shadow-[0_3px_0_#0C1530] shrink-0">
                <Palette className="w-8 h-8 text-[#0C1530]" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  DESENHO DIGITAL EM CANVAS HTML5
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  ESTÚDIO PAINT 64
                </h1>
                <p className="text-xs sm:text-sm text-pink-100 font-bold mt-0.5">
                  Lápis, Pincel, Balde de Tinta, Formas Geométricas, 14 cores vibrantes e 8 desafios criativos!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/{PAINT_CHALLENGES.length * 3}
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
            <Palette className="w-5 h-5 text-[#38BDF8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              MANUAL DO ARTISTA 64 — DICAS RÁPIDAS
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {PAINT_MANUAL_TIPS.map((tip) => (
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

        {/* Destaque: Modo Estúdio Livre */}
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#1E293B] to-[#0F172A] text-white p-4 flex flex-wrap items-center justify-between gap-3 border-3 border-[#FFD700]">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎨</span>
            <div>
              <h3 className="font-arcade text-sm sm:text-base text-[#FFD700]">
                MODO ESTÚDIO LIVRE (LONA EM BRANCO)
              </h3>
              <p className="text-xs font-bold text-slate-300">
                Desenhe o que sua imaginação mandar e baixe sua arte em PNG com seu nome!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openStudio('free')}
            className="btn-n64 btn-n64-yellow px-5 py-2.5 text-xs sm:text-sm font-arcade"
          >
            <Palette className="w-4 h-4" />
            <span>🎨 ABRIR ESTÚDIO LIVRE</span>
          </button>
        </div>

        {/* 8 Desafios Guiados */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {PAINT_CHALLENGES.map((ch) => {
            const saved = paintProgress[ch.id] || {};
            const stars = saved.stars || 0;
            return (
              <div
                key={ch.id}
                className="panel-n64 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="bg-gradient-to-r from-[#EC4899] to-[#7C3AED] text-white p-3 border-b-4 border-[#0C1530]">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="px-2 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                        DESAFIO {ch.number}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((i) => (
                          <PowerStar key={i} size={15} filled={i < stars} />
                        ))}
                      </div>
                    </div>
                    <h3 className="font-arcade text-xs sm:text-sm leading-snug text-n64-sm-shadow">
                      {ch.emoji} {ch.title}
                    </h3>
                  </div>

                  <div className="p-3 space-y-2">
                    <ChallengeReferenceSVG challengeId={ch.id} />
                    <p className="text-xs font-bold text-slate-700 leading-snug">
                      {ch.subtitle}
                    </p>
                  </div>
                </div>

                <div className="p-3 pt-0">
                  <button
                    type="button"
                    onClick={() => openStudio(ch.id)}
                    className="btn-n64 btn-n64-yellow w-full py-2 text-xs font-arcade justify-center"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>DESENHAR</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 2: RESULTADO DO DESAFIO CONCLUÍDO
  // =========================================================
  if (view === 'result' && resultSummary && currentChallenge) {
    const nextCh = PAINT_CHALLENGES.find((c) => c.number === currentChallenge.number + 1);
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10 pt-2">
        <ConfettiBurst active />
        <div className="card-n64 p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1530] text-[#FFD700] font-arcade text-xs">
            <span>
              {currentChallenge.emoji} ESTÚDIO PAINT 64 • {currentChallenge.title}
            </span>
          </div>

          <h2 className="font-arcade text-3xl sm:text-4xl text-[#FFD700] text-n64-shadow">
            OBRA-PRIMA CONCLUÍDA! 🎨
          </h2>

          <div className="flex items-center justify-center gap-3 my-3">
            {[1, 2, 3].map((n) => (
              <PowerStar key={n} size={52} filled={resultSummary.stars >= n} />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
            <div className="p-3 rounded-2xl bg-[#ECFDF5] border-2 border-[#0C1530]">
              <div className="text-[11px] font-black text-slate-500 uppercase">Ferramentas</div>
              <div className="font-arcade text-xl text-[#00A859]">
                {resultSummary.metCount}/{resultSummary.totalReq} ✅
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
              onClick={() => openStudio(currentChallenge.id)}
              className="btn-n64 btn-n64-yellow px-4 py-2.5 text-xs sm:text-sm font-arcade"
            >
              <RotateCcw className="w-4 h-4" />
              <span>DESENHAR DE NOVO</span>
            </button>
            {nextCh && (
              <button
                type="button"
                onClick={() => openStudio(nextCh.id)}
                className="btn-n64 btn-n64-green px-5 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <span>DESAFIO {nextCh.number}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================
  // TELA 3: ESTÚDIO DE PINTURA ATIVO (CANVAS 800x480)
  // =========================================================
  const reqStatuses = currentChallenge
    ? currentChallenge.requirements.map((r) => ({ ...r, done: r.check(usage) }))
    : [];

  return (
    <section className="max-w-6xl mx-auto px-2 sm:px-4 pb-8 space-y-2.5">
      {/* Barra superior */}
      <div className="panel-n64 bg-[#0C1530] text-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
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
          <div className="min-w-0">
            <div className="font-arcade text-xs sm:text-sm text-[#FFD700] truncate">
              {isFree
                ? '🎨 ESTÚDIO LIVRE — PAINT 64'
                : `${currentChallenge.emoji} DESAFIO ${currentChallenge.number}: ${currentChallenge.title}`}
            </div>
            <div className="text-[11px] font-bold text-sky-200 truncate">
              {isFree ? 'Solte a criatividade e baixe sua obra em PNG!' : currentChallenge.subtitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyLen <= 1}
            title="Desfazer (Ctrl+Z)"
            className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade disabled:opacity-45"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>DESFAZER</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowGrid((g) => !g);
            }}
            className={`btn-n64 px-2.5 py-1 text-[11px] font-arcade ${
              showGrid ? 'btn-n64-yellow' : 'btn-n64-white'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>GRADE</span>
          </button>

          <button
            type="button"
            onClick={handleClearCanvas}
            className="btn-n64 btn-n64-red px-2.5 py-1 text-[11px] font-arcade"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>LIMPAR</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="btn-n64 btn-n64-blue px-2.5 py-1 text-[11px] font-arcade"
          >
            <Download className="w-3.5 h-3.5" />
            <span>BAIXAR PNG</span>
          </button>
        </div>
      </div>

      {/* Barra de Ferramentas + Espessura + 14 Cores */}
      <div className="panel-n64 bg-white p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* 7 Ferramentas */}
          <div className="flex flex-wrap items-center gap-1">
            {PAINT_TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.desc}
                onClick={() => {
                  soundEngine.playClick();
                  setTool(t.id);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-all ${
                  tool === t.id
                    ? 'bg-[#2563EB] text-white border-[#0C1530] shadow-xs scale-[1.03]'
                    : 'bg-slate-100 text-[#0C1530] border-slate-300 hover:bg-slate-200'
                }`}
              >
                <span>{t.emoji}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* Espessura */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-black uppercase text-slate-500 mr-1">Traço:</span>
            {PAINT_STROKES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setStrokeId(st.id);
                }}
                className={`px-2 py-1 rounded-lg border-2 text-[11px] font-extrabold cursor-pointer ${
                  strokeId === st.id
                    ? 'bg-[#00A859] text-white border-[#0C1530]'
                    : 'bg-slate-100 text-[#0C1530] border-slate-300 hover:bg-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Paleta de 14 cores */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200">
          <span className="text-[10px] font-black uppercase text-slate-500 mr-1">Cores:</span>
          {PAINT_COLORS.map((col) => (
            <button
              key={col.id}
              type="button"
              title={col.name}
              aria-label={col.name}
              onClick={() => {
                soundEngine.playClick();
                setColorHex(col.hex);
                if (tool === 'eraser') setTool('brush');
              }}
              style={{ backgroundColor: col.hex }}
              className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                colorHex === col.hex && tool !== 'eraser'
                  ? 'border-[#FFD700] ring-3 ring-[#0C1530] scale-115'
                  : 'border-slate-300 hover:scale-110'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Área Principal: Lona Canvas 800x480 + Painel de Desafio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        <div className={isFree ? 'lg:col-span-12' : 'lg:col-span-9'}>
          <div className="hardware-photo-frame relative rounded-2xl border-4 border-[#0C1530] shadow-[0_8px_0_#0C1530] overflow-hidden touch-none">
            <canvas
              ref={mainCanvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-auto block cursor-crosshair bg-white"
            />
            <canvas
              ref={previewCanvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="absolute inset-0 w-full h-full pointer-events-none"
            />
            {showGrid && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none opacity-45"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />
            )}
          </div>
        </div>

        {/* Painel lateral do Desafio Guiado */}
        {!isFree && currentChallenge && (
          <div className="lg:col-span-3 panel-n64 bg-[#0C1530] text-white p-3.5 space-y-3">
            <div className="font-arcade text-xs text-[#FFD700]">
              🎯 MODELO DE REFERÊNCIA
            </div>
            <ChallengeReferenceSVG challengeId={currentChallenge.id} />

            <div className="space-y-1.5">
              <div className="text-[11px] font-black text-sky-200 uppercase">
                Checklist do Desafio:
              </div>
              {reqStatuses.map((req) => (
                <div
                  key={req.id}
                  className={`p-2 rounded-xl border text-[11px] font-bold flex items-start gap-1.5 ${
                    req.done
                      ? 'bg-[#065F46]/60 border-[#22E584] text-[#DCFCE7]'
                      : 'bg-white/10 border-white/20 text-slate-200'
                  }`}
                >
                  {req.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#22E584] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span>{req.label}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={usage.actions === 0}
              onClick={handleCompleteChallenge}
              className="btn-n64 btn-n64-green w-full py-2.5 text-xs font-arcade justify-center disabled:opacity-45"
            >
              <span>✅ CONCLUIR OBRA!</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
