import React from 'react';
import { FINGER_INFO, KEY_TO_FINGER, getKeyGuideForChar } from '../../data/typingData';

const KEYBOARD_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '´'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ç', '~'],
  ['shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.'],
];

const LEGEND_ITEMS = [
  { label: 'Mindinho', color: FINGER_INFO.pinkyL.color },
  { label: 'Anelar', color: FINGER_INFO.ringL.color },
  { label: 'Médio', color: FINGER_INFO.middleL.color },
  { label: 'Indicador Esq.', color: FINGER_INFO.indexL.color },
  { label: 'Indicador Dir.', color: FINGER_INFO.indexR.color },
  { label: 'Polegar', color: FINGER_INFO.thumb.color },
];

export function VirtualKeyboardGuide({ nextChar = '', wrongKey = '' }) {
  const guide = getKeyGuideForChar(nextChar);
  const targetKey = guide?.key || '';
  const targetDeadKey = guide?.deadKey || '';
  const needsShift = Boolean(guide?.needsShift);
  const normalizedWrong = (wrongKey || '').toLowerCase();

  const renderKey = (k, extraWidth = '') => {
    const isTarget = k === targetKey || k === targetDeadKey || (k === 'shift' && needsShift);
    const isWrong = normalizedWrong && (k === normalizedWrong || (k === ' ' && normalizedWrong === ' '));
    const isHomeBump = k === 'f' || k === 'j';
    const fingerKey = KEY_TO_FINGER[k] || 'indexR';
    const fingerColor = FINGER_INFO[fingerKey]?.color || '#2563EB';

    const label =
      k === ' ' ? 'ESPAÇO' : k === 'shift' ? 'SHIFT' : k.toUpperCase();

    return (
      <div
        key={k}
        style={{
          borderBottomColor: isWrong ? '#E60012' : isTarget ? '#0C1530' : fingerColor,
        }}
        className={`relative select-none flex flex-col items-center justify-center rounded-xl border-[2.5px] border-b-[5px] font-arcade transition-all ${
          extraWidth || 'w-7 sm:w-10 md:w-11 h-9 sm:h-11'
        } ${
          isWrong
            ? 'bg-[#E60012] text-white border-[#0C1530] scale-95 animate-shake'
            : isTarget
            ? 'bg-[#FFD700] text-[#0C1530] border-[#0C1530] -translate-y-1 scale-105 shadow-[0_0_16px_rgba(255,215,0,0.85)] z-10'
            : 'bg-white text-[#0C1530] border-[#0C1530]/80 shadow-[0_2px_0_#0C1530]'
        }`}
      >
        <span className={k === 'shift' || k === ' ' ? 'text-[9px] sm:text-[11px]' : 'text-xs sm:text-sm'}>
          {label}
        </span>

        {/* Relevo tátil nas teclas F e J */}
        {isHomeBump && (
          <span
            className={`w-3.5 h-1 rounded-full mt-0.5 ${
              isTarget ? 'bg-[#0C1530]' : 'bg-[#0038A8]'
            }`}
            title="Tecla guia com relevo tátil"
          />
        )}
      </div>
    );
  };

  return (
    <div className="p-3 sm:p-4 rounded-2xl bg-[#0B1536] border-[3px] border-[#0C1530] shadow-[0_5px_0_#0C1530] text-white">
      {/* Instrução da próxima tecla e dedo */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-lg bg-[#0038A8] border border-[#38BDF8] text-[10px] font-black uppercase text-[#38BDF8]">
            TECLADO ABNT2
          </span>
          {guide && (
            <span className="text-xs sm:text-sm font-extrabold text-[#FFD700]">
              👉 {guide.note}
            </span>
          )}
        </div>

        {/* Legenda compacta de cores por dedo */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-white/85">
          {LEGEND_ITEMS.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1">
              <span
                className="w-2.5 h-2.5 rounded-full border border-white/60 inline-block"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Fileiras do Teclado */}
      <div className="flex flex-col items-center gap-1.5 overflow-x-auto pb-1">
        {KEYBOARD_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex items-center justify-center gap-1 sm:gap-1.5">
            {row.map((k) =>
              renderKey(k, k === 'shift' ? 'w-12 sm:w-16 h-9 sm:h-11' : '')
            )}
          </div>
        ))}

        {/* Barra de Espaço */}
        <div className="flex items-center justify-center mt-0.5">
          {renderKey(' ', 'w-44 sm:w-64 h-9 sm:h-10')}
        </div>
      </div>
    </div>
  );
}
