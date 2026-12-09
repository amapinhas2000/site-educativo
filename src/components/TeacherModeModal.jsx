import React, { useState } from 'react';
import {
  X,
  Lock,
  Trash2,
  RotateCcw,
  Download,
  KeyRound,
  Users,
  ShieldAlert,
  Sparkles,
  BarChart3,
  SlidersHorizontal,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';
import { RetroAvatar, PowerStar } from './N64Art';
import { soundEngine } from '../utils/soundEngine';
import { TOTAL_WORLD_STAGES } from '../utils/levelSystem';
import { WORLDS } from '../data/worldsMeta';

const INF_TOTAL_STAGES = WORLDS.find((w) => w.id === 'informatica')?.stages.length || 10;

const TEACHER_PIN = '6464';

const PRACTICAL_ACTIVITIES = [
  { id: 'digitacao', label: 'Turbo Teclas 64', emoji: '⌨️', desc: 'Treino de digitação ABNT2' },
  { id: 'montepc', label: 'Monte seu PC', emoji: '🖥️', desc: 'Montagem interativa de hardware' },
  { id: 'hardware', label: 'Conhecendo o PC', emoji: '📖', desc: 'Guia visual com 12 fotos + Hardware vs Software' },
  { id: 'mouse', label: 'Academia do Mouse', emoji: '🖱️', desc: 'Cliques, botão direito, arrastar e scroll' },
  { id: 'atalhos', label: 'Atalhos 64', emoji: '⚡', desc: 'Prática real de Ctrl+C, V, Z, S no Bloco 64' },
  { id: 'sistema', label: 'Windows & Web', emoji: '🪟', desc: 'Simulador Windows 7 Aero, pastas, Lixeira e navegador' },
  { id: 'wordlab', label: 'Mini Word 64', emoji: '📄', desc: 'Oficina de formatação de texto em folha A4' },
  { id: 'paint', label: 'Paint 64', emoji: '🎨', desc: 'Estúdio de desenho digital com Balde, Formas e 8 desafios' },
  { id: 'interdisciplinar', label: 'Missões 3 em 1', emoji: '🧭', desc: 'Português, Matemática e Geografia na prática do PC' },
  { id: 'robologico', label: 'Robô Lógico', emoji: '🤖', desc: 'Lógica de programação (setinhas e blocos)' },
  { id: 'detetive', label: 'Detetive de Golpes', emoji: '🛡️', desc: 'Investigação de golpes e segurança digital' },
];

function summarizePlayerActivities(player) {
  const prog = player?.progress || {};
  const played = [];
  const pending = [];

  PRACTICAL_ACTIVITIES.forEach((act) => {
    const val = prog[act.id];
    const hasActivity = val && typeof val === 'object' && Object.keys(val).length > 0;
    if (hasActivity) played.push(act);
    else pending.push(act);
  });

  const bestWpm = prog.digitacao?.bestWpm || 0;
  const hwStudied = Object.keys(prog.hardware || {}).length;
  const infCompleted = Object.values(prog.informatica || {}).filter((s) => s?.completed).length;

  return { played, pending, bestWpm, hwStudied, infCompleted };
}

export function TeacherModeModal({
  isOpen,
  onClose,
  ranking,
  hideDemoProfiles = false,
  onToggleHideDemo,
  hiddenActivities = [],
  onToggleActivity,
  onShowAllActivities,
  onResetPlayerProgress,
  onDeletePlayer,
  onUpdatePlayerPin,
  onRemoveDemoPlayers,
  onResetAllData,
  onExportCSV,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [activePanelTab, setActivePanelTab] = useState('players'); // 'players' | 'report' | 'activities'
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');
  const [editingPinId, setEditingPinId] = useState(null);
  const [newPinValue, setNewPinValue] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!isOpen) return null;

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput === TEACHER_PIN) {
      soundEngine.playCorrect(2);
      setUnlocked(true);
      setError('');
      setPinInput('');
    } else {
      soundEngine.playWrong();
      setError('PIN do Professor incorreto!');
    }
  };

  const handleSaveNewPin = async (playerId) => {
    if (!/^\d{4}$/.test(newPinValue)) {
      soundEngine.playWrong();
      notify('O novo PIN precisa ter exatamente 4 números!');
      return;
    }
    await onUpdatePlayerPin(playerId, newPinValue);
    soundEngine.playCorrect(1);
    setEditingPinId(null);
    setNewPinValue('');
    notify('PIN atualizado com sucesso!');
  };

  const totalStarsClass = ranking.reduce((acc, p) => acc + p.totalStars, 0);
  const totalXpClass = ranking.reduce((acc, p) => acc + p.xp, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#040919]/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Modo Professor"
    >
      <div className="card-n64 w-full max-w-4xl max-h-[92vh] overflow-y-auto p-5 sm:p-7 relative">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setUnlocked(false);
            setConfirmClearAll(false);
            setError('');
            onClose();
          }}
          className="btn-n64 btn-n64-red p-2 absolute top-4 right-4"
          title="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 pr-12">
          <div className="w-12 h-12 rounded-2xl bg-[#0038A8] border-[3px] border-[#0C1530] flex items-center justify-center text-2xl text-white shrink-0">
            🎓
          </div>
          <div>
            <h2 className="font-arcade text-xl sm:text-2xl text-[#0C1530]">
              MODO PROFESSOR
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-600">
              Relatório da turma, controle de atividades visíveis e gestão de jogadores
            </p>
          </div>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="max-w-md mx-auto py-4 space-y-4">
            <div className="p-4 rounded-2xl bg-[#EFF6FF] border-2 border-[#0038A8] text-sm font-bold text-[#1E3A8A]">
              <div className="flex items-center gap-2 mb-1">
                <Lock className="w-4 h-4" />
                <span>Acesso Restrito ao Docente</span>
              </div>
              <p className="text-xs text-slate-700">
                Digite o PIN do Modo Professor para gerenciar os jogadores, ver relatórios e escolher quais jogos aparecem na tela.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-[#FEE2E2] border-2 border-[#E60012] text-[#991B1B] text-xs font-extrabold">
                {error}
              </div>
            )}

            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                setError('');
              }}
              placeholder="••••"
              className="w-full px-4 py-3 rounded-xl border-[3px] border-[#0C1530] font-pixel text-xl tracking-[0.5em] text-center"
              autoFocus
            />

            <button
              type="submit"
              className="btn-n64 btn-n64-blue w-full py-3 font-arcade text-sm"
            >
              DESBLOQUEAR PAINEL
            </button>
          </form>
        ) : (
          <div className="space-y-5">
            {statusMsg && (
              <div className="p-3 rounded-xl bg-[#DCFCE7] border-2 border-[#00A859] text-[#14532D] font-extrabold text-sm">
                ✅ {statusMsg}
              </div>
            )}

            {/* Abas internas do Modo Professor */}
            <div className="flex flex-wrap gap-2 border-b-2 border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  setActivePanelTab('players');
                }}
                className={`btn-n64 px-3.5 py-2 text-xs font-arcade ${
                  activePanelTab === 'players' ? 'btn-n64-blue' : 'btn-n64-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>JOGADORES ({ranking.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  setActivePanelTab('report');
                }}
                className={`btn-n64 px-3.5 py-2 text-xs font-arcade ${
                  activePanelTab === 'report' ? 'btn-n64-green' : 'btn-n64-white'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>📊 RELATÓRIO DA TURMA</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  setActivePanelTab('activities');
                }}
                className={`btn-n64 px-3.5 py-2 text-xs font-arcade ${
                  activePanelTab === 'activities' ? 'btn-n64-purple' : 'btn-n64-white'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>
                  🎛️ ATIVIDADES VISÍVEIS ({PRACTICAL_ACTIVITIES.length - hiddenActivities.length}/
                  {PRACTICAL_ACTIVITIES.length})
                </span>
              </button>
            </div>

            {/* ===================================================== */}
            {/* ABA 1: GERENCIAMENTO DE JOGADORES                     */}
            {/* ===================================================== */}
            {activePanelTab === 'players' && (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-2xl bg-[#EFF6FF] border-2 border-[#0C1530] text-center">
                    <div className="text-[11px] font-extrabold text-slate-500 uppercase">Jogadores</div>
                    <div className="font-arcade text-xl text-[#0038A8] flex items-center justify-center gap-1 mt-0.5">
                      <Users className="w-5 h-5" />
                      {ranking.length}
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FFFBEB] border-2 border-[#0C1530] text-center">
                    <div className="text-[11px] font-extrabold text-slate-500 uppercase">Estrelas Turma</div>
                    <div className="font-arcade text-xl text-[#D97706] flex items-center justify-center gap-1 mt-0.5">
                      <PowerStar size={20} />
                      {totalStarsClass}
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#ECFDF5] border-2 border-[#0C1530] text-center">
                    <div className="text-[11px] font-extrabold text-slate-500 uppercase">XP Acumulado</div>
                    <div className="font-arcade text-xl text-[#00A859] mt-0.5">{totalXpClass}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onExportCSV();
                      notify('Relatório CSV exportado!');
                    }}
                    className="btn-n64 btn-n64-green px-4 py-2.5 text-xs font-extrabold"
                  >
                    <Download className="w-4 h-4" />
                    <span>Exportar Planilha (.CSV)</span>
                  </button>

                  {onToggleHideDemo && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onToggleHideDemo();
                        notify(
                          !hideDemoProfiles
                            ? 'Perfis DEMO ocultados no Login e Ranking!'
                            : 'Perfis DEMO visíveis novamente!'
                        );
                      }}
                      className={`btn-n64 px-4 py-2.5 text-xs font-extrabold ${
                        hideDemoProfiles ? 'btn-n64-blue' : 'btn-n64-white'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{hideDemoProfiles ? 'Mostrar Perfis DEMO' : 'Ocultar Perfis DEMO'}</span>
                    </button>
                  )}

                  {ranking.some((p) => p.isDemo) && (
                    <button
                      type="button"
                      onClick={async () => {
                        soundEngine.playClick();
                        await onRemoveDemoPlayers();
                        notify('Jogadores DEMO removidos permanentemente!');
                      }}
                      className="btn-n64 btn-n64-yellow px-4 py-2.5 text-xs font-extrabold"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Limpar Perfis DEMO</span>
                    </button>
                  )}

                  {!confirmClearAll ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setConfirmClearAll(true);
                      }}
                      className="btn-n64 btn-n64-red px-4 py-2.5 text-xs font-extrabold"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>Zerar Todos os Dados</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-[#FEE2E2] border-2 border-[#E60012]">
                      <span className="text-xs font-black text-[#991B1B]">Apagar toda a turma?</span>
                      <button
                        type="button"
                        onClick={async () => {
                          soundEngine.playWrong();
                          await onResetAllData({ withDemo: false });
                          setConfirmClearAll(false);
                          notify('Todos os jogadores foram apagados!');
                        }}
                        className="btn-n64 btn-n64-red px-3 py-1 text-xs"
                      >
                        Sim, Zerar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="btn-n64 btn-n64-white px-3 py-1 text-xs"
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-arcade text-sm text-[#0038A8] mb-2">
                    GERENCIAR JOGADORES CADASTRADOS
                  </h3>
                  {ranking.length === 0 ? (
                    <div className="p-6 text-center rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 text-slate-500 font-bold text-sm">
                      Nenhum jogador cadastrado. A turma está pronta para novos cadastros!
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {ranking.map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border-2 border-[#0C1530]/20"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <RetroAvatar avatarId={p.avatarId} size={40} />
                            <div className="min-w-0">
                              <div className="font-extrabold text-sm text-[#0C1530] flex items-center gap-1.5">
                                <span className="truncate">{p.username}</span>
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                                  {p.classroom || 'Geral'}
                                </span>
                                {p.isDemo && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                                    DEMO
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-bold text-slate-600">
                                Nv.{p.levelInfo.level} • {p.xp} XP • ⭐ {p.totalStars} • PIN:{' '}
                                <span className="font-pixel text-[10px] text-[#0038A8]">{p.pin}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            {editingPinId === p.id ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  maxLength={4}
                                  value={newPinValue}
                                  onChange={(e) =>
                                    setNewPinValue(e.target.value.replace(/\D/g, '').slice(0, 4))
                                  }
                                  placeholder="Novo PIN"
                                  className="w-24 px-2 py-1 rounded-lg border-2 border-[#0C1530] font-pixel text-xs text-center"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveNewPin(p.id)}
                                  className="btn-n64 btn-n64-green px-2.5 py-1 text-xs"
                                >
                                  Salvar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingPinId(null)}
                                  className="btn-n64 btn-n64-white px-2.5 py-1 text-xs"
                                >
                                  X
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClick();
                                  setEditingPinId(p.id);
                                  setNewPinValue(p.pin);
                                }}
                                className="btn-n64 btn-n64-white px-2.5 py-1.5 text-xs"
                                title="Alterar PIN"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                <span>PIN</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={async () => {
                                soundEngine.playClick();
                                await onResetPlayerProgress(p.id);
                                notify(`Progresso de ${p.username} zerado!`);
                              }}
                              className="btn-n64 btn-n64-yellow px-2.5 py-1.5 text-xs"
                              title="Zerar XP e Fases do aluno"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Zerar</span>
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                soundEngine.playWrong();
                                await onDeletePlayer(p.id);
                                notify(`Jogador ${p.username} excluído.`);
                              }}
                              className="btn-n64 btn-n64-red px-2.5 py-1.5 text-xs"
                              title="Excluir jogador"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===================================================== */}
            {/* ABA 2: RELATÓRIO DETALHADO DA TURMA                   */}
            {/* ===================================================== */}
            {activePanelTab === 'report' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-arcade text-sm sm:text-base text-[#0038A8]">
                      📊 RELATÓRIO COMPLETO DE ATIVIDADES DA TURMA
                    </h3>
                    <p className="text-xs font-bold text-slate-600">
                      Veja o que cada aluno já jogou no Laboratório Prático, melhor PPM e o que ainda falta.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onExportCSV();
                      notify('Planilha completa (.CSV) exportada!');
                    }}
                    className="btn-n64 btn-n64-green px-3.5 py-2 text-xs font-arcade"
                  >
                    <Download className="w-4 h-4" />
                    <span>EXPORTAR RESUMO (.CSV)</span>
                  </button>
                </div>

                {ranking.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl bg-slate-100 border-2 border-dashed border-slate-300 text-slate-500 font-bold text-sm">
                    Nenhum jogador cadastrado ainda para gerar relatório.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                    {ranking.map((p, idx) => {
                      const summary = summarizePlayerActivities(p);
                      return (
                        <div
                          key={p.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border-2 border-[#0C1530]/25 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="w-7 h-7 rounded-lg bg-[#0C1530] text-[#FFD700] font-arcade text-xs flex items-center justify-center shrink-0">
                                #{idx + 1}
                              </span>
                              <RetroAvatar avatarId={p.avatarId} size={36} />
                              <div>
                                <div className="font-extrabold text-sm text-[#0C1530] flex items-center gap-1.5">
                                  <span>{p.username}</span>
                                  {p.isDemo && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-black">
                                      DEMO
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-bold text-slate-600">
                                  Nv.{p.levelInfo.level} ({p.levelInfo.title}) •{' '}
                                  <strong className="text-[#00A859]">{p.xp} XP</strong>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                              <span className="px-2 py-0.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E]">
                                ⭐ Fases: {p.completedStages}/{TOTAL_WORLD_STAGES} (Inf: {summary.infCompleted}/{INF_TOTAL_STAGES})
                              </span>
                              <span className="px-2 py-0.5 rounded-lg bg-[#DBEAFE] border border-[#3B82F6] text-[#1E3A8A]">
                                ⌨️ Melhor PPM: {summary.bestWpm}
                              </span>
                              <span className="px-2 py-0.5 rounded-lg bg-[#DCFCE7] border border-[#16A34A] text-[#065F46]">
                                📖 Peças: {summary.hwStudied}/12
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1 border-t border-slate-200">
                            <div>
                              <div className="text-[10px] font-black uppercase text-[#065F46] mb-1">
                                ✅ JÁ JOGOU ({summary.played.length}/{PRACTICAL_ACTIVITIES.length}):
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {summary.played.length > 0 ? (
                                  summary.played.map((a) => (
                                    <span
                                      key={a.id}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#DCFCE7] border border-[#16A34A]/50 text-[#065F46] text-[10px] font-extrabold"
                                    >
                                      {a.emoji} {a.label}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-[11px] font-bold text-slate-400 italic">
                                    Nenhum jogo prático iniciado ainda
                                  </span>
                                )}
                              </div>
                            </div>

                            <div>
                              <div className="text-[10px] font-black uppercase text-slate-500 mb-1">
                                ⏳ AINDA FALTA FAZER ({summary.pending.length}):
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {summary.pending.length > 0 ? (
                                  summary.pending.map((a) => (
                                    <span
                                      key={a.id}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-600 text-[10px] font-bold"
                                    >
                                      {a.emoji} {a.label}
                                    </span>
                                  ))
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#00A859]">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Explorou todos os jogos práticos!
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ===================================================== */}
            {/* ABA 3: ATIVIDADES VISÍVEIS NA TELA (LIGA/DESLIGA)     */}
            {/* ===================================================== */}
            {activePanelTab === 'activities' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-arcade text-sm sm:text-base text-[#7C3AED]">
                      🎛️ ATIVIDADES VISÍVEIS NA BARRA DO LABORATÓRIO PRÁTICO
                    </h3>
                    <p className="text-xs font-bold text-slate-600">
                      Desative com 1 clique os jogos que não combinam com a turma de hoje. Salva na nuvem para todos os PCs da sala e não apaga o progresso de ninguém!
                    </p>
                  </div>
                  {hiddenActivities.length > 0 && onShowAllActivities && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onShowAllActivities();
                        notify('Todas as atividades estão visíveis novamente em toda a sala!');
                      }}
                      className="btn-n64 btn-n64-blue px-3.5 py-2 text-xs font-arcade"
                    >
                      <Eye className="w-4 h-4" />
                      <span>MOSTRAR TODAS</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PRACTICAL_ACTIVITIES.map((act) => {
                    const isHidden = hiddenActivities.includes(act.id);
                    return (
                      <div
                        key={act.id}
                        className={`p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all ${
                          isHidden
                            ? 'bg-slate-100 border-slate-300 opacity-75'
                            : 'bg-white border-[#0C1530]/30 shadow-xs'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl leading-none shrink-0">{act.emoji}</span>
                          <div className="min-w-0">
                            <div className="font-arcade text-xs sm:text-sm text-[#0C1530] truncate">
                              {act.label}
                            </div>
                            <div className="text-[11px] font-bold text-slate-500 leading-snug">
                              {act.desc}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onToggleActivity?.(act.id);
                            notify(
                              isHidden
                                ? `"${act.label}" agora está VISÍVEL para a turma!`
                                : `"${act.label}" ocultado da barra de navegação!`
                            );
                          }}
                          className={`btn-n64 px-3 py-1.5 text-[11px] font-arcade shrink-0 ${
                            isHidden ? 'btn-n64-red' : 'btn-n64-green'
                          }`}
                        >
                          {isHidden ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>OCULTO</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>VISÍVEL</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
