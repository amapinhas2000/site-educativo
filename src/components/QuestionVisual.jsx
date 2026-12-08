import React, { useState } from 'react';
import { FlagSVG } from './FlagSVG';

/**
 * Quadro retrô N64 reutilizável para imagens de demonstração nas questões.
 * Se `src` não existir ou falhar ao carregar (404), exibe automaticamente o emoji fallback.
 */
function RetroImageBox({
  src,
  alt,
  fallbackEmoji,
  sizeClass = 'w-20 h-20 sm:w-24 sm:h-24',
  fallbackBgClass = 'bg-white',
  emojiSizeClass = 'text-4xl sm:text-5xl',
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(src) && !imgFailed;
  const isStudioHardware = Boolean(src && src.startsWith('/images/hardware/'));

  return (
    <div
      className={`${sizeClass} rounded-2xl border-[3.5px] border-[#0C1530] shadow-[0_4px_0_#0C1530] overflow-hidden flex items-center justify-center shrink-0 ${
        showImage
          ? isStudioHardware
            ? 'hardware-photo-frame bg-white p-1.5'
            : 'bg-[#0C1530]'
          : fallbackBgClass
      }`}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`w-full h-full ${isStudioHardware ? 'object-contain' : 'object-cover'}`}
        />
      ) : (
        <span className={`${emojiSizeClass} leading-none select-none`} aria-hidden="true">
          {fallbackEmoji}
        </span>
      )}
    </div>
  );
}

/**
 * Renderiza o painel visual temático de cada tipo de desafio dos 5 mundos
 */
export function QuestionVisual({ visual }) {
  if (!visual) return null;

  const mediaKey = visual.image || visual.title || visual.name || visual.type;

  switch (visual.type) {
    case 'pc-item':
      return (
        <div className="flex items-center justify-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530]">
          <RetroImageBox
            key={mediaKey}
            src={visual.image}
            alt={visual.alt || visual.title}
            fallbackEmoji={visual.icon}
            sizeClass="w-24 h-24 sm:w-28 sm:h-28"
            fallbackBgClass="bg-[#0038A8]"
            emojiSizeClass="text-4xl"
          />
          <div className="text-left">
            <div className="font-arcade text-lg sm:text-xl text-[#0C1530]">{visual.title}</div>
            <div className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-xs font-extrabold text-[#0C1530]">
              {visual.tag}
            </div>
          </div>
        </div>
      );

    case 'shortcut-scenario':
      return (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 p-4 rounded-2xl bg-[#0F172A] border-[3px] border-[#0C1530] text-white shadow-[0_4px_0_#0C1530]">
          <RetroImageBox
            key={mediaKey}
            src={visual.image}
            alt={visual.alt || visual.title}
            fallbackEmoji={visual.icon}
            sizeClass="w-16 h-16 sm:w-20 sm:h-20"
            fallbackBgClass="bg-[#FFD700]"
            emojiSizeClass="text-3xl"
          />
          <div className="text-center sm:text-left">
            <div className="font-arcade text-base sm:text-lg text-[#FFD700]">{visual.title}</div>
            <div className="text-sm font-bold text-slate-200 mt-0.5">{visual.hint}</div>
          </div>
        </div>
      );

    case 'cyber-msg':
      return (
        <div className="rounded-2xl overflow-hidden border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] bg-white text-left">
          <div className="bg-[#E60012] text-white px-4 py-2 flex items-center justify-between text-xs font-black">
            <span>📩 MENSAGEM RECEBIDA</span>
            <span className="px-2 py-0.5 rounded bg-[#0C1530] text-[#FFD700]">VERIFICAR!</span>
          </div>
          <div className="p-4 space-y-1.5 bg-[#FFF7ED]">
            <div className="text-xs font-extrabold text-slate-500 break-all">
              De: <span className="text-[#0C1530]">{visual.sender}</span>
            </div>
            <div className="font-extrabold text-sm sm:text-base text-[#991B1B]">{visual.subject}</div>
            <p className="text-sm font-bold text-slate-800 bg-white p-3 rounded-xl border-2 border-slate-300">
              “{visual.body}”
            </p>
          </div>
        </div>
      );

    case 'cyber-shield':
      return (
        <div className="flex items-center justify-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] border-[3px] border-[#0C1530] text-white shadow-[0_4px_0_#0C1530]">
          <RetroImageBox
            key={mediaKey}
            src={visual.image}
            alt={visual.alt || visual.title}
            fallbackEmoji={visual.icon}
            sizeClass="w-18 h-18 sm:w-22 sm:h-22"
            fallbackBgClass="bg-[#00A859]"
            emojiSizeClass="text-3xl"
          />
          <div className="text-left">
            <div className="font-arcade text-base sm:text-lg text-[#38BDF8]">{visual.title}</div>
            <div className="text-xs sm:text-sm font-bold text-white/90 mt-0.5 break-all">{visual.detail}</div>
          </div>
        </div>
      );

    case 'binary-lamps': {
      const weights = [8, 4, 2, 1];
      return (
        <div className="p-4 rounded-2xl bg-[#0B1536] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] text-white">
          <div className="text-[11px] font-pixel text-[#38BDF8] mb-3 text-center">
            PAINEL BINÁRIO 4-BIT
          </div>
          <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-sm mx-auto">
            {visual.bits.map((bit, idx) => (
              <div
                key={idx}
                className={`flex flex-col items-center p-2.5 rounded-2xl border-[3px] border-[#0C1530] ${
                  bit === 1
                    ? 'bg-[#FFD700] text-[#0C1530] shadow-[0_0_16px_rgba(255,215,0,0.55)]'
                    : 'bg-[#1E293B] text-slate-400'
                }`}
              >
                <span className="text-2xl sm:text-3xl leading-none">{bit === 1 ? '💡' : '⚫'}</span>
                <span className="font-pixel text-base sm:text-lg mt-1.5">{bit}</span>
                <span className="text-[11px] font-black mt-0.5 opacity-85">
                  vale {weights[idx]}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'robot-grid': {
      const cells = [];
      for (let r = 0; r < visual.rows; r += 1) {
        for (let c = 0; c < visual.cols; c += 1) {
          const isStart = visual.start[0] === c && visual.start[1] === r;
          const isGoal = visual.goal[0] === c && visual.goal[1] === r;
          const isWall = visual.walls.some(([wc, wr]) => wc === c && wr === r);
          cells.push({ r, c, isStart, isGoal, isWall });
        }
      }
      return (
        <div className="p-4 rounded-2xl bg-[#0B1536] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530]">
          <div className="text-[11px] font-pixel text-[#FFD700] mb-3 text-center">
            MAPA DO ROBÔ
          </div>
          <div
            className="grid gap-2 max-w-[260px] mx-auto"
            style={{ gridTemplateColumns: `repeat(${visual.cols}, minmax(0, 1fr))` }}
          >
            {cells.map((cell) => (
              <div
                key={`${cell.c}-${cell.r}`}
                className={`h-16 rounded-xl border-[3px] border-[#0C1530] flex flex-col items-center justify-center text-2xl font-bold ${
                  cell.isWall
                    ? 'bg-[#991B1B]'
                    : cell.isGoal
                    ? 'bg-[#FEF08A]'
                    : cell.isStart
                    ? 'bg-[#38BDF8]'
                    : 'bg-[#1E3A8A]/70'
                }`}
              >
                <span>
                  {cell.isStart ? '🤖' : cell.isGoal ? '⭐' : cell.isWall ? '🧱' : '·'}
                </span>
                <span className="text-[9px] font-black text-white/90">
                  {cell.isStart ? 'INÍCIO' : cell.isGoal ? 'META' : cell.isWall ? 'PAREDE' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'logic-gate':
      return (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#09122C] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] text-center">
          <div className="text-[10px] font-pixel text-[#22E584] mb-2">EXPRESSÃO LÓGICA</div>
          <code className="font-pixel text-sm sm:text-base text-[#FFD700] tracking-wide leading-relaxed">
            {visual.expression}
          </code>
        </div>
      );

    case 'flag':
      return (
        <div className="flex flex-col items-center justify-center py-3">
          <FlagSVG code={visual.code} width={156} height={104} />
          {visual.caption && (
            <span className="mt-2 px-3 py-0.5 rounded-full bg-[#0C1530] text-[#FFD700] text-xs font-extrabold">
              {visual.caption}
            </span>
          )}
        </div>
      );

    case 'geo-badge':
      return (
        <div className="flex items-center justify-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#ECFDF5] to-[#D1FAE5] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530]">
          <RetroImageBox
            key={mediaKey}
            src={visual.image}
            alt={visual.alt || visual.title}
            fallbackEmoji={visual.icon}
            sizeClass="w-22 h-22 sm:w-26 sm:h-26"
            fallbackBgClass="bg-[#00A859]"
            emojiSizeClass="text-4xl"
          />
          <div className="text-left">
            <div className="font-arcade text-lg text-[#0C1530]">{visual.title}</div>
            <div className="text-xs sm:text-sm font-bold text-[#065F46]">{visual.subtitle}</div>
          </div>
        </div>
      );

    case 'animal-card':
      return (
        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530]">
          <RetroImageBox
            key={mediaKey}
            src={visual.image}
            alt={visual.alt || visual.name}
            fallbackEmoji={visual.icon}
            sizeClass="w-24 h-24 sm:w-28 sm:h-28"
            fallbackBgClass="bg-white"
            emojiSizeClass="text-5xl"
          />
          <div className="text-center sm:text-left">
            <div className="font-arcade text-xl text-[#0C1530]">{visual.name}</div>
            <p className="text-sm font-bold text-[#78350F] mt-1">{visual.clue}</p>
          </div>
        </div>
      );

    case 'food-chain':
      return (
        <div className="p-4 rounded-2xl bg-[#ECFDF5] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530]">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {visual.steps.map((step, idx) => (
              <React.Fragment key={idx}>
                <span className="px-3 py-2 rounded-xl bg-white border-[2.5px] border-[#0C1530] font-extrabold text-sm text-[#0C1530] shadow-[0_2px_0_#0C1530]">
                  {step}
                </span>
                {idx < visual.steps.length - 1 && (
                  <span className="font-black text-[#00A859] text-lg">➔</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      );

    case 'math-arcade':
      return (
        <div className="p-5 rounded-2xl bg-[#09122C] border-[4px] border-[#0C1530] shadow-[0_5px_0_#0C1530] text-center">
          <div className="text-[11px] font-bold text-[#38BDF8] uppercase tracking-wider mb-1">
            {visual.sublabel}
          </div>
          <div className="font-arcade text-3xl sm:text-5xl text-[#FFD700] text-n64-shadow tracking-wider">
            {visual.expression}
          </div>
        </div>
      );

    case 'word-banner':
      return (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-[#F5F3FF] to-[#EDE9FE] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] text-center">
          <span className="inline-block px-3 py-0.5 rounded-full bg-[#7C3AED] text-white text-[11px] font-black mb-1.5 border border-[#0C1530]">
            {visual.tag}
          </span>
          <div className="font-arcade text-lg sm:text-xl text-[#0C1530]">{visual.text}</div>
        </div>
      );

    case 'word-pair': {
      const isSin = visual.mode === 'SINÔNIMO';
      return (
        <div className="p-4 rounded-2xl bg-[#F8FAFC] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] text-center">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-black border-2 border-[#0C1530] mb-2 ${
              isSin ? 'bg-[#00A859] text-white' : 'bg-[#E60012] text-white'
            }`}
          >
            ENCONTRE O {visual.mode}
          </span>
          <div className="font-arcade text-2xl sm:text-3xl text-[#0038A8]">{visual.word}</div>
        </div>
      );
    }

    case 'sentence-fill': {
      const parts = visual.sentence.split('_____');
      return (
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFBEB] border-[3px] border-[#0C1530] shadow-[0_4px_0_#0C1530] text-center">
          <p className="text-base sm:text-xl font-extrabold text-[#0C1530] leading-relaxed">
            {parts.map((part, idx) => (
              <React.Fragment key={idx}>
                {part}
                {idx < parts.length - 1 && (
                  <span className="inline-block mx-1.5 px-4 py-0.5 rounded-lg bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] font-arcade text-sm align-middle">
                    ???
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>
      );
    }

    default:
      return null;
  }
}
