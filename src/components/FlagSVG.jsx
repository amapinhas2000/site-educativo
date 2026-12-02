import React from 'react';

/**
 * Bandeiras vetoriais SVG nítidas (evita o problema do Windows não renderizar emojis de bandeiras)
 */
export function FlagSVG({ code, width = 120, height = 80, className = '' }) {
  const renderFlag = () => {
    switch (code) {
      case 'BR':
        return (
          <>
            <rect width="120" height="80" fill="#009C3B" />
            <polygon points="60,10 108,40 60,70 12,40" fill="#FFDF00" />
            <circle cx="60" cy="40" r="18" fill="#002776" />
            <path d="M43 36 Q60 44 77 41" stroke="#FFFFFF" strokeWidth="4" fill="none" />
          </>
        );
      case 'JP':
        return (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            <circle cx="60" cy="40" r="22" fill="#BC002D" />
          </>
        );
      case 'FR':
        return (
          <>
            <rect width="40" height="80" x="0" fill="#002395" />
            <rect width="40" height="80" x="40" fill="#FFFFFF" />
            <rect width="40" height="80" x="80" fill="#ED2939" />
          </>
        );
      case 'IT':
        return (
          <>
            <rect width="40" height="80" x="0" fill="#009246" />
            <rect width="40" height="80" x="40" fill="#FFFFFF" />
            <rect width="40" height="80" x="80" fill="#CE2B37" />
          </>
        );
      case 'DE':
        return (
          <>
            <rect width="120" height="27" y="0" fill="#111111" />
            <rect width="120" height="27" y="27" fill="#DD0000" />
            <rect width="120" height="26" y="54" fill="#FFCE00" />
          </>
        );
      case 'AR':
        return (
          <>
            <rect width="120" height="26" y="0" fill="#74ACDF" />
            <rect width="120" height="28" y="26" fill="#FFFFFF" />
            <rect width="120" height="26" y="54" fill="#74ACDF" />
            <circle cx="60" cy="40" r="8" fill="#F6B40E" stroke="#B45309" strokeWidth="1.5" />
          </>
        );
      case 'CA':
        return (
          <>
            <rect width="30" height="80" x="0" fill="#FF0000" />
            <rect width="60" height="80" x="30" fill="#FFFFFF" />
            <rect width="30" height="80" x="90" fill="#FF0000" />
            <polygon
              points="60,18 65,30 74,27 69,38 78,42 66,46 68,53 62,51 62,62 58,62 58,51 52,53 54,46 42,42 51,38 46,27 55,30"
              fill="#FF0000"
            />
          </>
        );
      case 'PT':
        return (
          <>
            <rect width="48" height="80" x="0" fill="#006600" />
            <rect width="72" height="80" x="48" fill="#FF0000" />
            <circle cx="48" cy="40" r="14" fill="#FFDF00" stroke="#B45309" strokeWidth="2" />
            <rect x="43" y="34" width="10" height="12" rx="3" fill="#FFFFFF" stroke="#002776" strokeWidth="2" />
          </>
        );
      case 'ES':
        return (
          <>
            <rect width="120" height="20" y="0" fill="#AA151B" />
            <rect width="120" height="40" y="20" fill="#F1BF00" />
            <rect width="120" height="20" y="60" fill="#AA151B" />
            <rect x="28" y="31" width="14" height="18" rx="3" fill="#AA151B" stroke="#78350F" strokeWidth="1.5" />
          </>
        );
      case 'UK':
        return (
          <>
            <rect width="120" height="80" fill="#012169" />
            <line x1="0" y1="0" x2="120" y2="80" stroke="#FFFFFF" strokeWidth="14" />
            <line x1="120" y1="0" x2="0" y2="80" stroke="#FFFFFF" strokeWidth="14" />
            <line x1="0" y1="0" x2="120" y2="80" stroke="#C8102E" strokeWidth="7" />
            <line x1="120" y1="0" x2="0" y2="80" stroke="#C8102E" strokeWidth="7" />
            <rect x="48" y="0" width="24" height="80" fill="#FFFFFF" />
            <rect x="0" y="28" width="120" height="24" fill="#FFFFFF" />
            <rect x="53" y="0" width="14" height="80" fill="#C8102E" />
            <rect x="0" y="33" width="120" height="14" fill="#C8102E" />
          </>
        );
      case 'US':
        return (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            {[0, 12, 24, 36, 48, 60, 72].map((y) => (
              <rect key={y} width="120" height="6.5" y={y} fill="#B22234" />
            ))}
            <rect width="54" height="43" fill="#3C3B6E" />
            {[10, 22, 34, 46].map((x) =>
              [9, 21, 33].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill="#FFFFFF" />)
            )}
          </>
        );
      case 'MX':
        return (
          <>
            <rect width="40" height="80" x="0" fill="#006847" />
            <rect width="40" height="80" x="40" fill="#FFFFFF" />
            <rect width="40" height="80" x="80" fill="#CE1126" />
            <circle cx="60" cy="40" r="9" fill="#8B5A2B" />
            <circle cx="60" cy="43" r="4" fill="#006847" />
          </>
        );
      case 'KR':
        return (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            <circle cx="60" cy="40" r="18" fill="#CD2E3A" />
            <path d="M42 40 A18 18 0 0 0 78 40 A9 9 0 0 1 60 40 A9 9 0 0 0 42 40 Z" fill="#0047A0" />
            <rect x="18" y="16" width="16" height="4" transform="rotate(-35 26 18)" fill="#111111" />
            <rect x="86" y="16" width="16" height="4" transform="rotate(35 94 18)" fill="#111111" />
            <rect x="18" y="60" width="16" height="4" transform="rotate(35 26 62)" fill="#111111" />
            <rect x="86" y="60" width="16" height="4" transform="rotate(-35 94 62)" fill="#111111" />
          </>
        );
      case 'ZA':
        return (
          <>
            <rect width="120" height="40" y="0" fill="#E03C31" />
            <rect width="120" height="40" y="40" fill="#001489" />
            <polygon points="0,0 52,40 0,80" fill="#000000" />
            <polyline points="0,8 44,40 0,72" fill="none" stroke="#FFB81C" strokeWidth="7" />
            <path d="M0,0 L56,40 L120,40 M0,80 L56,40" fill="none" stroke="#FFFFFF" strokeWidth="18" />
            <path d="M0,0 L56,40 L120,40 M0,80 L56,40" fill="none" stroke="#007749" strokeWidth="12" />
          </>
        );
      case 'EG':
        return (
          <>
            <rect width="120" height="27" y="0" fill="#CE1126" />
            <rect width="120" height="27" y="27" fill="#FFFFFF" />
            <rect width="120" height="26" y="54" fill="#111111" />
            <polygon points="60,31 66,43 60,49 54,43" fill="#C09300" />
          </>
        );
      case 'SE':
        return (
          <>
            <rect width="120" height="80" fill="#006AA7" />
            <rect x="34" y="0" width="16" height="80" fill="#FECC00" />
            <rect x="0" y="32" width="120" height="16" fill="#FECC00" />
          </>
        );
      case 'GR':
        return (
          <>
            <rect width="120" height="80" fill="#0D5EAF" />
            {[9, 27, 45, 63].map((y) => (
              <rect key={y} width="120" height="9" y={y} fill="#FFFFFF" />
            ))}
            <rect width="45" height="45" fill="#0D5EAF" />
            <rect x="18" y="0" width="9" height="45" fill="#FFFFFF" />
            <rect x="0" y="18" width="45" height="9" fill="#FFFFFF" />
          </>
        );
      case 'CL':
        return (
          <>
            <rect width="120" height="40" y="0" fill="#FFFFFF" />
            <rect width="120" height="40" y="40" fill="#D52B1E" />
            <rect width="42" height="40" fill="#0039A6" />
            <polygon points="21,10 24,18 32,18 25,23 28,31 21,26 14,31 17,23 10,18 18,18" fill="#FFFFFF" />
          </>
        );
      default:
        return <rect width="120" height="80" fill="#CBD5E1" />;
    }
  };

  return (
    <div
      className={`inline-block overflow-hidden rounded-xl border-[3.5px] border-[#0C1530] shadow-[0_5px_0_#0C1530] ${className}`}
      style={{ width, height }}
    >
      <svg viewBox="0 0 120 80" width="100%" height="100%" role="img" aria-label={`Bandeira ${code}`}>
        {renderFlag()}
      </svg>
    </div>
  );
}
