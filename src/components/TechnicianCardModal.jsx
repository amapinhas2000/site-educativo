import React from 'react';
import {
  X,
  Download,
  Printer,
  Award,
  CheckCircle2,
  Lock,
  Sparkles,
} from 'lucide-react';
import { HARDWARE_CATALOG } from '../data/hardwareCatalog';
import { AVATARS } from '../data/avatars';
import { computePlayerStats } from '../utils/levelSystem';
import { RetroAvatar } from './N64Art';
import { soundEngine } from '../utils/soundEngine';

function sanitizeCodeName(name = 'ALUNO') {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 10) || 'ALUNO'
  );
}

function sanitizeFileSlug(name = 'aluno') {
  return (
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'aluno'
  );
}

function sumStars(map) {
  if (!map || typeof map !== 'object') return 0;
  return Object.values(map).reduce(
    (acc, item) => acc + (typeof item === 'object' && item ? item.stars || 0 : 0),
    0
  );
}

function computeTechnicianProfile(player) {
  const progress = player?.progress || {};
  const stats = computePlayerStats(player);

  const hardwareStudied = HARDWARE_CATALOG.filter((item) =>
    Boolean(progress.hardware?.[item.id])
  ).length;
  const pcCompleted = Object.values(progress.montepc || {}).some((v) => v?.completed);
  const typingCompleted = Object.entries(progress.digitacao || {}).some(
    ([k, v]) => k !== 'bestWpm' && typeof v === 'object' && v?.completed
  );
  const mouseCompleted = Object.values(progress.mouse || {}).some((v) => v?.completed);
  const detectiveCompleted = Object.values(progress.detetive || {}).some((v) => v?.completed);
  const robotCompleted = Object.values(progress.robologico || {}).some((v) => v?.completed);
  const infProgress = progress.informatica || {};
  const shortcutsLabCompleted = Object.values(progress.atalhos || {}).some((v) => v?.completed);
  const shortcutsCompleted = shortcutsLabCompleted || Boolean(infProgress[2]?.completed);
  const securityCompleted = detectiveCompleted || Boolean(infProgress[3]?.completed);
  const logicCompleted = robotCompleted || Boolean(infProgress[4]?.completed);

  const bestWpm = progress.digitacao?.bestWpm || 0;

  // Estrelas totais (mundos + jogos práticos + Windows & Web + KIDS 64)
  const totalStarsAll =
    stats.totalStars +
    sumStars(progress.digitacao) +
    sumStars(progress.montepc) +
    sumStars(progress.detetive) +
    sumStars(progress.mouse) +
    sumStars(progress.robologico) +
    sumStars(progress.atalhos) +
    sumStars(progress.sistema) +
    sumStars(progress.kids) +
    sumStars(progress.wordlab) +
    sumStars(progress.paint) +
    sumStars(progress.interdisciplinar);

  const stamps = [
    {
      id: 'hardware',
      label: 'Hardware',
      emoji: '🖥️',
      unlocked: pcCompleted || hardwareStudied >= 6,
      color: '#00A859',
    },
    {
      id: 'digitacao',
      label: 'Digitação',
      emoji: '⌨️',
      unlocked: typingCompleted,
      color: '#2563EB',
    },
    {
      id: 'mouse',
      label: 'Mouse',
      emoji: '🖱️',
      unlocked: mouseCompleted,
      color: '#0284C7',
    },
    {
      id: 'seguranca',
      label: 'Segurança',
      emoji: '🛡️',
      unlocked: securityCompleted,
      color: '#E60012',
    },
    {
      id: 'logica',
      label: 'Lógica',
      emoji: '🤖',
      unlocked: logicCompleted,
      color: '#7C3AED',
    },
    {
      id: 'atalhos',
      label: 'Atalhos',
      emoji: '⚡',
      unlocked: shortcutsCompleted,
      color: '#D97706',
    },
  ];

  const unlockedStampsCount = stamps.filter((s) => s.unlocked).length;
  const anyPracticalWon =
    pcCompleted ||
    typingCompleted ||
    mouseCompleted ||
    detectiveCompleted ||
    robotCompleted ||
    shortcutsLabCompleted;

  // Patente dinâmica
  let rank;
  if (stats.levelInfo.level >= 4 && unlockedStampsCount >= 4) {
    rank = {
      title: 'Mestre dos Bytes',
      short: 'MESTRE',
      headerGradient: 'from-[#7C3AED] via-[#4C1D95] to-[#0038A8]',
      canvasStart: '#7C3AED',
      canvasEnd: '#1E3A8A',
      accent: '#FFD700',
      nextTip: 'Patente máxima alcançada! Continue acumulando XP e estrelas!',
    };
  } else if (hardwareStudied >= HARDWARE_CATALOG.length && pcCompleted) {
    rank = {
      title: 'Técnico Certificado 64',
      short: 'CERTIFICADO',
      headerGradient: 'from-[#D97706] via-[#B45309] to-[#0038A8]',
      canvasStart: '#D97706',
      canvasEnd: '#0038A8',
      accent: '#FFD700',
      nextTip: 'Chegue ao Nível 4 com 4+ carimbos para virar Mestre dos Bytes!',
    };
  } else if (hardwareStudied >= 6 || anyPracticalWon) {
    rank = {
      title: 'Técnico Júnior',
      short: 'JÚNIOR',
      headerGradient: 'from-[#00A859] via-[#059669] to-[#0038A8]',
      canvasStart: '#00A859',
      canvasEnd: '#0038A8',
      accent: '#22E584',
      nextTip: 'Estude as 12 peças no Conhecendo o PC e vença o Monte seu PC 64 para ser Certificado!',
    };
  } else {
    rank = {
      title: 'Aprendiz 64',
      short: 'APRENDIZ',
      headerGradient: 'from-[#2563EB] via-[#0038A8] to-[#1E293B]',
      canvasStart: '#2563EB',
      canvasEnd: '#0C1530',
      accent: '#38BDF8',
      nextTip: 'Estude 6+ peças ou vença 1 jogo prático para subir para Técnico Júnior!',
    };
  }

  const now = new Date();
  const year = now.getFullYear();
  const regCode = `S64-${year}-${sanitizeCodeName(player?.username)}`;
  const issueDate = now.toLocaleDateString('pt-BR');

  return {
    rank,
    levelInfo: stats.levelInfo,
    totalStarsAll,
    hardwareStudied,
    bestWpm,
    stamps,
    unlockedStampsCount,
    regCode,
    issueDate,
  };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Desenha a Carteirinha de Técnico 64 em Canvas nativo (1000x600) e baixa como PNG
 */
function downloadCardAsPng(player, profile) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fundo externo escuro retrô
  ctx.fillStyle = '#0B1120';
  ctx.fillRect(0, 0, 1000, 600);

  // Corpo principal do crachá
  drawRoundedRect(ctx, 24, 24, 952, 552, 30);
  ctx.fillStyle = '#FFFDF7';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#0C1530';
  ctx.stroke();

  // Clip interno para faixa superior
  ctx.save();
  drawRoundedRect(ctx, 28, 28, 944, 544, 26);
  ctx.clip();

  // Faixa superior colorida conforme patente
  const grad = ctx.createLinearGradient(28, 28, 972, 165);
  grad.addColorStop(0, profile.rank.canvasStart);
  grad.addColorStop(1, profile.rank.canvasEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(28, 28, 944, 132);

  // Linha divisória inferior da faixa
  ctx.fillStyle = '#0C1530';
  ctx.fillRect(28, 156, 944, 6);

  // Título da faixa
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 34px "Bungee", "Arial Black", sans-serif';
  ctx.fillText('CARTEIRINHA DE TÉCNICO 64', 58, 92);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px "Nunito", Arial, sans-serif';
  ctx.fillText(`PATENTE: ${profile.rank.title.toUpperCase()}`, 58, 130);

  // Código de registro à direita
  drawRoundedRect(ctx, 685, 56, 255, 42, 12);
  ctx.fillStyle = 'rgba(12, 21, 48, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#FFD700';
  ctx.stroke();
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(profile.regCode, 812, 83);
  ctx.textAlign = 'left';

  // Selo Dourado de Autenticação
  ctx.save();
  ctx.translate(886, 138);
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#FFD700';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0C1530';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#0C1530';
  ctx.font = 'bold 15px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('64', 0, -1);
  ctx.font = 'bold 10px Arial, sans-serif';
  ctx.fillText('OFICIAL', 0, 14);
  ctx.restore();

  // Bloco do Avatar (esquerda) com ícone retrô de capacete/robô + iniciais
  const avatarInfo = AVATARS.find((a) => a.id === player?.avatarId) || AVATARS[0];
  drawRoundedRect(ctx, 58, 192, 148, 148, 26);
  ctx.fillStyle = avatarInfo?.bg || '#2563EB';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0C1530';
  ctx.stroke();

  // Ícone retrô de capacete/robô acima das iniciais
  ctx.save();
  ctx.strokeStyle = '#0C1530';
  ctx.lineWidth = 3.5;
  // Antena
  ctx.beginPath();
  ctx.moveTo(132, 206);
  ctx.lineTo(132, 217);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(132, 204, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFD700';
  ctx.fill();
  ctx.stroke();
  // Cabeça / Capacete retrô
  drawRoundedRect(ctx, 102, 217, 60, 42, 12);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.stroke();
  // Visor escuro + olhos luminosos
  drawRoundedRect(ctx, 110, 226, 44, 18, 6);
  ctx.fillStyle = '#0C1530';
  ctx.fill();
  ctx.fillStyle = '#22E584';
  ctx.beginPath();
  ctx.arc(122, 235, 3.8, 0, Math.PI * 2);
  ctx.arc(142, 235, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Iniciais + nome do avatar abaixo do ícone retrô
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  const initials = (player?.username || 'A').slice(0, 2).toUpperCase();
  ctx.fillText(initials, 132, 296);
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.fillStyle = '#FFD700';
  ctx.fillText((avatarInfo?.name || 'JOGADOR').toUpperCase().slice(0, 12), 132, 322);
  ctx.textAlign = 'left';

  // Nome, Nível e XP do jogador
  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('TÉCNICO(A) REGISTRADO(A):', 230, 214);

  ctx.fillStyle = '#0C1530';
  ctx.font = 'bold 38px "Arial Black", sans-serif';
  ctx.fillText((player?.username || 'Jogador 64').slice(0, 20), 230, 256);

  // Pill de Nível + XP
  drawRoundedRect(ctx, 230, 274, 240, 38, 12);
  ctx.fillStyle = '#0038A8';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0C1530';
  ctx.stroke();
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText(`NV. ${profile.levelInfo.level} • ${player?.xp || 0} XP`, 248, 299);

  // Turma (se houver)
  if (player?.classroom) {
    drawRoundedRect(ctx, 484, 274, 170, 38, 12);
    ctx.fillStyle = '#EFF6FF';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#0C1530';
    ctx.stroke();
    ctx.fillStyle = '#0C1530';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText(`TURMA: ${player.classroom.slice(0, 10)}`, 500, 299);
  }

  // 3 Caixas de Estatísticas Rápidas
  const statBoxes = [
    { label: 'ESTRELAS', value: `${profile.totalStarsAll} ★`, bg: '#FEF3C7', color: '#92400E' },
    { label: 'PEÇAS ESTUDADAS', value: `${profile.hardwareStudied}/12`, bg: '#DCFCE7', color: '#065F46' },
    { label: 'MELHOR PPM', value: `${profile.bestWpm} PPM`, bg: '#DBEAFE', color: '#1E3A8A' },
  ];
  statBoxes.forEach((sb, idx) => {
    const bx = 230 + idx * 238;
    drawRoundedRect(ctx, bx, 326, 224, 62, 14);
    ctx.fillStyle = sb.bg;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#0C1530';
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText(sb.label, bx + 14, 348);
    ctx.fillStyle = sb.color;
    ctx.font = 'bold 24px "Arial Black", sans-serif';
    ctx.fillText(sb.value, bx + 14, 377);
  });

  // Seção dos 6 Carimbos de Especialidade
  ctx.fillStyle = '#0C1530';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('CARIMBOS DE ESPECIALIDADE:', 58, 424);

  profile.stamps.forEach((stamp, idx) => {
    const sx = 58 + idx * 149;
    drawRoundedRect(ctx, sx, 438, 138, 68, 14);
    ctx.fillStyle = stamp.unlocked ? stamp.color : '#E2E8F0';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = stamp.unlocked ? '#0C1530' : '#94A3B8';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = stamp.unlocked ? '#FFFFFF' : '#64748B';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(stamp.unlocked ? '✓' : '🔒', sx + 69, 466);
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillText(stamp.label.toUpperCase(), sx + 69, 492);
    ctx.textAlign = 'left';
  });

  // Rodapé do crachá
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(28, 524, 944, 48);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('Saber64 — Laboratório de Informática', 58, 554);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(`Emitido em: ${profile.issueDate}`, 940, 554);
  ctx.textAlign = 'left';

  ctx.restore();

  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = `carteirinha-${sanitizeFileSlug(player?.username)}.png`;
  link.click();
}

export function TechnicianCardModal({ isOpen, onClose, player }) {
  if (!isOpen || !player) return null;

  const profile = computeTechnicianProfile(player);

  const handleDownload = () => {
    soundEngine.playCorrect(3);
    downloadCardAsPng(player, profile);
  };

  const handlePrint = () => {
    soundEngine.playClick();
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0C1530]/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 technician-modal-backdrop"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-3xl w-full space-y-3 max-h-[95vh] overflow-y-auto technician-modal-shell"
      >
        {/* Barra de ações acima do crachá (oculta na impressão) */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 no-print">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFD700] border-2 border-[#0C1530] text-[#0C1530] font-arcade text-xs">
            <Award className="w-4 h-4" />
            <span>SUA CARTEIRINHA OFICIAL</span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="btn-n64 btn-n64-white px-3 py-1.5 text-xs font-arcade"
          >
            <X className="w-4 h-4" />
            <span>FECHAR</span>
          </button>
        </div>

        {/* CARTEIRINHA HORIZONTAL ESTILO CRACHÁ / CARTUCHO N64 */}
        <div className="printable-tech-card rounded-[24px] border-4 border-[#0C1530] bg-[#FFFDF7] text-[#0C1530] shadow-[0_10px_0_#0C1530] overflow-hidden">
          {/* Faixa superior colorida pela patente */}
          <div
            className={`bg-gradient-to-r ${profile.rank.headerGradient} text-white px-4 sm:px-6 py-3.5 border-b-4 border-[#0C1530] flex flex-wrap items-center justify-between gap-3 relative`}
          >
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#FFD700]">
                <Sparkles className="w-3.5 h-3.5" />
                CREDENCIAL DE LABORATÓRIO
              </div>
              <h2 className="font-arcade text-lg sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                CARTEIRINHA DE TÉCNICO 64
              </h2>
              <div className="text-xs sm:text-sm font-extrabold text-white mt-0.5">
                Patente: <span className="text-[#FFD700]">{profile.rank.title}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 rounded-xl bg-[#0C1530]/75 border-2 border-[#FFD700] font-mono text-xs sm:text-sm font-black text-[#FFD700]">
                {profile.regCode}
              </div>

              {/* Selo dourado SVG */}
              <svg
                width="52"
                height="52"
                viewBox="0 0 64 64"
                className="shrink-0 drop-shadow-[0_3px_0_rgba(12,21,48,0.85)]"
                aria-label="Selo de Autenticação Saber64"
              >
                <circle cx="32" cy="32" r="28" fill="#FFD700" stroke="#0C1530" strokeWidth="4" />
                <circle cx="32" cy="32" r="21" fill="none" stroke="#B45309" strokeWidth="2.5" strokeDasharray="4 2" />
                <text x="32" y="31" textAnchor="middle" fill="#0C1530" fontSize="14" fontFamily="Bungee, sans-serif">
                  64
                </text>
                <text x="32" y="44" textAnchor="middle" fill="#0C1530" fontSize="8" fontWeight="900">
                  OFICIAL
                </text>
              </svg>
            </div>
          </div>

          {/* Corpo da carteirinha */}
          <div className="p-4 sm:p-5 space-y-4 bg-[#FFFDF7] tech-card-body">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              {/* Avatar */}
              <div className="shrink-0">
                <RetroAvatar avatarId={player.avatarId} size={96} />
              </div>

              {/* Dados e Estatísticas */}
              <div className="flex-1 w-full space-y-3 text-center sm:text-left">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                    Técnico(a) Registrado(a)
                  </div>
                  <div className="font-arcade text-xl sm:text-2xl text-[#0C1530] leading-tight break-words">
                    {player.username}
                  </div>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0038A8] text-[#FFD700] border-2 border-[#0C1530] text-xs font-arcade">
                      NV.{profile.levelInfo.level} • {player.xp || 0} XP
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0C1530] border-2 border-slate-300 text-xs font-extrabold">
                      {profile.levelInfo.title}
                    </span>
                    {player.classroom && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1E3A8A] border-2 border-[#93C5FD] text-xs font-extrabold">
                        Turma: {player.classroom}
                      </span>
                    )}
                  </div>
                </div>

                {/* 3 Estatísticas Rápidas */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl border-2 border-[#0C1530] bg-[#FEF3C7] p-2 text-center">
                    <div className="text-[10px] font-extrabold text-[#92400E]">ESTRELAS</div>
                    <div className="font-arcade text-sm sm:text-base text-[#0C1530]">
                      {profile.totalStarsAll} ★
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[#0C1530] bg-[#DCFCE7] p-2 text-center">
                    <div className="text-[10px] font-extrabold text-[#065F46]">PEÇAS</div>
                    <div className="font-arcade text-sm sm:text-base text-[#065F46]">
                      {profile.hardwareStudied}/12
                    </div>
                  </div>
                  <div className="rounded-xl border-2 border-[#0C1530] bg-[#DBEAFE] p-2 text-center">
                    <div className="text-[10px] font-extrabold text-[#1E3A8A]">MELHOR PPM</div>
                    <div className="font-arcade text-sm sm:text-base text-[#1E3A8A]">
                      {profile.bestWpm} PPM
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 6 Carimbos de Especialidade */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-arcade text-xs text-[#0C1530]">
                  CARIMBOS DE ESPECIALIDADE ({profile.unlockedStampsCount}/6)
                </span>
                <span className="text-[11px] font-bold text-slate-500 hidden sm:inline">
                  Conclua fases para acender todos os selos!
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {profile.stamps.map((stamp) => (
                  <div
                    key={stamp.id}
                    style={stamp.unlocked ? { backgroundColor: stamp.color } : undefined}
                    className={`rounded-xl border-2 p-2 text-center transition-all ${
                      stamp.unlocked
                        ? 'border-[#0C1530] text-white shadow-[0_3px_0_#0C1530]'
                        : 'border-slate-300 bg-slate-100 text-slate-400 opacity-75'
                    }`}
                  >
                    <div className="text-lg leading-none">
                      {stamp.unlocked ? stamp.emoji : '🔒'}
                    </div>
                    <div className="text-[10px] font-black uppercase mt-1 leading-tight">
                      {stamp.label}
                    </div>
                    <div className="mt-0.5 flex justify-center">
                      {stamp.unlocked ? (
                        <CheckCircle2 className="w-3 h-3 text-[#FFD700]" />
                      ) : (
                        <Lock className="w-3 h-3 opacity-60" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Rodapé da carteirinha */}
          <div className="bg-[#0F172A] text-slate-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold border-t-4 border-[#0C1530]">
            <span>Saber64 — Laboratório de Informática</span>
            <span className="font-mono text-[#FFD700]">Emitido em: {profile.issueDate}</span>
          </div>
        </div>

        {/* Dica de próxima patente + Botões Baixar PNG / Imprimir (ocultos na impressão) */}
        <div className="terminal-tips-box p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
          <div className="text-xs font-bold text-slate-200 text-center sm:text-left">
            🎯 <span className="text-[#FFD700]">Próxima evolução:</span> {profile.rank.nextTip}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              className="btn-n64 btn-n64-green px-4 py-2 text-xs font-arcade"
            >
              <Download className="w-4 h-4" />
              <span>BAIXAR CARTEIRINHA (PNG)</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="btn-n64 btn-n64-yellow px-4 py-2 text-xs font-arcade"
            >
              <Printer className="w-4 h-4" />
              <span>IMPRIMIR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
