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
} from 'lucide-react';
import { RetroAvatar, PowerStar } from './N64Art';
import { soundEngine } from '../utils/soundEngine';

const TEACHER_PIN = '6464';

export function TeacherModeModal({
  isOpen,
  onClose,
  ranking,
  hideDemoProfiles = false,
  onToggleHideDemo,
  onResetPlayerProgress,
  onDeletePlayer,
  onUpdatePlayerPin,
  onRemoveDemoPlayers,
  onResetAllData,
  onExportCSV,
}) {
  const [unlocked, setUnlocked] = useState(false);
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
      <div className="card-n64 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-5 sm:p-7 relative">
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
              Gerenciamento de turma, reset de pontuações e exportação de relatório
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
                Digite o PIN do Modo Professor para gerenciar os jogadores e turmas.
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

            {/* Resumo da Turma */}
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

            {/* Ações Rápidas */}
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

            {/* Lista de Alunos */}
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
                              className="btn-n64 btn-n64-white px-2 py-1 text-xs"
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
      </div>
    </div>
  );
}
