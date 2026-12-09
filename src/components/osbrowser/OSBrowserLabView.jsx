import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Plus,
  Star,
  X,
  Minus,
  Square,
  FolderPlus,
  Trash2,
  RotateCcw,
  Search,
  Lightbulb,
  CheckCircle2,
  Sparkles,
  Monitor,
  Globe,
  Play,
} from 'lucide-react';
import {
  OS_BROWSER_MANUAL,
  OS_MODULES,
  WINDOWS_MISSIONS,
  BROWSER_MISSIONS,
} from '../../data/osBrowserMissions';
import { ConfettiBurst, GoldCoin, PowerStar } from '../N64Art';
import { soundEngine } from '../../utils/soundEngine';

export function OSBrowserLabView({ currentPlayer, onSaveSystemLabResult, onExit }) {
  const [mode, setMode] = useState('hub'); // 'hub' | 'windows' | 'browser' | 'result'
  const [missionIdx, setMissionIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [resultSummary, setResultSummary] = useState(null);

  // =========================================================================
  // ESTADO DO SIMULADOR WINDOWS (MÓDULO 1)
  // =========================================================================
  const [notepadState, setNotepadState] = useState('closed'); // 'closed' | 'open' | 'maximized' | 'minimized'
  const [wasMinimizedInM3, setWasMinimizedInM3] = useState(false);
  const [trashOpen, setTrashOpen] = useState(false);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [folderNameInput, setFolderNameInput] = useState('');
  const [folders, setFolders] = useState([]); // [{ id, name, files: [] }]
  const [docFileName, setDocFileName] = useState('sem_nome.txt');
  const [docFileMoved, setDocFileMoved] = useState(false);
  const [renamingDoc, setRenamingDoc] = useState(false);
  const [renameInput, setRenameInput] = useState('');
  const [photoInTrash, setPhotoInTrash] = useState(false);

  // =========================================================================
  // ESTADO DO SIMULADOR NAVEGADOR 64 (MÓDULO 2)
  // =========================================================================
  const [tabs, setTabs] = useState([
    { id: 't1', title: 'Nova Aba', url: 'nova-aba', history: ['nova-aba'], histIdx: 0 },
  ]);
  const [activeTabId, setActiveTabId] = useState('t1');
  const [urlInput, setUrlInput] = useState('');
  const [openedSecondTab, setOpenedSecondTab] = useState(false);
  const [visitedSubpage, setVisitedSubpage] = useState(false);
  const [pageFrozen, setPageFrozen] = useState(false);
  const [bookmarkedUrls, setBookmarkedUrls] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSubmitted, setSearchSubmitted] = useState('');

  const sistemaProgress = currentPlayer?.progress?.sistema || {};
  const totalStarsEarned = OS_MODULES.reduce(
    (sum, m) => sum + (sistemaProgress[m.id]?.stars || 0),
    0
  );

  const finishModule = (moduleId) => {
    const mod = OS_MODULES.find((m) => m.id === moduleId) || OS_MODULES[0];
    const stars = 3;
    const xpEarned = mod.xpBase + 30;
    soundEngine.playVictory();
    const summary = { moduleId: mod.id, title: mod.title, stars, xpEarned, passed: true };
    setResultSummary(summary);
    onSaveSystemLabResult?.(summary);
    setMode('result');
  };

  const advanceMission = (currentModId, nextIdx, totalCount) => {
    soundEngine.playCorrect(nextIdx + 1);
    setShowHint(false);
    if (nextIdx >= totalCount) {
      finishModule(currentModId);
      return;
    }
    setMissionIdx(nextIdx);
    if (currentModId === 'mod-browser' && nextIdx === 4) {
      // Missão 5 (index 4): simula página travada para o aluno clicar em Recarregar!
      setPageFrozen(true);
    }
  };

  const startWindowsModule = () => {
    soundEngine.playClick();
    setMissionIdx(0);
    setShowHint(false);
    setFeedback('');
    setNotepadState('closed');
    setWasMinimizedInM3(false);
    setTrashOpen(false);
    setCreatingFolder(false);
    setFolderNameInput('');
    setFolders([]);
    setDocFileName('sem_nome.txt');
    setDocFileMoved(false);
    setRenamingDoc(false);
    setRenameInput('');
    setPhotoInTrash(false);
    setMode('windows');
  };

  const startBrowserModule = () => {
    soundEngine.playClick();
    setMissionIdx(0);
    setShowHint(false);
    setFeedback('');
    setTabs([{ id: 't1', title: 'Nova Aba', url: 'nova-aba', history: ['nova-aba'], histIdx: 0 }]);
    setActiveTabId('t1');
    setUrlInput('');
    setOpenedSecondTab(false);
    setVisitedSubpage(false);
    setPageFrozen(false);
    setBookmarkedUrls([]);
    setSearchQuery('');
    setSearchSubmitted('');
    setMode('browser');
  };

  // =========================================================================
  // HANDLERS MÓDULO 1: WINDOWS
  // =========================================================================
  const handleDoubleClickNotepad = () => {
    soundEngine.playClick();
    setNotepadState('open');
    if (missionIdx === 0) {
      setFeedback('✅ Bloco de Notas aberto com clique duplo!');
      advanceMission('mod-windows', 1, WINDOWS_MISSIONS.length);
    }
  };

  const handleMaximizeNotepad = () => {
    soundEngine.playClick();
    setNotepadState((prev) => (prev === 'maximized' ? 'open' : 'maximized'));
    if (missionIdx === 1) {
      setFeedback('✅ Janela maximizada em tela cheia!');
      advanceMission('mod-windows', 2, WINDOWS_MISSIONS.length);
    }
  };

  const handleMinimizeNotepad = () => {
    soundEngine.playClick();
    setNotepadState('minimized');
    if (missionIdx === 2) {
      setWasMinimizedInM3(true);
      setFeedback('👇 Janela minimizada! Agora clique nela na Barra de Tarefas lá embaixo para restaurar!');
    }
  };

  const handleRestoreFromTaskbar = () => {
    soundEngine.playClick();
    setNotepadState('open');
    if (missionIdx === 2 && wasMinimizedInM3) {
      setFeedback('✅ Janela restaurada pela Barra de Tarefas!');
      advanceMission('mod-windows', 3, WINDOWS_MISSIONS.length);
    }
  };

  const handleCloseNotepad = () => {
    soundEngine.playClick();
    setNotepadState('closed');
    if (missionIdx === 3) {
      setFeedback('✅ Janela fechada no botão ✕!');
      advanceMission('mod-windows', 4, WINDOWS_MISSIONS.length);
    }
  };

  const handleCreateFolder = (e) => {
    e.preventDefault();
    const clean = folderNameInput.trim();
    if (!clean) return;
    soundEngine.playClick();
    setFolders((prev) => [...prev, { id: `fld-${Date.now()}`, name: clean, files: [] }]);
    setFolderNameInput('');
    setCreatingFolder(false);

    if (missionIdx === 4 && clean.toLowerCase() === 'escola') {
      setFeedback('✅ Pasta "Escola" criada com sucesso!');
      advanceMission('mod-windows', 5, WINDOWS_MISSIONS.length);
    } else if (missionIdx === 4) {
      setFeedback(`📁 Pasta "${clean}" criada! Para concluir a missão, crie uma pasta chamada Escola.`);
    }
  };

  const handleSaveRenameDoc = (e) => {
    e.preventDefault();
    const clean = renameInput.trim();
    if (!clean) return;
    soundEngine.playClick();
    setDocFileName(clean);
    setRenamingDoc(false);
    setFeedback(`✏️ Arquivo renomeado para "${clean}"! Agora mova ou arraste para dentro da pasta Escola!`);
  };

  const handleMoveDocToFolder = (folderId) => {
    const targetFolder = folders.find((f) => f.id === folderId);
    if (!targetFolder || docFileMoved) return;

    const normalizedName = docFileName.toLowerCase();
    if (missionIdx === 5 && normalizedName !== 'tarefa.txt' && normalizedName !== 'tarefa') {
      soundEngine.playWrong();
      setFeedback('⚠️ Primeiro renomeie o arquivo para "tarefa.txt" antes de mover para a pasta Escola!');
      return;
    }

    soundEngine.playClick();
    setDocFileMoved(true);
    setFolders((prev) =>
      prev.map((f) =>
        f.id === folderId ? { ...f, files: [...f.files, docFileName] } : f
      )
    );

    if (missionIdx === 5 && targetFolder.name.toLowerCase() === 'escola') {
      setFeedback('✅ Arquivo renomeado e movido para dentro da pasta Escola!');
      advanceMission('mod-windows', 6, WINDOWS_MISSIONS.length);
    }
  };

  const handleSendPhotoToTrash = () => {
    if (photoInTrash) return;
    soundEngine.playClick();
    setPhotoInTrash(true);
    setFeedback('🗑️ "foto_antiga.jpg" foi para a Lixeira! Agora dê clique duplo na Lixeira para abrir e restaurar!');
  };

  const handleRestorePhoto = () => {
    soundEngine.playClick();
    setPhotoInTrash(false);
    setTrashOpen(false);
    if (missionIdx === 6) {
      setFeedback('♻️ Arquivo restaurado da Lixeira com sucesso!');
      advanceMission('mod-windows', 7, WINDOWS_MISSIONS.length);
    }
  };

  // =========================================================================
  // HANDLERS MÓDULO 2: NAVEGADOR 64
  // =========================================================================
  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const navigateActiveTab = (rawUrl, titleOverride = null) => {
    const cleanUrl = rawUrl.trim().toLowerCase().replace(/^https?:\/\//, '');
    if (!cleanUrl) return;
    soundEngine.playClick();
    const nextTitle =
      titleOverride ||
      (cleanUrl.includes('saber64') ? 'Saber64 Portal' : cleanUrl.slice(0, 16));

    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTab.id) return t;
        const nextHistory = [...t.history.slice(0, t.histIdx + 1), cleanUrl];
        return {
          ...t,
          url: cleanUrl,
          title: nextTitle,
          history: nextHistory,
          histIdx: nextHistory.length - 1,
        };
      })
    );
    setUrlInput(cleanUrl);

    if (missionIdx === 0 && cleanUrl.includes('saber64')) {
      setFeedback('✅ Site saber64.com aberto pela Barra de Endereço!');
      advanceMission('mod-browser', 1, BROWSER_MISSIONS.length);
    }
  };

  const handleOpenNewTab = () => {
    soundEngine.playClick();
    const newId = `t-${Date.now()}`;
    const newTab = {
      id: newId,
      title: `Aba ${tabs.length + 1}`,
      url: 'nova-aba',
      history: ['nova-aba'],
      histIdx: 0,
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newId);
    setUrlInput('');
    if (missionIdx === 1) {
      setOpenedSecondTab(true);
      setFeedback('🆕 Nova Aba aberta! Agora clique na Aba 1 lá em cima para alternar entre abas!');
    }
  };

  const handleSelectTab = (tab) => {
    soundEngine.playClick();
    setActiveTabId(tab.id);
    setUrlInput(tab.url === 'nova-aba' ? '' : tab.url);
    if (missionIdx === 1 && openedSecondTab && tab.id === 't1') {
      setFeedback('✅ Muito bem! Você abriu uma nova aba e alternou de volta para a Aba 1!');
      advanceMission('mod-browser', 2, BROWSER_MISSIONS.length);
    }
  };

  const handleCloseTab = (e, tabId) => {
    e.stopPropagation();
    if (tabs.length <= 1) return;
    soundEngine.playClick();
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (activeTabId === tabId) {
      const next = remaining[0];
      setActiveTabId(next.id);
      setUrlInput(next.url === 'nova-aba' ? '' : next.url);
    }
    if (missionIdx === 2 && tabId !== 't1') {
      setFeedback('✅ Aba 2 fechada sem fechar o navegador inteiro!');
      advanceMission('mod-browser', 3, BROWSER_MISSIONS.length);
    }
  };

  const handleClickInternalLink = () => {
    navigateActiveTab('saber64.com/jogos', 'Jogos Educativos');
    if (missionIdx === 3) {
      setVisitedSubpage(true);
      setFeedback('🎮 Entrou em Jogos Educativos! Agora clique no botão Voltar (←) lá em cima!');
    }
  };

  const handleBrowserBack = () => {
    if (activeTab.histIdx <= 0) return;
    soundEngine.playClick();
    const targetIdx = activeTab.histIdx - 1;
    const prevUrl = activeTab.history[targetIdx];
    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? {
              ...t,
              url: prevUrl,
              title: prevUrl.includes('saber64') ? 'Saber64 Portal' : 'Nova Aba',
              histIdx: targetIdx,
            }
          : t
      )
    );
    setUrlInput(prevUrl === 'nova-aba' ? '' : prevUrl);

    if (missionIdx === 3 && visitedSubpage) {
      setFeedback('✅ Voltou para a página anterior usando o botão ←!');
      advanceMission('mod-browser', 4, BROWSER_MISSIONS.length);
    }
  };

  const handleBrowserReload = () => {
    soundEngine.playClick();
    if (pageFrozen) {
      setPageFrozen(false);
      if (missionIdx === 4) {
        setFeedback('✅ Página recarregada com sucesso pelo botão ↻!');
        advanceMission('mod-browser', 5, BROWSER_MISSIONS.length);
      }
    } else {
      setFeedback('↻ Página atualizada!');
    }
  };

  const handleToggleBookmark = () => {
    soundEngine.playClick();
    const url = activeTab.url === 'nova-aba' ? 'saber64.com' : activeTab.url;
    const exists = bookmarkedUrls.includes(url);
    const nextList = exists
      ? bookmarkedUrls.filter((u) => u !== url)
      : [...bookmarkedUrls, url];
    setBookmarkedUrls(nextList);

    if (!exists) {
      setFeedback(`⭐ "${url}" salvo nos Favoritos! ${searchSubmitted ? '' : 'Agora faça uma busca na página!'}`);
      if (missionIdx === 5 && searchSubmitted) {
        advanceMission('mod-browser', 6, BROWSER_MISSIONS.length);
      }
    }
  };

  const handleSimulatedSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    soundEngine.playClick();
    setSearchSubmitted(q);
    if (missionIdx === 5 && bookmarkedUrls.length > 0) {
      setFeedback(`🔍 Busca por "${q}" feita e site salvo nos Favoritos!`);
      advanceMission('mod-browser', 6, BROWSER_MISSIONS.length);
    } else if (missionIdx === 5) {
      setFeedback(`🔍 Busca por "${q}" pronta! Falta só clicar na estrela ⭐ lá em cima para salvar nos Favoritos!`);
    }
  };

  // =========================================================================
  // TELA 1: HUB + MANUAL TERMINAL ESCURO
  // =========================================================================
  if (mode === 'hub') {
    return (
      <section className="max-w-6xl mx-auto px-3 sm:px-5 pb-10 space-y-4">
        <div className="panel-n64 bg-gradient-to-r from-[#0C1530] via-[#0F4C81] to-[#0C1530] text-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#FFD700] border-3 border-[#0C1530] flex items-center justify-center shadow-[0_3px_0_#0C1530] shrink-0">
                <Monitor className="w-8 h-8 text-[#0C1530]" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFD700] text-[#0C1530] text-[10px] font-black mb-1">
                  <Sparkles className="w-3 h-3" />
                  SIMULADOR PRÁTICO DE WINDOWS E INTERNET
                </div>
                <h1 className="font-arcade text-xl sm:text-2xl text-[#FFD700] text-n64-sm-shadow leading-tight">
                  MESTRE DO PC 64 (WINDOWS &amp; WEB)
                </h1>
                <p className="text-xs sm:text-sm text-sky-100 font-bold mt-0.5">
                  Pratique janelas, pastas, Lixeira, abas, barra de endereço e favoritos com segurança!
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1.5 rounded-xl bg-white/10 border-2 border-white/25 flex items-center gap-2">
                <PowerStar size={18} filled={totalStarsEarned > 0} />
                <span className="font-arcade text-sm text-[#FFD700]">
                  {totalStarsEarned}/6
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

        {/* Manual Terminal Escuro */}
        <div className="terminal-tips-box p-4">
          <div className="flex items-center gap-2 mb-3">
            <Globe className="w-5 h-5 text-[#38BDF8]" />
            <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
              MANUAL DO MESTRE DO PC — COMANDOS DO WINDOWS E DO NAVEGADOR
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {OS_BROWSER_MANUAL.map((tip) => (
              <div key={tip.id} className="terminal-tip-item p-3">
                <div className="text-xl leading-none mb-1.5">{tip.emoji}</div>
                <h3 className="font-extrabold text-xs sm:text-sm text-[#38BDF8]">
                  {tip.title}
                </h3>
                <p className="text-xs font-semibold text-slate-300 mt-1 leading-relaxed">
                  {tip.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 2 Módulos Práticos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {OS_MODULES.map((mod) => {
            const saved = sistemaProgress[mod.id] || {};
            const stars = saved.stars || 0;
            return (
              <div
                key={mod.id}
                className="panel-n64 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`bg-gradient-to-r ${mod.color} text-white p-4 border-b-4 border-[#0C1530]`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0C1530]/40 border border-white/30 text-[10px] font-black">
                        {mod.badge}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2].map((i) => (
                          <PowerStar key={i} size={18} filled={i < stars} />
                        ))}
                      </div>
                    </div>
                    <h3 className="font-arcade text-base sm:text-lg text-n64-sm-shadow">
                      {mod.title}
                    </h3>
                  </div>

                  <div className="p-4 space-y-2">
                    <p className="text-xs sm:text-sm font-bold text-slate-700 leading-relaxed">
                      {mod.subtitle}
                    </p>
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-xs font-black">
                      ⭐ +{mod.xpBase} XP base
                    </span>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() =>
                      mod.id === 'mod-windows' ? startWindowsModule() : startBrowserModule()
                    }
                    className="btn-n64 btn-n64-yellow w-full py-2.5 text-sm font-arcade justify-center"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    PRATICAR MÓDULO {mod.number}!
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // =========================================================================
  // TELA DE RESULTADO
  // =========================================================================
  if (mode === 'result' && resultSummary) {
    const otherModId =
      resultSummary.moduleId === 'mod-windows' ? 'mod-browser' : 'mod-windows';
    return (
      <section className="max-w-3xl mx-auto px-3 sm:px-5 pb-10">
        <ConfettiBurst active />
        <div className="panel-n64 bg-white overflow-hidden text-center">
          <div className="p-6 bg-gradient-to-r from-[#00A859] via-[#059669] to-[#0038A8] text-white border-b-4 border-[#0C1530]">
            <h2 className="font-arcade text-2xl sm:text-3xl text-[#FFD700] text-n64-sm-shadow">
              MÓDULO CONCLUÍDO! 🏆
            </h2>
            <p className="text-sm font-bold mt-1">{resultSummary.title}</p>
            <div className="flex justify-center gap-2 mt-3">
              {[0, 1, 2].map((i) => (
                <PowerStar key={i} size={38} filled={i < resultSummary.stars} />
              ))}
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#FEF3C7] border-3 border-[#0C1530] font-arcade text-lg text-[#D97706]">
              <GoldCoin size={24} />
              <span>+{resultSummary.xpEarned} XP SALVOS!</span>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  otherModId === 'mod-browser' ? startBrowserModule() : startWindowsModule()
                }
                className="btn-n64 btn-n64-green px-5 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <span>
                  {otherModId === 'mod-browser'
                    ? 'IR PARA MÓDULO 2 (NAVEGADOR)'
                    : 'IR PARA MÓDULO 1 (WINDOWS)'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  setMode('hub');
                }}
                className="btn-n64 btn-n64-white px-5 py-2.5 text-xs sm:text-sm font-arcade"
              >
                <ArrowLeft className="w-4 h-4" />
                VOLTAR AO PAINEL
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // MÓDULO 1: SIMULADOR DE ÁREA DE TRABALHO (WINDOWS)
  // =========================================================================
  if (mode === 'windows') {
    const curMission = WINDOWS_MISSIONS[missionIdx] || WINDOWS_MISSIONS[0];

    return (
      <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-10 space-y-3">
        {/* Painel de missão */}
        <div className="terminal-tips-box p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTab();
                  setMode('hub');
                }}
                className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                SAIR
              </button>
              <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white font-arcade text-[10px]">
                MISSÃO {missionIdx + 1} / {WINDOWS_MISSIONS.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowHint((v) => !v);
              }}
              className="btn-n64 btn-n64-yellow px-2.5 py-1 text-[11px] font-arcade"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              DICA
            </button>
          </div>

          <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
            {curMission.title}
          </h2>
          <p className="text-xs sm:text-sm font-bold text-slate-200">
            {curMission.instruction}
          </p>

          {showHint && (
            <div className="rounded-xl bg-[#1E293B] border border-[#FFD700]/60 px-3 py-2 text-xs font-bold text-[#FDE047]">
              💡 {curMission.hint}
            </div>
          )}

          {feedback && (
            <div className="rounded-xl bg-[#064E3B] border border-[#22E584] px-3 py-1.5 text-xs font-extrabold text-[#86EFAC] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </div>

        {/* Tela Simulada do Windows */}
        <div className="panel-n64 overflow-hidden bg-[#0F172A] flex flex-col">
          {/* Barra superior auxiliar do simulador */}
          <div className="bg-[#1E293B] text-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0C1530]">
            <span className="font-arcade text-xs text-sky-200">
              🖥️ ÁREA DE TRABALHO SIMULADA (WINDOWS 64)
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCreatingFolder(true);
              }}
              className="btn-n64 btn-n64-yellow px-3 py-1 text-[11px] font-arcade"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>+ NOVA PASTA</span>
            </button>
          </div>

          {/* Área de Trabalho (Papel de parede + ícones + janelas) */}
          <div className="relative min-h-[370px] bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#0284C7] p-4 select-none">
            {/* Modal inline para criar pasta */}
            {creatingFolder && (
              <form
                onSubmit={handleCreateFolder}
                className="mb-3 max-w-sm rounded-2xl bg-white border-3 border-[#0C1530] p-3 shadow-lg flex items-center gap-2 relative z-30"
              >
                <span className="text-xl">📁</span>
                <input
                  type="text"
                  value={folderNameInput}
                  onChange={(e) => setFolderNameInput(e.target.value)}
                  placeholder="Digite o nome (ex: Escola)"
                  autoFocus
                  className="flex-1 px-2.5 py-1.5 rounded-lg border-2 border-slate-300 text-xs font-bold text-[#0C1530]"
                />
                <button type="submit" className="btn-n64 btn-n64-green px-3 py-1.5 text-xs font-arcade">
                  CRIAR
                </button>
              </form>
            )}

            {/* Ícones na Área de Trabalho */}
            <div className="flex flex-wrap items-start gap-3">
              {/* Bloco de Notas */}
              <button
                type="button"
                onClick={() => setFeedback('👆 Dê 2 cliques rápidos (clique duplo) no Bloco de Notas para abrir!')}
                onDoubleClick={handleDoubleClickNotepad}
                className="w-28 p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border-2 border-white/30 text-white text-center cursor-pointer transition-all"
              >
                <div className="text-3xl leading-none">📝</div>
                <div className="text-xs font-extrabold mt-1 leading-tight">Bloco de Notas</div>
                <div className="text-[9px] text-sky-100 opacity-85">(2x cliques)</div>
              </button>

              {/* Lixeira */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.getData('text/plain') === 'photo') {
                    handleSendPhotoToTrash();
                  }
                }}
                onDoubleClick={() => {
                  soundEngine.playClick();
                  setTrashOpen(true);
                }}
                onClick={() => setFeedback('🗑️ Dê clique duplo na Lixeira para abrir!')}
                className="w-28 p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border-2 border-white/30 text-white text-center cursor-pointer transition-all relative"
              >
                <div className="text-3xl leading-none">🗑️</div>
                <div className="text-xs font-extrabold mt-1 leading-tight">Lixeira</div>
                <div className="text-[9px] text-[#FFD700] font-black">
                  {photoInTrash ? '1 item dentro' : 'Vazia'}
                </div>
              </div>

              {/* Arquivo sem_nome.txt / tarefa.txt */}
              {!docFileMoved && (
                <div
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', 'doc')}
                  className="w-40 p-2.5 rounded-2xl bg-white/95 border-2 border-[#0C1530] text-[#0C1530] text-center space-y-1.5 shadow-md cursor-grab"
                >
                  <div className="text-2xl leading-none">📄</div>
                  {renamingDoc ? (
                    <form onSubmit={handleSaveRenameDoc} className="space-y-1">
                      <input
                        type="text"
                        value={renameInput}
                        onChange={(e) => setRenameInput(e.target.value)}
                        placeholder="tarefa.txt"
                        autoFocus
                        className="w-full px-1.5 py-1 rounded border border-[#0C1530] text-xs font-bold"
                      />
                      <button type="submit" className="btn-n64 btn-n64-green w-full py-1 text-[10px] font-arcade">
                        SALVAR NOME
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="text-xs font-extrabold break-all">{docFileName}</div>
                      <div className="flex flex-wrap justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setRenamingDoc(true);
                            setRenameInput(docFileName);
                          }}
                          className="px-2 py-0.5 rounded bg-[#EFF6FF] border border-[#2563EB] text-[#1E3A8A] text-[10px] font-black cursor-pointer"
                        >
                          Renomear
                        </button>
                        {folders.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleMoveDocToFolder(folders[0].id)}
                            className="px-2 py-0.5 rounded bg-[#DCFCE7] border border-[#16A34A] text-[#065F46] text-[10px] font-black cursor-pointer"
                          >
                            Mover p/ {folders[0].name}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Arquivo foto_antiga.jpg */}
              {!photoInTrash && (
                <div
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', 'photo')}
                  className="w-36 p-2.5 rounded-2xl bg-white/95 border-2 border-[#0C1530] text-[#0C1530] text-center space-y-1.5 shadow-md cursor-grab"
                >
                  <div className="text-2xl leading-none">🖼️</div>
                  <div className="text-xs font-extrabold break-all">foto_antiga.jpg</div>
                  <button
                    type="button"
                    onClick={handleSendPhotoToTrash}
                    className="px-2 py-0.5 rounded bg-[#FEE2E2] border border-[#E60012] text-[#991B1B] text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Enviar p/ Lixeira
                  </button>
                </div>
              )}

              {/* Pastas criadas pelo aluno */}
              {folders.map((fld) => (
                <div
                  key={fld.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.getData('text/plain') === 'doc') {
                      handleMoveDocToFolder(fld.id);
                    }
                  }}
                  className="w-32 p-2.5 rounded-2xl bg-[#FEF3C7] border-3 border-[#0C1530] text-[#0C1530] text-center shadow-md"
                >
                  <div className="text-3xl leading-none">📁</div>
                  <div className="text-xs font-extrabold mt-1 truncate">{fld.name}</div>
                  <div className="text-[10px] font-bold text-[#92400E]">
                    {fld.files.length} arquivo(s)
                  </div>
                </div>
              ))}
            </div>

            {/* JANELA DO BLOCO DE NOTAS */}
            {(notepadState === 'open' || notepadState === 'maximized') && (
              <div
                className={`bg-white border-4 border-[#0C1530] rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all z-20 ${
                  notepadState === 'maximized'
                    ? 'absolute inset-2'
                    : 'absolute top-8 left-6 right-6 sm:left-24 sm:right-24'
                }`}
              >
                <div className="bg-[#0038A8] text-white px-3 py-2 flex items-center justify-between border-b-2 border-[#0C1530]">
                  <span className="font-arcade text-xs">📝 Bloco de Notas — Saber64</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleMinimizeNotepad}
                      className="w-7 h-7 rounded-lg bg-[#FFD700] text-[#0C1530] border-2 border-[#0C1530] flex items-center justify-center cursor-pointer"
                      title="Minimizar (—)"
                    >
                      <Minus className="w-4 h-4 stroke-[3]" />
                    </button>
                    <button
                      type="button"
                      onClick={handleMaximizeNotepad}
                      className="w-7 h-7 rounded-lg bg-[#22E584] text-[#0C1530] border-2 border-[#0C1530] flex items-center justify-center cursor-pointer"
                      title="Maximizar (□)"
                    >
                      <Square className="w-3.5 h-3.5 stroke-[3]" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseNotepad}
                      className="w-7 h-7 rounded-lg bg-[#E60012] text-white border-2 border-[#0C1530] flex items-center justify-center cursor-pointer"
                      title="Fechar (✕)"
                    >
                      <X className="w-4 h-4 stroke-[3]" />
                    </button>
                  </div>
                </div>
                <div className="p-4 flex-1 bg-slate-50 text-sm font-bold text-slate-700 min-h-[140px]">
                  Olá! Esta é uma janela real simulada. Experimente Maximizar (□), Minimizar (—) e Fechar (✕)!
                </div>
              </div>
            )}

            {/* JANELA DA LIXEIRA */}
            {trashOpen && (
              <div className="absolute top-10 left-6 right-6 sm:left-28 sm:right-28 bg-white border-4 border-[#0C1530] rounded-2xl shadow-2xl overflow-hidden z-30">
                <div className="bg-[#334155] text-white px-3 py-2 flex items-center justify-between border-b-2 border-[#0C1530]">
                  <span className="font-arcade text-xs">🗑️ Lixeira</span>
                  <button
                    type="button"
                    onClick={() => setTrashOpen(false)}
                    className="w-7 h-7 rounded-lg bg-[#E60012] text-white border-2 border-[#0C1530] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 bg-slate-50 min-h-[120px] flex items-center justify-center">
                  {photoInTrash ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 w-full p-3 rounded-xl bg-white border-2 border-slate-300">
                      <span className="font-extrabold text-sm text-[#0C1530]">
                        🖼️ foto_antiga.jpg
                      </span>
                      <button
                        type="button"
                        onClick={handleRestorePhoto}
                        className="btn-n64 btn-n64-green px-3.5 py-1.5 text-xs font-arcade"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>♻️ RESTAURAR</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-500">
                      A Lixeira está vazia!
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Barra de Tarefas inferior */}
          <div className="bg-[#0C1530] text-white px-3 py-2 flex items-center justify-between gap-2 border-t-2 border-white/20">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#2563EB] font-arcade text-[10px]">
                ⊞ INICIAR
              </span>
              {notepadState !== 'closed' && (
                <button
                  type="button"
                  onClick={handleRestoreFromTaskbar}
                  className={`px-3 py-1 rounded-lg border-2 font-arcade text-[10px] cursor-pointer ${
                    notepadState === 'minimized'
                      ? 'bg-[#FFD700] text-[#0C1530] border-white animate-pulse keep-dark-ink'
                      : 'bg-white/15 text-white border-white/30'
                  }`}
                >
                  📝 Bloco de Notas {notepadState === 'minimized' ? '(Clique p/ Restaurar)' : ''}
                </button>
              )}
            </div>
            <span className="font-mono text-xs text-sky-200">14:00 • PT-BR</span>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // MÓDULO 2: SIMULADOR DE NAVEGADOR 64 (INTERNET BÁSICA)
  // =========================================================================
  const curBrowserMission = BROWSER_MISSIONS[missionIdx] || BROWSER_MISSIONS[0];
  const isCurrentBookmarked = bookmarkedUrls.includes(
    activeTab.url === 'nova-aba' ? 'saber64.com' : activeTab.url
  );

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-5 pb-10 space-y-3">
      {/* Painel de missão */}
      <div className="terminal-tips-box p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTab();
                setMode('hub');
              }}
              className="btn-n64 btn-n64-white px-2.5 py-1 text-[11px] font-arcade"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              SAIR
            </button>
            <span className="px-2.5 py-0.5 rounded-full bg-[#00A859] text-white font-arcade text-[10px]">
              MISSÃO {missionIdx + 1} / {BROWSER_MISSIONS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowHint((v) => !v);
            }}
            className="btn-n64 btn-n64-yellow px-2.5 py-1 text-[11px] font-arcade"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            DICA
          </button>
        </div>

        <h2 className="font-arcade text-sm sm:text-base text-[#FFD700]">
          {curBrowserMission.title}
        </h2>
        <p className="text-xs sm:text-sm font-bold text-slate-200">
          {curBrowserMission.instruction}
        </p>

        {showHint && (
          <div className="rounded-xl bg-[#1E293B] border border-[#FFD700]/60 px-3 py-2 text-xs font-bold text-[#FDE047]">
            💡 {curBrowserMission.hint}
          </div>
        )}

        {feedback && (
          <div className="rounded-xl bg-[#064E3B] border border-[#22E584] px-3 py-1.5 text-xs font-extrabold text-[#86EFAC] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Janela do Navegador 64 Simulado */}
      <div className="panel-n64 bg-white overflow-hidden">
        {/* Faixa de Abas */}
        <div className="bg-[#0F172A] px-2.5 pt-2 flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab, idx) => {
            const active = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => handleSelectTab(tab)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-t-xl text-xs font-extrabold cursor-pointer transition-colors shrink-0 ${
                  active
                    ? 'bg-white text-[#0C1530]'
                    : 'bg-[#1E293B] text-slate-300 hover:bg-[#334155]'
                }`}
              >
                <span>
                  🌐 Aba {idx + 1}: {tab.title}
                </span>
                {tabs.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(e, tab.id)}
                    className="w-5 h-5 rounded-full hover:bg-[#E60012] hover:text-white flex items-center justify-center cursor-pointer"
                    title="Fechar esta aba"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleOpenNewTab}
            className="w-8 h-8 rounded-lg bg-[#FFD700] text-[#0C1530] border-2 border-[#0C1530] flex items-center justify-center font-black hover:scale-105 cursor-pointer shrink-0 mb-1 keep-dark-ink"
            title="Abrir Nova Aba (+)"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

        {/* Barra de Navegação (Voltar, Recarregar, Endereço, Favoritos) */}
        <div className="bg-slate-100 px-3 py-2 border-b-2 border-slate-200 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={activeTab.histIdx <= 0}
            onClick={handleBrowserBack}
            className="btn-n64 btn-n64-white p-2"
            title="Voltar (←)"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleBrowserReload}
            className={`btn-n64 p-2 ${pageFrozen ? 'btn-n64-yellow animate-pulse' : 'btn-n64-white'}`}
            title="Recarregar página (↻)"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigateActiveTab(urlInput);
            }}
            className="flex-1 min-w-[180px] flex items-center gap-1.5"
          >
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Digite o site aqui (ex: saber64.com) e aperte Enter"
              className="w-full px-3 py-1.5 rounded-xl border-2 border-[#0C1530] bg-white font-mono text-xs sm:text-sm font-bold"
            />
            <button
              type="submit"
              className="btn-n64 btn-n64-blue px-3 py-1.5 text-xs font-arcade"
            >
              IR
            </button>
          </form>

          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`btn-n64 p-2 ${
              isCurrentBookmarked ? 'btn-n64-yellow' : 'btn-n64-white'
            }`}
            title="Salvar nos Favoritos (⭐)"
          >
            <Star
              className={`w-4 h-4 ${
                isCurrentBookmarked ? 'fill-[#0C1530] text-[#0C1530]' : ''
              }`}
            />
          </button>
        </div>

        {/* Barra de Favoritos */}
        {bookmarkedUrls.length > 0 && (
          <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex items-center gap-2 text-xs font-bold">
            <span className="text-slate-500">⭐ Favoritos:</span>
            {bookmarkedUrls.map((u) => (
              <span
                key={u}
                className="px-2 py-0.5 rounded-full bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-[11px] font-extrabold"
              >
                ⭐ {u}
              </span>
            ))}
          </div>
        )}

        {/* Corpo da Página Simulada */}
        <div className="p-5 min-h-[270px] bg-white">
          {pageFrozen ? (
            <div className="py-12 text-center space-y-3">
              <div className="text-5xl animate-spin inline-block">⏳</div>
              <div className="font-arcade text-base text-[#E60012]">
                OPS! A PÁGINA TRAVOU NO CARREGAMENTO!
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-600">
                Clique no botão <strong>Recarregar (↻)</strong> lá em cima para destravar a página!
              </p>
            </div>
          ) : activeTab.url === 'saber64.com/jogos' ? (
            <div className="space-y-3 text-center py-6">
              <div className="text-5xl">🎮</div>
              <h3 className="font-arcade text-xl text-[#0038A8]">
                PÁGINA DE JOGOS EDUCATIVOS 64
              </h3>
              <p className="text-sm font-bold text-slate-600">
                Você navegou para um link interno! Agora use o botão <strong>Voltar (←)</strong> na barra superior.
              </p>
            </div>
          ) : activeTab.url.includes('saber64') || missionIdx >= 3 ? (
            <div className="space-y-4">
              <div className="text-center space-y-1">
                <div className="font-arcade text-xl sm:text-2xl text-[#0038A8]">
                  🌐 PORTAL SABER64.COM
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-600">
                  Bem-vindo ao navegador seguro de treino!
                </p>
              </div>

              {/* Barra de busca simulada */}
              <form
                onSubmit={handleSimulatedSearch}
                className="max-w-md mx-auto flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Pesquisar tema escolar (ex: planetas)..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-300 text-xs sm:text-sm font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-n64 btn-n64-green px-3.5 py-2 text-xs font-arcade"
                >
                  BUSCAR
                </button>
              </form>

              {searchSubmitted && (
                <div className="max-w-md mx-auto rounded-xl bg-[#DCFCE7] border-2 border-[#00A859] p-3 text-xs font-extrabold text-[#065F46]">
                  🔍 Resultados simulados encontrados para: “{searchSubmitted}” ✅
                </div>
              )}

              {/* Links internos simulados */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto pt-1">
                <button
                  type="button"
                  onClick={handleClickInternalLink}
                  className="btn-n64 btn-n64-blue p-3 text-xs sm:text-sm font-arcade justify-center"
                >
                  🎮 JOGOS EDUCATIVOS →
                </button>
                <button
                  type="button"
                  onClick={() => navigateActiveTab('saber64.com/biblioteca', 'Biblioteca 64')}
                  className="btn-n64 btn-n64-white p-3 text-xs sm:text-sm font-arcade justify-center"
                >
                  📚 BIBLIOTECA DIGITAL
                </button>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center space-y-2">
              <div className="text-4xl">🌐</div>
              <div className="font-arcade text-base text-[#0C1530]">
                NOVA ABA — NAVEGADOR 64
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-500">
                Digite um endereço na barra superior (ex: <strong>saber64.com</strong>) e aperte Enter!
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
