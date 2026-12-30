import { useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Play,
  Pause,
  RotateCcw,
  Save,
  Undo2,
  BarChart3,
  BookOpen,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react';
import {
  ARROW_COLORS,
  type CoachId,
  type CoachSkillLevel,
  type EngineAnalysis,
  type Language,
  type MoveClassification,
  type MoveRecord,
} from '../types/chess';
import { CLASSIFICATION_META } from '../engine/moveClassifier';
import { generateMoveComment, generatePostGameAdvice } from '../engine/coachEngine';
import { formatNps, formatScore, type DetectedOpening } from '../utils/chessHelpers';
import { TRANSLATIONS } from '../i18n/translations';
import { EvalGraph } from './EvalGraph';
import { CoachCommentCard } from './CoachCommentCard';

interface AnalysisPanelProps {
  moves: MoveRecord[];
  currentPly: number;
  engine: EngineAnalysis;
  detectedOpening: DetectedOpening | null;
  language: Language;
  coachId: CoachId;
  coachSkillLevel: CoachSkillLevel;
  coachFunnyEnabled: boolean;
  coachMotivationEnabled: boolean;
  isGameOver: boolean;
  isReviewing: boolean;
  reviewProgress: { current: number; total: number };
  whiteAccuracy?: number;
  blackAccuracy?: number;
  multiPv: 1 | 2 | 3;
  showArrows: boolean;
  onToggleArrows: () => void;
  onSelectPly: (ply: number) => void;
  onPlayUciMove: (uci: string) => void;
  onToggleAnalyze: () => void;
  onReviewGame: () => void;
  onCancelReview: () => void;
  onFlipBoard: () => void;
  onUndo: () => void;
  onRestart: () => void;
  onOpenSaveModal: () => void;
  onOpenCoachMenu: () => void;
  onOpenOpening?: (openingId: string) => void;
}

const CLASSIFICATION_ORDER: MoveClassification[] = [
  'brilliant',
  'great',
  'tricky',
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'blunder',
];

const ANNOTATION_LEGEND_ORDER: MoveClassification[] = [
  'brilliant',
  'great',
  'tricky',
  'inaccuracy',
  'mistake',
  'blunder',
];

export function AnalysisPanel({
  moves,
  currentPly,
  engine,
  detectedOpening,
  language,
  coachId,
  coachSkillLevel,
  coachFunnyEnabled,
  coachMotivationEnabled,
  isGameOver,
  isReviewing,
  reviewProgress,
  whiteAccuracy,
  blackAccuracy,
  multiPv,
  showArrows,
  onToggleArrows,
  onSelectPly,
  onPlayUciMove,
  onToggleAnalyze,
  onReviewGame,
  onCancelReview,
  onFlipBoard,
  onUndo,
  onRestart,
  onOpenSaveModal,
  onOpenCoachMenu,
  onOpenOpening,
}: AnalysisPanelProps) {
  const t = TRANSLATIONS[language];
  const currentMove = currentPly > 0 ? moves[currentPly - 1] : null;

  const liveCoachMsg = useMemo(() => {
    if (!currentMove?.classification) return null;
    return generateMoveComment({
      coachId,
      language,
      skillLevel: coachSkillLevel,
      move: currentMove,
      opening: detectedOpening,
      funnyEnabled: coachFunnyEnabled,
      motivationEnabled: coachMotivationEnabled,
    });
  }, [coachFunnyEnabled, coachId, coachMotivationEnabled, coachSkillLevel, currentMove, detectedOpening, language]);

  const postGameMsg = useMemo(() => {
    if (!isGameOver && whiteAccuracy === undefined && blackAccuracy === undefined) return null;
    if (moves.length === 0) return null;
    return generatePostGameAdvice({
      coachId,
      language,
      skillLevel: coachSkillLevel,
      moves,
      whiteAccuracy,
      blackAccuracy,
      funnyEnabled: coachFunnyEnabled,
      motivationEnabled: coachMotivationEnabled,
    });
  }, [
    blackAccuracy,
    coachFunnyEnabled,
    coachId,
    coachMotivationEnabled,
    coachSkillLevel,
    isGameOver,
    language,
    moves,
    whiteAccuracy,
  ]);

  const moveRows = useMemo(() => {
    const rows: Array<{ moveNumber: number; white?: MoveRecord; black?: MoveRecord }> = [];
    for (const m of moves) {
      let row = rows.find((r) => r.moveNumber === m.moveNumber);
      if (!row) {
        row = { moveNumber: m.moveNumber };
        rows.push(row);
      }
      if (m.color === 'w') row.white = m;
      else row.black = m;
    }
    return rows;
  }, [moves]);

  const breakdown = useMemo(() => {
    const counts: Partial<Record<MoveClassification, { w: number; b: number }>> = {};
    let total = 0;
    for (const m of moves) {
      if (!m.classification) continue;
      total++;
      if (!counts[m.classification]) counts[m.classification] = { w: 0, b: 0 };
      counts[m.classification]![m.color]++;
    }
    return { counts, total };
  }, [moves]);

  const statusText = engine.error
    ? t.board.engineError
    : !engine.ready
      ? t.board.engineLoading
      : engine.isAnalyzing
        ? `${t.board.depth} ${engine.depth}/${engine.targetDepth}`
        : `${t.board.depth} ${engine.depth} · ${t.board.engineStopped}`;

  return (
    <div className="flex flex-col gap-3 min-w-0">
      {/* Engine Top-3 Lines Card */}
      <section className="rounded-lg bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] overflow-hidden shadow-sm">
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50 dark:bg-[#21201D] border-b border-black/10 dark:border-white/[0.08]">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F1F0EE] whitespace-nowrap">
              {t.board.engineLines}
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-[#9C9A96] font-mono-tabular truncate">
              {statusText}
              {engine.nps > 0 ? ` · ${formatNps(engine.nps)} ${t.board.nodes}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleArrows}
              title={showArrows ? t.game.arrowsOn : t.game.arrowsOff}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                showArrows
                  ? 'bg-[#3B82F6]/15 text-[#2563EB] dark:text-[#60A5FA]'
                  : 'text-slate-500 dark:text-[#9C9A96] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {showArrows ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {showArrows ? t.game.arrowsOn : t.game.arrowsOff}
            </button>
            <button
              type="button"
              onClick={onToggleAnalyze}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium text-slate-700 dark:text-[#C5C3BE] hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              {engine.isAnalyzing ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  {t.actions.stopAnalysis}
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  {t.actions.startAnalysis}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Arrow color legend */}
        <div className="flex items-center gap-4 px-3.5 py-1.5 text-[11px] text-slate-600 dark:text-[#A5A39E] border-b border-black/5 dark:border-white/[0.05] bg-black/[0.015] dark:bg-black/[0.15]">
          {([1, 2, 3] as const).slice(0, multiPv).map((rank) => (
            <span key={rank} className="inline-flex items-center gap-1.5 whitespace-nowrap font-medium">
              <span
                className="w-3 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: ARROW_COLORS[rank].hex }}
              />
              {rank === 1 ? t.board.bestArrow : rank === 2 ? t.board.secondArrow : t.board.thirdArrow}
            </span>
          ))}
        </div>

        <div className="divide-y divide-black/5 dark:divide-white/[0.06]">
          {engine.error && (
            <p className="px-4 py-3 text-xs text-red-500">{engine.error}</p>
          )}

          {!engine.error && engine.lines.length === 0 && (
            <p className="px-4 py-3.5 text-xs text-slate-500 dark:text-[#9C9A96]">
              {!engine.ready
                ? t.board.engineLoading
                : engine.isAnalyzing
                  ? t.game.recalculating
                  : t.board.engineReady}
            </p>
          )}

          {engine.lines.map((line) => {
            const colorHex = ARROW_COLORS[line.multipv]?.hex || '#3B82F6';
            return (
              <button
                key={`pv-${line.multipv}`}
                type="button"
                onClick={() => line.bestMoveUci && onPlayUciMove(line.bestMoveUci)}
                className="w-full text-left px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
                title={t.actions.playLine}
              >
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold font-mono-tabular text-white shrink-0"
                  style={{ backgroundColor: colorHex }}
                >
                  {line.multipv}
                </span>
                <span className="w-12 px-1.5 py-0.5 rounded bg-black/[0.06] dark:bg-[#1B1A17] text-center text-[11px] font-mono-tabular font-bold text-slate-900 dark:text-[#F1F0EE] shrink-0">
                  {formatScore(line.score)}
                </span>
                <span className="text-xs font-mono-tabular text-slate-600 dark:text-[#BAB7B2] truncate flex-1">
                  <strong className="text-slate-900 dark:text-white font-semibold">
                    {line.pvSan[0] || line.bestMoveSan}
                  </strong>{' '}
                  {line.pvSan.slice(1, 7).join(' ')}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Current Move Classification Callout */}
      {currentMove?.classification && (
        <section
          className={`rounded-lg px-3.5 py-3 shadow-sm ${
            CLASSIFICATION_META[currentMove.classification].isRainbow
              ? 'rainbow-border'
              : 'bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08]'
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono-tabular text-white shrink-0 mt-0.5 ${
                CLASSIFICATION_META[currentMove.classification].isRainbow ? 'rainbow-brilliant' : ''
              }`}
              style={{
                backgroundColor: CLASSIFICATION_META[currentMove.classification].isRainbow
                  ? undefined
                  : CLASSIFICATION_META[currentMove.classification].color,
              }}
            >
              {CLASSIFICATION_META[currentMove.classification].symbol}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5">
                <span className="text-sm font-semibold text-slate-900 dark:text-[#F1F0EE]">
                  {currentMove.moveNumber}
                  {currentMove.color === 'w' ? '.' : '...'} {currentMove.san}
                </span>
                <span className={`text-xs font-semibold ${CLASSIFICATION_META[currentMove.classification].textClass}`}>
                  {t.classifications[currentMove.classification].label}
                </span>
                {currentMove.isBook && (
                  <span className="text-xs text-slate-500 dark:text-[#9C9A96]">
                    · {t.board.bookMove}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-[#BAB7B2] mt-0.5 leading-relaxed">
                {t.classifications[currentMove.classification].desc}
              </p>
              <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px] text-slate-500 dark:text-[#9C9A96] font-mono-tabular">
                {currentMove.evalLossCp !== undefined && currentMove.evalLossCp > 0 && (
                  <span>
                    {t.board.centipawnLoss}: {(currentMove.evalLossCp / 100).toFixed(2)}
                  </span>
                )}
                {currentMove.bestMoveBeforeSan &&
                  currentMove.bestMoveBeforeSan !== currentMove.san &&
                  currentMove.classification !== 'best' &&
                  currentMove.classification !== 'brilliant' && (
                    <span>
                      {t.board.suggestedInstead}:{' '}
                      <strong className="text-slate-900 dark:text-[#F1F0EE]">
                        {currentMove.bestMoveBeforeSan}
                      </strong>
                    </span>
                  )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Active Coach Live Move Commentary */}
      {liveCoachMsg && currentMove?.classification && (
        <CoachCommentCard
          coachId={coachId}
          language={language}
          message={liveCoachMsg}
          highlightRainbow={currentMove.classification === 'brilliant'}
          onOpenCoachMenu={onOpenCoachMenu}
        />
      )}

      {/* Detected Opening Strip */}
      {detectedOpening && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08]">
          <div className="flex items-center gap-2 min-w-0 text-xs">
            <BookOpen className="w-3.5 h-3.5 text-[#81B64C] shrink-0" />
            <span className="font-mono-tabular text-slate-500 dark:text-[#9C9A96] shrink-0">
              {detectedOpening.eco}
            </span>
            <span className="text-slate-900 dark:text-[#F1F0EE] font-medium truncate">
              {detectedOpening.name[language]}
              {detectedOpening.variationName ? ` · ${detectedOpening.variationName[language]}` : ''}
            </span>
          </div>
          {onOpenOpening && (
            <button
              type="button"
              onClick={() => onOpenOpening(detectedOpening.openingId)}
              className="text-xs font-semibold text-[#6DA33B] dark:text-[#81B64C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.openings}
            </button>
          )}
        </div>
      )}

      {/* Move History & Playback Card */}
      <section className="rounded-lg bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] flex flex-col overflow-hidden shadow-sm">
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-50 dark:bg-[#21201D] border-b border-black/10 dark:border-white/[0.08]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-[#F1F0EE]">
            {t.board.moveHistory}
          </h2>
          <div className="flex items-center gap-1.5">
            {isReviewing ? (
              <button
                type="button"
                onClick={onCancelReview}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-red-500/15 text-red-600 dark:text-red-400 hover:bg-red-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.actions.cancelAnalysis} ({reviewProgress.current}/{reviewProgress.total})
              </button>
            ) : (
              <button
                type="button"
                onClick={onReviewGame}
                disabled={moves.length === 0 || !engine.ready}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#81B64C] hover:bg-[#95C563] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                {t.actions.analyzeGame}
              </button>
            )}
          </div>
        </div>

        {/* Review progress bar */}
        {isReviewing && (
          <div className="h-1 w-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#81B64C] transition-all duration-150"
              style={{
                width: `${Math.round((reviewProgress.current / Math.max(1, reviewProgress.total)) * 100)}%`,
              }}
            />
          </div>
        )}

        {/* Scrollable Move Table (Chess.com alternating striping) */}
        <div className="max-h-[250px] overflow-y-auto nexo-scroll">
          {moveRows.length === 0 ? (
            <p className="px-4 py-6 text-xs text-center text-slate-500 dark:text-[#9C9A96]">
              {t.board.noMovesYet}
            </p>
          ) : (
            <table className="w-full text-xs border-collapse font-mono-tabular">
              <tbody>
                {moveRows.map((row, idx) => (
                  <tr
                    key={row.moveNumber}
                    className={
                      idx % 2 === 1
                        ? 'bg-black/[0.025] dark:bg-white/[0.025]'
                        : 'bg-transparent'
                    }
                  >
                    <td className="w-10 px-3 py-1.5 text-slate-400 dark:text-[#86837E] select-none">
                      {row.moveNumber}.
                    </td>
                    <td className="w-[44%] px-1 py-1">
                      {row.white && (
                        <button
                          type="button"
                          onClick={() => onSelectPly(row.white!.ply)}
                          className={`w-full text-left px-2 py-1 rounded flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                            currentPly === row.white.ply
                              ? 'bg-[#81B64C] text-white font-semibold'
                              : 'text-slate-800 dark:text-[#E5E3DE] hover:bg-black/5 dark:hover:bg-white/10'
                          }`}
                        >
                          <span>{row.white.san}</span>
                          {row.white.classification && (
                            <span
                              className={`text-[10px] font-bold ${
                                currentPly !== row.white.ply &&
                                CLASSIFICATION_META[row.white.classification].isRainbow
                                  ? 'rainbow-text'
                                  : ''
                              }`}
                              style={
                                currentPly !== row.white.ply &&
                                CLASSIFICATION_META[row.white.classification].isRainbow
                                  ? undefined
                                  : {
                                      color:
                                        currentPly === row.white.ply
                                          ? '#FFFFFF'
                                          : CLASSIFICATION_META[row.white.classification].color,
                                    }
                              }
                            >
                              {CLASSIFICATION_META[row.white.classification].symbol}
                            </span>
                          )}
                        </button>
                      )}
                    </td>
                    <td className="w-[44%] px-1 py-1">
                      {row.black && (
                        <button
                          type="button"
                          onClick={() => onSelectPly(row.black!.ply)}
                          className={`w-full text-left px-2 py-1 rounded flex items-center justify-between gap-1 transition-colors cursor-pointer ${
                            currentPly === row.black.ply
                              ? 'bg-[#81B64C] text-white font-semibold'
                              : 'text-slate-800 dark:text-[#E5E3DE] hover:bg-black/5 dark:hover:bg-white/10'
                          }`}
                        >
                          <span>{row.black.san}</span>
                          {row.black.classification && (
                            <span
                              className={`text-[10px] font-bold ${
                                currentPly !== row.black.ply &&
                                CLASSIFICATION_META[row.black.classification].isRainbow
                                  ? 'rainbow-text'
                                  : ''
                              }`}
                              style={
                                currentPly !== row.black.ply &&
                                CLASSIFICATION_META[row.black.classification].isRainbow
                                  ? undefined
                                  : {
                                      color:
                                        currentPly === row.black.ply
                                          ? '#FFFFFF'
                                          : CLASSIFICATION_META[row.black.classification].color,
                                    }
                              }
                            >
                              {CLASSIFICATION_META[row.black.classification].symbol}
                            </span>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Navigation & Action Controls */}
        <div className="grid grid-cols-8 gap-1 p-1.5 bg-slate-50 dark:bg-[#21201D] border-t border-black/10 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => onSelectPly(0)}
            disabled={currentPly === 0}
            aria-label="First move"
            className="min-h-[42px] rounded-md flex items-center justify-center text-slate-700 dark:text-[#C5C3BE] hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectPly(Math.max(0, currentPly - 1))}
            disabled={currentPly === 0}
            aria-label="Previous move"
            className="min-h-[42px] rounded-md flex items-center justify-center text-slate-700 dark:text-[#C5C3BE] hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectPly(Math.min(moves.length, currentPly + 1))}
            disabled={currentPly >= moves.length}
            aria-label="Next move"
            className="min-h-[42px] rounded-md flex items-center justify-center text-slate-700 dark:text-[#C5C3BE] hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectPly(moves.length)}
            disabled={currentPly >= moves.length}
            aria-label="Last move"
            className="min-h-[42px] rounded-md flex items-center justify-center text-slate-700 dark:text-[#C5C3BE] hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onUndo}
            disabled={moves.length === 0}
            title={t.actions.undo}
            aria-label={t.actions.undo}
            className="min-h-[42px] rounded-md flex items-center justify-center text-slate-700 dark:text-[#C5C3BE] hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onFlipBoard}
            title={t.actions.flipBoard}
            aria-label={t.actions.flipBoard}
            className="min-h-[42px] rounded-md flex items-center justify-center text-slate-700 dark:text-[#C5C3BE] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRestart}
            title={t.game.restartBtn}
            aria-label={t.game.restartBtn}
            className="min-h-[42px] rounded-md flex items-center justify-center text-slate-700 dark:text-[#C5C3BE] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenSaveModal}
            disabled={moves.length === 0}
            title={t.actions.saveGame}
            aria-label={t.actions.saveGame}
            className="min-h-[42px] rounded-md flex items-center justify-center text-[#6DA33B] dark:text-[#81B64C] hover:bg-[#81B64C]/15 disabled:opacity-30 cursor-pointer"
          >
            <Save className="w-4 h-4" />
          </button>
        </div>

        {/* Classic annotation symbols legend (!! ! !? ?! ? ??) */}
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1 px-3 py-2 border-t border-black/5 dark:border-white/[0.06] bg-black/[0.015] dark:bg-black/[0.15] text-[11px]">
          <span className="text-slate-500 dark:text-[#86837E] font-medium shrink-0">
            {t.board.annotationsLegend}:
          </span>
          {ANNOTATION_LEGEND_ORDER.map((cls) => {
            const meta = CLASSIFICATION_META[cls];
            return (
              <span
                key={cls}
                title={t.classifications[cls].desc}
                className="inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span
                  className={`font-mono-tabular font-bold ${meta.isRainbow ? 'rainbow-text' : ''}`}
                  style={meta.isRainbow ? undefined : { color: meta.color }}
                >
                  {meta.symbol}
                </span>
                <span className="text-slate-600 dark:text-[#A5A39E]">
                  {t.classifications[cls].label}
                </span>
              </span>
            );
          })}
        </div>
      </section>

      {/* Evaluation Curve & Accuracy Summary */}
      {(breakdown.total > 0 || whiteAccuracy !== undefined || blackAccuracy !== undefined) && (
        <section className="rounded-lg bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-4 space-y-3 shadow-sm">
          {(whiteAccuracy !== undefined || blackAccuracy !== undefined) && (
            <div className="grid grid-cols-2 gap-3">
              <div className="px-3 py-2 rounded-md bg-slate-100 dark:bg-[#1B1A17]">
                <p className="text-[11px] text-slate-500 dark:text-[#9C9A96]">
                  {t.board.white} · {t.board.accuracy}
                </p>
                <p className="text-lg font-mono-tabular font-bold text-slate-900 dark:text-white">
                  {whiteAccuracy !== undefined ? `${whiteAccuracy.toFixed(1)}%` : '—'}
                </p>
              </div>
              <div className="px-3 py-2 rounded-md bg-slate-100 dark:bg-[#1B1A17]">
                <p className="text-[11px] text-slate-500 dark:text-[#9C9A96]">
                  {t.board.black} · {t.board.accuracy}
                </p>
                <p className="text-lg font-mono-tabular font-bold text-slate-900 dark:text-white">
                  {blackAccuracy !== undefined ? `${blackAccuracy.toFixed(1)}%` : '—'}
                </p>
              </div>
            </div>
          )}

          <EvalGraph
            moves={moves}
            currentPly={currentPly}
            onSelectPly={onSelectPly}
            label={t.board.evaluationCurve}
          />

          {breakdown.total > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-black/5 dark:border-white/[0.06]">
              <p className="text-[11px] font-medium text-slate-500 dark:text-[#9C9A96]">
                {t.board.gameSummary}
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {CLASSIFICATION_ORDER.filter((cls) => breakdown.counts[cls]).map((cls) => {
                  const pair = breakdown.counts[cls]!;
                  const meta = CLASSIFICATION_META[cls];
                  return (
                    <div key={cls} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 truncate">
                        <span
                          className="w-4 text-center font-mono-tabular font-bold text-[10px]"
                          style={{ color: meta.color }}
                        >
                          {meta.symbol}
                        </span>
                        <span className="text-slate-700 dark:text-[#D5D3CE] truncate">
                          {t.classifications[cls].label}
                        </span>
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-[#9C9A96] shrink-0">
                        {pair.w}/{pair.b}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Post-Game Coach Advice */}
      {postGameMsg && (
        <CoachCommentCard
          coachId={coachId}
          language={language}
          message={postGameMsg}
          label={language === 'ro' ? 'Sfaturi post-partidă' : 'Post-Game Advice'}
          onOpenCoachMenu={onOpenCoachMenu}
        />
      )}
    </div>
  );
}
