import React from 'react';

/**
 * Ilustrações vetoriais SVG limpas e coloridas (estilo N64) para as 7 peças do PC
 */
export function PcPartSVG({ partId, size = 48, poweredOn = false, className = '' }) {
  const renderPart = () => {
    switch (partId) {
      case 'placa-mae':
        return (
          <>
            <rect x="6" y="6" width="52" height="52" rx="6" fill="#0F766E" stroke="#0C1530" strokeWidth="3" />
            <rect x="14" y="14" width="16" height="16" rx="3" fill="#1E293B" stroke="#FFD700" strokeWidth="2" />
            <rect x="38" y="12" width="5" height="22" rx="1.5" fill="#38BDF8" />
            <rect x="46" y="12" width="5" height="22" rx="1.5" fill="#38BDF8" />
            <rect x="14" y="40" width="36" height="6" rx="2" fill="#FFD700" stroke="#0C1530" strokeWidth="1.5" />
            <circle cx="14" cy="51" r="2.5" fill={poweredOn ? '#22E584' : '#94A3B8'} />
          </>
        );
      case 'cpu':
        return (
          <>
            <rect x="10" y="10" width="44" height="44" rx="7" fill="#1D4ED8" stroke="#0C1530" strokeWidth="3" />
            <rect x="18" y="18" width="28" height="28" rx="4" fill="#CBD5E1" stroke="#0C1530" strokeWidth="2.5" />
            <text x="32" y="36" textAnchor="middle" fill="#0C1530" fontSize="11" fontFamily="Bungee, sans-serif">
              CPU
            </text>
            {[16, 26, 36, 46].map((p) => (
              <React.Fragment key={p}>
                <line x1={p} y1="4" x2={p} y2="10" stroke="#FFD700" strokeWidth="3" />
                <line x1={p} y1="54" x2={p} y2="60" stroke="#FFD700" strokeWidth="3" />
              </React.Fragment>
            ))}
          </>
        );
      case 'cooler':
        return (
          <>
            <rect x="8" y="8" width="48" height="48" rx="10" fill="#1E293B" stroke="#0C1530" strokeWidth="3" />
            <circle cx="32" cy="32" r="19" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
            <g className={poweredOn ? 'origin-center animate-spin' : ''} style={{ transformOrigin: '32px 32px' }}>
              <path d="M32 16 C39 16 40 26 32 32 C24 26 25 16 32 16 Z" fill="#38BDF8" />
              <path d="M48 32 C48 39 38 40 32 32 C38 24 48 25 48 32 Z" fill="#38BDF8" />
              <path d="M32 48 C25 48 24 38 32 32 C40 38 39 48 32 48 Z" fill="#38BDF8" />
              <path d="M16 32 C16 25 26 24 32 32 C26 40 16 39 16 32 Z" fill="#38BDF8" />
            </g>
            <circle cx="32" cy="32" r="5" fill="#FFD700" stroke="#0C1530" strokeWidth="2" />
          </>
        );
      case 'ram':
        return (
          <>
            <rect x="18" y="6" width="28" height="52" rx="4" fill="#00A859" stroke="#0C1530" strokeWidth="3" />
            <rect x="23" y="12" width="18" height="9" rx="2" fill="#0F172A" />
            <rect x="23" y="25" width="18" height="9" rx="2" fill="#0F172A" />
            <rect x="23" y="38" width="18" height="9" rx="2" fill="#0F172A" />
            <rect x="14" y="14" width="4" height="36" rx="1" fill="#FFD700" />
          </>
        );
      case 'ssd':
        return (
          <>
            <rect x="10" y="8" width="44" height="48" rx="7" fill="#6D28D9" stroke="#0C1530" strokeWidth="3" />
            <rect x="16" y="14" width="32" height="16" rx="3" fill="#0F172A" />
            <text x="32" y="26" textAnchor="middle" fill="#FFD700" fontSize="11" fontFamily="Bungee, sans-serif">
              SSD
            </text>
            <path d="M34 34 L26 45 H33 L30 53 L40 42 H33 Z" fill="#38BDF8" />
          </>
        );
      case 'gpu':
        return (
          <>
            <rect x="4" y="16" width="56" height="32" rx="6" fill="#E60012" stroke="#0C1530" strokeWidth="3" />
            <circle cx="20" cy="32" r="10" fill="#0F172A" stroke="#FFD700" strokeWidth="2" />
            <circle cx="44" cy="32" r="10" fill="#0F172A" stroke="#FFD700" strokeWidth="2" />
            <g className={poweredOn ? 'animate-spin' : ''} style={{ transformOrigin: '20px 32px' }}>
              <line x1="13" y1="32" x2="27" y2="32" stroke="#FFFFFF" strokeWidth="2.5" />
              <line x1="20" y1="25" x2="20" y2="39" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>
            <g className={poweredOn ? 'animate-spin' : ''} style={{ transformOrigin: '44px 32px' }}>
              <line x1="37" y1="32" x2="51" y2="32" stroke="#FFFFFF" strokeWidth="2.5" />
              <line x1="44" y1="25" x2="44" y2="39" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>
          </>
        );
      case 'fonte':
      default:
        return (
          <>
            <rect x="6" y="12" width="52" height="40" rx="6" fill="#334155" stroke="#0C1530" strokeWidth="3" />
            <circle cx="24" cy="32" r="12" fill="#0F172A" stroke="#FFD700" strokeWidth="2.5" />
            <path d="M46 21 L40 33 H46 L43 43 L52 30 H46 Z" fill="#FFD700" />
            <circle cx="52" cy="18" r="2.5" fill={poweredOn ? '#22E584' : '#E60012'} />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {renderPart()}
    </svg>
  );
}
