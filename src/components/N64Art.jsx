import React from 'react';
import { AVATARS } from '../data/avatars';

export function PowerStar({ filled = true, size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="starGoldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF59D" />
          <stop offset="48%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#E69500" />
        </linearGradient>
      </defs>
      <polygon
        points="32,5 40,22 59,24.5 45,37.5 48.5,56.5 32,47 15.5,56.5 19,37.5 5,24.5 24,22"
        fill={filled ? 'url(#starGoldGrad)' : '#334155'}
        stroke="#0C1530"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {filled && (
        <>
          <ellipse cx="27" cy="30" rx="2.1" ry="4.4" fill="#0C1530" />
          <ellipse cx="37" cy="30" rx="2.1" ry="4.4" fill="#0C1530" />
          <circle cx="26.4" cy="28.3" r="0.9" fill="#FFFFFF" />
          <circle cx="36.4" cy="28.3" r="0.9" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

export function GoldCoin({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="20" fill="#FFD700" stroke="#0C1530" strokeWidth="3.5" />
      <circle cx="24" cy="24" r="14" fill="#F59E0B" stroke="#FFF59D" strokeWidth="2" />
      <rect x="21" y="13" width="6" height="22" rx="3" fill="#FFF59D" stroke="#0C1530" strokeWidth="1.5" />
    </svg>
  );
}

export function N64Emblem({ size = 44, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Bloco 3D estilo N64 com as 4 cores clássicas */}
      <polygon points="32,4 58,17 32,30 6,17" fill="#FFD700" stroke="#0C1530" strokeWidth="3.5" strokeLinejoin="round" />
      <polygon points="6,17 32,30 32,60 6,47" fill="#0038A8" stroke="#0C1530" strokeWidth="3.5" strokeLinejoin="round" />
      <polygon points="58,17 32,30 32,60 58,47" fill="#00A859" stroke="#0C1530" strokeWidth="3.5" strokeLinejoin="round" />
      <polygon points="32,12 44,18 32,24 20,18" fill="#E60012" stroke="#0C1530" strokeWidth="2.5" strokeLinejoin="round" />
      <text
        x="19"
        y="46"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="14"
        fontFamily="Bungee, sans-serif"
      >
        6
      </text>
      <text
        x="45"
        y="46"
        textAnchor="middle"
        fill="#FFD700"
        fontSize="14"
        fontFamily="Bungee, sans-serif"
      >
        4
      </text>
    </svg>
  );
}

export function RetroAvatar({ avatarId = 'robo', size = 48, className = '' }) {
  const info = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];

  const renderCharacter = () => {
    switch (info.id) {
      case 'robo':
        return (
          <>
            <line x1="32" y1="9" x2="32" y2="17" stroke="#0C1530" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="32" cy="9" r="3.5" fill="#FFD700" stroke="#0C1530" strokeWidth="2.2" />
            <rect x="15" y="17" width="34" height="31" rx="8" fill="#CBD5E1" stroke="#0C1530" strokeWidth="3.2" />
            <rect x="20" y="23" width="24" height="12" rx="4" fill="#0C1530" />
            <circle cx="26.5" cy="29" r="3" fill="#38BDF8" />
            <circle cx="37.5" cy="29" r="3" fill="#38BDF8" />
            <rect x="23" y="39" width="18" height="4.5" rx="2" fill="#E60012" stroke="#0C1530" strokeWidth="1.8" />
          </>
        );
      case 'astronauta':
        return (
          <>
            <circle cx="32" cy="33" r="20" fill="#F8FAFC" stroke="#0C1530" strokeWidth="3.2" />
            <rect x="18" y="21" width="28" height="19" rx="9" fill="#0F172A" stroke="#0C1530" strokeWidth="2.6" />
            <path d="M23 26 Q28 23 34 25" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="43" cy="24" r="3" fill="#FFD700" />
            <rect x="24" y="45" width="16" height="6" rx="3" fill="#E60012" stroke="#0C1530" strokeWidth="2.2" />
          </>
        );
      case 'explorador':
        return (
          <>
            <ellipse cx="32" cy="21" rx="22" ry="6" fill="#D97706" stroke="#0C1530" strokeWidth="3" />
            <path d="M19 20 C20 10 44 10 45 20 Z" fill="#F59E0B" stroke="#0C1530" strokeWidth="3" />
            <circle cx="32" cy="36" r="14" fill="#FDE68A" stroke="#0C1530" strokeWidth="3" />
            <circle cx="27" cy="34" r="2.4" fill="#0C1530" />
            <circle cx="37" cy="34" r="2.4" fill="#0C1530" />
            <path d="M26 41 Q32 46 38 41" stroke="#0C1530" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </>
        );
      case 'mago':
        return (
          <>
            <polygon points="32,6 15,26 49,26" fill="#4C1D95" stroke="#0C1530" strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="32" cy="26" rx="22" ry="5" fill="#6D28D9" stroke="#0C1530" strokeWidth="3" />
            <polygon points="32,14 34,19 39,19 35,22 36,26 32,23 28,26 29,22 25,19 30,19" fill="#FFD700" />
            <circle cx="32" cy="39" r="12" fill="#FEF08A" stroke="#0C1530" strokeWidth="3" />
            <circle cx="28" cy="37" r="2.3" fill="#0C1530" />
            <circle cx="36" cy="37" r="2.3" fill="#0C1530" />
            <path d="M24 44 L32 54 L40 44 Z" fill="#FFFFFF" stroke="#0C1530" strokeWidth="2.4" strokeLinejoin="round" />
          </>
        );
      case 'dinossauro':
        return (
          <>
            <polygon points="22,12 27,20 18,22" fill="#FFD700" stroke="#0C1530" strokeWidth="2.4" />
            <polygon points="33,10 38,18 28,18" fill="#FFD700" stroke="#0C1530" strokeWidth="2.4" />
            <rect x="16" y="18" width="33" height="27" rx="11" fill="#22C55E" stroke="#0C1530" strokeWidth="3.2" />
            <circle cx="27" cy="28" r="3" fill="#FFFFFF" stroke="#0C1530" strokeWidth="2" />
            <circle cx="28" cy="28" r="1.4" fill="#0C1530" />
            <circle cx="40" cy="28" r="3" fill="#FFFFFF" stroke="#0C1530" strokeWidth="2" />
            <circle cx="41" cy="28" r="1.4" fill="#0C1530" />
            <path d="M22 38 Q33 44 45 37" stroke="#0C1530" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <polygon points="27,39 30,43 32,39" fill="#FFFFFF" />
            <polygon points="36,39 39,43 41,38" fill="#FFFFFF" />
          </>
        );
      case 'cavaleiro':
        return (
          <>
            <path d="M26 9 C32 4 38 4 42 13 L26 15 Z" fill="#FFD700" stroke="#0C1530" strokeWidth="2.6" />
            <path d="M17 26 C17 15 47 15 47 26 L45 48 L32 54 L19 48 Z" fill="#94A3B8" stroke="#0C1530" strokeWidth="3.2" strokeLinejoin="round" />
            <rect x="21" y="28" width="22" height="8" rx="3" fill="#0C1530" />
            <circle cx="27" cy="32" r="2.2" fill="#FFD700" />
            <circle cx="37" cy="32" r="2.2" fill="#FFD700" />
            <line x1="32" y1="36" x2="32" y2="51" stroke="#0C1530" strokeWidth="2.6" />
          </>
        );
      case 'ninja':
        return (
          <>
            <circle cx="32" cy="33" r="19" fill="#1E293B" stroke="#0C1530" strokeWidth="3.2" />
            <rect x="13" y="21" width="38" height="7" rx="3" fill="#E60012" stroke="#0C1530" strokeWidth="2.5" />
            <rect x="18" y="28" width="28" height="11" rx="5" fill="#FDE68A" stroke="#0C1530" strokeWidth="2.5" />
            <path d="M23 32 L29 34" stroke="#0C1530" strokeWidth="3" strokeLinecap="round" />
            <path d="M41 32 L35 34" stroke="#0C1530" strokeWidth="3" strokeLinecap="round" />
            <circle cx="26" cy="35" r="2" fill="#0C1530" />
            <circle cx="38" cy="35" r="2" fill="#0C1530" />
          </>
        );
      case 'piloto':
      default:
        return (
          <>
            <circle cx="32" cy="33" r="19" fill="#E60012" stroke="#0C1530" strokeWidth="3.2" />
            <rect x="29" y="14" width="6" height="12" fill="#FFFFFF" />
            <rect x="17" y="25" width="30" height="14" rx="7" fill="#38BDF8" stroke="#0C1530" strokeWidth="2.8" />
            <path d="M22 30 L30 28" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="32" cy="45" r="4" fill="#FFD700" stroke="#0C1530" strokeWidth="2" />
          </>
        );
    }
  };

  return (
    <div
      style={{ width: size, height: size, backgroundColor: info.bg }}
      className={`inline-flex items-center justify-center rounded-2xl border-[3px] border-[#0C1530] shadow-[0_3px_0_#0C1530] overflow-hidden shrink-0 ${className}`}
    >
      <svg width={size * 0.88} height={size * 0.88} viewBox="0 0 64 64" aria-label={info.name}>
        {renderCharacter()}
      </svg>
    </div>
  );
}

const CONFETTI_COLORS = ['#FFD700', '#E60012', '#0038A8', '#00A859', '#FFFFFF', '#38BDF8'];

export function ConfettiBurst({ active = false }) {
  if (!active) return null;

  const pieces = Array.from({ length: 38 }, (_, i) => ({
    id: i,
    left: `${(i * 2.7 + (i % 5) * 4) % 98}%`,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: 8 + (i % 4) * 3,
    dur: `${2.1 + (i % 6) * 0.35}s`,
    delay: `${(i % 7) * 0.12}s`,
    shape: i % 3 === 0 ? '50%' : '2px',
  }));

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece border border-[#0C1530]"
          style={{
            left: p.left,
            width: p.size,
            height: p.size * 1.25,
            backgroundColor: p.color,
            borderRadius: p.shape,
            '--dur': p.dur,
            '--delay': p.delay,
          }}
        />
      ))}
    </div>
  );
}
