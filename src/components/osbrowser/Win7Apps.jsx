import React, { useState } from 'react';
import {
  FolderPlus,
  Pencil,
  Trash2,
  RotateCcw,
  Copy,
  FolderInput,
  ArrowLeft,
  RotateCw,
  Plus,
  Star,
  Download,
  Search,
  Check,
  X,
} from 'lucide-react';
import { SIMULATED_SITES, WIN7_WALLPAPERS } from '../../data/osBrowserMissions';
import { soundEngine } from '../../utils/soundEngine';

const FOLDER_META = [
  { id: 'desktop', label: 'Área de Trabalho', emoji: '🖥️' },
  { id: 'documents', label: 'Documentos', emoji: '📄' },
  { id: 'images', label: 'Imagens', emoji: '🖼️' },
  { id: 'downloads', label: 'Downloads', emoji: '⬇️' },
  { id: 'trash', label: 'Lixeira', emoji: '🗑️' },
];

function getItemEmoji(item) {
  if (item.type === 'folder') return '📁';
  if (item.ext === 'jpg' || item.ext === 'png') return '🖼️';
  if (item.ext === 'pdf') return '📕';
  if (item.ext === 'exe') return '⚠️';
  return '📝';
}

// =========================================================================
// 1. EXPLORADOR DE ARQUIVOS (WINDOWS 7)
// =========================================================================
export function ExplorerApp({
  files,
  initialFolder = 'desktop',
  onCreateFolder,
  onRenameItem,
  onMoveItem,
  onCopyItem,
  onTrashItem,
  onRestoreItem,
  onOpenFileInNotepad,
}) {
  const [activeFolder, setActiveFolder] = useState(initialFolder);
  const [selectedId, setSelectedId] = useState(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameText, setRenameText] = useState('');
  const [movingMode, setMovingMode] = useState(null); // null | 'move' | 'copy'

  const itemsInFolder = files.filter((f) => f.folder === activeFolder);
  const selectedItem = itemsInFolder.find((f) => f.id === selectedId) || null;
  const activeMeta = FOLDER_META.find((f) => f.id === activeFolder) || FOLDER_META[0];

  const handleConfirmNewFolder = (e) => {
    e.preventDefault();
    const clean = newFolderName.trim();
    if (!clean) return;
    onCreateFolder(clean, activeFolder);
    setNewFolderName('');
    setCreatingFolder(false);
  };

  const handleConfirmRename = (e) => {
    e.preventDefault();
    const clean = renameText.trim();
    if (!clean || !renamingId) return;
    onRenameItem(renamingId, clean);
    setRenamingId(null);
    setRenameText('');
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#0C1530] keep-dark-ink text-xs select-none">
      {/* Barra de caminho e ações */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 bg-gradient-to-b from-[#F1F5F9] to-[#E2E8F0] border-b border-slate-300">
        <div className="flex items-center gap-1 font-extrabold text-slate-700">
          <span>{activeMeta.emoji}</span>
          <span>Computador</span>
          <span className="text-slate-400">▸</span>
          <span className="text-[#0038A8]">{activeMeta.label}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {activeFolder !== 'trash' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCreatingFolder(true);
                  setNewFolderName('');
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-sky-50 border border-slate-300 font-bold text-[11px] cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Nova Pasta</span>
              </button>

              {selectedItem && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setRenamingId(selectedItem.id);
                      setRenameText(selectedItem.name);
                      setMovingMode(null);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-sky-50 border border-slate-300 font-bold text-[11px] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Renomear</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setMovingMode(movingMode === 'move' ? null : 'move');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-sky-50 border border-slate-300 font-bold text-[11px] cursor-pointer"
                  >
                    <FolderInput className="w-3.5 h-3.5 text-[#00A859]" />
                    <span>Mover para</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setMovingMode(movingMode === 'copy' ? null : 'copy');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-sky-50 border border-slate-300 font-bold text-[11px] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>Copiar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onTrashItem(selectedItem.id);
                      setSelectedId(null);
                      setMovingMode(null);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FEE2E2] hover:bg-[#FECACA] border border-[#EF4444] text-[#991B1B] font-bold text-[11px] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir</span>
                  </button>
                </>
              )}
            </>
          ) : (
            selectedItem && (
              <button
                type="button"
                onClick={() => {
                  onRestoreItem(selectedItem.id);
                  setSelectedId(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#DCFCE7] hover:bg-[#BBF7D0] border border-[#16A34A] text-[#065F46] font-extrabold text-[11px] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Arquivo</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Painel auxiliar de Mover / Copiar */}
      {movingMode && selectedItem && (
        <div className="px-3 py-1.5 bg-[#EFF6FF] border-b border-[#93C5FD] flex flex-wrap items-center gap-1.5">
          <span className="font-extrabold text-[#1E3A8A]">
            {movingMode === 'move' ? 'Mover' : 'Copiar'} &quot;{selectedItem.name}&quot; para:
          </span>
          {FOLDER_META.filter((f) => f.id !== 'trash' && f.id !== activeFolder).map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => {
                if (movingMode === 'move') {
                  onMoveItem(selectedItem.id, dest.id);
                  setSelectedId(null);
                } else {
                  onCopyItem(selectedItem.id, dest.id);
                }
                setMovingMode(null);
              }}
              className="px-2 py-0.5 rounded bg-white hover:bg-[#DBEAFE] border border-[#3B82F6] text-[#1E3A8A] font-extrabold cursor-pointer"
            >
              {dest.emoji} {dest.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMovingMode(null)}
            className="ml-auto text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Formulário inline de Nova Pasta */}
      {creatingFolder && (
        <form
          onSubmit={handleConfirmNewFolder}
          className="px-3 py-1.5 bg-[#FEF3C7] border-b border-[#F59E0B] flex items-center gap-2"
        >
          <span className="font-extrabold text-[#92400E]">📁 Nome da nova pasta:</span>
          <input
            type="text"
            autoFocus
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="Ex: Escola"
            className="px-2 py-0.5 rounded border border-[#D97706] bg-white text-[#0C1530] font-bold flex-1 max-w-[180px]"
          />
          <button
            type="submit"
            className="px-2 py-0.5 rounded bg-[#00A859] text-white font-extrabold cursor-pointer"
          >
            Criar
          </button>
          <button
            type="button"
            onClick={() => setCreatingFolder(false)}
            className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-bold cursor-pointer"
          >
            Cancelar
          </button>
        </form>
      )}

      {/* Formulário inline de Renomear */}
      {renamingId && (
        <form
          onSubmit={handleConfirmRename}
          className="px-3 py-1.5 bg-[#DBEAFE] border-b border-[#3B82F6] flex items-center gap-2"
        >
          <span className="font-extrabold text-[#1E3A8A]">✏️ Novo nome:</span>
          <input
            type="text"
            autoFocus
            value={renameText}
            onChange={(e) => setRenameText(e.target.value)}
            className="px-2 py-0.5 rounded border border-[#2563EB] bg-white text-[#0C1530] font-bold flex-1 max-w-[180px]"
          />
          <button
            type="submit"
            className="px-2 py-0.5 rounded bg-[#2563EB] text-white font-extrabold cursor-pointer"
          >
            Salvar
          </button>
          <button
            type="button"
            onClick={() => setRenamingId(null)}
            className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-bold cursor-pointer"
          >
            Cancelar
          </button>
        </form>
      )}

      {/* Corpo: Sidebar esquerda + Grade de arquivos */}
      <div className="flex flex-1 min-h-0">
        <aside className="w-32 sm:w-36 bg-[#F8FAFC] border-r border-slate-200 p-1.5 space-y-1 shrink-0 overflow-y-auto">
          {FOLDER_META.map((folder) => {
            const count = files.filter((f) => f.folder === folder.id).length;
            const isAct = activeFolder === folder.id;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveFolder(folder.id);
                  setSelectedId(null);
                  setMovingMode(null);
                  setCreatingFolder(false);
                }}
                className={`w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg text-left font-bold transition-colors cursor-pointer ${
                  isAct
                    ? 'bg-[#DBEAFE] text-[#1E3A8A] border border-[#93C5FD]'
                    : 'hover:bg-slate-200/70 text-slate-700'
                }`}
              >
                <span className="truncate">
                  {folder.emoji} {folder.label}
                </span>
                <span className="text-[10px] font-black opacity-70">{count}</span>
              </button>
            );
          })}
        </aside>

        <div className="flex-1 p-2.5 overflow-y-auto">
          {itemsInFolder.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 font-bold text-center py-6">
              <span className="text-3xl mb-1">{activeMeta.emoji}</span>
              <span>Esta pasta está vazia.</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {itemsInFolder.map((item) => {
                const isSel = selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedId(item.id);
                    }}
                    onDoubleClick={() => {
                      if (item.ext === 'txt' && activeFolder !== 'trash') {
                        onOpenFileInNotepad?.(item);
                      }
                    }}
                    className={`p-2 rounded-xl border text-center flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      isSel
                        ? 'bg-[#DBEAFE] border-[#2563EB] ring-2 ring-[#93C5FD]'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-sky-50'
                    }`}
                  >
                    <span className="text-2xl leading-none">{getItemEmoji(item)}</span>
                    <span className="font-bold text-[11px] text-[#0C1530] break-all line-clamp-2">
                      {item.name}
                    </span>
                    {item.downloaded && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#DCFCE7] text-[#065F46] font-black">
                        BAIXADO
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 2. BLOCO DE NOTAS (ARQUIVO -> SALVAR COMO...)
// =========================================================================
export function NotepadApp({ initialFile = null, onSaveAs }) {
  const [text, setText] = useState(
    initialFile?.content || 'Olá! Estou aprendendo Windows 7 no Saber64!'
  );
  const [fileName, setFileName] = useState(initialFile?.name || 'Sem título.txt');
  const [menuOpen, setMenuOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveName, setSaveName] = useState(
    initialFile?.name || 'resumo.txt'
  );
  const [saveFolder, setSaveFolder] = useState('documents');
  const [savedNotice, setSavedNotice] = useState('');

  const handleConfirmSave = (e) => {
    e.preventDefault();
    const clean = saveName.trim();
    if (!clean) return;
    const finalName = clean.includes('.') ? clean : `${clean}.txt`;
    setFileName(finalName);
    setSaveDialogOpen(false);
    setSavedNotice(`✅ Salvo como "${finalName}" em ${saveFolder === 'documents' ? 'Documentos' : 'Área de Trabalho'}!`);
    onSaveAs({ name: finalName, folder: saveFolder, content: text });
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#0C1530] keep-dark-ink text-xs relative">
      {/* Barra de menus clássica */}
      <div className="flex items-center justify-between px-2 py-1 bg-[#F1F5F9] border-b border-slate-300 relative">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMenuOpen((o) => !o);
            }}
            className="px-2.5 py-0.5 rounded hover:bg-[#DBEAFE] font-extrabold text-[#0C1530] cursor-pointer"
          >
            Arquivo ▾
          </button>
          <span className="text-[11px] font-bold text-slate-500 ml-1 truncate">
            {fileName}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setMenuOpen(false);
            setSaveDialogOpen(true);
          }}
          className="px-2 py-0.5 rounded bg-[#2563EB] text-white font-extrabold text-[11px] cursor-pointer hover:bg-[#1D4ED8]"
        >
          💾 Salvar Como...
        </button>

        {menuOpen && (
          <div className="absolute left-2 top-7 z-30 w-44 rounded-lg bg-white border-2 border-slate-300 shadow-lg py-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setText('');
                setFileName('Sem título.txt');
                setMenuOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[#DBEAFE] font-bold cursor-pointer"
            >
              📄 Novo documento
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMenuOpen(false);
                setSaveDialogOpen(true);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[#DBEAFE] font-extrabold text-[#0038A8] cursor-pointer"
            >
              💾 Salvar Como...
            </button>
          </div>
        )}
      </div>

      {savedNotice && (
        <div className="px-3 py-1 bg-[#DCFCE7] border-b border-[#16A34A] text-[#065F46] font-extrabold text-[11px]">
          {savedNotice}
        </div>
      )}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Digite seu texto aqui..."
        className="flex-1 w-full p-3 font-mono text-xs sm:text-sm text-[#0C1530] bg-white resize-none focus:outline-none"
      />

      {/* Diálogo Salvar Como */}
      {saveDialogOpen && (
        <div className="absolute inset-0 z-40 bg-[#0C1530]/45 flex items-center justify-center p-3">
          <form
            onSubmit={handleConfirmSave}
            className="w-full max-w-xs rounded-xl bg-white border-2 border-[#0C1530] shadow-xl p-3.5 space-y-2.5"
          >
            <div className="font-arcade text-xs text-[#0038A8]">
              💾 SALVAR COMO — WINDOWS 7
            </div>
            <div>
              <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                Nome do arquivo:
              </label>
              <input
                type="text"
                autoFocus
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border-2 border-slate-300 bg-white text-[#0C1530] font-bold text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                Salvar na pasta:
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSaveFolder('documents')}
                  className={`px-2 py-1.5 rounded-lg border-2 font-extrabold text-[11px] cursor-pointer ${
                    saveFolder === 'documents'
                      ? 'bg-[#DBEAFE] border-[#2563EB] text-[#1E3A8A]'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  📄 Documentos
                </button>
                <button
                  type="button"
                  onClick={() => setSaveFolder('desktop')}
                  className={`px-2 py-1.5 rounded-lg border-2 font-extrabold text-[11px] cursor-pointer ${
                    saveFolder === 'desktop'
                      ? 'bg-[#DBEAFE] border-[#2563EB] text-[#1E3A8A]'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  🖥️ Área Trabalho
                </button>
              </div>
            </div>
            <div className="flex items-center justify-end gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setSaveDialogOpen(false)}
                className="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded-lg bg-[#00A859] text-white font-extrabold cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 3. NAVEGADOR 64 (ABAS, ENDEREÇO, VOLTAR, RECARREGAR, FAVORITOS E DOWNLOAD)
// =========================================================================
export function BrowserApp({ onBrowserEvent, onDownloadFile }) {
  const [tabs, setTabs] = useState([
    { id: 't1', url: 'inicio', history: ['inicio'], histIdx: 0 },
  ]);
  const [activeTabId, setActiveTabId] = useState('t1');
  const [addressInput, setAddressInput] = useState('inicio');
  const [bookmarks, setBookmarks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [downloadToast, setDownloadToast] = useState('');
  const [hadSecondTab, setHadSecondTab] = useState(false);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const currentSite = SIMULATED_SITES[activeTab.url] || SIMULATED_SITES.inicio;
  const isBookmarked = bookmarks.includes(activeTab.url);

  const navigateTo = (rawUrl) => {
    const clean = rawUrl.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    const targetUrl = SIMULATED_SITES[clean] ? clean : 'saber64.com';
    soundEngine.playClick();
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTab.id) return t;
        const nextHist = [...t.history.slice(0, t.histIdx + 1), targetUrl];
        return { ...t, url: targetUrl, history: nextHist, histIdx: nextHist.length - 1 };
      })
    );
    setAddressInput(targetUrl);
    setSearchResults(null);
    onBrowserEvent?.({ type: 'visit', url: targetUrl });
  };

  const handleNewTab = () => {
    soundEngine.playClick();
    const id = `t-${Date.now()}`;
    setTabs((prev) => [...prev, { id, url: 'inicio', history: ['inicio'], histIdx: 0 }]);
    setActiveTabId(id);
    setAddressInput('inicio');
    setSearchResults(null);
    setHadSecondTab(true);
    onBrowserEvent?.({ type: 'new-tab' });
  };

  const handleSelectTab = (tab) => {
    soundEngine.playClick();
    setActiveTabId(tab.id);
    setAddressInput(tab.url);
    setSearchResults(null);
    if (hadSecondTab && tabs.length >= 2) {
      onBrowserEvent?.({ type: 'switch-tab' });
    }
  };

  const handleCloseTab = (e, id) => {
    e.stopPropagation();
    if (tabs.length <= 1) return;
    soundEngine.playClick();
    const remaining = tabs.filter((t) => t.id !== id);
    setTabs(remaining);
    if (activeTabId === id) {
      setActiveTabId(remaining[0].id);
      setAddressInput(remaining[0].url);
    }
  };

  const handleBack = () => {
    if (activeTab.histIdx <= 0) return;
    soundEngine.playClick();
    const prevIdx = activeTab.histIdx - 1;
    const prevUrl = activeTab.history[prevIdx];
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url: prevUrl, histIdx: prevIdx } : t))
    );
    setAddressInput(prevUrl);
  };

  const handleBookmark = () => {
    soundEngine.playClick();
    setBookmarks((prev) =>
      prev.includes(activeTab.url) ? prev.filter((u) => u !== activeTab.url) : [...prev, activeTab.url]
    );
    onBrowserEvent?.({ type: 'bookmark', url: activeTab.url });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    soundEngine.playClick();
    setSearchResults([
      { url: 'saber64.com', title: `Saber64 — Tudo sobre "${q}"`, desc: 'Portal seguro com apostila em PDF para baixar.' },
      { url: 'fotos64.com', title: `Galeria Fotos 64 — Imagens de "${q}"`, desc: 'Baixe o pôster oficial para sua pasta Imagens.' },
      { url: 'escola64.edu', title: `Portal da Escola — Atividades de "${q}"`, desc: 'Calendário e dicas de aula.' },
    ]);
    onBrowserEvent?.({ type: 'search', query: q });
  };

  const handleDownload = (dl) => {
    soundEngine.playCorrect(2);
    onDownloadFile?.(dl);
    setDownloadToast(`⬇️ "${dl.name}" salvo na pasta Downloads!`);
    setTimeout(() => setDownloadToast(''), 3500);
  };

  return (
    <div className="flex flex-col h-full bg-white text-[#0C1530] keep-dark-ink text-xs">
      {/* Abas */}
      <div className="flex items-center gap-1 px-2 pt-1.5 bg-[#CBD5E1] border-b border-slate-300 overflow-x-auto">
        {tabs.map((tab) => {
          const site = SIMULATED_SITES[tab.url] || SIMULATED_SITES.inicio;
          const isAct = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              onClick={() => handleSelectTab(tab)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-t-lg border border-b-0 text-[11px] font-bold cursor-pointer shrink-0 ${
                isAct ? 'bg-white border-slate-400 text-[#0C1530]' : 'bg-slate-200/80 border-slate-300 text-slate-600'
              }`}
            >
              <span>{site.emoji}</span>
              <span className="max-w-[90px] truncate">{site.title}</span>
              {tabs.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => handleCloseTab(e, tab.id)}
                  className="hover:text-[#E60012] cursor-pointer"
                  aria-label="Fechar aba"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
        <button
          type="button"
          onClick={handleNewTab}
          className="px-2 py-0.5 rounded-t-lg bg-slate-100 hover:bg-white border border-slate-300 font-black text-slate-700 cursor-pointer"
          title="Nova Aba"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Barra de Endereço */}
      <div className="flex items-center gap-1.5 px-2 py-1.5 bg-[#F1F5F9] border-b border-slate-300">
        <button
          type="button"
          onClick={handleBack}
          disabled={activeTab.histIdx <= 0}
          className="p-1 rounded hover:bg-slate-200 disabled:opacity-35 cursor-pointer"
          title="Voltar"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => soundEngine.playClick()}
          className="p-1 rounded hover:bg-slate-200 cursor-pointer"
          title="Recarregar"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigateTo(addressInput);
          }}
          className="flex-1 flex items-center gap-1"
        >
          <input
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            placeholder="Digite um site (ex: saber64.com ou fotos64.com)"
            className="w-full px-2.5 py-1 rounded-full border border-slate-300 bg-white text-[#0C1530] font-bold text-xs focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            className="px-2.5 py-1 rounded-full bg-[#2563EB] text-white font-extrabold text-[11px] cursor-pointer"
          >
            Ir
          </button>
        </form>

        <button
          type="button"
          onClick={handleBookmark}
          className={`p-1 rounded cursor-pointer ${
            isBookmarked ? 'text-[#F59E0B]' : 'text-slate-400 hover:text-[#F59E0B]'
          }`}
          title="Salvar nos Favoritos"
        >
          <Star className={`w-4 h-4 ${isBookmarked ? 'fill-[#F59E0B]' : ''}`} />
        </button>
      </div>

      {/* Barra de Favoritos */}
      {bookmarks.length > 0 && (
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFBEB] border-b border-[#FDE68A] text-[10px] font-extrabold overflow-x-auto">
          <span className="text-[#92400E]">⭐ Favoritos:</span>
          {bookmarks.map((url) => (
            <button
              key={url}
              type="button"
              onClick={() => navigateTo(url)}
              className="px-2 py-0.5 rounded bg-white border border-[#F59E0B] text-[#92400E] cursor-pointer"
            >
              {url}
            </button>
          ))}
        </div>
      )}

      {/* Conteúdo da página */}
      <div className="flex-1 p-4 overflow-y-auto bg-slate-50/70">
        {currentSite.isSearch ? (
          <div className="max-w-md mx-auto text-center space-y-3 pt-2">
            <div className="font-arcade text-xl text-[#0038A8]">🔎 BUSCADOR 64</div>
            <form onSubmit={handleSearch} className="flex gap-1.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar na internet segura..."
                className="flex-1 px-3 py-1.5 rounded-full border-2 border-[#3B82F6] bg-white text-[#0C1530] font-bold text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#00A859] text-white font-extrabold cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Pesquisar</span>
              </button>
            </form>

            {searchResults ? (
              <div className="text-left space-y-2 pt-2">
                {searchResults.map((res) => (
                  <button
                    key={res.url}
                    type="button"
                    onClick={() => navigateTo(res.url)}
                    className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#2563EB] cursor-pointer"
                  >
                    <div className="font-extrabold text-[#1D4ED8] text-xs">{res.title}</div>
                    <div className="text-[10px] text-[#00A859] font-bold">{res.url}</div>
                    <div className="text-[11px] text-slate-600">{res.desc}</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {['saber64.com', 'fotos64.com', 'escola64.edu'].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => navigateTo(u)}
                    className="px-3 py-1 rounded-xl bg-white border border-slate-300 hover:border-[#2563EB] font-extrabold text-[#0038A8] cursor-pointer"
                  >
                    {SIMULATED_SITES[u].emoji} {u}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-md mx-auto bg-white rounded-2xl border-2 border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-3xl">{currentSite.emoji}</span>
              <div>
                <h3 className="font-arcade text-sm text-[#0038A8]">{currentSite.heading}</h3>
                <div className="text-[10px] font-bold text-[#00A859]">🔒 https://{currentSite.url}</div>
              </div>
            </div>
            <p className="text-xs font-bold text-slate-600 leading-relaxed">{currentSite.desc}</p>

            {currentSite.downloadable && (
              <div className="p-3 rounded-xl bg-[#EFF6FF] border-2 border-[#3B82F6] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-extrabold text-[#1E3A8A]">
                    📦 {currentSite.downloadable.label}
                  </div>
                  <div className="text-[10px] font-bold text-slate-500">
                    Salva direto na pasta Downloads do Explorador!
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownload(currentSite.downloadable)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#00A859] hover:bg-[#059669] text-white font-extrabold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>⬇️ Baixar Arquivo</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {downloadToast && (
        <div className="px-3 py-1.5 bg-[#DCFCE7] border-t border-[#16A34A] text-[#065F46] font-extrabold text-[11px] flex items-center justify-between">
          <span>{downloadToast}</span>
          <span className="text-[10px]">Abra Downloads no Explorador!</span>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 4. CALCULADORA 7 (FUNCIONAL)
// =========================================================================
export function CalculatorApp({ onCalculate }) {
  const [display, setDisplay] = useState('0');
  const [firstVal, setFirstVal] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingSecond, setWaitingSecond] = useState(false);

  const pressDigit = (d) => {
    soundEngine.playClick();
    if (waitingSecond) {
      setDisplay(d);
      setWaitingSecond(false);
    } else {
      setDisplay(display === '0' ? d : `${display}${d}`.slice(0, 10));
    }
  };

  const pressOperator = (op) => {
    soundEngine.playClick();
    setFirstVal(Number(display));
    setOperator(op);
    setWaitingSecond(true);
  };

  const pressEquals = () => {
    if (operator === null || firstVal === null) return;
    soundEngine.playClick();
    const second = Number(display);
    let result = second;
    if (operator === '+') result = firstVal + second;
    else if (operator === '-') result = firstVal - second;
    else if (operator === '×') result = firstVal * second;
    else if (operator === '÷') result = second !== 0 ? Number((firstVal / second).toFixed(2)) : 0;

    setDisplay(String(result));
    setFirstVal(null);
    setOperator(null);
    setWaitingSecond(true);
    onCalculate?.(result);
  };

  const pressClear = () => {
    soundEngine.playClick();
    setDisplay('0');
    setFirstVal(null);
    setOperator(null);
    setWaitingSecond(false);
  };

  return (
    <div className="h-full bg-gradient-to-b from-[#E2E8F0] to-[#CBD5E1] p-3 flex flex-col gap-2.5 text-[#0C1530] keep-dark-ink select-none">
      <div className="rounded-lg bg-gradient-to-b from-[#E0F2FE] to-[#FFFFFF] border-2 border-slate-400 px-3 py-2 text-right font-mono font-black text-2xl text-[#0C1530] shadow-inner">
        {display}
      </div>

      <div className="grid grid-cols-4 gap-1.5 flex-1">
        {['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', 'C', '0', '=', '+'].map(
          (btn) => {
            const isOp = ['+', '-', '×', '÷'].includes(btn);
            const isEq = btn === '=';
            const isClr = btn === 'C';
            return (
              <button
                key={btn}
                type="button"
                onClick={() => {
                  if (isClr) pressClear();
                  else if (isEq) pressEquals();
                  else if (isOp) pressOperator(btn);
                  else pressDigit(btn);
                }}
                className={`rounded-lg border-2 font-arcade text-sm py-2 transition-transform active:scale-95 cursor-pointer ${
                  isEq
                    ? 'bg-[#00A859] border-[#065F46] text-white'
                    : isClr
                    ? 'bg-[#EF4444] border-[#991B1B] text-white'
                    : isOp
                    ? 'bg-[#DBEAFE] border-[#3B82F6] text-[#1E3A8A]'
                    : 'bg-white border-slate-300 text-[#0C1530] hover:bg-slate-50'
                }`}
              >
                {btn}
              </button>
            );
          }
        )}
      </div>
    </div>
  );
}

// =========================================================================
// 5. PERSONALIZAR (PAPEL DE PAREDE DO WINDOWS 7)
// =========================================================================
export function PersonalizeApp({ activeWallpaperId, onSelectWallpaper }) {
  return (
    <div className="h-full bg-white text-[#0C1530] keep-dark-ink p-3.5 space-y-3 overflow-y-auto">
      <div>
        <h3 className="font-arcade text-xs sm:text-sm text-[#0038A8]">
          🎨 PERSONALIZAR ÁREA DE TRABALHO
        </h3>
        <p className="text-[11px] font-bold text-slate-500">
          Clique em um dos papéis de parede clássicos para aplicar imediatamente!
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {WIN7_WALLPAPERS.map((wp) => {
          const isAct = wp.id === activeWallpaperId;
          return (
            <button
              key={wp.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectWallpaper(wp.id);
              }}
              className={`rounded-xl border-2 overflow-hidden text-left transition-all cursor-pointer ${
                isAct
                  ? 'border-[#2563EB] ring-3 ring-[#93C5FD]'
                  : 'border-slate-300 hover:border-[#3B82F6]'
              }`}
            >
              <div
                style={{ background: wp.style }}
                className="h-16 w-full flex items-center justify-center text-2xl relative"
              >
                <span>{wp.emoji}</span>
                {isAct && (
                  <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#00A859] text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </div>
              <div className="px-2 py-1.5 bg-slate-50 font-extrabold text-[11px] text-[#0C1530]">
                {wp.name}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
