import React from 'react';

/**
 * Cenários temáticos exclusivos em SVG 64-bit para cada um dos 5 Mundos do Saber64
 * ViewBox padrão: 0 0 1000 380
 */
export function WorldScenerySVG({ worldId }) {
  switch (worldId) {
    // 1. INFORMÁTICA — Placa-Mãe Neon 3D (Mundo dos Bytes)
    case 'informatica':
      return (
        <svg
          viewBox="0 0 1000 380"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pcbBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#071B4A" />
              <stop offset="50%" stopColor="#0B2E78" />
              <stop offset="100%" stopColor="#063B59" />
            </linearGradient>
          </defs>
          <rect width="1000" height="380" fill="url(#pcbBg)" />

          {/* Trilhas de circuito impresso de fundo */}
          <g stroke="#38BDF8" strokeWidth="2.5" opacity="0.22" fill="none">
            <path d="M0 70 H140 L180 110 H360" />
            <path d="M0 310 H200 L240 270 H430" />
            <path d="M460 55 H680 L720 95 H1000" />
            <path d="M550 330 H760 L800 290 H1000" />
            <path d="M220 0 V80 L260 120 V220" />
            <path d="M620 0 V90 L660 130 V240" />
            <path d="M840 0 V110 L810 140 V210" />
          </g>

          {/* Pinos dourados de circuito */}
          <g fill="#FFD700" opacity="0.45">
            <circle cx="140" cy="70" r="5" />
            <circle cx="360" cy="110" r="5" />
            <circle cx="430" cy="270" r="5" />
            <circle cx="680" cy="55" r="5" />
            <circle cx="760" cy="330" r="5" />
          </g>

          {/* Chips 3D decorativos na placa-mãe */}
          <g transform="translate(55, 42)" opacity="0.85">
            <rect width="74" height="54" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
            <rect x="14" y="14" width="46" height="26" rx="4" fill="#1E3A8A" stroke="#FFD700" strokeWidth="2" />
            <text x="37" y="32" textAnchor="middle" fill="#FFD700" fontSize="13" fontFamily="monospace" fontWeight="bold">CPU</text>
          </g>

          {/* Torre de servidores com LEDs piscando */}
          <g transform="translate(450, 32)" opacity="0.88">
            <rect width="58" height="84" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
            <rect x="8" y="12" width="42" height="12" rx="3" fill="#1E293B" />
            <circle cx="16" cy="18" r="3" fill="#22E584" />
            <circle cx="26" cy="18" r="3" fill="#FFD700" />
            <rect x="8" y="32" width="42" height="12" rx="3" fill="#1E293B" />
            <circle cx="16" cy="38" r="3" fill="#38BDF8" />
            <circle cx="26" cy="38" r="3" fill="#22E584" />
            <rect x="8" y="52" width="42" height="12" rx="3" fill="#1E293B" />
            <circle cx="16" cy="58" r="3" fill="#E60012" />
            <circle cx="26" cy="58" r="3" fill="#FFD700" />
          </g>

          {/* Nuvem IA brilhante no topo direito (perto da Fase 5) */}
          <g transform="translate(815, 28)" opacity="0.9">
            <ellipse cx="62" cy="48" rx="52" ry="24" fill="#38BDF8" opacity="0.28" />
            <circle cx="38" cy="44" r="22" fill="#E0F2FE" stroke="#0C1530" strokeWidth="3" />
            <circle cx="66" cy="34" r="27" fill="#FFFFFF" stroke="#0C1530" strokeWidth="3" />
            <circle cx="92" cy="46" r="20" fill="#E0F2FE" stroke="#0C1530" strokeWidth="3" />
            <rect x="34" y="42" width="60" height="24" fill="#FFFFFF" />
            <text x="64" y="54" textAnchor="middle" fill="#0038A8" fontSize="14" fontFamily="Bungee, sans-serif">IA</text>
          </g>

          {/* Código binário decorativo sutil */}
          <g fill="#38BDF8" opacity="0.16" fontFamily="monospace" fontSize="14" fontWeight="bold">
            <text x="200" y="345">01001010 11010011</text>
            <text x="650" y="355">10110101 01101001</text>
          </g>
        </svg>
      );

    // 2. GEOGRAFIA — Arquipélago dos Continentes (Volta ao Mundo 64)
    case 'geografia':
      return (
        <svg
          viewBox="0 0 1000 380"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="oceanBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="55%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          <rect width="1000" height="380" fill="url(#oceanBg)" />

          {/* Ondas retrô no oceano */}
          <g stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.35">
            <path d="M35 80 Q55 68 75 80 T115 80" />
            <path d="M405 55 Q425 43 445 55 T485 55" />
            <path d="M775 75 Q795 63 815 75 T855 75" />
            <path d="M180 340 Q200 328 220 340 T260 340" />
            <path d="M620 330 Q640 318 660 330 T700 330" />
          </g>

          {/* 5 Ilhas temáticas sob os pedestais das fases */}
          {/* Ilha 1: América Tropical */}
          <ellipse cx="110" cy="288" rx="84" ry="44" fill="#FDE68A" stroke="#0C1530" strokeWidth="3.5" />
          <ellipse cx="110" cy="278" rx="68" ry="32" fill="#22C55E" />
          {/* Palmeira */}
          <line x1="56" y1="265" x2="48" y2="230" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <circle cx="46" cy="226" r="12" fill="#15803D" />

          {/* Ilha 2: Europa / Bandeiras */}
          <ellipse cx="310" cy="118" rx="82" ry="42" fill="#FDE68A" stroke="#0C1530" strokeWidth="3.5" />
          <ellipse cx="310" cy="109" rx="66" ry="30" fill="#4ADE80" />

          {/* Ilha 3: África / Pirâmides */}
          <ellipse cx="510" cy="276" rx="88" ry="46" fill="#FCD34D" stroke="#0C1530" strokeWidth="3.5" />
          <polygon points="448,262 470,224 492,262" fill="#D97706" stroke="#0C1530" strokeWidth="2.5" />
          <polygon points="550,264 567,235 584,264" fill="#F59E0B" stroke="#0C1530" strokeWidth="2.5" />

          {/* Ilha 4: Ásia / Montanhas */}
          <ellipse cx="710" cy="118" rx="86" ry="44" fill="#FDE68A" stroke="#0C1530" strokeWidth="3.5" />
          <ellipse cx="710" cy="109" rx="70" ry="32" fill="#10B981" />
          <polygon points="750,104 776,58 802,104" fill="#64748B" stroke="#0C1530" strokeWidth="2.5" />
          <polygon points="766,76 776,58 786,76" fill="#FFFFFF" />

          {/* Ilha 5: Polo / Everest Turbo */}
          <ellipse cx="890" cy="262" rx="84" ry="46" fill="#E0F2FE" stroke="#0C1530" strokeWidth="3.5" />
          <ellipse cx="890" cy="252" rx="68" ry="32" fill="#FFFFFF" />

          {/* Rosa dos Ventos no canto superior esquerdo */}
          <g transform="translate(55, 52)" opacity="0.82">
            <circle r="24" fill="#0C1530" stroke="#FFD700" strokeWidth="3" />
            <polygon points="0,-19 5,0 0,19 -5,0" fill="#FFD700" />
            <polygon points="-19,0 0,-5 19,0 0,5" fill="#FFFFFF" />
            <text x="0" y="-27" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">N</text>
          </g>
        </svg>
      );

    // 3. CIÊNCIAS — Ilha dos Biomas (Safari dos Habitats estilo Crash/DK)
    case 'ciencias':
      return (
        <svg
          viewBox="0 0 1000 380"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="biomeSky" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#16A34A" />
              <stop offset="32%" stopColor="#D97706" />
              <stop offset="60%" stopColor="#0284C7" />
              <stop offset="82%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#312E81" />
            </linearGradient>
          </defs>
          <rect width="1000" height="380" fill="url(#biomeSky)" />

          {/* Zona 1: Floresta Amazônica */}
          <path d="M0 190 Q110 140 230 200 L230 380 L0 380 Z" fill="#15803D" />
          <circle cx="48" cy="220" r="28" fill="#22C55E" stroke="#0C1530" strokeWidth="3" />
          <circle cx="88" cy="200" r="32" fill="#16A34A" stroke="#0C1530" strokeWidth="3" />

          {/* Zona 2: Savana Dourada */}
          <path d="M180 0 H430 L400 220 Q290 250 180 200 Z" fill="#F59E0B" opacity="0.82" />
          <circle cx="245" cy="48" r="24" fill="#FEF08A" />
          {/* Árvore Acácia */}
          <line x1="392" y1="125" x2="392" y2="85" stroke="#78350F" strokeWidth="6" />
          <ellipse cx="392" cy="80" rx="34" ry="12" fill="#15803D" stroke="#0C1530" strokeWidth="2.5" />

          {/* Zona 3: Lagoa / Oceano & Pantanal */}
          <ellipse cx="515" cy="295" rx="140" ry="75" fill="#0369A1" stroke="#0C1530" strokeWidth="3" />
          <ellipse cx="445" cy="310" rx="22" ry="10" fill="#22C55E" />
          <ellipse cx="585" cy="285" rx="20" ry="9" fill="#22C55E" />

          {/* Zona 4: Montanhas Geladas do Ártico */}
          <polygon points="620,210 705,48 790,210" fill="#E0F2FE" stroke="#0C1530" strokeWidth="3.5" />
          <polygon points="668,120 705,48 742,120" fill="#FFFFFF" />

          {/* Zona 5: Cosmos & Estrelas (Fase 5: Cosmos & Vida) */}
          <g fill="#FFD700">
            <circle cx="845" cy="52" r="3.5" />
            <circle cx="910" cy="40" r="4.5" />
            <circle cx="955" cy="95" r="3" />
            <circle cx="865" cy="118" r="2.5" />
          </g>
          {/* Planeta Saturno retrô */}
          <g transform="translate(925, 76)">
            <ellipse cx="0" cy="0" rx="32" ry="9" fill="none" stroke="#FFD700" strokeWidth="4" transform="rotate(-18)" />
            <circle r="17" fill="#F59E0B" stroke="#0C1530" strokeWidth="3" />
          </g>
        </svg>
      );

    // 4. MATEMÁTICA — Pista Turbo Arcade (Arena do Cálculo estilo Mario Kart)
    case 'matematica':
      return (
        <svg
          viewBox="0 0 1000 380"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="arenaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E0B36" />
              <stop offset="50%" stopColor="#450A1F" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          <rect width="1000" height="380" fill="url(#arenaBg)" />

          {/* Grade neon estilo estádio arcade */}
          <g stroke="#F43F5E" strokeWidth="1.5" opacity="0.22">
            {[60, 120, 180, 240, 300, 360].map((y) => (
              <line key={`h-${y}`} x1="0" y1={y} x2="1000" y2={y} />
            ))}
            {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((x) => (
              <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="380" />
            ))}
          </g>

          {/* Símbolos matemáticos luminosos flutuando */}
          <g fontFamily="Bungee, sans-serif" opacity="0.18" fill="#FFD700">
            <text x="55" y="95" fontSize="64">+</text>
            <text x="235" y="340" fontSize="58">−</text>
            <text x="475" y="92" fontSize="62">×</text>
            <text x="690" y="345" fontSize="62">÷</text>
            <text x="865" y="95" fontSize="56">%</text>
          </g>

          {/* Bandeira quadriculada de largada perto da Fase 1 */}
          <g transform="translate(36, 210)">
            <rect x="0" y="0" width="6" height="58" fill="#FFFFFF" />
            <rect x="6" y="0" width="12" height="12" fill="#FFFFFF" />
            <rect x="18" y="0" width="12" height="12" fill="#0C1530" />
            <rect x="6" y="12" width="12" height="12" fill="#0C1530" />
            <rect x="18" y="12" width="12" height="12" fill="#FFFFFF" />
          </g>

          {/* Arco de chegada flamejante na Fase 5 */}
          <g transform="translate(890, 248)">
            <circle r="68" fill="#FFD700" opacity="0.14" />
            <circle r="48" fill="#E60012" opacity="0.18" />
          </g>
        </svg>
      );

    // 5. PORTUGUÊS — Reino Encantado (Castelo das Palavras estilo Super Mario World)
    case 'portugues':
    default:
      return (
        <svg
          viewBox="0 0 1000 380"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="kingdomSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="48%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>
          </defs>
          <rect width="1000" height="380" fill="url(#kingdomSky)" />

          {/* Nuvens fofinhas low-poly */}
          <g fill="#FFFFFF" opacity="0.88">
            <ellipse cx="140" cy="64" rx="44" ry="18" />
            <circle cx="122" cy="56" r="18" />
            <circle cx="152" cy="54" r="20" />
            <ellipse cx="520" cy="52" rx="48" ry="18" />
            <circle cx="500" cy="44" r="18" />
            <circle cx="534" cy="42" r="22" />
          </g>

          {/* Colinas verdes estilo Super Mario World */}
          <path d="M0 240 Q170 130 350 230 T720 215 T1000 220 L1000 380 L0 380 Z" fill="#16A34A" stroke="#0C1530" strokeWidth="3.5" />
          <path d="M0 300 Q240 225 490 300 T1000 285 L1000 380 L0 380 Z" fill="#22C55E" />

          {/* Lago azul encantado */}
          <ellipse cx="330" cy="330" rx="115" ry="30" fill="#38BDF8" stroke="#0C1530" strokeWidth="3" />

          {/* Grande Castelo Real no topo direito (Fase 5) */}
          <g transform="translate(835, 58)">
            <rect x="14" y="42" width="84" height="72" fill="#E2E8F0" stroke="#0C1530" strokeWidth="3.5" />
            <rect x="4" y="24" width="24" height="90" fill="#CBD5E1" stroke="#0C1530" strokeWidth="3.5" />
            <rect x="84" y="24" width="24" height="90" fill="#CBD5E1" stroke="#0C1530" strokeWidth="3.5" />
            <polygon points="0,26 16,-4 32,26" fill="#E60012" stroke="#0C1530" strokeWidth="3" />
            <polygon points="80,26 96,-4 112,26" fill="#E60012" stroke="#0C1530" strokeWidth="3" />
            <polygon points="36,44 56,6 76,44" fill="#FFD700" stroke="#0C1530" strokeWidth="3" />
            {/* Portão do Castelo */}
            <path d="M44 114 V82 A12 12 0 0 1 68 82 V114 Z" fill="#78350F" stroke="#0C1530" strokeWidth="3" />
          </g>
        </svg>
      );
  }
}
