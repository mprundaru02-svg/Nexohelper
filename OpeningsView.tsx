import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { ChevronLeft, ChevronRight, Compass, Search, Play, AlertTriangle, BookOpen, LayoutTemplate } from 'lucide-react';
import { OPENINGS } from '../data/openings';
import { lessonFromOpeningEntry, type OpeningLesson } from '../data/openingLessons';
import type {
  BoardThemeId,
  CoachId,
  CoachSkillLevel,
  Language,
  OpeningCategory,
} from '../types/chess';
import { TRANSLATIONS } from '../i18n/translations';
import { ChessBoard } from './ChessBoard';
import { OpeningTrainerView } from './OpeningTrainerView';
import { OpeningBlackboard } from './OpeningBlackboard';

interface OpeningsViewProps {
  language: Language;
  coachId: CoachId;
  coachSkillLevel: CoachSkillLevel;
  boardTheme: BoardThemeId;
  showCoordinates: boolean;
  soundEnabled: boolean;
  engineReady: boolean;
  initialOpeningId?: string | null;
  defaultSubMode?: 'trainer' | 'blackboard' | 'encyclopedia';
  onLoadMoves: (movesSan: string[], title: string, eco: string) => void;
  onOpenCoachMenu: (initialTab?: 'coaches' | 'visual') => void;
}

const CATEGORIES: Array<OpeningCategory | 'all'> = [
  'all',
  'gambit',
  'open',
  'semiOpen',
  'closed',
  'indian',
  'flank',
];

export function OpeningsView({
  language,
  coachId,
  coachSkillLevel,
  boardTheme,
  showCoordinates,
  soundEnabled,
  engineReady,
  initialOpeningId,
  defaultSubMode,
  onLoadMoves,
  onOpenCoachMenu,
}: OpeningsViewProps) {
  const t = TRANSLATIONS[language];
  const [subMode, setSubMode] = useState<'trainer' | 'blackboard' | 'encyclopedia'>(
    defaultSubMode || (initialOpeningId ? 'encyclopedia' : 'trainer')
  );
  useEffect(() => {
    if (defaultSubMode) setSubMode(defaultSubMode);
  }, [defaultSubMode]);
  const [launchedLesson, setLaunchedLesson] = useState<OpeningLesson | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<OpeningCategory | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>(initialOpeningId || OPENINGS[0].id);
  const [selectedVarId, setSelectedVarId] = useState<string>('main');
  const [stepPly, setStepPly] = useState<number>(0);

  useEffect(() => {
    if (initialOpeningId && OPENINGS.some((o) => o.id === initialOpeningId)) {
      setSelectedId(initialOpeningId);
      setSelectedVarId('main');
      setSubMode('encyclopedia');
    }
  }, [initialOpeningId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPENINGS.filter((op) => {
      if (category !== 'all' && op.category !== category) return false;
      if (!q) return true;
      return (
        op.name.en.toLowerCase().includes(q) ||
        op.name.ro.toLowerCase().includes(q) ||
        op.eco.toLowerCase().includes(q) ||
        op.variations.some(
          (v) => v.name.en.toLowerCase().includes(q) || v.name.ro.toLowerCase().includes(q)
        )
      );
    });
  }, [category, query]);

  const selected = useMemo(
    () => OPENINGS.find((o) => o.id === selectedId) || filtered[0] || OPENINGS[0],
    [filtered, selectedId]
  );

  const activeMoves = useMemo(() => {
    if (selectedVarId === 'main') return selected.moves;
    const found = selected.variations.find((v) => v.id === selectedVarId);
    return found ? found.moves : selected.moves;
  }, [selected, selectedVarId]);

  useEffect(() => {
    setStepPly(activeMoves.length);
  }, [activeMoves]);

  const previewState = useMemo(() => {
    const chess = new Chess();
    let lastMove: { from: string; to: string } | null = null;
    for (let i = 0; i < Math.min(stepPly, activeMoves.length); i++) {
      const m = chess.move(activeMoves[i]);
      if (m) lastMove = { from: m.from, to: m.to };
    }
    return { fen: chess.fen(), lastMove };
  }, [activeMoves, stepPly]);

  const formattedLine = useMemo(() => {
    const parts: string[] = [];
    for (let i = 0; i < activeMoves.length; i += 2) {
      const n = Math.floor(i / 2) + 1;
      const w = activeMoves[i];
      const b = activeMoves[i + 1];
      parts.push(b ? `${n}.${w} ${b}` : `${n}.${w}`);
    }
    return parts.join(' ');
  }, [activeMoves]);

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher: Adaptive Trainer AI | Blackboard | Encyclopedia */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#191426] border border-black/10 dark:border-purple-400/20 w-fit">
        <button
          type="button"
          onClick={() => setSubMode('trainer')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            subMode === 'trainer'
              ? 'bg-[#81B64C] text-white shadow-sm'
              : 'text-slate-600 dark:text-purple-100/75 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Compass className="w-4 h-4" />
          {t.trainer.modeTrainer}
        </button>
        <button
          type="button"
          onClick={() => setSubMode('blackboard')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            subMode === 'blackboard'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-purple-100/75 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <LayoutTemplate className="w-4 h-4" />
          {language === 'ro' ? 'Tabla Neagră' : 'Blackboard'}
        </button>
        <button
          type="button"
          onClick={() => setSubMode('encyclopedia')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            subMode === 'encyclopedia'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-purple-100/75 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          {t.trainer.modeEncyclopedia}
        </button>
      </div>

      {subMode === 'trainer' ? (
        <OpeningTrainerView
          language={language}
          coachId={coachId}
          coachSkillLevel={coachSkillLevel}
          boardTheme={boardTheme}
          showCoordinates={showCoordinates}
          soundEnabled={soundEnabled}
          engineReady={engineReady}
          externalLesson={launchedLesson}
          onClearExternalLesson={() => setLaunchedLesson(null)}
          onOpenCoachMenu={() => onOpenCoachMenu('coaches')}
        />
      ) : subMode === 'blackboard' ? (
        <OpeningBlackboard
          language={language}
          coachId={coachId}
          boardTheme={boardTheme}
          showCoordinates={showCoordinates}
          onOpenCoachMenu={onOpenCoachMenu}
        />
      ) : (
        <>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {t.openings.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              {t.openings.subtitle}
            </p>
          </div>

      {/* Search + Category filter */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.openings.searchPlaceholder}
            className="w-full h-10 pl-9 pr-3 rounded-lg text-sm bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-1 overflow-x-auto nexo-scroll pb-1 md:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#262421] text-slate-600 dark:text-slate-300 border border-black/10 dark:border-white/10 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat === 'all' ? t.openings.allCategories : t.openings.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 overflow-hidden">
          {filtered.length === 0 ? (
            <p className="p-6 text-sm text-center text-slate-500 dark:text-slate-400">
              {t.openings.noResults}
            </p>
          ) : (
            <ul className="divide-y divide-black/5 dark:divide-white/5 max-h-[620px] overflow-y-auto nexo-scroll">
              {filtered.map((op) => {
                const isSelected = op.id === selected.id;
                return (
                  <li key={op.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(op.id);
                        setSelectedVarId('main');
                      }}
                      className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600/10 dark:bg-blue-500/15'
                          : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            isSelected
                              ? 'text-blue-700 dark:text-blue-300'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {op.name[language]}
                        </span>
                        <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0">
                          {op.eco}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-tabular truncate">
                        {op.moves.join(' ')}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        {t.openings.categories[op.category]} · {t.openings.difficulty[op.difficulty]} ·{' '}
                        {op.variations.length} {t.openings.variations.toLowerCase()}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-7 rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                {selected.eco} · {t.openings.categories[selected.category]} ·{' '}
                {t.openings.difficulty[selected.difficulty]}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">
                {selected.name[language]}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const custom = lessonFromOpeningEntry(
                    selectedVarId === 'main'
                      ? selected
                      : { ...selected, moves: activeMoves }
                  );
                  setLaunchedLesson(custom);
                  setSubMode('trainer');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#81B64C] hover:bg-[#95C563] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                {t.trainer.trainWithDeviations}
              </button>
              <button
                type="button"
                onClick={() => onLoadMoves(activeMoves, selected.name[language], selected.eco)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {t.actions.loadBoard}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Interactive Mini Preview Board */}
            <div className="md:col-span-5 space-y-2.5">
              <ChessBoard
                fen={previewState.fen}
                flipped={false}
                boardTheme={boardTheme}
                showCoordinates={false}
                showArrows={false}
                showArrowNumbers={false}
                showClassifications={false}
                engineLines={[]}
                lastMove={previewState.lastMove}
                interactive={false}
                language={language}
                onMove={() => false}
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStepPly((p) => Math.max(0, p - 1))}
                  disabled={stepPly === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  {t.openings.stepBack}
                </button>
                <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                  {stepPly}/{activeMoves.length}
                </span>
                <button
                  type="button"
                  onClick={() => setStepPly((p) => Math.min(activeMoves.length, p + 1))}
                  disabled={stepPly >= activeMoves.length}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 disabled:opacity-35 cursor-pointer"
                >
                  {t.openings.stepForward}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs font-mono-tabular text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-white/[0.03] px-3 py-2 rounded-lg">
                {formattedLine}
              </p>
            </div>

            {/* Guide Text */}
            <div className="md:col-span-7 space-y-4">
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {selected.description[language]}
              </p>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {t.openings.keyIdeas}
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selected.keyIdeas[language].map((idea, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-blue-500 font-mono-tabular shrink-0">{idx + 1}.</span>
                      <span>{idea}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 p-3 space-y-1">
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  {t.openings.commonTrap}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selected.traps[language]}
                </p>
              </div>
            </div>
          </div>

          {/* Variations selector */}
          <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {t.openings.variations}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedVarId('main')}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  selectedVarId === 'main'
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                }`}
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {t.openings.mainLine}
                </p>
                <p className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 mt-1 truncate">
                  {selected.moves.join(' ')}
                </p>
              </button>
              {selected.variations.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVarId(v.id)}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    selectedVarId === v.id
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      {v.name[language]}
                    </p>
                    <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0">
                      {v.evalNote}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {v.summary[language]}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
