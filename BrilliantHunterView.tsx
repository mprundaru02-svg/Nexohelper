import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol } from 'chess.js';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  Eye,
  Flame,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  BRILLIANT_PUZZLES,
  getDailyBrilliantPuzzle,
  getTodayDateKey,
} from '../data/brilliantPuzzles';
import { CLASSIFICATION_META, classifyMove } from '../engine/moveClassifier';
import { generateBrilliantHunterComment } from '../engine/coachEngine';
import { stockfishEngine } from '../engine/stockfishService';
import { TRANSLATIONS } from '../i18n/translations';
import { playMoveSound } from '../utils/sounds';
import { formatScore } from '../utils/chessHelpers';
import type {
  BoardThemeId,
  BrilliantAttempt,
  BrilliantDifficulty,
  BrilliantProgressState,
  BrilliantPuzzle,
  BrilliantTheme,
  CoachId,
  CoachSkillLevel,
  EngineLine,
  Language,
  MoveClassification,
} from '../types/chess';
import { ChessBoard } from './ChessBoard';
import { RainbowLegend } from './RainbowLegend';
import { CoachCommentCard } from './CoachCommentCard';

type HunterSubTab = 'train' | 'progress';
type PracticeMode = 'daily' | 'practice' | 'failed';
type ExplanationTab = 'accepted' | 'declined' | 'engine' | 'alternative';

interface BrilliantHunterViewProps {
  language: Language;
  coachId: CoachId;
  coachSkillLevel: CoachSkillLevel;
  coachFunnyEnabled: boolean;
  coachMotivationEnabled: boolean;
  boardTheme: BoardThemeId;
  showCoordinates: boolean;
  soundEnabled: boolean;
  engineReady: boolean;
  progress: BrilliantProgressState;
  onUpdateProgress: (next: BrilliantProgressState) => void;
  onOpenInMainBoard: (fen: string, title: string) => void;
  onOpenCoachMenu: () => void;
}

const ALL_DIFFICULTIES: BrilliantDifficulty[] = [
  'beginner',
  'intermediate',
  'advanced',
  'master',
  'grandmaster',
];

const ALL_THEMES: BrilliantTheme[] = [
  'sacrifice',
  'combination',
  'deflection',
  'discovered',
  'zwischenzug',
  'quiet',
  'mate',
];

interface SubmissionFeedback {
  solved: boolean;
  playedSan: string;
  playedUci: string;
  playedFrom: string;
  playedTo: string;
  fenAfterMove: string;
  classification: MoveClassification;
  evalBeforeText: string;
  evalAfterText: string;
  evalLossCp: number;
  engineContinuation: string[];
  engineLinesAfter: EngineLine[];
  pointsEarned: number;
  usedStockfish: boolean;
}

export function BrilliantHunterView({
  language,
  coachId,
  coachSkillLevel,
  coachFunnyEnabled,
  coachMotivationEnabled,
  boardTheme,
  showCoordinates,
  soundEnabled,
  engineReady,
  progress,
  onUpdateProgress,
  onOpenInMainBoard,
  onOpenCoachMenu,
}: BrilliantHunterViewProps) {
  const t = TRANSLATIONS[language];
  const tb = t.brilliant;

  const dailyPuzzle = useMemo(() => getDailyBrilliantPuzzle(), []);
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const isDailySolvedToday = progress.dailyCompletedDates.includes(todayKey);

  const [subTab, setSubTab] = useState<HunterSubTab>('train');
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('practice');
  const [diffFilter, setDiffFilter] = useState<BrilliantDifficulty | 'all'>('all');
  const [themeFilter, setThemeFilter] = useState<BrilliantTheme | 'all'>('all');
  const [currentPuzzleId, setCurrentPuzzleId] = useState<string>(BRILLIANT_PUZZLES[0].id);

  // Puzzle interaction state
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<SubmissionFeedback | null>(null);
  const [explanationTab, setExplanationTab] = useState<ExplanationTab>('accepted');
  const [branchStep, setBranchStep] = useState<number>(0);
  const [solutionEngineLine, setSolutionEngineLine] = useState<string[]>([]);
  const [solutionEngineLinesAfter, setSolutionEngineLinesAfter] = useState<EngineLine[]>([]);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  const puzzleLinesCacheRef = useRef<Map<string, EngineLine[]>>(new Map());
  const verifyJobRef = useRef<number>(0);

  // Filtered puzzle pool based on practiceMode + difficulty + theme
  const pool = useMemo(() => {
    if (practiceMode === 'daily') return [dailyPuzzle];
    if (practiceMode === 'failed') {
      return BRILLIANT_PUZZLES.filter((p) => progress.failedIds.includes(p.id));
    }
    return BRILLIANT_PUZZLES.filter((p) => {
      if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
      if (themeFilter !== 'all' && p.theme !== themeFilter) return false;
      return true;
    });
  }, [dailyPuzzle, diffFilter, practiceMode, progress.failedIds, themeFilter]);

  const activePuzzle: BrilliantPuzzle | null = useMemo(() => {
    if (pool.length === 0) return null;
    return pool.find((p) => p.id === currentPuzzleId) ?? pool[0];
  }, [currentPuzzleId, pool]);

  // Reset puzzle state whenever activePuzzle changes
  const resetPuzzleUi = useCallback(() => {
    verifyJobRef.current++;
    setHintLevel(0);
    setRevealed(false);
    setIsVerifying(false);
    setFeedback(null);
    setExplanationTab('accepted');
    setBranchStep(0);
    setSolutionEngineLine([]);
    setSolutionEngineLinesAfter([]);
  }, []);

  useEffect(() => {
    resetPuzzleUi();
  }, [activePuzzle?.id, resetPuzzleUi]);

  const loadPuzzle = useCallback(
    (puzzle: BrilliantPuzzle, mode: PracticeMode = 'practice') => {
      setSubTab('train');
      setPracticeMode(mode);
      if (mode === 'practice') {
        setDiffFilter('all');
        setThemeFilter('all');
      }
      setCurrentPuzzleId(puzzle.id);
      resetPuzzleUi();
    },
    [resetPuzzleUi]
  );

  // Side to move of active puzzle
  const sideToMove: 'w' | 'b' = useMemo(() => {
    if (!activePuzzle) return 'w';
    return activePuzzle.fen.split(' ')[1] === 'b' ? 'b' : 'w';
  }, [activePuzzle]);

  // Derive the board FEN & last move based on whether we're solving or stepping through an explanation branch
  const boardView = useMemo(() => {
    if (!activePuzzle) {
      return {
        fen: new Chess().fen(),
        lastMove: null as { from: string; to: string; classification?: MoveClassification } | null,
        interactive: false,
        arrows: [] as EngineLine[],
      };
    }

    // While player has not solved/revealed yet
    if (!feedback && !revealed) {
      return {
        fen: activePuzzle.fen,
        lastMove: null,
        interactive: !isVerifying,
        arrows: [] as EngineLine[],
      };
    }

    // Player made an incorrect move and hasn't revealed the solution yet
    if (feedback && !feedback.solved && !revealed) {
      return {
        fen: feedback.fenAfterMove,
        lastMove: {
          from: feedback.playedFrom,
          to: feedback.playedTo,
          classification: feedback.classification,
        },
        interactive: false,
        arrows: feedback.engineLinesAfter.slice(0, 1),
      };
    }

    // Solved or revealed: allow interactive stepping through Selected Explanation Branch
    let lineMoves: string[] = [];
    if (explanationTab === 'accepted') lineMoves = activePuzzle.ifAccepted.moves;
    else if (explanationTab === 'declined') lineMoves = activePuzzle.ifDeclined.moves;
    else if (explanationTab === 'engine') {
      lineMoves =
        solutionEngineLine.length > 0
          ? [activePuzzle.solutionSan, ...solutionEngineLine]
          : activePuzzle.ifAccepted.moves;
    } else if (explanationTab === 'alternative') {
      lineMoves = [activePuzzle.ordinaryAlternative.san];
    }

    const clampedStep = Math.max(0, Math.min(lineMoves.length, branchStep));
    const chess = new Chess(activePuzzle.fen);
    let last: { from: string; to: string; classification?: MoveClassification } | null = null;

    for (let i = 0; i < clampedStep; i++) {
      try {
        const res = chess.move(lineMoves[i]);
        if (!res) break;
        const isBrilliantFirstStep = i === 0 && explanationTab !== 'alternative';
        last = {
          from: res.from,
          to: res.to,
          classification: isBrilliantFirstStep ? 'brilliant' : undefined,
        };
      } catch {
        break;
      }
    }

    return {
      fen: chess.fen(),
      lastMove: last,
      interactive: false,
      arrows:
        clampedStep === 1 && explanationTab !== 'alternative'
          ? solutionEngineLinesAfter.slice(0, 2)
          : ([] as EngineLine[]),
    };
  }, [
    activePuzzle,
    branchStep,
    explanationTab,
    feedback,
    isVerifying,
    revealed,
    solutionEngineLine,
    solutionEngineLinesAfter,
  ]);

  // Active branch moves array for stepping UI
  const activeBranchMoves = useMemo(() => {
    if (!activePuzzle) return [];
    if (explanationTab === 'accepted') return activePuzzle.ifAccepted.moves;
    if (explanationTab === 'declined') return activePuzzle.ifDeclined.moves;
    if (explanationTab === 'engine') {
      return solutionEngineLine.length > 0
        ? [activePuzzle.solutionSan, ...solutionEngineLine]
        : activePuzzle.ifAccepted.moves;
    }
    return [activePuzzle.ordinaryAlternative.san];
  }, [activePuzzle, explanationTab, solutionEngineLine]);

  // Fetch real Stockfish continuation right after the Brilliant move whenever revealed or solved
  const ensureSolutionContinuation = useCallback(
    async (puzzle: BrilliantPuzzle) => {
      if (!engineReady) return;
      try {
        const chess = new Chess(puzzle.fen);
        const m = chess.move(puzzle.solutionSan);
        if (!m) return;
        const afterFen = chess.fen();
        let afterLines = puzzleLinesCacheRef.current.get(afterFen);
        if (!afterLines) {
          afterLines = await stockfishEngine.analyze(afterFen, 10, 2, () => {});
          if (afterLines.length > 0) {
            puzzleLinesCacheRef.current.set(afterFen, afterLines);
          }
        }
        if (afterLines && afterLines.length > 0) {
          setSolutionEngineLinesAfter(afterLines);
          setSolutionEngineLine(afterLines[0].pvSan.slice(0, 7));
        }
      } catch {
        // Leave fallback explanation line if engine is interrupted
      }
    },
    [engineReady]
  );

  // Handle player attempting a move on the puzzle board — ALWAYS verified with real Stockfish!
  const handlePlayerMove = useCallback(
    (from: string, to: string, promotion?: PieceSymbol): boolean => {
      if (!activePuzzle || isVerifying || feedback || revealed) return false;
      const chess = new Chess(activePuzzle.fen);
      let res;
      try {
        res = chess.move({ from, to, promotion });
      } catch {
        return false;
      }
      if (!res) return false;

      const playedUci = `${res.from}${res.to}${res.promotion ?? ''}`;
      const fenAfter = chess.fen();
      const isMatch = playedUci === activePuzzle.solutionUci;
      const isCheckmate = chess.isCheckmate();
      const inCheck = chess.inCheck();

      if (soundEnabled) {
        if (isCheckmate) playMoveSound('gameover');
        else if (inCheck) playMoveSound('check');
        else if (res.captured) playMoveSound('capture');
        else playMoveSound('move');
      }

      const myJob = ++verifyJobRef.current;
      setIsVerifying(true);

      void (async () => {

      let classification: MoveClassification = isMatch ? 'brilliant' : 'mistake';
      let evalBeforeText = '—';
      let evalAfterText = '—';
      let evalLossCp = 0;
      let engineContinuation: string[] = [];
      let engineLinesAfter: EngineLine[] = [];
      let usedStockfish = false;

      try {
        if (engineReady) {
          let beforeLines = puzzleLinesCacheRef.current.get(activePuzzle.fen);
          if (!beforeLines) {
            beforeLines = await stockfishEngine.analyze(activePuzzle.fen, 10, 3, () => {});
            if (beforeLines.length > 0) {
              puzzleLinesCacheRef.current.set(activePuzzle.fen, beforeLines);
            }
          }
          if (myJob !== verifyJobRef.current) return;

          let afterLines = puzzleLinesCacheRef.current.get(fenAfter);
          if (!afterLines) {
            afterLines = await stockfishEngine.analyze(fenAfter, 9, 2, () => {});
            if (afterLines.length > 0) {
              puzzleLinesCacheRef.current.set(fenAfter, afterLines);
            }
          }
          if (myJob !== verifyJobRef.current) return;

          if (beforeLines.length > 0 && afterLines.length > 0) {
            usedStockfish = true;
            const scoreBefore = beforeLines[0].score;
            const scoreAfter = afterLines[0].score;
            evalBeforeText = formatScore(scoreBefore);
            evalAfterText = chess.isCheckmate()
              ? res.color === 'w'
                ? '#0'
                : '-#0'
              : formatScore(scoreAfter);
            engineLinesAfter = afterLines;
            engineContinuation = afterLines[0].pvSan.slice(0, 6);

            const clsRes = classifyMove({
              fenBefore: activePuzzle.fen,
              fenAfter,
              moveUci: playedUci,
              moverColor: res.color,
              linesBefore: beforeLines,
              scoreAfter,
              isCheckmate: chess.isCheckmate(),
            });
            evalLossCp = clsRes.evalLossCp;
            // Ensure solved brilliant puzzle matches rainbow brilliant badge when Stockfish agrees it's top/near-top
            classification = isMatch && evalLossCp <= 25 ? 'brilliant' : clsRes.classification;

            if (isMatch) {
              setSolutionEngineLinesAfter(afterLines);
              setSolutionEngineLine(engineContinuation);
            }
          }
        }
      } catch {
        // Fallback to legal match check if Stockfish was busy/interrupted
      }

      if (myJob !== verifyJobRef.current) return;
      setIsVerifying(false);

      const solved = isMatch;
      const pointsEarned = solved
        ? Math.max(
            Math.round(activePuzzle.scorePoints * 0.5),
            activePuzzle.scorePoints - hintLevel * 25
          )
        : 0;

      setFeedback({
        solved,
        playedSan: res.san,
        playedUci,
        playedFrom: res.from,
        playedTo: res.to,
        fenAfterMove: fenAfter,
        classification,
        evalBeforeText,
        evalAfterText,
        evalLossCp,
        engineContinuation,
        engineLinesAfter,
        pointsEarned,
        usedStockfish,
      });

      if (solved) {
        setBranchStep(1);
        setExplanationTab('accepted');
      }

      // Persist attempt & stats to localStorage
      const attempt: BrilliantAttempt = {
        puzzleId: activePuzzle.id,
        theme: activePuzzle.theme,
        difficulty: activePuzzle.difficulty,
        solved,
        classification,
        playedSan: res.san,
        evalLossCp,
        pointsEarned,
        usedHint: hintLevel > 0,
        timestamp: Date.now(),
      };

      const nextStreak = solved ? progress.streak + 1 : 0;
      const nextCompleted = solved
        ? Array.from(new Set([...progress.completedIds, activePuzzle.id]))
        : progress.completedIds;
      const nextFailed = solved
        ? progress.failedIds.filter((id) => id !== activePuzzle.id)
        : Array.from(new Set([...progress.failedIds, activePuzzle.id]));
      const nextDailyDates =
        solved && activePuzzle.id === dailyPuzzle.id
          ? Array.from(new Set([...progress.dailyCompletedDates, todayKey]))
          : progress.dailyCompletedDates;
      const isNewBrilliant =
        solved && !progress.completedIds.includes(activePuzzle.id);

      onUpdateProgress({
        score: progress.score + pointsEarned,
        streak: nextStreak,
        bestStreak: Math.max(progress.bestStreak, nextStreak),
        brilliantsFound: progress.brilliantsFound + (isNewBrilliant ? 1 : 0),
        completedIds: nextCompleted,
        failedIds: nextFailed,
        dailyCompletedDates: nextDailyDates,
        attempts: [attempt, ...progress.attempts].slice(0, 200),
      });
      })();

      return true;
    },
    [
      activePuzzle,
      dailyPuzzle.id,
      engineReady,
      feedback,
      hintLevel,
      isVerifying,
      onUpdateProgress,
      progress,
      revealed,
      soundEnabled,
      todayKey,
    ]
  );

  const handleReveal = useCallback(() => {
    if (!activePuzzle) return;
    setRevealed(true);
    setExplanationTab('accepted');
    setBranchStep(1);
    ensureSolutionContinuation(activePuzzle);
  }, [activePuzzle, ensureSolutionContinuation]);

  const handleNextPuzzle = useCallback(() => {
    if (pool.length === 0) return;
    const idx = pool.findIndex((p) => p.id === activePuzzle?.id);
    const next = pool[(idx + 1) % pool.length];
    setCurrentPuzzleId(next.id);
    resetPuzzleUi();
  }, [activePuzzle?.id, pool, resetPuzzleUi]);

  // Analytics & Personal Coach calculations from real user attempt history
  const stats = useMemo(() => {
    const classCounts: Partial<Record<MoveClassification, number>> = {};
    const themeStats: Record<BrilliantTheme, { total: number; solved: number }> = {
      sacrifice: { total: 0, solved: 0 },
      combination: { total: 0, solved: 0 },
      deflection: { total: 0, solved: 0 },
      discovered: { total: 0, solved: 0 },
      zwischenzug: { total: 0, solved: 0 },
      quiet: { total: 0, solved: 0 },
      mate: { total: 0, solved: 0 },
    };

    let solvedCount = 0;
    for (const a of progress.attempts) {
      classCounts[a.classification] = (classCounts[a.classification] ?? 0) + 1;
      themeStats[a.theme].total += 1;
      if (a.solved) {
        themeStats[a.theme].solved += 1;
        solvedCount += 1;
      }
    }

    const themeAccuracy = ALL_THEMES.map((theme) => {
      const s = themeStats[theme];
      return {
        theme,
        total: s.total,
        solved: s.solved,
        pct: s.total > 0 ? Math.round((s.solved / s.total) * 100) : null,
      };
    });

    const weaknesses = themeAccuracy
      .filter((x) => x.total > 0 && x.pct !== null && x.pct < 80)
      .sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0));

    const recommended = BRILLIANT_PUZZLES.filter((p) => {
      if (progress.failedIds.includes(p.id)) return true;
      if (weaknesses.some((w) => w.theme === p.theme) && !progress.completedIds.includes(p.id)) {
        return true;
      }
      return false;
    }).slice(0, 4);

    const overallAccuracy =
      progress.attempts.length > 0
        ? Math.round((solvedCount / progress.attempts.length) * 100)
        : 0;

    return {
      classCounts,
      themeAccuracy,
      weaknesses,
      recommended:
        recommended.length > 0
          ? recommended
          : BRILLIANT_PUZZLES.filter((p) => !progress.completedIds.includes(p.id)).slice(0, 4),
      overallAccuracy,
    };
  }, [progress.attempts, progress.completedIds, progress.failedIds]);

  const hintStartSquare = activePuzzle ? activePuzzle.solutionUci.slice(0, 2) : '';

  return (
    <div className="space-y-4">
      {/* Hero Banner with Rainbow of Brilliance */}
      <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] overflow-hidden shadow-sm">
        <div className="h-1.5 w-full rainbow-bar" />
        <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <Sparkles className="w-5 h-5 text-fuchsia-500 shrink-0" />
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight rainbow-text">
                {tb.title}
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#BAB7B2] max-w-2xl">
              {tb.subtitle}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#9C9A96]">
              {tb.disclaimer}
            </p>
          </div>

          {/* Live Stats Strip */}
          <div className="grid grid-cols-4 gap-2 shrink-0">
            <div className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#1E1C1A] text-center min-w-[68px]">
              <p className="text-[10px] text-slate-500 dark:text-[#9C9A96] flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-amber-500" />
                {tb.score}
              </p>
              <p className="text-base font-mono-tabular font-bold text-slate-900 dark:text-white">
                {progress.score}
              </p>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#1E1C1A] text-center min-w-[68px]">
              <p className="text-[10px] text-slate-500 dark:text-[#9C9A96] flex items-center justify-center gap-1">
                <Flame className="w-3 h-3 text-orange-500" />
                {tb.streak}
              </p>
              <p className="text-base font-mono-tabular font-bold text-slate-900 dark:text-white">
                {progress.streak}
              </p>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#1E1C1A] text-center min-w-[68px]">
              <p className="text-[10px] text-slate-500 dark:text-[#9C9A96]">
                {tb.found}
              </p>
              <p className="text-base font-mono-tabular font-bold rainbow-text">
                {progress.brilliantsFound}
              </p>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#1E1C1A] text-center min-w-[68px]">
              <p className="text-[10px] text-slate-500 dark:text-[#9C9A96]">
                {tb.solved}
              </p>
              <p className="text-base font-mono-tabular font-bold text-slate-900 dark:text-white">
                {progress.completedIds.length}/{BRILLIANT_PUZZLES.length}
              </p>
            </div>
          </div>
        </div>

        {/* Mode Switcher Bar */}
        <div className="px-4 sm:px-5 py-2.5 bg-slate-50 dark:bg-[#21201D] border-t border-black/5 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSubTab('train');
                setPracticeMode('daily');
                setCurrentPuzzleId(dailyPuzzle.id);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                subTab === 'train' && practiceMode === 'daily'
                  ? 'rainbow-brilliant text-white shadow-sm'
                  : 'bg-white dark:bg-[#2E2C29] text-slate-700 dark:text-[#D5D3CE] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              {tb.dailyChallenge}
              {isDailySolvedToday && <CheckCircle2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('train');
                setPracticeMode('practice');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                subTab === 'train' && practiceMode === 'practice'
                  ? 'bg-[#3B82F6] text-white'
                  : 'bg-white dark:bg-[#2E2C29] text-slate-700 dark:text-[#D5D3CE] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              {tb.practiceMode}
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('train');
                setPracticeMode('failed');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                subTab === 'train' && practiceMode === 'failed'
                  ? 'bg-orange-500 text-white'
                  : 'bg-white dark:bg-[#2E2C29] text-slate-700 dark:text-[#D5D3CE] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {tb.replayFailed} ({progress.failedIds.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSubTab(subTab === 'progress' ? 'train' : 'progress')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'progress'
                ? 'bg-purple-600 text-white'
                : 'bg-white dark:bg-[#2E2C29] text-slate-700 dark:text-[#D5D3CE] hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            {tb.progressTab}
          </button>
        </div>
      </section>

      {/* ── TRAIN VIEW ─────────────────────────────────────────────────────── */}
      {subTab === 'train' && (
        <div className="space-y-4">
          {/* Filters (Practice mode only) */}
          {practiceMode === 'practice' && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value as BrilliantDifficulty | 'all')}
                className="h-9 px-3 rounded-lg text-xs font-medium bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-900 dark:text-[#F1F0EE]"
              >
                <option value="all">{tb.allDifficulties}</option>
                {ALL_DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {tb.difficulties[d]}
                  </option>
                ))}
              </select>
              <select
                value={themeFilter}
                onChange={(e) => setThemeFilter(e.target.value as BrilliantTheme | 'all')}
                className="h-9 px-3 rounded-lg text-xs font-medium bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-900 dark:text-[#F1F0EE]"
              >
                <option value="all">{tb.allThemes}</option>
                {ALL_THEMES.map((th) => (
                  <option key={th} value={th}>
                    {tb.themes[th]}
                  </option>
                ))}
              </select>
              <span className="text-xs text-slate-500 dark:text-[#9C9A96] font-mono-tabular">
                {pool.length} puzzles
              </span>
            </div>
          )}

          {!activePuzzle ? (
            <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-8 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-[#BAB7B2]">
                {practiceMode === 'failed'
                  ? tb.noFailedPuzzles
                  : 'No puzzles match this filter combination.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setPracticeMode('practice');
                  setDiffFilter('all');
                  setThemeFilter('all');
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-[#81B64C] hover:bg-[#95C563] text-white cursor-pointer"
              >
                {tb.practiceMode}
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
              {/* Interactive Puzzle Chessboard */}
              <div className="lg:col-span-6 xl:col-span-6 flex flex-col items-center">
                <div className="w-full max-w-[560px] space-y-2">
                  <div className="flex items-center justify-between gap-2 px-1 text-xs">
                    <span className="font-semibold text-slate-800 dark:text-[#E5E3DE] truncate">
                      {sideToMove === 'w' ? tb.whiteToPlay : tb.blackToPlay}
                    </span>
                    <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#9C9A96]">
                      {tb.difficulties[activePuzzle.difficulty]} · {tb.themes[activePuzzle.theme]} · +{activePuzzle.scorePoints}
                    </span>
                  </div>

                  <ChessBoard
                    fen={boardView.fen}
                    flipped={sideToMove === 'b'}
                    boardTheme={boardTheme}
                    showCoordinates={showCoordinates}
                    showArrows={boardView.arrows.length > 0}
                    showArrowNumbers={true}
                    showClassifications={true}
                    engineLines={boardView.arrows}
                    lastMove={boardView.lastMove}
                    interactive={boardView.interactive}
                    allowedColor={sideToMove}
                    language={language}
                    onMove={handlePlayerMove}
                  />

                  <div className="px-1 pt-1">
                    <RainbowLegend language={language} title={tb.rainbowTitle} />
                  </div>
                </div>
              </div>

              {/* Right Coach & Explanation Column */}
              <div className="lg:col-span-6 xl:col-span-6 space-y-3 min-w-0">
                {/* Puzzle Briefing Card */}
                <section
                  className={`rounded-xl p-4 space-y-3 shadow-sm ${
                    feedback?.solved || revealed
                      ? 'rainbow-border'
                      : 'bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                          {activePuzzle.title[language]}
                        </h2>
                        {progress.completedIds.includes(activePuzzle.id) && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-[#9C9A96]">
                        {activePuzzle.source}
                      </p>
                    </div>
                    <span className="text-xs font-mono-tabular font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1E1C1A] text-slate-700 dark:text-[#D5D3CE] shrink-0">
                      {tb.difficulties[activePuzzle.difficulty]}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-[#E5E3DE] leading-relaxed">
                    {activePuzzle.prompt[language]}
                  </p>

                  {/* Hints / Solving controls */}
                  {!feedback && !revealed && (
                    <div className="space-y-2 pt-1">
                      {hintLevel >= 1 && (
                        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-800 dark:text-amber-200">
                          {activePuzzle.hint[language]}
                          {hintLevel >= 2 && (
                            <p className="mt-1 font-mono-tabular font-semibold">
                              {tb.hintSquarePrefix} <strong>{hintStartSquare.toUpperCase()}</strong>.
                            </p>
                          )}
                        </div>
                      )}
                      {isVerifying && (
                        <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 font-medium">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {tb.analyzingMove}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setHintLevel((h) => (h === 0 ? 1 : 2))}
                          disabled={hintLevel === 2}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 disabled:opacity-40 cursor-pointer"
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          {hintLevel === 0 ? tb.hintBtn : tb.showHintSquare}
                        </button>
                        <button
                          type="button"
                          onClick={handleReveal}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#302E2B] text-slate-700 dark:text-[#D5D3CE] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {tb.revealBtn}
                        </button>
                        <button
                          type="button"
                          onClick={handleNextPuzzle}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-[#BAB7B2] hover:bg-black/5 dark:hover:bg-white/10 ml-auto cursor-pointer"
                        >
                          {tb.nextBtn}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Stockfish Verification Feedback */}
                  {feedback && (
                    <div
                      className={`p-3.5 rounded-lg border space-y-2 ${
                        feedback.solved
                          ? 'bg-fuchsia-500/10 border-fuchsia-400/40'
                          : 'bg-orange-500/10 border-orange-500/35'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold font-mono-tabular text-white shrink-0 ${
                              CLASSIFICATION_META[feedback.classification].isRainbow
                                ? 'rainbow-brilliant'
                                : ''
                            }`}
                            style={
                              CLASSIFICATION_META[feedback.classification].isRainbow
                                ? undefined
                                : { backgroundColor: CLASSIFICATION_META[feedback.classification].color }
                            }
                          >
                            {CLASSIFICATION_META[feedback.classification].symbol}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-bold truncate ${
                                feedback.solved
                                  ? 'rainbow-text'
                                  : 'text-orange-700 dark:text-orange-300'
                              }`}
                            >
                              {feedback.solved ? tb.youFoundIt : tb.notQuite}
                            </p>
                            <p className="text-[11px] text-slate-600 dark:text-[#BAB7B2]">
                              {tb.yourMove}: <strong className="font-mono-tabular">{feedback.playedSan}</strong> ({t.classifications[feedback.classification].label})
                            </p>
                          </div>
                        </div>
                        {feedback.solved && feedback.pointsEarned > 0 && (
                          <span className="text-sm font-mono-tabular font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                            +{feedback.pointsEarned}
                          </span>
                        )}
                      </div>

                      {feedback.usedStockfish && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono-tabular text-slate-600 dark:text-[#C5C3BE] pt-1 border-t border-black/5 dark:border-white/10">
                          <span>
                            {tb.engineEval}: {feedback.evalBeforeText} → {feedback.evalAfterText}
                          </span>
                          {feedback.evalLossCp > 0 && (
                            <span>
                              {tb.evalLoss}: {(feedback.evalLossCp / 100).toFixed(2)}
                            </span>
                          )}
                        </div>
                      )}

                      {!feedback.solved && !revealed && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={resetPuzzleUi}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-[#81B64C] hover:bg-[#95C563] text-white cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            {tb.retryBtn}
                          </button>
                          <button
                            type="button"
                            onClick={handleReveal}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-200 dark:bg-[#302E2B] text-slate-800 dark:text-[#E5E3DE] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {tb.revealBtn}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {feedback && activePuzzle && (
                    <CoachCommentCard
                      coachId={coachId}
                      language={language}
                      highlightRainbow={feedback.solved}
                      message={generateBrilliantHunterComment({
                        coachId,
                        language,
                        skillLevel: coachSkillLevel,
                        puzzle: activePuzzle,
                        solved: feedback.solved,
                        classification: feedback.classification,
                        playedSan: feedback.playedSan,
                        funnyEnabled: coachFunnyEnabled,
                        motivationEnabled: coachMotivationEnabled,
                      })}
                      onOpenCoachMenu={onOpenCoachMenu}
                    />
                  )}
                </section>

                {/* Full Deep Explanation Panel (visible once solved or revealed) */}
                {(feedback?.solved || revealed) && (
                  <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-4 space-y-4 shadow-sm">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/5 dark:border-white/[0.08]">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md rainbow-brilliant text-white font-mono-tabular text-xs font-bold">
                          {activePuzzle.solutionSan} !!
                        </span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-[#D5D3CE]">
                          {tb.bestMove}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenInMainBoard(activePuzzle.fen, activePuzzle.title[language])
                        }
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        {tb.openInBoard}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {tb.whySpecial}
                        </h3>
                        <p className="text-slate-600 dark:text-[#BAB7B2] leading-relaxed">
                          {activePuzzle.whySpecial[language]}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {tb.tacticalIdea}
                        </h3>
                        <p className="text-slate-600 dark:text-[#BAB7B2] leading-relaxed">
                          {activePuzzle.tacticalIdea[language]}
                        </p>
                      </div>
                    </div>

                    {/* Interactive Comparison Tabs */}
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {(
                          [
                            ['accepted', tb.tabAccepted],
                            ['declined', tb.tabDeclined],
                            ['engine', tb.tabEngine],
                            ['alternative', tb.tabAlternative],
                          ] as Array<[ExplanationTab, string]>
                        ).map(([tabId, label]) => (
                          <button
                            key={tabId}
                            type="button"
                            onClick={() => {
                              setExplanationTab(tabId);
                              setBranchStep(1);
                              if (tabId === 'engine' && solutionEngineLine.length === 0) {
                                ensureSolutionContinuation(activePuzzle);
                              }
                            }}
                            className={`px-2 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                              explanationTab === tabId
                                ? 'bg-[#3B82F6] text-white'
                                : 'bg-slate-100 dark:bg-[#1E1C1A] text-slate-600 dark:text-[#BAB7B2] hover:bg-black/5 dark:hover:bg-white/10'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] space-y-2.5">
                        <div className="flex items-center flex-wrap gap-1.5 font-mono-tabular text-xs">
                          {activeBranchMoves.map((mv, idx) => (
                            <button
                              key={`${explanationTab}-${idx}`}
                              type="button"
                              onClick={() => setBranchStep(idx + 1)}
                              className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                                branchStep === idx + 1
                                  ? 'bg-[#81B64C] text-white font-bold'
                                  : 'bg-white dark:bg-[#2E2C29] text-slate-800 dark:text-[#E5E3DE] hover:bg-black/10 dark:hover:bg-white/10'
                              }`}
                            >
                              {mv}
                            </button>
                          ))}
                        </div>

                        <p className="text-xs text-slate-700 dark:text-[#D5D3CE] leading-relaxed">
                          {explanationTab === 'accepted' && activePuzzle.ifAccepted.explanation[language]}
                          {explanationTab === 'declined' && activePuzzle.ifDeclined.explanation[language]}
                          {explanationTab === 'engine' &&
                            (solutionEngineLine.length > 0
                              ? `${tb.engineEval}: ${activePuzzle.solutionSan} → ${solutionEngineLine.join(' ')}`
                              : tb.analyzingMove)}
                          {explanationTab === 'alternative' &&
                            `${activePuzzle.ordinaryAlternative.san}: ${activePuzzle.ordinaryAlternative.explanation[language]}`}
                        </p>

                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setBranchStep(0)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-white dark:bg-[#2E2C29] text-slate-700 dark:text-[#D5D3CE] cursor-pointer"
                          >
                            <ChevronsLeft className="w-3 h-3" />
                            {tb.stepReset}
                          </button>
                          <button
                            type="button"
                            onClick={() => setBranchStep((s) => Math.max(0, s - 1))}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-white dark:bg-[#2E2C29] text-slate-700 dark:text-[#D5D3CE] cursor-pointer"
                          >
                            <ChevronLeft className="w-3 h-3" />
                            {tb.stepPrev}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setBranchStep((s) => Math.min(activeBranchMoves.length, s + 1))
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium bg-white dark:bg-[#2E2C29] text-slate-700 dark:text-[#D5D3CE] cursor-pointer"
                          >
                            {tb.stepNext}
                            <ChevronRight className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={handleNextPuzzle}
                            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-[#81B64C] hover:bg-[#95C563] text-white cursor-pointer"
                          >
                            {tb.nextBtn}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Quick Puzzle Selector Strip */}
                {pool.length > 1 && (
                  <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-3">
                    <div className="flex flex-wrap gap-1.5">
                      {pool.map((p, idx) => {
                        const isActive = p.id === activePuzzle.id;
                        const isDone = progress.completedIds.includes(p.id);
                        const isFail = progress.failedIds.includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setCurrentPuzzleId(p.id)}
                            className={`w-8 h-8 rounded-md text-xs font-mono-tabular font-bold transition-colors cursor-pointer ${
                              isActive
                                ? 'rainbow-brilliant text-white ring-2 ring-white/60'
                                : isDone
                                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                  : isFail
                                    ? 'bg-orange-500/20 text-orange-700 dark:text-orange-300'
                                    : 'bg-slate-100 dark:bg-[#1E1C1A] text-slate-600 dark:text-[#BAB7B2] hover:bg-black/10 dark:hover:bg-white/10'
                            }`}
                            title={p.title[language]}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── PROGRESS & PERSONAL COACH VIEW ─────────────────────────────────── */}
      {subTab === 'progress' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Rainbow Progression + Trend */}
          <div className="lg:col-span-7 space-y-4">
            <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-5 space-y-4 shadow-sm">
              <RainbowLegend
                language={language}
                title={tb.rainbowTitle}
                counts={stats.classCounts}
              />

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-black/5 dark:border-white/[0.06]">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-[#9C9A96]">
                    {tb.attemptsLabel}
                  </p>
                  <p className="text-xl font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {progress.attempts.length}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-[#9C9A96]">
                    {tb.accuracyLabel}
                  </p>
                  <p className="text-xl font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {stats.overallAccuracy}%
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-[#9C9A96]">
                    {tb.bestStreak}
                  </p>
                  <p className="text-xl font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {progress.bestStreak}
                  </p>
                </div>
              </div>

              {/* Recent Solve Trend */}
              {progress.attempts.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-black/5 dark:border-white/[0.06]">
                  <p className="text-xs font-semibold text-slate-700 dark:text-[#D5D3CE]">
                    {tb.trendTitle}
                  </p>
                  <div className="flex items-end gap-1.5 h-16 px-2 py-2 rounded-lg bg-slate-50 dark:bg-[#1E1C1A]">
                    {progress.attempts
                      .slice(0, 20)
                      .reverse()
                      .map((a, idx) => {
                        const meta = CLASSIFICATION_META[a.classification];
                        return (
                          <div
                            key={`${a.timestamp}-${idx}`}
                            className={`flex-1 min-w-[6px] rounded-t-sm transition-all ${
                              meta.isRainbow ? 'rainbow-brilliant' : ''
                            }`}
                            style={{
                              height: a.solved ? '100%' : '38%',
                              backgroundColor: meta.isRainbow ? undefined : meta.color,
                            }}
                            title={`${a.playedSan} · ${t.classifications[a.classification].label}`}
                          />
                        );
                      })}
                  </div>
                </div>
              )}
            </section>

            {/* Theme Accuracy Breakdown */}
            <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-5 space-y-3 shadow-sm">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {tb.categoryMastery}
              </h2>
              <div className="space-y-2.5">
                {stats.themeAccuracy.map((row) => (
                  <div key={row.theme} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-[#D5D3CE]">
                        {tb.themes[row.theme]}
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-[#9C9A96]">
                        {row.total > 0 ? `${row.solved}/${row.total} (${row.pct}%)` : '—'}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-[#1E1C1A] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          row.pct === null
                            ? ''
                            : row.pct >= 80
                              ? 'bg-[#22C55E]'
                              : row.pct >= 50
                                ? 'bg-[#3B82F6]'
                                : 'bg-[#F97316]'
                        }`}
                        style={{ width: `${row.pct ?? 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Personal Coach & Completed Brilliants */}
          <div className="lg:col-span-5 space-y-4">
            <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-5 space-y-3 shadow-sm">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {tb.weaknessCoach}
              </h2>
              {stats.weaknesses.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-[#9C9A96]">
                  {tb.noWeaknessesYet}
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-600 dark:text-[#BAB7B2]">
                    {tb.weaknessHint}
                  </p>
                  <div className="space-y-1.5">
                    {stats.weaknesses.map((w) => (
                      <div
                        key={w.theme}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-orange-500/10 border border-orange-500/25 text-xs"
                      >
                        <span className="font-semibold text-orange-700 dark:text-orange-300">
                          {tb.themes[w.theme]}
                        </span>
                        <span className="font-mono-tabular text-orange-600 dark:text-orange-200">
                          {w.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-black/5 dark:border-white/[0.06] space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-[#D5D3CE]">
                  {tb.recommendedForYou}
                </p>
                {stats.recommended.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => loadPuzzle(p, 'practice')}
                    className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {p.title[language]}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-[#9C9A96]">
                        {tb.difficulties[p.difficulty]} · {tb.themes[p.theme]}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </section>

            {/* Saved Completed Puzzles */}
            <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {tb.completedLibrary}
                </h2>
                <span className="text-xs font-mono-tabular text-slate-500 dark:text-[#9C9A96]">
                  {progress.completedIds.length}
                </span>
              </div>

              {progress.completedIds.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-[#9C9A96]">
                  {tb.noCompletedYet}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-[260px] overflow-y-auto nexo-scroll">
                  {progress.completedIds.map((id) => {
                    const p = BRILLIANT_PUZZLES.find((x) => x.id === id);
                    if (!p) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#1E1C1A]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {p.title[language]}
                          </p>
                          <p className="text-[10px] font-mono-tabular rainbow-text font-bold">
                            {p.solutionSan} !! · {tb.difficulties[p.difficulty]}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => loadPuzzle(p, 'practice')}
                          className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
                        >
                          {tb.retryBtn}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Reset Stats (two-step inline confirmation) */}
              <div className="pt-3 border-t border-black/5 dark:border-white/[0.06] flex justify-end">
                {confirmReset ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-1 rounded text-xs text-slate-600 dark:text-[#BAB7B2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      {t.actions.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateProgress({
                          score: 0,
                          streak: 0,
                          bestStreak: 0,
                          brilliantsFound: 0,
                          completedIds: [],
                          failedIds: [],
                          dailyCompletedDates: [],
                          attempts: [],
                        });
                        setConfirmReset(false);
                      }}
                      className="px-3 py-1 rounded text-xs font-bold bg-red-600 hover:bg-red-500 text-white cursor-pointer"
                    >
                      {t.actions.reset}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {tb.resetProgress}
                  </button>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
