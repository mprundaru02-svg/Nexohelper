import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Color, type PieceSymbol } from 'chess.js';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Flame,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Shuffle,
  Target,
  Undo2,
} from 'lucide-react';
import {
  OPENING_LESSONS,
  type DeviationBranch,
  type LessonCategory,
  type MoveIntent,
  type OpeningLesson,
} from '../data/openingLessons';
import {
  buildAdaptiveAdvice,
  detectLessonDeviation,
  inferMoveIntent,
} from '../engine/openingAdvisor';
import { classifyMove } from '../engine/moveClassifier';
import { stockfishEngine } from '../engine/stockfishService';
import { TRANSLATIONS } from '../i18n/translations';
import { formatScore } from '../utils/chessHelpers';
import { playMoveSound } from '../utils/sounds';
import { COACH_PROFILES } from '../data/coaches';
import type {
  BoardThemeId,
  CoachId,
  CoachSkillLevel,
  EngineLine,
  EngineScore,
  Language,
  MoveClassification,
} from '../types/chess';
import { ChessBoard } from './ChessBoard';
import { EvaluationBar } from './EvaluationBar';
import { CoachAvatar } from './CoachAvatar';

type OpponentMode = 'book' | 'adaptive' | 'deviate' | 'manual';
type BottomTab = 'radar' | 'gambit' | 'branches';

interface MoveFeedback {
  san: string;
  classification: MoveClassification;
  verdict: 'correct' | 'alternative' | 'mistake';
  title: string;
  detail: string;
  evalBeforeText: string;
  evalAfterText: string;
  bestSan?: string;
}

interface OpeningTrainerViewProps {
  language: Language;
  coachId: CoachId;
  coachSkillLevel: CoachSkillLevel;
  boardTheme: BoardThemeId;
  showCoordinates: boolean;
  soundEnabled: boolean;
  engineReady: boolean;
  externalLesson?: OpeningLesson | null;
  onClearExternalLesson?: () => void;
  onOpenCoachMenu: () => void;
}

const INITIAL_FEN = new Chess().fen();

const INTENT_COLORS: Record<MoveIntent, string> = {
  center: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
  develop: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  capture: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  defend: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
  attack: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  sacrifice: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30',
  castle: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
  exchange: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  escape: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
};

function sanToUci(fen: string, san: string): string | null {
  try {
    const c = new Chess(fen);
    const m = c.move(san);
    if (!m) return null;
    return `${m.from}${m.to}${m.promotion ?? ''}`;
  } catch {
    return null;
  }
}

export function OpeningTrainerView({
  language,
  coachId,
  coachSkillLevel,
  boardTheme,
  showCoordinates,
  soundEnabled,
  engineReady,
  externalLesson,
  onClearExternalLesson,
  onOpenCoachMenu,
}: OpeningTrainerViewProps) {
  const t = TRANSLATIONS[language];
  const tt = t.trainer;
  const coach = COACH_PROFILES[coachId];

  const [categoryFilter, setCategoryFilter] = useState<LessonCategory | 'all'>('all');
  const [activeLesson, setActiveLesson] = useState<OpeningLesson | null>(null);
  const [userColor, setUserColor] = useState<Color>('b');
  const [opponentMode, setOpponentMode] = useState<OpponentMode>('adaptive');
  const [activeBranch, setActiveBranch] = useState<DeviationBranch | null>(null);
  const [historySan, setHistorySan] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string; classification?: MoveClassification } | null>(null);

  const [hintShown, setHintShown] = useState<boolean>(false);
  const [arrowRevealed, setArrowRevealed] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isOppThinking, setIsOppThinking] = useState<boolean>(false);
  const [engineLines, setEngineLines] = useState<EngineLine[]>([]);
  const [engineFen, setEngineFen] = useState<string>(INITIAL_FEN);
  const [lastFeedback, setLastFeedback] = useState<MoveFeedback | null>(null);
  const [bottomTab, setBottomTab] = useState<BottomTab>('radar');
  const [gambitPreviewMode, setGambitPreviewMode] = useState<'accepted' | 'declined'>('accepted');
  const [gambitPreviewStep, setGambitPreviewStep] = useState<number>(0);

  const jobRef = useRef<number>(0);
  const oppTimerRef = useRef<number | null>(null);
  const linesCacheRef = useRef<Map<string, EngineLine[]>>(new Map());
  const pendingDeviationFlagRef = useRef<boolean>(false);

  // Sync external lesson launched from Encyclopedia
  useEffect(() => {
    if (externalLesson) {
      startLesson(externalLesson, externalLesson.defaultSide, null);
      onClearExternalLesson?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalLesson]);

  // Compute current position derived strictly from historySan
  const positionState = useMemo(() => {
    const chess = new Chess();
    let prevSan: string | undefined;
    for (let i = 0; i < historySan.length; i++) {
      const m = chess.move(historySan[i]);
      if (!m) break;
      prevSan = m.san;
    }
    return {
      fen: chess.fen(),
      turn: chess.turn(),
      inCheck: chess.inCheck(),
      isGameOver: chess.isGameOver(),
      isCheckmate: chess.isCheckmate(),
      prevSan,
    };
  }, [historySan]);

  const currentFen = positionState.fen;
  const currentPly = historySan.length;
  const isUserTurn = positionState.turn === userColor && !positionState.isGameOver;

  // Detect deviations against active lesson/branch
  const deviationStatus = useMemo(() => {
    if (!activeLesson) {
      return { deviated: false, isOffBook: false, matchedBranch: null as DeviationBranch | null };
    }
    return detectLessonDeviation(activeLesson, activeBranch, historySan);
  }, [activeBranch, activeLesson, historySan]);

  // Auto-lock onto matched named branch when opponent plays a known deviation
  useEffect(() => {
    if (deviationStatus.matchedBranch && deviationStatus.matchedBranch.id !== activeBranch?.id) {
      setActiveBranch(deviationStatus.matchedBranch);
    }
  }, [activeBranch?.id, deviationStatus.matchedBranch]);

  const activeRefMoves = useMemo(() => {
    if (!activeLesson) return [];
    return activeBranch ? activeBranch.moves : activeLesson.moves;
  }, [activeBranch, activeLesson]);

  const isVariationComplete = useMemo(() => {
    if (!activeLesson || deviationStatus.isOffBook) return false;
    return currentPly >= activeRefMoves.length && activeRefMoves.length > 0;
  }, [activeLesson, activeRefMoves.length, currentPly, deviationStatus.isOffBook]);

  // Lookup current lesson step note (supports both main line and branch follow-up notes!)
  const currentStepInfo = useMemo(() => {
    if (!activeLesson || deviationStatus.isOffBook || currentPly >= activeRefMoves.length) {
      return null;
    }
    if (!isUserTurn) return null;
    const expectedSan = activeRefMoves[currentPly];
    if (!expectedSan) return null;

    if (activeBranch?.followUpNotes?.[currentPly]) {
      const fn = activeBranch.followUpNotes[currentPly];
      return {
        san: expectedSan,
        intent: fn.intent,
        title: { en: `${activeBranch.name.en} — ${expectedSan}`, ro: `${activeBranch.name.ro} — ${expectedSan}` },
        why: fn.why,
        hint: fn.hint,
        plannedSquare: undefined as string | undefined,
      };
    }

    const step = activeLesson.steps[currentPly];
    if (step && step.san === expectedSan) {
      return step;
    }

    // Fallback generic step description for branch moves without bespoke prose
    const uci = sanToUci(currentFen, expectedSan);
    const inferred = uci ? inferMoveIntent(currentFen, uci) : 'develop';
    return {
      san: expectedSan,
      intent: inferred,
      title: {
        en: `${tt.intents[inferred]}: ${expectedSan}`,
        ro: `${tt.intents[inferred]}: ${expectedSan}`,
      },
      why: activeBranch
        ? activeBranch.planSummary
        : activeLesson.description,
      hint: {
        en: `Follow the active plan with a ${tt.intents[inferred].toLowerCase()} move.`,
        ro: `Urmează planul activ cu o mutare de tip „${tt.intents[inferred].toLowerCase()}”.`,
      },
      plannedSquare: undefined as string | undefined,
    };
  }, [activeBranch, activeLesson, activeRefMoves, currentFen, currentPly, deviationStatus.isOffBook, isUserTurn, tt.intents]);

  // Compute live Stockfish MultiPV=3 analysis whenever position changes in an active lesson
  useEffect(() => {
    if (!activeLesson || !engineReady || positionState.isGameOver || isOppThinking) {
      if (!activeLesson) stockfishEngine.stop();
      return;
    }

    const cached = linesCacheRef.current.get(currentFen);
    if (cached && cached.length > 0) {
      setEngineLines(cached);
      setEngineFen(currentFen);
    }

    const myJob = ++jobRef.current;
    let cancelled = false;
    setIsAnalyzing(true);
    if (!cached) {
      setEngineLines([]);
      setEngineFen(currentFen);
    }

    stockfishEngine.analyze(currentFen, 11, 3, (update) => {
      if (cancelled || myJob !== jobRef.current || update.fen !== currentFen) return;
      if (update.lines.length > 0) {
        linesCacheRef.current.set(update.fen, update.lines);
        setEngineLines(update.lines);
        setEngineFen(update.fen);
      }
      if (update.done) setIsAnalyzing(false);
    });

    return () => {
      cancelled = true;
    };
  }, [activeLesson, currentFen, engineReady, isOppThinking, positionState.isGameOver]);

  // Clean up Stockfish when leaving trainer
  useEffect(() => {
    return () => {
      if (oppTimerRef.current) window.clearTimeout(oppTimerRef.current);
      stockfishEngine.stop();
    };
  }, []);

  // Build real adaptive positional + tactical advice
  const advice = useMemo(() => {
    const validLines = engineFen === currentFen ? engineLines : [];
    const nextPlanned = currentStepInfo?.plannedSquare ?? activeLesson?.steps[currentPly]?.plannedSquare;
    return buildAdaptiveAdvice({
      fen: currentFen,
      userColor,
      engineLines: validLines,
      plannedSquare: nextPlanned,
      lastOpponentSan: !isUserTurn ? undefined : positionState.prevSan,
    });
  }, [activeLesson?.steps, currentFen, currentPly, currentStepInfo?.plannedSquare, engineFen, engineLines, isUserTurn, positionState.prevSan, userColor]);

  // Determine the single recommended move (lesson move while strictly on-book & safe, else Stockfish!)
  const primaryRecommendation = useMemo(() => {
    if (!isUserTurn) return null;

    if (currentStepInfo && !deviationStatus.isOffBook && !advice.blockedSquareAlert) {
      const uci = sanToUci(currentFen, currentStepInfo.san);
      if (uci) {
        const matchingEngineLine = advice.objectiveMove?.bestMoveUci === uci
          ? advice.objectiveMove
          : advice.practicalMove?.bestMoveUci === uci
            ? advice.practicalMove
            : null;
        return {
          san: currentStepInfo.san,
          uci,
          intent: currentStepInfo.intent,
          score: matchingEngineLine?.score ?? advice.objectiveMove?.score ?? { type: 'cp' as const, value: 0 },
          fromBook: true,
        };
      }
    }

    const picked = advice.practicalMove ?? advice.objectiveMove;
    if (!picked) return null;
    return {
      san: picked.bestMoveSan,
      uci: picked.bestMoveUci,
      intent: advice.isSameMove ? advice.objectiveIntent : advice.practicalIntent,
      score: picked.score,
      fromBook: false,
    };
  }, [advice, currentFen, currentStepInfo, deviationStatus.isOffBook, isUserTurn]);

  // Build strictly ONE arrow to show on the board when user clicks "Show Arrow"
  const displayedArrowLines: EngineLine[] = useMemo(() => {
    if (!arrowRevealed || !primaryRecommendation || !isUserTurn) return [];
    return [
      {
        multipv: 1,
        depth: advice.objectiveMove?.depth ?? 10,
        seldepth: advice.objectiveMove?.seldepth ?? 10,
        nodes: 0,
        nps: 0,
        timeMs: 0,
        score: primaryRecommendation.score,
        pvUci: [primaryRecommendation.uci],
        pvSan: [primaryRecommendation.san],
        bestMoveUci: primaryRecommendation.uci,
        bestMoveSan: primaryRecommendation.san,
      },
    ];
  }, [advice.objectiveMove?.depth, advice.objectiveMove?.seldepth, arrowRevealed, isUserTurn, primaryRecommendation]);

  // Highlight blocked square (amber) & hanging pieces (red) for Tactical Escape visuals
  const boardHighlights = useMemo(() => {
    const list: Array<{ square: string; color: string }> = [];
    if (advice.blockedSquareAlert) {
      list.push({ square: advice.blockedSquareAlert.square, color: '#F59E0B' });
    }
    if (isUserTurn) {
      for (const sq of advice.factors.hangingUserSquares.slice(0, 2)) {
        list.push({ square: sq, color: '#EF4444' });
      }
    }
    return list;
  }, [advice.blockedSquareAlert, advice.factors.hangingUserSquares, isUserTurn]);

  const startLesson = useCallback(
    (lesson: OpeningLesson, side: Color = lesson.defaultSide, branch: DeviationBranch | null = null) => {
      if (oppTimerRef.current) window.clearTimeout(oppTimerRef.current);
      stockfishEngine.stop();
      setActiveLesson(lesson);
      setUserColor(side);
      setActiveBranch(branch);
      setHistorySan([]);
      setLastMove(null);
      setHintShown(false);
      setArrowRevealed(false);
      setLastFeedback(null);
      setEngineLines([]);
      setEngineFen(INITIAL_FEN);
      setBottomTab(lesson.gambitGuide ? 'gambit' : 'radar');
      setGambitPreviewStep(0);
    },
    []
  );

  // Execute opponent's automatic move when it's opponent's turn (unless in Manual Opponent mode)
  useEffect(() => {
    if (!activeLesson || isUserTurn || positionState.isGameOver || opponentMode === 'manual') {
      setIsOppThinking(false);
      return;
    }

    const myJob = ++jobRef.current;
    setIsOppThinking(true);
    let cancelled = false;

    const executeOpponentMove = async () => {
      let chosenSan: string | null = null;
      const forceDev = pendingDeviationFlagRef.current;
      pendingDeviationFlagRef.current = false;

      // 1. Check if we should trigger a named deviation branch at this ply
      if (!deviationStatus.isOffBook && (opponentMode === 'deviate' || opponentMode === 'adaptive' || forceDev)) {
        const candidates = activeLesson.deviations.filter(
          (d) =>
            d.triggerPly === currentPly &&
            historySan.every((s, idx) => d.moves[idx] === s) &&
            d.id !== activeBranch?.id
        );
        if (candidates.length > 0 && (forceDev || opponentMode === 'deviate' || Math.random() < 0.55)) {
          const picked = candidates[Math.floor(Math.random() * candidates.length)];
          chosenSan = picked.triggerSan;
        }
      }

      // 2. If in Book mode (or didn't deviate) and still within reference moves, follow book
      if (!chosenSan && !forceDev && !deviationStatus.isOffBook && currentPly < activeRefMoves.length) {
        if (opponentMode === 'book' || opponentMode === 'adaptive') {
          chosenSan = activeRefMoves[currentPly];
        }
      }

      // 3. Otherwise ask real Stockfish for the actual move (MultiPV=2 so Deviate picks a real surprise!)
      if (!chosenSan && engineReady) {
        const sfLines = await stockfishEngine.analyze(currentFen, 8, 2, () => {});
        if (cancelled || myJob !== jobRef.current) return;
        const pickLine = (forceDev || opponentMode === 'deviate') && sfLines[1] ? sfLines[1] : sfLines[0];
        if (pickLine) chosenSan = pickLine.bestMoveSan;
      }

      // 4. Final legal safety fallback (if engine still booting)
      if (!chosenSan) {
        const c = new Chess(currentFen);
        const moves = c.moves();
        if (moves.length > 0) chosenSan = moves[0];
      }

      if (cancelled || myJob !== jobRef.current || !chosenSan) {
        setIsOppThinking(false);
        return;
      }

      const board = new Chess(currentFen);
      const played = board.move(chosenSan);
      if (!played) {
        setIsOppThinking(false);
        return;
      }

      setHistorySan((prev) => [...prev, played.san]);
      setLastMove({ from: played.from, to: played.to });
      setHintShown(false);
      setArrowRevealed(false);
      setIsOppThinking(false);

      if (soundEnabled) {
        playMoveSound(board.inCheck() ? 'check' : played.captured ? 'capture' : 'move');
      }
    };

    oppTimerRef.current = window.setTimeout(() => {
      void executeOpponentMove();
    }, 520);

    return () => {
      cancelled = true;
      if (oppTimerRef.current) window.clearTimeout(oppTimerRef.current);
    };
  }, [
    activeBranch?.id,
    activeLesson,
    activeRefMoves,
    currentFen,
    currentPly,
    deviationStatus.isOffBook,
    engineReady,
    historySan,
    isUserTurn,
    opponentMode,
    positionState.isGameOver,
    soundEnabled,
  ]);

  // Handle user making a move on the interactive board
  const handleBoardMove = useCallback(
    (from: string, to: string, promotion?: PieceSymbol): boolean => {
      if (!activeLesson || isOppThinking) return false;
      const chess = new Chess(currentFen);
      let res;
      try {
        res = chess.move({ from, to, promotion });
      } catch {
        return false;
      }
      if (!res) return false;

      const isPlayingAsUser = positionState.turn === userColor;
      const fenAfter = chess.fen();
      const uci = `${res.from}${res.to}${res.promotion ?? ''}`;

      // Evaluate player's move honestly using real Stockfish lines if available
      if (isPlayingAsUser) {
        const linesBefore = linesCacheRef.current.get(currentFen) ?? [];
        const expectedSan = primaryRecommendation?.san;
        const matchedExpected = expectedSan && res.san === expectedSan;

        if (linesBefore.length > 0) {
          const scoreBeforeText = formatScore(linesBefore[0].score);
          const classified = classifyMove({
            fenBefore: currentFen,
            fenAfter,
            moveUci: uci,
            moverColor: userColor,
            linesBefore,
            scoreAfter: linesBefore.find((l) => l.bestMoveUci === uci)?.score ?? linesBefore[0].score,
            isCheckmate: chess.isCheckmate(),
            isBook: Boolean(matchedExpected && primaryRecommendation?.fromBook),
          });

          const matchedTop3 = linesBefore.some((l) => l.bestMoveUci === uci);
          let verdict: MoveFeedback['verdict'] = 'mistake';
          let title = tt.moveFeedbackMistake;
          let detail =
            language === 'en'
              ? `Stockfish preferred ${linesBefore[0].bestMoveSan} (${scoreBeforeText}).`
              : `Stockfish prefera ${linesBefore[0].bestMoveSan} (${scoreBeforeText}).`;

          if (matchedExpected || classified.classification === 'best' || classified.classification === 'brilliant' || classified.classification === 'great') {
            verdict = 'correct';
            title = tt.moveFeedbackCorrect;
            detail = currentStepInfo && !deviationStatus.isOffBook
              ? currentStepInfo.why[language]
              : language === 'en'
                ? `Matches Stockfish's active plan (${scoreBeforeText}).`
                : `Respectă planul activ recomandat de Stockfish (${scoreBeforeText}).`;
          } else if (matchedTop3 || classified.classification === 'excellent' || classified.classification === 'good') {
            verdict = 'alternative';
            title = tt.moveFeedbackAlt;
            detail =
              language === 'en'
                ? `Reasonable alternative! Stockfish's #1 move was ${linesBefore[0].bestMoveSan} (${scoreBeforeText}).`
                : `Alternativă rezonabilă! Mutarea #1 Stockfish era ${linesBefore[0].bestMoveSan} (${scoreBeforeText}).`;
          }

          setLastMove({ from: res.from, to: res.to, classification: classified.classification });
          setLastFeedback({
            san: res.san,
            classification: classified.classification,
            verdict,
            title,
            detail,
            evalBeforeText: scoreBeforeText,
            evalAfterText: scoreBeforeText,
            bestSan: linesBefore[0].bestMoveSan,
          });
        } else {
          const verdict: MoveFeedback['verdict'] = matchedExpected ? 'correct' : 'alternative';
          setLastMove({ from: res.from, to: res.to, classification: matchedExpected ? 'best' : 'good' });
          setLastFeedback({
            san: res.san,
            classification: matchedExpected ? 'best' : 'good',
            verdict,
            title: matchedExpected ? tt.moveFeedbackCorrect : tt.moveFeedbackAlt,
            detail:
              currentStepInfo && matchedExpected
                ? currentStepInfo.why[language]
                : language === 'en'
                  ? 'Evaluating your position live with Stockfish...'
                  : 'Evaluez poziția ta în timp real cu Stockfish...',
            evalBeforeText: '…',
            evalAfterText: '…',
            bestSan: expectedSan,
          });
        }
      } else {
        // Manual opponent move!
        setLastMove({ from: res.from, to: res.to });
        setLastFeedback(null);
      }

      setHistorySan((prev) => [...prev, res.san]);
      setHintShown(false);
      setArrowRevealed(false);

      if (soundEnabled) {
        playMoveSound(chess.isCheckmate() || chess.isDraw() ? 'gameover' : chess.inCheck() ? 'check' : res.captured ? 'capture' : 'move');
      }
      return true;
    },
    [activeLesson, currentFen, currentStepInfo, deviationStatus.isOffBook, isOppThinking, language, positionState.turn, primaryRecommendation, soundEnabled, tt.moveFeedbackAlt, tt.moveFeedbackCorrect, tt.moveFeedbackMistake, userColor]
  );

  const handlePlayRecommended = useCallback(() => {
    if (!primaryRecommendation || !isUserTurn) return;
    const from = primaryRecommendation.uci.slice(0, 2);
    const to = primaryRecommendation.uci.slice(2, 4);
    const promo = primaryRecommendation.uci.length >= 5 ? (primaryRecommendation.uci[4] as PieceSymbol) : undefined;
    handleBoardMove(from, to, promo);
  }, [handleBoardMove, isUserTurn, primaryRecommendation]);

  const handleUndo = useCallback(() => {
    if (historySan.length === 0) return;
    if (oppTimerRef.current) window.clearTimeout(oppTimerRef.current);
    setIsOppThinking(false);
    const stepBack = opponentMode === 'manual' ? 1 : isUserTurn && historySan.length >= 2 ? 2 : 1;
    const next = historySan.slice(0, Math.max(0, historySan.length - stepBack));
    setHistorySan(next);
    setLastMove(null);
    setLastFeedback(null);
    setHintShown(false);
    setArrowRevealed(false);
    if (activeBranch && next.length <= activeBranch.triggerPly) {
      setActiveBranch(null);
    }
  }, [activeBranch, historySan, isUserTurn, opponentMode]);

  const handleTriggerDeviation = useCallback(() => {
    if (!activeLesson) return;
    // If currently on user's turn, jump to a named deviation branch starting from its trigger move!
    const available = activeLesson.deviations.filter((d) => d.id !== activeBranch?.id);
    if (isUserTurn && available.length > 0) {
      const nextBranch = available[Math.floor(Math.random() * available.length)];
      startLesson(activeLesson, userColor, nextBranch);
      // Fast-forward up to and including the opponent's deviating move so the user immediately adapts!
      const upTo = nextBranch.moves.slice(0, nextBranch.triggerPly + 1);
      setHistorySan(upTo);
      const c = new Chess();
      let lm: { from: string; to: string } | null = null;
      for (const s of upTo) {
        const m = c.move(s);
        if (m) lm = { from: m.from, to: m.to };
      }
      setLastMove(lm);
      return;
    }
    pendingDeviationFlagRef.current = true;
    setOpponentMode('deviate');
  }, [activeBranch?.id, activeLesson, isUserTurn, startLesson, userColor]);

  // Mini preview board for Gambit Lab (Accepted vs Declined)
  const gambitPreview = useMemo(() => {
    if (!activeLesson?.gambitGuide) return null;
    const branch =
      gambitPreviewMode === 'accepted'
        ? activeLesson.gambitGuide.accepted
        : activeLesson.gambitGuide.declined;
    const c = new Chess();
    let lm: { from: string; to: string } | null = null;
    const capped = Math.min(gambitPreviewStep, branch.moves.length);
    for (let i = 0; i < capped; i++) {
      const m = c.move(branch.moves[i]);
      if (m) lm = { from: m.from, to: m.to };
    }
    return {
      fen: c.fen(),
      lastMove: lm,
      moves: branch.moves,
      capped,
      explanation: branch.explanation[language],
    };
  }, [activeLesson?.gambitGuide, gambitPreviewMode, gambitPreviewStep, language]);

  const currentEvalScore: EngineScore =
    engineFen === currentFen && engineLines.length > 0
      ? engineLines[0].score
      : { type: 'cp', value: 0 };

  // ─────────────────────────────── HUB VIEW ───────────────────────────────
  if (!activeLesson) {
    const featured = OPENING_LESSONS.find((l) => l.featured) ?? OPENING_LESSONS[0];
    const filtered = OPENING_LESSONS.filter(
      (l) => categoryFilter === 'all' || l.category === categoryFilter
    );

    return (
      <div className="space-y-5">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <Compass className="w-7 h-7 text-[#81B64C] shrink-0" />
            {tt.hubTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            {tt.hubSubtitle}
          </p>
        </div>

        {/* Featured Caro-Kann Adaptive Lesson Spotlight */}
        <section className="rounded-xl bg-white dark:bg-[#262421] border border-[#81B64C]/40 p-5 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6DA33B] dark:text-[#81B64C]">
                <Sparkles className="w-3.5 h-3.5" />
                {tt.featuredBadge} · {featured.eco}
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {featured.name[language]}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                {featured.tagline[language]}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startLesson(featured, 'b', null)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#81B64C] hover:bg-[#95C563] text-white text-xs font-bold shadow-[0_2px_0_#5B8A33] cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {tt.trainBtn} ({tt.playAsBlack})
              </button>
              <button
                type="button"
                onClick={() => startLesson(featured, 'w', null)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-slate-100 dark:bg-[#302E2B] text-slate-800 dark:text-[#E5E3DE] text-xs font-semibold hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
              >
                {tt.playAsWhite}
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-black/5 dark:border-white/10 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#9C9A96]">
              {tt.branchCaroKannTitle}
            </p>
            <div className="flex flex-wrap gap-2">
              {featured.deviations.map((dev) => (
                <button
                  key={dev.id}
                  type="button"
                  onClick={() => {
                    startLesson(featured, 'b', dev);
                    const upTo = dev.moves.slice(0, dev.triggerPly + 1);
                    setHistorySan(upTo);
                    const c = new Chess();
                    let lm: { from: string; to: string } | null = null;
                    for (const s of upTo) {
                      const m = c.move(s);
                      if (m) lm = { from: m.from, to: m.to };
                    }
                    setLastMove(lm);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#302E2B] hover:bg-blue-500/15 hover:text-blue-600 dark:hover:text-blue-300 text-slate-700 dark:text-slate-200 border border-black/5 dark:border-white/10 transition-colors cursor-pointer"
                >
                  {dev.name[language]}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Category Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto nexo-scroll pb-1">
          {([
            ['all', tt.allLessons],
            ['opening', tt.openingsCat],
            ['defense', tt.defensesCat],
            ['gambit', tt.gambitsCat],
          ] as Array<[LessonCategory | 'all', string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategoryFilter(id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                categoryFilter === id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#262421] text-slate-600 dark:text-slate-300 border border-black/10 dark:border-white/10 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Lessons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((lesson) => (
            <article
              key={lesson.id}
              className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-4 flex flex-col justify-between gap-4 hover:border-[#81B64C]/60 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                  <span className="text-slate-500 dark:text-slate-400">
                    {lesson.eco} · {lesson.category === 'gambit' ? tt.gambitsCat : lesson.category === 'defense' ? tt.defensesCat : tt.openingsCat}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#302E2B] text-slate-700 dark:text-slate-300 font-semibold">
                    {t.openings.difficulty[lesson.difficulty]}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {lesson.name[language]}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lesson.tagline[language]}
                </p>
                {lesson.gambitGuide && (
                  <p className="text-[11px] font-semibold text-fuchsia-600 dark:text-fuchsia-400 flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    {tt.ifAccepted} & {tt.ifDeclined}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-black/5 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => startLesson(lesson, 'w', null)}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    lesson.defaultSide === 'w'
                      ? 'bg-[#81B64C] hover:bg-[#95C563] text-white'
                      : 'bg-slate-100 dark:bg-[#302E2B] text-slate-700 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10'
                  }`}
                >
                  {tt.playAsWhite}
                </button>
                <button
                  type="button"
                  onClick={() => startLesson(lesson, 'b', null)}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    lesson.defaultSide === 'b'
                      ? 'bg-[#81B64C] hover:bg-[#95C563] text-white'
                      : 'bg-slate-100 dark:bg-[#302E2B] text-slate-700 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10'
                  }`}
                >
                  {tt.playAsBlack}
                </button>
              </div>
            </article>
          ))}
        </div>

        <p className="text-[11px] text-slate-500 dark:text-[#9C9A96] flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 shrink-0" />
          {tt.engineHonestyNote}
        </p>
      </div>
    );
  }

  // ─────────────────────────────── ACTIVE TRAINER VIEW ───────────────────────────────
  const statusPill = advice.blockedSquareAlert
    ? { label: tt.statusEscape, cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40' }
    : isVariationComplete
      ? { label: tt.statusComplete, cls: 'bg-[#81B64C]/15 text-[#5B8A33] dark:text-[#A3D96C] border-[#81B64C]/40' }
      : deviationStatus.deviated
        ? { label: tt.statusAdapted, cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40' }
        : { label: tt.statusBook, cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40' };

  const progressPct = activeRefMoves.length > 0 ? Math.min(100, Math.round((currentPly / activeRefMoves.length) * 100)) : 0;

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              stockfishEngine.stop();
              setActiveLesson(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {tt.backToHub}
          </button>
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {activeLesson.name[language]}
              {activeBranch && (
                <span className="font-normal text-xs text-slate-500 dark:text-slate-400">
                  {' '}· {activeBranch.name[language]}
                </span>
              )}
            </h2>
          </div>
          <span className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold shrink-0 ${statusPill.cls}`}>
            {statusPill.label}
          </span>
        </div>

        {/* Color & Opponent Mode Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-[#1E1C1A] p-0.5 text-[11px] font-semibold">
            {(['w', 'b'] as Color[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => startLesson(activeLesson, c, activeBranch)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  userColor === c
                    ? 'bg-white dark:bg-[#302E2B] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {c === 'w' ? tt.playAsWhite : tt.playAsBlack}
              </button>
            ))}
          </div>

          <select
            value={opponentMode}
            onChange={(e) => setOpponentMode(e.target.value as OpponentMode)}
            aria-label={tt.opponentMode}
            className="h-8 px-2 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <option value="book">{tt.opponentMode}: {tt.oppBook}</option>
            <option value="adaptive">{tt.opponentMode}: {tt.oppMixed}</option>
            <option value="deviate">{tt.opponentMode}: {tt.oppSurprise}</option>
            <option value="manual">{tt.opponentMode}: {tt.oppManual}</option>
          </select>

          <button
            type="button"
            onClick={handleTriggerDeviation}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{tt.forceDeviation}</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* Left: Eval Bar + Playable Board + Move Strip */}
        <div className="lg:col-span-6 xl:col-span-6 space-y-2.5">
          {opponentMode === 'manual' && !isUserTurn && !positionState.isGameOver && (
            <div className="px-3 py-2 rounded-lg bg-amber-500/15 border border-amber-500/35 text-xs font-medium text-amber-800 dark:text-amber-200">
              {tt.manualOppBanner}
            </div>
          )}

          <div className="flex items-stretch gap-2">
            <div className="hidden sm:flex">
              <EvaluationBar
                score={currentEvalScore}
                flipped={userColor === 'b'}
                orientation="vertical"
                isAnalyzing={isAnalyzing}
              />
            </div>
            <div className="flex-1 min-w-0">
              <ChessBoard
                fen={currentFen}
                flipped={userColor === 'b'}
                boardTheme={boardTheme}
                showCoordinates={showCoordinates}
                showArrows={arrowRevealed}
                showArrowNumbers={false}
                showClassifications={true}
                engineLines={displayedArrowLines}
                lastMove={lastMove}
                highlightSquares={boardHighlights}
                interactive={!isOppThinking && !positionState.isGameOver}
                allowedColor={opponentMode === 'manual' ? 'both' : userColor}
                language={language}
                onMove={handleBoardMove}
              />
            </div>
          </div>

          {/* Progress bar + controls */}
          <div className="space-y-2">
            {!deviationStatus.isOffBook && (
              <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#81B64C] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={historySan.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  {tt.undoBtn}
                </button>
                <button
                  type="button"
                  onClick={() => startLesson(activeLesson, userColor, null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {tt.restartBtn}
                </button>
              </div>
              <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#9C9A96]">
                {historySan.length} {t.library.movesSuffix} · {formatScore(currentEvalScore)}
              </span>
            </div>

            {historySan.length > 0 && (
              <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-xs font-mono-tabular text-slate-700 dark:text-slate-300 overflow-x-auto whitespace-nowrap nexo-scroll">
                {historySan.map((s, idx) => (
                  <span key={idx} className="mr-1.5">
                    {idx % 2 === 0 && (
                      <span className="text-slate-400 mr-0.5">{Math.floor(idx / 2) + 1}.</span>
                    )}
                    <span className={idx === historySan.length - 1 ? 'font-bold text-[#6DA33B] dark:text-[#81B64C]' : ''}>
                      {s}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Adaptive Move-by-Move Coach Panel */}
        <div className="lg:col-span-6 xl:col-span-6 space-y-3 min-w-0">
          {/* Deviation Alert Banner */}
          {deviationStatus.deviated && deviationStatus.explanation && (
            <section className="rounded-xl bg-blue-500/10 border border-blue-500/35 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300">
                <Shuffle className="w-4 h-4 shrink-0" />
                {tt.deviationAlertTitle}
                {deviationStatus.triggerSan && (
                  <span className="font-mono-tabular px-1.5 py-0.5 rounded bg-blue-500/20">
                    {deviationStatus.triggerSan}
                  </span>
                )}
              </div>
              <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                {tt.whyNoLongerApplies}:
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {deviationStatus.explanation[language]}
              </p>
              {activeBranch && (
                <p className="text-xs text-blue-800 dark:text-blue-200 pt-1 border-t border-blue-500/20">
                  <strong>{tt.adaptivePlan}:</strong> {activeBranch.planSummary[language]}
                </p>
              )}
            </section>
          )}

          {/* Tactical Escape Alert */}
          {advice.blockedSquareAlert && (
            <section className="rounded-xl bg-amber-500/10 border border-amber-500/40 p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {tt.tacticalEscapeTitle}
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {advice.blockedSquareAlert.message[language]}
              </p>
              {advice.safeAlternatives.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {tt.safeAlternatives}:
                  </span>
                  {advice.safeAlternatives.map((alt) => (
                    <button
                      key={alt.uci}
                      type="button"
                      onClick={() =>
                        handleBoardMove(
                          alt.uci.slice(0, 2),
                          alt.uci.slice(2, 4),
                          alt.uci.length >= 5 ? (alt.uci[4] as PieceSymbol) : undefined
                        )
                      }
                      className="px-2 py-0.5 rounded bg-white dark:bg-[#262421] border border-amber-500/30 text-[11px] font-mono-tabular font-semibold text-slate-800 dark:text-slate-100 hover:bg-amber-500/20 cursor-pointer"
                    >
                      {alt.san} <span className="text-slate-500">({alt.evalText})</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Main Step-by-Step Guidance Card */}
          <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-4 space-y-3 shadow-sm">
            {isVariationComplete ? (
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-[#6DA33B] dark:text-[#81B64C]">
                  {tt.lessonCompleteTitle}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tt.lessonCompleteDesc}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeLesson.deviations.length > 0 && (
                    <button
                      type="button"
                      onClick={handleTriggerDeviation}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      {tt.tryDeviationBranch}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => startLesson(activeLesson, userColor, null)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#302E2B] text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {tt.restartBtn}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#81B64C] shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {isOppThinking ? tt.opponentTurnPrompt : isUserTurn ? tt.yourTurnPrompt : tt.manualOppBanner}
                    </span>
                  </div>
                  {isAnalyzing && <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500 shrink-0" />}
                </div>

                {/* Intent Badge + Revealed Move Explanation */}
                {primaryRecommendation && isUserTurn && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-bold uppercase tracking-wider ${INTENT_COLORS[primaryRecommendation.intent]}`}
                      >
                        {tt.intents[primaryRecommendation.intent]}
                      </span>
                      {arrowRevealed && (
                        <span className="text-sm font-mono-tabular font-bold text-blue-600 dark:text-blue-400">
                          {primaryRecommendation.san}
                        </span>
                      )}
                      {arrowRevealed && (
                        <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
                          ({formatScore(primaryRecommendation.score)})
                        </span>
                      )}
                    </div>

                    {!hintShown && !arrowRevealed && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {tt.tryFirstHint}
                      </p>
                    )}

                    {hintShown && !arrowRevealed && (
                      <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 p-2.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                        <strong className="text-amber-700 dark:text-amber-300">{tt.hintBtn}: </strong>
                        {currentStepInfo && !deviationStatus.isOffBook
                          ? currentStepInfo.hint[language]
                          : language === 'en'
                            ? `Look for a strong ${tt.intents[primaryRecommendation.intent].toLowerCase()} move that protects your king and improves piece activity.`
                            : `Caută o mutare puternică de tip „${tt.intents[primaryRecommendation.intent].toLowerCase()}” care îți îmbunătățește activitatea pieselor.`}
                      </div>
                    )}

                    {arrowRevealed && (
                      <div className="rounded-lg bg-blue-500/10 border border-blue-500/25 p-3 text-xs text-slate-800 dark:text-slate-200 leading-relaxed space-y-1">
                        <p className="font-bold text-blue-700 dark:text-blue-300">
                          {currentStepInfo && !deviationStatus.isOffBook
                            ? currentStepInfo.title[language]
                            : `${tt.intents[primaryRecommendation.intent]} · ${primaryRecommendation.san}`}
                        </p>
                        <p>
                          {currentStepInfo && !deviationStatus.isOffBook && !advice.blockedSquareAlert
                            ? currentStepInfo.why[language]
                            : advice.reason[language]}
                        </p>
                      </div>
                    )}

                    {/* Action Controls */}
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setHintShown((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-200 border border-amber-500/30 cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        {tt.hintBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => setArrowRevealed((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                      >
                        {arrowRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {arrowRevealed ? tt.hideArrowBtn : tt.revealArrowBtn}
                      </button>
                      <button
                        type="button"
                        onClick={handlePlayRecommended}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#81B64C] hover:bg-[#95C563] text-white cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                        {tt.playRecBtn}
                      </button>
                    </div>
                  </div>
                )}

                {/* Immediate feedback for the player's last move */}
                {lastFeedback && (
                  <div
                    className={`rounded-lg p-3 border text-xs space-y-1 ${
                      lastFeedback.verdict === 'correct'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-100'
                        : lastFeedback.verdict === 'alternative'
                          ? 'bg-blue-500/10 border-blue-500/30 text-blue-900 dark:text-blue-100'
                          : 'bg-orange-500/10 border-orange-500/30 text-orange-900 dark:text-orange-100'
                    }`}
                  >
                    <p className="font-bold">
                      {lastFeedback.san} · {lastFeedback.title}
                    </p>
                    <p className="opacity-90 leading-relaxed">{lastFeedback.detail}</p>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Objective Best vs Practical Training Move Comparison (Real Stockfish MultiPV) */}
          {advice.objectiveMove && isUserTurn && arrowRevealed && (
            <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-3.5 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] border border-blue-500/25">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {tt.objectiveBest}
                  </p>
                  <p className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {advice.objectiveMove.bestMoveSan}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({formatScore(advice.objectiveMove.score)})
                    </span>
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A] border border-emerald-500/25">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {tt.practicalRec}
                  </p>
                  <p className="font-mono-tabular text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {advice.practicalMove?.bestMoveSan ?? advice.objectiveMove.bestMoveSan}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      {advice.isSameMove
                        ? `· ${tt.sameAsBest}`
                        : `(${formatScore(advice.practicalMove!.score)})`}
                    </span>
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-[#9C9A96]">
                {tt.engineHonestyNote}
              </p>
            </section>
          )}

          {/* Selected Coach Quick Strip */}
          <div className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <CoachAvatar coachId={coachId} size="sm" glow showCrown />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {coach.name[language]}
                  {coach.id === 'nexo' && (
                    <span className="font-normal text-[11px] text-slate-500 ml-1">
                      ({coachSkillLevel})
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {coach.styleTag[language]}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCoachMenu}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-[#302E2B] text-slate-700 dark:text-slate-200 hover:bg-black/10 dark:hover:bg-white/10 shrink-0 cursor-pointer"
            >
              {language === 'en' ? 'Switch' : 'Schimbă'}
            </button>
          </div>

          {/* Bottom Tabbed Panel: Radar | Gambit Lab | Deviations */}
          <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 overflow-hidden">
            <div className="flex border-b border-black/10 dark:border-white/10 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setBottomTab('radar')}
                className={`flex-1 py-2.5 px-3 transition-colors cursor-pointer ${
                  bottomTab === 'radar'
                    ? 'bg-slate-100 dark:bg-[#302E2B] text-[#6DA33B] dark:text-[#81B64C]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {tt.positionRadar}
              </button>
              {activeLesson.gambitGuide && (
                <button
                  type="button"
                  onClick={() => setBottomTab('gambit')}
                  className={`flex-1 py-2.5 px-3 transition-colors cursor-pointer ${
                    bottomTab === 'gambit'
                      ? 'bg-slate-100 dark:bg-[#302E2B] text-fuchsia-600 dark:text-fuchsia-400'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {tt.gambitLabTitle.split(' (')[0]}
                </button>
              )}
              {activeLesson.deviations.length > 0 && (
                <button
                  type="button"
                  onClick={() => setBottomTab('branches')}
                  className={`flex-1 py-2.5 px-3 transition-colors cursor-pointer ${
                    bottomTab === 'branches'
                      ? 'bg-slate-100 dark:bg-[#302E2B] text-blue-600 dark:text-blue-400'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {t.openings.variations} ({activeLesson.deviations.length})
                </button>
              )}
            </div>

            <div className="p-4">
              {bottomTab === 'radar' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A]">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">{tt.development}</p>
                      <p className="font-mono-tabular font-bold text-slate-900 dark:text-white mt-0.5">
                        {advice.factors.userDeveloped}/4 vs {advice.factors.oppDeveloped}/4
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A]">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">{tt.centerControl}</p>
                      <p className="font-mono-tabular font-bold text-slate-900 dark:text-white mt-0.5">
                        {advice.factors.userCenterControl} vs {advice.factors.oppCenterControl}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A]">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">{tt.kingSafety}</p>
                      <p
                        className={`font-bold mt-0.5 ${
                          advice.factors.userKingSafe
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {advice.factors.userKingSafe ? tt.safeTag : tt.exposedTag} ({advice.factors.userPawnShield}p)
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#1E1C1A]">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">{tt.material}</p>
                      <p className="font-mono-tabular font-bold text-slate-900 dark:text-white mt-0.5">
                        {advice.factors.materialBalance > 0
                          ? `+${advice.factors.materialBalance}`
                          : advice.factors.materialBalance}
                        {advice.factors.isEndgame && (
                          <span className="block text-[10px] text-blue-500">{tt.endgameTag}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Tactical Threat Scan */}
                  <div className="space-y-1.5 text-xs">
                    {advice.factors.hangingUserSquares.length > 0 && (
                      <p className="text-red-600 dark:text-red-400 font-medium">
                        • {tt.hangingAlert}: {advice.factors.hangingUserSquares.join(', ')}
                      </p>
                    )}
                    {advice.factors.pinsAgainstUser.length > 0 && (
                      <p className="text-orange-600 dark:text-orange-400 font-medium">
                        • {tt.pinAlert}: {advice.factors.pinsAgainstUser.map((p) => `${p.pinnedSquare} (by ${p.pinnerSquare})`).join(', ')}
                      </p>
                    )}
                    {advice.factors.forksByOpp.length > 0 && (
                      <p className="text-rose-600 dark:text-rose-400 font-medium">
                        • {tt.forkAlert}: {advice.factors.forksByOpp.map((f) => `${f.attackerSquare} → ${f.targets.join('/')}`).join(', ')}
                      </p>
                    )}
                    {advice.factors.discoveredOpportunities.length > 0 && (
                      <p className="text-emerald-600 dark:text-emerald-400 font-medium">
                        • {tt.discoveredAlert}: {advice.factors.discoveredOpportunities.map((d) => `${d.moveSan} (from ${d.sliderSquare})`).join(', ')}
                      </p>
                    )}
                    {advice.factors.hangingUserSquares.length === 0 &&
                      advice.factors.pinsAgainstUser.length === 0 &&
                      advice.factors.forksByOpp.length === 0 &&
                      advice.factors.discoveredOpportunities.length === 0 && (
                        <p className="text-slate-500 dark:text-slate-400">{tt.noTacticalDanger}</p>
                      )}
                  </div>
                </div>
              )}

              {bottomTab === 'gambit' && activeLesson.gambitGuide && gambitPreview && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/25 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-600 dark:text-fuchsia-300">
                        {tt.keySacrifice} · {activeLesson.gambitGuide.keySacrifice.san}
                      </p>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeLesson.gambitGuide.keySacrifice.explanation[language]}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/25 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-300">
                        {tt.specialMove} · {activeLesson.gambitGuide.specialMove.san}
                      </p>
                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeLesson.gambitGuide.specialMove.explanation[language]}
                      </p>
                    </div>
                  </div>

                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong className="text-slate-900 dark:text-white">{tt.whyItWorks}: </strong>
                    {activeLesson.gambitGuide.whyItWorks[language]}
                  </p>

                  {/* Interactive Accepted vs Declined Mini-Stepper */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start pt-2 border-t border-black/5 dark:border-white/10">
                    <div className="sm:col-span-5 space-y-2">
                      <ChessBoard
                        fen={gambitPreview.fen}
                        flipped={userColor === 'b'}
                        boardTheme={boardTheme}
                        showCoordinates={false}
                        showArrows={false}
                        showArrowNumbers={false}
                        showClassifications={false}
                        engineLines={[]}
                        lastMove={gambitPreview.lastMove}
                        interactive={false}
                        language={language}
                        onMove={() => false}
                      />
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => setGambitPreviewStep((s) => Math.max(0, s - 1))}
                          disabled={gambitPreview.capped === 0}
                          className="p-1.5 rounded bg-slate-100 dark:bg-[#302E2B] disabled:opacity-35 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono-tabular text-[11px] text-slate-500">
                          {gambitPreview.capped}/{gambitPreview.moves.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setGambitPreviewStep((s) => Math.min(gambitPreview.moves.length, s + 1))}
                          disabled={gambitPreview.capped >= gambitPreview.moves.length}
                          className="p-1.5 rounded bg-slate-100 dark:bg-[#302E2B] disabled:opacity-35 cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-7 space-y-2.5">
                      <div className="flex gap-1.5">
                        {(['accepted', 'declined'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => {
                              setGambitPreviewMode(mode);
                              setGambitPreviewStep(
                                mode === 'accepted'
                                  ? Math.min(activeLesson.gambitGuide!.accepted.moves.length, 6)
                                  : Math.min(activeLesson.gambitGuide!.declined.moves.length, 6)
                              );
                            }}
                            className={`flex-1 py-1.5 rounded-lg font-semibold cursor-pointer ${
                              gambitPreviewMode === mode
                                ? 'bg-fuchsia-600 text-white'
                                : 'bg-slate-100 dark:bg-[#302E2B] text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {mode === 'accepted' ? tt.ifAccepted : tt.ifDeclined}
                          </button>
                        ))}
                      </div>
                      <p className="font-mono-tabular text-[11px] bg-slate-50 dark:bg-[#1E1C1A] px-2.5 py-1.5 rounded text-slate-700 dark:text-slate-300">
                        {gambitPreview.moves.join(' ')}
                      </p>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {gambitPreview.explanation}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-black/5 dark:border-white/10">
                    <p className="font-bold text-amber-700 dark:text-amber-300">{tt.commonTraps}</p>
                    <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc pl-4">
                      {activeLesson.gambitGuide.commonTraps[language].map((trap, i) => (
                        <li key={i}>{trap}</li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-[#9C9A96] bg-slate-50 dark:bg-[#1E1C1A] p-2.5 rounded-lg">
                    <strong>{tt.honestEval}: </strong>
                    {activeLesson.gambitGuide.honestNote[language]}
                  </p>
                </div>
              )}

              {bottomTab === 'branches' && (
                <div className="space-y-2">
                  {activeLesson.deviations.map((dev) => (
                    <button
                      key={dev.id}
                      type="button"
                      onClick={() => {
                        startLesson(activeLesson, userColor, dev);
                        const upTo = dev.moves.slice(0, dev.triggerPly + 1);
                        setHistorySan(upTo);
                        const c = new Chess();
                        let lm: { from: string; to: string } | null = null;
                        for (const s of upTo) {
                          const m = c.move(s);
                          if (m) lm = { from: m.from, to: m.to };
                        }
                        setLastMove(lm);
                      }}
                      className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        activeBranch?.id === dev.id
                          ? 'border-blue-500 bg-blue-500/10'
                          : 'border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {dev.name[language]}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {dev.planSummary[language]}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
