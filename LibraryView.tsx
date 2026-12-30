import { useMemo, useState } from 'react';
import { Download, Play, Search, Trash2, BookMarked } from 'lucide-react';
import type { Language, SavedGame } from '../types/chess';
import { CLASSIC_GAMES } from '../data/classicGames';
import { TRANSLATIONS } from '../i18n/translations';
import { downloadTextFile } from '../utils/chessHelpers';

interface LibraryViewProps {
  language: Language;
  savedGames: SavedGame[];
  onLoadGame: (game: SavedGame) => void;
  onDeleteGame: (id: string) => void;
}

export function LibraryView({ language, savedGames, onLoadGame, onDeleteGame }: LibraryViewProps) {
  const t = TRANSLATIONS[language];
  const [section, setSection] = useState<'saved' | 'classic'>(savedGames.length > 0 ? 'saved' : 'classic');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'moves'>('newest');

  const sourceList = section === 'saved' ? savedGames : CLASSIC_GAMES;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sourceList.filter((g) => {
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.headers.White.toLowerCase().includes(q) ||
        g.headers.Black.toLowerCase().includes(q) ||
        (g.openingName || '').toLowerCase().includes(q) ||
        (g.notes || '').toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'oldest') return a.updatedAt - b.updatedAt;
      if (sortBy === 'moves') return b.movesCount - a.movesCount;
      return b.updatedAt - a.updatedAt;
    });
  }, [query, sortBy, sourceList]);

  function handleExportAll() {
    if (savedGames.length === 0) return;
    const combined = savedGames.map((g) => g.pgn.trim()).join('\n\n\n');
    downloadTextFile('nexohelper-library.pgn', combined);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {t.library.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            {t.library.subtitle}
          </p>
        </div>
        {savedGames.length > 0 && (
          <button
            type="button"
            onClick={handleExportAll}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.library.exportAll}
          </button>
        )}
      </div>

      {/* Tabs + Search + Sort */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-slate-200/80 dark:bg-white/5 self-start">
          <button
            type="button"
            onClick={() => setSection('saved')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              section === 'saved'
                ? 'bg-white dark:bg-[#262421] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.library.savedTab} ({savedGames.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('classic')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              section === 'classic'
                ? 'bg-white dark:bg-[#262421] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.library.classicTab} ({CLASSIC_GAMES.length})
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 md:max-w-lg">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              className="w-full h-10 pl-9 pr-3 rounded-lg text-sm bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {section === 'saved' && (
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'moves')}
              className="h-10 px-2.5 rounded-lg text-xs font-medium bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">{t.library.sortNewest}</option>
              <option value="oldest">{t.library.sortOldest}</option>
              <option value="moves">{t.library.sortMoves}</option>
            </select>
          )}
        </div>
      </div>

      {section === 'classic' && (
        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <BookMarked className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          {t.library.classicNote}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-10 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {t.library.emptyTitle}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {t.library.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((game) => (
            <article
              key={game.id}
              className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {game.title}
                  </h2>
                  <span className="text-xs font-mono-tabular font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                    {game.headers.Result || '*'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {game.headers.White} vs {game.headers.Black}
                </p>
                <p className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                  {game.headers.Date} · {Math.ceil(game.movesCount / 2)} {t.library.movesSuffix}
                  {game.openingEco ? ` · ${game.openingEco}` : ''}
                  {game.whiteAccuracy !== undefined ? ` · ${t.library.analyzedLabel}` : ''}
                </p>
                {game.whiteAccuracy !== undefined && game.blackAccuracy !== undefined && (
                  <p className="text-xs font-mono-tabular text-slate-700 dark:text-slate-200">
                    {t.board.white}: <strong>{game.whiteAccuracy.toFixed(1)}%</strong> · {t.board.black}:{' '}
                    <strong>{game.blackAccuracy.toFixed(1)}%</strong>
                  </p>
                )}
                {game.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {game.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => onLoadGame(game)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  {t.actions.loadBoard}
                </button>
                {section === 'saved' && (
                  <button
                    type="button"
                    onClick={() => onDeleteGame(game.id)}
                    aria-label={t.actions.delete}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
