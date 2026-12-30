import { useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Copy, Download, Upload } from 'lucide-react';
import type { GameHeaders, Language, MoveRecord } from '../types/chess';
import { TRANSLATIONS } from '../i18n/translations';
import { downloadTextFile, exportGamePgn, parsePgnInput } from '../utils/chessHelpers';

interface PgnViewProps {
  language: Language;
  moves: MoveRecord[];
  headers: GameHeaders;
  currentFen: string;
  startFen?: string;
  onUpdateHeaders: (headers: GameHeaders) => void;
  onImportPgn: (moves: MoveRecord[], headers: GameHeaders, startFen?: string) => void;
  onLoadFen: (fen: string) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function PgnView({
  language,
  moves,
  headers,
  currentFen,
  startFen,
  onUpdateHeaders,
  onImportPgn,
  onLoadFen,
  onNotify,
}: PgnViewProps) {
  const t = TRANSLATIONS[language];
  const [importText, setImportText] = useState('');
  const [fenInput, setFenInput] = useState(currentFen);
  const [includeComments, setIncludeComments] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportedPgn = exportGamePgn(moves, headers, startFen, includeComments);

  function handleImportClick() {
    const parsed = parsePgnInput(importText);
    if (parsed.error) {
      onNotify(`${t.pgn.importError} (${parsed.error})`, true);
      return;
    }
    onImportPgn(parsed.moves, parsed.headers, parsed.startFen);
    onNotify(t.pgn.importSuccess);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setImportText(content);
      const parsed = parsePgnInput(content);
      if (parsed.error) {
        onNotify(`${t.pgn.importError} (${parsed.error})`, true);
      } else {
        onImportPgn(parsed.moves, parsed.headers, parsed.startFen);
        onNotify(t.pgn.importSuccess);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleLoadFenClick() {
    const trimmed = fenInput.trim();
    try {
      new Chess(trimmed);
      onLoadFen(trimmed);
      onNotify(t.pgn.fenLoaded);
    } catch {
      onNotify(t.pgn.fenError, true);
    }
  }

  async function copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(t.pgn.copiedToast);
    } catch {
      onNotify(t.pgn.copiedToast);
    }
  }

  function handleDownload() {
    const safeName = `${headers.White || 'white'}-vs-${headers.Black || 'black'}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    downloadTextFile(`${safeName}.pgn`, exportedPgn);
    onNotify(t.pgn.downloadedToast);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {t.pgn.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          {t.pgn.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Left: Import PGN + FEN */}
        <div className="space-y-5">
          <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.pgn.importSection}
              </h2>
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pgn,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {t.actions.uploadFile}
                </button>
              </div>
            </div>

            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={t.pgn.pastePlaceholder}
              rows={8}
              className="w-full p-3 rounded-lg text-xs font-mono-tabular bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
            />
            <button
              type="button"
              onClick={handleImportClick}
              disabled={!importText.trim()}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white transition-colors cursor-pointer"
            >
              {t.pgn.loadPgnBtn}
            </button>
          </section>

          <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.pgn.fenSection}
            </h2>
            <input
              type="text"
              value={fenInput}
              onChange={(e) => setFenInput(e.target.value)}
              placeholder={t.pgn.fenPlaceholder}
              className="w-full h-10 px-3 rounded-lg text-xs font-mono-tabular bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadFenClick}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
              >
                {t.pgn.loadFenBtn}
              </button>
              <button
                type="button"
                onClick={() => copyToClipboard(currentFen)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {t.actions.copyFen}
              </button>
            </div>
          </section>
        </div>

        {/* Right: Metadata Headers + Export */}
        <div className="space-y-5">
          <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.pgn.headersTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">{t.pgn.eventLabel}</span>
                <input
                  type="text"
                  value={headers.Event}
                  onChange={(e) => onUpdateHeaders({ ...headers, Event: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">{t.pgn.siteLabel}</span>
                <input
                  type="text"
                  value={headers.Site}
                  onChange={(e) => onUpdateHeaders({ ...headers, Site: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">{t.pgn.whiteLabel}</span>
                <input
                  type="text"
                  value={headers.White}
                  onChange={(e) => onUpdateHeaders({ ...headers, White: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">{t.pgn.blackLabel}</span>
                <input
                  type="text"
                  value={headers.Black}
                  onChange={(e) => onUpdateHeaders({ ...headers, Black: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">{t.pgn.dateLabel}</span>
                <input
                  type="text"
                  value={headers.Date}
                  onChange={(e) => onUpdateHeaders({ ...headers, Date: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400">{t.pgn.resultLabel}</span>
                <select
                  value={headers.Result}
                  onChange={(e) => onUpdateHeaders({ ...headers, Result: e.target.value })}
                  className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 font-mono-tabular focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="*">*</option>
                  <option value="1-0">1-0</option>
                  <option value="0-1">0-1</option>
                  <option value="1/2-1/2">1/2-1/2</option>
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.pgn.exportSection}
              </h2>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeComments}
                  onChange={(e) => setIncludeComments(e.target.checked)}
                  className="accent-blue-600"
                />
                {t.pgn.includeComments}
              </label>
            </div>
            <textarea
              readOnly
              value={exportedPgn}
              rows={8}
              className="w-full p-3 rounded-lg text-xs font-mono-tabular bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-800 dark:text-slate-200 focus:outline-none"
            />
            <div className="flex items-center flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard(exportedPgn)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {t.actions.copyPgn}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {t.actions.download}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
