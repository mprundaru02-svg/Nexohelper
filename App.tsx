import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol } from 'chess.js';
import {
  BookOpen,
  FileCode2,
  FolderOpen,
  LayoutGrid,
  Plus,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import {
  BOT_LEVELS,
  type ActiveTab,
  type AppSettings,
  type BrilliantProgressState,
  type EngineAnalysis,
  type EngineLine,
  type EngineScore,
  type GameConfig,
  type GameHeaders,
  type MoveRecord,
  type SavedGame,
} from './types/chess';
import { TRANSLATIONS } from './i18n/translations';
import {
  loadBrilliantProgress,
  loadSavedGames,
  loadSettings,
  saveBrilliantProgress,
  saveSavedGames,
  saveSettings,
} from './utils/storage';
import {
  checkIsBookMove,
  computeCapturedPieces,
  defaultHeaders,
  detectOpening,
  exportGamePgn,
} from './utils/chessHelpers';
import { playMoveSound } from './utils/sounds';
import { stockfishEngine } from './engine/stockfishService';
import { classifyMove, computeAccuracy } from './engine/moveClassifier';
import { ChessBoard } from './components/ChessBoard';
import { EvaluationBar } from './components/EvaluationBar';
import { AnalysisPanel } from './components/AnalysisPanel';
import { PlayerStrip } from './components/PlayerStrip';
import { COACH_PROFILES } from './data/coaches';
import { NewGameModal } from './components/NewGameModal';
import { CoachSelectorModal } from './components/CoachSelectorModal';
import { CoachAvatar } from './components/CoachAvatar';
import { FloatingCoachCorner } from './components/FloatingCoachCorner';
import { BrilliantHunterView } from './components/BrilliantHunterView';
import { OpeningsView } from './components/OpeningsView';
import { LibraryView } from './components/LibraryView';
import { PgnView } from './components/PgnView';
import { SettingsView } from './components/SettingsView';

const INITIAL_FEN = new Chess().fen();

const DEFAULT_GAME_CONFIG: GameConfig = {
  mode: 'human',
  playerColor: 'w',
  botDifficulty: 'club',
};

function buildInitialEngineState(depth: number): EngineAnalysis {
  return {
    fen: INITIAL_FEN,
    depth: 0,
    targetDepth: depth,
    isAnalyzing: false,
    lines: [],
    bestScore: { type: 'cp', value: 0 },
    nodes: 0,
    nps: 0,
    ready: false,
    error: null,
  };
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeTab, setActiveTab] = useState<ActiveTab>('board');
  const [gameConfig, setGameConfig] = useState<GameConfig>(DEFAULT_GAME_CONFIG);
  const [newGameModalOpen, setNewGameModalOpen] = useState<boolean>(false);
  const [coachModalOpen, setCoachModalOpen] = useState<boolean>(false);
  const [coachModalTab, setCoachModalTab] = useState<'coaches' | 'visual'>('coaches');
  const [openingSubMode, setOpeningSubMode] = useState<'trainer' | 'blackboard' | 'encyclopedia' | undefined>(undefined);

  const [startFen, setStartFen] = useState<string>(INITIAL_FEN);
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [currentPly, setCurrentPly] = useState<number>(0);
  const [headers, setHeaders] = useState<GameHeaders>(() => defaultHeaders());
  const [savedGames, setSavedGames] = useState<SavedGame[]>(() => loadSavedGames());
  const [brilliantProgress, setBrilliantProgress] = useState<BrilliantProgressState>(() =>
    loadBrilliantProgress()
  );
  const [whiteAccuracy, setWhiteAccuracy] = useState<number | undefined>(undefined);
  const [blackAccuracy, setBlackAccuracy] = useState<number | undefined>(undefined);

  const [engine, setEngine] = useState<EngineAnalysis>(() => buildInitialEngineState(settings.depth));
  const [manualPause, setManualPause] = useState<boolean>(false);
  const [isBotThinking, setIsBotThinking] = useState<boolean>(false);

  const [isReviewing, setIsReviewing] = useState<boolean>(false);
  const [reviewProgress, setReviewProgress] = useState<{ current: number; total: number }>({
    current: 0,
    total: 0,
  });
  const reviewAbortRef = useRef<boolean>(false);
  const botJobRef = useRef<number>(0);

  const [focusedOpeningId, setFocusedOpeningId] = useState<string | null>(null);
  const [saveModalOpen, setSaveModalOpen] = useState<boolean>(false);
  const [saveTitle, setSaveTitle] = useState<string>('');
  const [saveNotes, setSaveNotes] = useState<string>('');
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const linesCacheRef = useRef<Map<string, EngineLine[]>>(new Map());
  const pendingClassifyPlyRef = useRef<{ ply: number; fenBefore: string; move: MoveRecord } | null>(null);
  const activeSearchFenRef = useRef<string>(INITIAL_FEN);
  const movesRef = useRef<MoveRecord[]>(moves);
  movesRef.current = moves;

  const t = TRANSLATIONS[settings.language];

  const notify = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  }, []);

  // Persist settings & sync html dark class
  useEffect(() => {
    saveSettings(settings);
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = settings.language;
  }, [settings]);

  useEffect(() => {
    saveSavedGames(savedGames);
  }, [savedGames]);

  useEffect(() => {
    saveBrilliantProgress(brilliantProgress);
  }, [brilliantProgress]);

  // Initialize real Stockfish 19 WASM engine once
  useEffect(() => {
    let mounted = true;
    stockfishEngine
      .init()
      .then(() => {
        if (!mounted) return;
        setEngine((prev) => ({ ...prev, ready: true, error: null }));
      })
      .catch((err) => {
        if (!mounted) return;
        setEngine((prev) => ({
          ...prev,
          ready: false,
          error: err instanceof Error ? err.message : 'Stockfish failed to initialize.',
        }));
      });

    return () => {
      mounted = false;
      stockfishEngine.terminate();
    };
  }, []);

  // Derive current board position from startFen + moves up to currentPly
  const currentPosition = useMemo(() => {
    const chess = new Chess(startFen);
    for (let i = 0; i < currentPly; i++) {
      const m = moves[i];
      if (!m) break;
      chess.move({ from: m.from, to: m.to, promotion: m.promotion });
    }
    return {
      fen: chess.fen(),
      turn: chess.turn(),
      inCheck: chess.inCheck(),
      isCheckmate: chess.isCheckmate(),
      isStalemate: chess.isStalemate(),
      isDraw: chess.isDraw(),
      isInsufficient: chess.isInsufficientMaterial(),
      isThreefold: chess.isThreefoldRepetition(),
      isGameOver: chess.isGameOver(),
    };
  }, [currentPly, moves, startFen]);

  const currentFen = currentPosition.fen;

  const captured = useMemo(() => computeCapturedPieces(currentFen), [currentFen]);

  const detectedOpening = useMemo(() => {
    if (startFen !== INITIAL_FEN) return null;
    const sanHistory = moves.slice(0, currentPly).map((m) => m.san);
    return detectOpening(sanHistory);
  }, [currentPly, moves, startFen]);

  const lastMove = useMemo(() => {
    if (currentPly === 0 || !moves[currentPly - 1]) return null;
    const m = moves[currentPly - 1];
    return { from: m.from, to: m.to, classification: m.classification };
  }, [currentPly, moves]);

  const statusLabel = useMemo(() => {
    if (currentPosition.isCheckmate) {
      const winner = currentPosition.turn === 'w' ? t.board.blackWins : t.board.whiteWins;
      return `${t.board.checkmate} · ${winner}`;
    }
    if (currentPosition.isStalemate) return t.board.stalemate;
    if (currentPosition.isInsufficient) return t.board.drawInsufficient;
    if (currentPosition.isThreefold) return t.board.drawRepetition;
    if (currentPosition.isDraw) return t.board.drawFiftyMoves;
    const turnStr = currentPosition.turn === 'w' ? t.board.whiteToMove : t.board.blackToMove;
    return currentPosition.inCheck ? `${turnStr} · ${t.board.check}` : turnStr;
  }, [currentPosition, t]);

  const isAtLatestPly = currentPly === moves.length;
  const botColor: 'w' | 'b' = gameConfig.playerColor === 'w' ? 'b' : 'w';
  const isBotsTurn =
    gameConfig.mode === 'computer' &&
    isAtLatestPly &&
    !currentPosition.isGameOver &&
    !isReviewing &&
    currentPosition.turn === botColor;

  // Execute a legal move on the board (used by both user clicks/drags AND computer opponent)
  const applyMove = useCallback(
    (from: string, to: string, promotion?: PieceSymbol): boolean => {
      const chess = new Chess(currentFen);
      const fenBefore = chess.fen();
      let res;
      try {
        res = chess.move({ from, to, promotion });
      } catch {
        return false;
      }
      if (!res) return false;

      const fenAfter = chess.fen();
      const isCheckmate = chess.isCheckmate();
      const isCheck = chess.inCheck();
      const isDraw = chess.isDraw();

      const ply = currentPly + 1;
      const moveNumber = Math.floor((ply - 1) / 2) + 1;
      const record: MoveRecord = {
        ply,
        moveNumber,
        color: res.color,
        san: res.san,
        uci: `${res.from}${res.to}${res.promotion ?? ''}`,
        from: res.from,
        to: res.to,
        promotion: res.promotion,
        fenBefore,
        fenAfter,
        captured: res.captured,
        isCheck,
        isCheckmate,
      };

      // Cache pre-move engine lines if they correspond strictly to fenBefore
      if (engine.fen === fenBefore && engine.lines.length > 0) {
        linesCacheRef.current.set(fenBefore, engine.lines);
      }

      if (isCheckmate) {
        record.classification = 'best';
        record.evalLossCp = 0;
        record.winPercentLoss = 0;
        pendingClassifyPlyRef.current = null;
      } else {
        pendingClassifyPlyRef.current = { ply, fenBefore, move: record };
      }

      // Immediately clear stale arrows before the next position renders
      setEngine((prev) => ({
        ...prev,
        fen: fenAfter,
        lines: [],
        depth: 0,
        isAnalyzing: false,
      }));

      const nextMoves = [...moves.slice(0, currentPly), record];
      setMoves(nextMoves);
      setCurrentPly(ply);
      setManualPause(false);
      setWhiteAccuracy(undefined);
      setBlackAccuracy(undefined);

      if (isCheckmate) {
        setHeaders((h) => ({ ...h, Result: res.color === 'w' ? '1-0' : '0-1' }));
      } else if (isDraw) {
        setHeaders((h) => ({ ...h, Result: '1/2-1/2' }));
      }

      if (settings.soundEnabled) {
        if (isCheckmate || isDraw) playMoveSound('gameover');
        else if (isCheck) playMoveSound('check');
        else if (promotion) playMoveSound('promote');
        else if (res.flags.includes('k') || res.flags.includes('q')) playMoveSound('castle');
        else if (res.captured) playMoveSound('capture');
        else playMoveSound('move');
      }

      return true;
    },
    [currentFen, currentPly, engine.fen, engine.lines, moves, settings.soundEnabled]
  );

  // Computer Opponent Effect: cleanly runs Stockfish at chosen difficulty, then yields to live arrow analysis
  useEffect(() => {
    if (!engine.ready || !isBotsTurn) {
      setIsBotThinking(false);
      return;
    }

    const myJob = ++botJobRef.current;
    const fenForBot = currentFen;
    const lvl = BOT_LEVELS[gameConfig.botDifficulty];
    let cancelled = false;
    setIsBotThinking(true);

    // Clear arrows while the bot is thinking
    setEngine((prev) => ({ ...prev, fen: fenForBot, lines: [], isAnalyzing: false }));

    const timer = window.setTimeout(async () => {
      if (cancelled || myJob !== botJobRef.current) return;

      // Ensure pre-move lines are cached if we want to classify the bot's move too (skip if absent)
      const bestUci = await stockfishEngine.getBotMove(fenForBot, lvl.depth, lvl.skillLevel);
      if (cancelled || myJob !== botJobRef.current || !bestUci || bestUci.length < 4) {
        setIsBotThinking(false);
        return;
      }

      setIsBotThinking(false);
      const from = bestUci.slice(0, 2);
      const to = bestUci.slice(2, 4);
      const promotion = bestUci.length >= 5 ? (bestUci[4] as PieceSymbol) : undefined;
      applyMove(from, to, promotion);
    }, lvl.thinkMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [applyMove, currentFen, engine.ready, gameConfig.botDifficulty, isBotsTurn]);

  // Live Automatic Stockfish MultiPV=3 Analysis Effect
  // Always clears previous position arrows immediately and recalculates for the new position!
  useEffect(() => {
    if (!engine.ready || activeTab === 'brilliant' || activeTab === 'openings' || isReviewing || isBotsTurn || isBotThinking) return;
    if (!settings.autoAnalyze || manualPause) {
      stockfishEngine.stop();
      setEngine((prev) => ({
        ...prev,
        fen: currentFen,
        isAnalyzing: false,
        lines: prev.fen === currentFen ? prev.lines : [],
      }));
      return;
    }

    activeSearchFenRef.current = currentFen;
    let cancelled = false;

    if (currentPosition.isGameOver) {
      const finalScore: EngineScore = currentPosition.isCheckmate
        ? { type: 'mate', value: currentPosition.turn === 'w' ? -0 : 0 }
        : { type: 'cp', value: 0 };
      setEngine((prev) => ({
        ...prev,
        fen: currentFen,
        depth: 0,
        targetDepth: settings.depth,
        isAnalyzing: false,
        lines: [],
        bestScore: finalScore,
        nodes: 0,
        nps: 0,
      }));
      return;
    }

    // Immediately purge stale lines from the previous position
    setEngine((prev) => ({
      ...prev,
      fen: currentFen,
      depth: 0,
      targetDepth: settings.depth,
      isAnalyzing: true,
      lines: [],
    }));

    stockfishEngine.analyze(currentFen, settings.depth, settings.multiPv, (update) => {
      if (cancelled || update.fen !== activeSearchFenRef.current) return;

      if (update.lines.length > 0) {
        linesCacheRef.current.set(update.fen, update.lines);
      }

      const bestScore = update.lines[0]?.score ?? { type: 'cp', value: 0 };
      setEngine((prev) => ({
        ...prev,
        fen: update.fen,
        depth: update.depth,
        targetDepth: settings.depth,
        isAnalyzing: !update.done,
        lines: update.lines,
        bestScore,
        nodes: update.nodes,
        nps: update.nps,
      }));

      // Classify the live move we just played once Stockfish reaches depth >= 9 or completes
      const pending = pendingClassifyPlyRef.current;
      if (pending && pending.move.fenAfter === update.fen && (update.done || update.depth >= 9)) {
        const beforeLines = linesCacheRef.current.get(pending.fenBefore);
        if (beforeLines && beforeLines.length > 0 && update.lines.length > 0) {
          const isBook =
            startFen === INITIAL_FEN &&
            checkIsBookMove(movesRef.current.slice(0, pending.ply).map((m) => m.san));
          const res = classifyMove({
            fenBefore: pending.fenBefore,
            fenAfter: update.fen,
            moveUci: pending.move.uci,
            moverColor: pending.move.color,
            linesBefore: beforeLines,
            scoreAfter: bestScore,
            isCheckmate: pending.move.isCheckmate,
            isBook,
          });
          setMoves((prev) =>
            prev.map((m) =>
              m.ply === pending.ply
                ? {
                    ...m,
                    classification: res.classification,
                    evalBefore: beforeLines[0].score,
                    evalAfter: bestScore,
                    evalLossCp: res.evalLossCp,
                    bestMoveBefore: beforeLines[0].bestMoveUci,
                    bestMoveBeforeSan: beforeLines[0].bestMoveSan,
                    winPercentLoss: res.winPercentLoss,
                    isBook,
                  }
                : m
            )
          );
          if (update.done) {
            pendingClassifyPlyRef.current = null;
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    activeTab,
    currentFen,
    currentPosition.isCheckmate,
    currentPosition.isGameOver,
    currentPosition.turn,
    engine.ready,
    isBotThinking,
    isBotsTurn,
    isReviewing,
    manualPause,
    settings.autoAnalyze,
    settings.depth,
    settings.multiPv,
    startFen,
  ]);

  const handlePlayUciMove = useCallback(
    (uci: string) => {
      if (!uci || uci.length < 4 || isBotsTurn || isBotThinking) return;
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length >= 5 ? (uci[4] as PieceSymbol) : undefined;
      applyMove(from, to, promotion);
    },
    [applyMove, isBotThinking, isBotsTurn]
  );

  // Start a new game with explicit mode, color (White/Black), and difficulty
  const startConfiguredGame = useCallback((config: GameConfig) => {
    botJobRef.current++;
    reviewAbortRef.current = true;
    setIsReviewing(false);
    setIsBotThinking(false);
    stockfishEngine.stop();
    pendingClassifyPlyRef.current = null;

    setGameConfig(config);
    setSettings((prev) => ({ ...prev, flipBoard: config.playerColor === 'b' }));
    setStartFen(INITIAL_FEN);
    setMoves([]);
    setCurrentPly(0);
    setWhiteAccuracy(undefined);
    setBlackAccuracy(undefined);
    setManualPause(false);

    const botName = `${t.game.computerLabel} (${BOT_LEVELS[config.botDifficulty].ratingLabel})`;
    setHeaders({
      ...defaultHeaders(),
      Event:
        config.mode === 'computer'
          ? `Training vs ${botName}`
          : 'Local 2-Player Game',
      White: config.mode === 'computer' && config.playerColor === 'b' ? botName : t.game.playerOne,
      Black: config.mode === 'computer' && config.playerColor === 'w' ? botName : t.game.playerTwo,
    });

    setNewGameModalOpen(false);
    setActiveTab('board');
  }, [t.game.computerLabel, t.game.playerOne, t.game.playerTwo]);

  const handleRestartCurrentGame = useCallback(() => {
    startConfiguredGame(gameConfig);
  }, [gameConfig, startConfiguredGame]);

  const handleUndo = useCallback(() => {
    if (moves.length === 0) return;
    botJobRef.current++;
    setIsBotThinking(false);
    pendingClassifyPlyRef.current = null;
    stockfishEngine.stop();

    // In Computer mode, undo back to the player's turn so the bot doesn't immediately overwrite Undo
    let removeCount = 1;
    if (gameConfig.mode === 'computer' && moves.length >= 2 && currentPosition.turn === gameConfig.playerColor) {
      removeCount = 2;
    }

    const next = moves.slice(0, Math.max(0, moves.length - removeCount));
    setMoves(next);
    setCurrentPly(next.length);
    setWhiteAccuracy(undefined);
    setBlackAccuracy(undefined);
    setManualPause(false);
  }, [currentPosition.turn, gameConfig.mode, gameConfig.playerColor, moves]);

  const handleToggleAnalyze = useCallback(() => {
    if (engine.isAnalyzing) {
      setManualPause(true);
      stockfishEngine.stop();
      setEngine((prev) => ({ ...prev, isAnalyzing: false }));
    } else {
      setManualPause(false);
      if (!settings.autoAnalyze) {
        setSettings((prev) => ({ ...prev, autoAnalyze: true }));
      }
    }
  }, [engine.isAnalyzing, settings.autoAnalyze]);

  // Full Game Review runner using real Stockfish sequentially through every ply
  const handleReviewGame = useCallback(async () => {
    if (moves.length === 0 || !engine.ready || isReviewing) return;

    botJobRef.current++;
    setIsBotThinking(false);
    reviewAbortRef.current = false;
    setIsReviewing(true);
    setReviewProgress({ current: 0, total: moves.length });
    stockfishEngine.stop();

    const reviewDepth = Math.min(settings.depth, 10);
    const updatedMoves = moves.map((m) => ({ ...m }));
    const whiteLosses: number[] = [];
    const blackLosses: number[] = [];

    try {
      let prevLines = await stockfishEngine.analyze(startFen, reviewDepth, 2, () => {});
      if (reviewAbortRef.current) return;

      for (let i = 0; i < updatedMoves.length; i++) {
        if (reviewAbortRef.current) return;
        const m = updatedMoves[i];

        const afterLines = await stockfishEngine.analyze(m.fenAfter, reviewDepth, 2, () => {});
        if (reviewAbortRef.current) return;

        const scoreAfter: EngineScore = m.isCheckmate
          ? { type: 'mate', value: m.color === 'w' ? 0 : -0 }
          : afterLines[0]?.score ?? { type: 'cp', value: 0 };

        const isBook =
          startFen === INITIAL_FEN &&
          checkIsBookMove(updatedMoves.slice(0, m.ply).map((x) => x.san));

        const res = classifyMove({
          fenBefore: m.fenBefore,
          fenAfter: m.fenAfter,
          moveUci: m.uci,
          moverColor: m.color,
          linesBefore: prevLines,
          scoreAfter,
          isCheckmate: m.isCheckmate,
          isBook,
        });

        updatedMoves[i] = {
          ...m,
          classification: res.classification,
          evalBefore: prevLines[0]?.score,
          evalAfter: scoreAfter,
          evalLossCp: res.evalLossCp,
          bestMoveBefore: prevLines[0]?.bestMoveUci,
          bestMoveBeforeSan: prevLines[0]?.bestMoveSan,
          winPercentLoss: res.winPercentLoss,
          isBook,
        };

        if (m.color === 'w') whiteLosses.push(res.winPercentLoss);
        else blackLosses.push(res.winPercentLoss);

        setMoves([...updatedMoves]);
        setReviewProgress({ current: i + 1, total: updatedMoves.length });

        prevLines = afterLines;
      }

      setWhiteAccuracy(computeAccuracy(whiteLosses));
      setBlackAccuracy(computeAccuracy(blackLosses));
      setCurrentPly(updatedMoves.length);
    } finally {
      setIsReviewing(false);
    }
  }, [engine.ready, isReviewing, moves, settings.depth, startFen]);

  const handleCancelReview = useCallback(() => {
    reviewAbortRef.current = true;
    stockfishEngine.stop();
    setIsReviewing(false);
  }, []);

  const handleLoadOpeningMoves = useCallback(
    (sanMoves: string[], title: string, eco: string) => {
      botJobRef.current++;
      setIsBotThinking(false);
      pendingClassifyPlyRef.current = null;
      const chess = new Chess();
      const recs: MoveRecord[] = [];
      for (let i = 0; i < sanMoves.length; i++) {
        const fenBefore = chess.fen();
        const m = chess.move(sanMoves[i]);
        if (!m) break;
        recs.push({
          ply: i + 1,
          moveNumber: Math.floor(i / 2) + 1,
          color: m.color,
          san: m.san,
          uci: `${m.from}${m.to}${m.promotion ?? ''}`,
          from: m.from,
          to: m.to,
          promotion: m.promotion,
          fenBefore,
          fenAfter: chess.fen(),
          captured: m.captured,
          isCheck: chess.inCheck(),
          isCheckmate: chess.isCheckmate(),
          isBook: true,
        });
      }
      setGameConfig((prev) => ({ ...prev, mode: 'human' }));
      setStartFen(INITIAL_FEN);
      setMoves(recs);
      setCurrentPly(recs.length);
      setHeaders({
        ...defaultHeaders(),
        Event: title,
        ECO: eco,
        Opening: title,
      });
      setWhiteAccuracy(undefined);
      setBlackAccuracy(undefined);
      setManualPause(false);
      setActiveTab('board');
      notify(t.library.loadedToast);
    },
    [notify, t.library.loadedToast]
  );

  const handleImportPgn = useCallback(
    (
      importedMoves: MoveRecord[],
      importedHeaders: GameHeaders,
      importedStartFen?: string,
      savedEvalMap?: SavedGame['moveEvaluations'],
      savedWhiteAcc?: number,
      savedBlackAcc?: number
    ) => {
      botJobRef.current++;
      setIsBotThinking(false);
      pendingClassifyPlyRef.current = null;
      const enriched = savedEvalMap
        ? importedMoves.map((m) => (savedEvalMap[m.ply] ? { ...m, ...savedEvalMap[m.ply] } : m))
        : importedMoves;
      setGameConfig((prev) => ({ ...prev, mode: 'human' }));
      setStartFen(importedStartFen || INITIAL_FEN);
      setMoves(enriched);
      setCurrentPly(enriched.length);
      setHeaders(importedHeaders);
      setWhiteAccuracy(savedWhiteAcc);
      setBlackAccuracy(savedBlackAcc);
      setManualPause(false);
      setActiveTab('board');
    },
    []
  );

  const handleLoadSavedGame = useCallback(
    (game: SavedGame) => {
      const chess = new Chess(game.startFen || INITIAL_FEN);
      try {
        chess.loadPgn(game.pgn, { strict: false });
      } catch {
        notify(t.pgn.importError, true);
        return;
      }
      const hist = chess.history({ verbose: true });
      const replay = new Chess(game.startFen || INITIAL_FEN);
      const recs: MoveRecord[] = [];
      for (let i = 0; i < hist.length; i++) {
        const fenBefore = replay.fen();
        const res = replay.move({
          from: hist[i].from,
          to: hist[i].to,
          promotion: hist[i].promotion,
        });
        if (!res) break;
        recs.push({
          ply: i + 1,
          moveNumber: Math.floor(i / 2) + 1,
          color: res.color,
          san: res.san,
          uci: `${res.from}${res.to}${res.promotion ?? ''}`,
          from: res.from,
          to: res.to,
          promotion: res.promotion,
          fenBefore,
          fenAfter: replay.fen(),
          captured: res.captured,
          isCheck: replay.inCheck(),
          isCheckmate: replay.isCheckmate(),
        });
      }
      handleImportPgn(
        recs,
        game.headers,
        game.startFen,
        game.moveEvaluations,
        game.whiteAccuracy,
        game.blackAccuracy
      );
      notify(t.library.loadedToast);
    },
    [handleImportPgn, notify, t.library.loadedToast, t.pgn.importError]
  );

  const handleLoadFen = useCallback((fen: string) => {
    botJobRef.current++;
    setIsBotThinking(false);
    pendingClassifyPlyRef.current = null;
    setGameConfig((prev) => ({ ...prev, mode: 'human' }));
    setStartFen(fen);
    setMoves([]);
    setCurrentPly(0);
    setHeaders({ ...defaultHeaders(), Event: 'Custom FEN Position' });
    setWhiteAccuracy(undefined);
    setBlackAccuracy(undefined);
    setManualPause(false);
    setActiveTab('board');
  }, []);

  const handleOpenSaveModal = useCallback(() => {
    const defaultTitle =
      headers.Event && headers.Event !== 'NexoHelper Training Game'
        ? headers.Event
        : detectedOpening
          ? `${detectedOpening.name[settings.language]} (${detectedOpening.eco})`
          : `${headers.White} vs ${headers.Black}`;
    setSaveTitle(defaultTitle);
    setSaveNotes('');
    setSaveModalOpen(true);
  }, [detectedOpening, headers.Black, headers.Event, headers.White, settings.language]);

  const handleConfirmSave = useCallback(() => {
    const evalMap: NonNullable<SavedGame['moveEvaluations']> = {};
    for (const m of moves) {
      if (m.classification) {
        evalMap[m.ply] = {
          classification: m.classification,
          evalBefore: m.evalBefore,
          evalAfter: m.evalAfter,
          evalLossCp: m.evalLossCp,
          bestMoveBefore: m.bestMoveBefore,
          bestMoveBeforeSan: m.bestMoveBeforeSan,
          winPercentLoss: m.winPercentLoss,
          isBook: m.isBook,
        };
      }
    }

    const updatedHeaders: GameHeaders = {
      ...headers,
      ECO: headers.ECO || detectedOpening?.eco,
      Opening: headers.Opening || detectedOpening?.name.en,
    };

    const newGame: SavedGame = {
      id: `game-${Date.now()}`,
      title: saveTitle.trim() || `${headers.White} vs ${headers.Black}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      headers: updatedHeaders,
      pgn: exportGamePgn(moves, updatedHeaders, startFen !== INITIAL_FEN ? startFen : undefined, true),
      startFen: startFen !== INITIAL_FEN ? startFen : undefined,
      movesCount: moves.length,
      whiteAccuracy,
      blackAccuracy,
      openingEco: detectedOpening?.eco || headers.ECO,
      openingName: detectedOpening?.name[settings.language] || headers.Opening,
      moveEvaluations: Object.keys(evalMap).length > 0 ? evalMap : undefined,
      notes: saveNotes.trim() || undefined,
    };

    setSavedGames((prev) => [newGame, ...prev]);
    setSaveModalOpen(false);
    notify(t.library.savedToast);
  }, [
    blackAccuracy,
    detectedOpening,
    headers,
    moves,
    notify,
    saveNotes,
    saveTitle,
    settings.language,
    startFen,
    t.library.savedToast,
    whiteAccuracy,
  ]);

  const handleDeleteGame = useCallback(
    (id: string) => {
      setSavedGames((prev) => prev.filter((g) => g.id !== id));
      notify(t.library.deletedToast);
    },
    [notify, t.library.deletedToast]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (activeTab !== 'board') return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentPly((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentPly((p) => Math.min(moves.length, p + 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setCurrentPly(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setCurrentPly(moves.length);
      } else if (e.key === 'f' || e.key === 'F') {
        setSettings((prev) => ({ ...prev, flipBoard: !prev.flipBoard }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, moves.length]);

  const currentEvalScore: EngineScore =
    engine.fen === currentFen && engine.lines.length > 0
      ? engine.bestScore
      : currentPly > 0 && moves[currentPly - 1]?.evalAfter
        ? moves[currentPly - 1].evalAfter!
        : { type: 'cp', value: 0 };

  // Compute top/bottom player strips synced with board flip orientation
  // flipBoard=false => White at bottom, Black at top
  // flipBoard=true  => Black at bottom, White at top
  const actualBottomColor: 'w' | 'b' = settings.flipBoard ? 'b' : 'w';
  const actualTopColor: 'w' | 'b' = settings.flipBoard ? 'w' : 'b';

  function buildStripProps(color: 'w' | 'b') {
    const isBot = gameConfig.mode === 'computer' && color === botColor;
    const isUser = gameConfig.mode === 'computer' && color === gameConfig.playerColor;
    const name = isBot
      ? t.game.computerLabel
      : isUser
        ? t.game.youLabel
        : color === 'w'
          ? headers.White || t.game.playerOne
          : headers.Black || t.game.playerTwo;
    const subtitle = isBot
      ? BOT_LEVELS[gameConfig.botDifficulty].ratingLabel
      : undefined;

    return {
      name,
      subtitle,
      color,
      isComputer: isBot,
      isThinking: isBot && isBotThinking,
      thinkingLabel: t.game.thinkingLabel,
      isActiveTurn: !currentPosition.isGameOver && currentPosition.turn === color,
      capturedPieces: color === 'w' ? captured.whiteCaptured : captured.blackCaptured,
      materialAdvantage: color === 'w' ? captured.whiteAdvantage : captured.blackAdvantage,
    };
  }

  const allowedUserColor: 'w' | 'b' | 'both' =
    gameConfig.mode === 'computer' && isAtLatestPly && !currentPosition.isGameOver
      ? gameConfig.playerColor
      : 'both';

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof LayoutGrid }> = [
    { id: 'board', label: t.nav.board, icon: LayoutGrid },
    { id: 'brilliant', label: t.nav.brilliant, icon: Sparkles },
    { id: 'openings', label: t.nav.openings, icon: BookOpen },
    { id: 'library', label: t.nav.library, icon: FolderOpen },
    { id: 'pgn', label: t.nav.pgn, icon: FileCode2 },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F0EB] text-[#1D1B18] dark:bg-[#302E2B] dark:text-[#F1F0EE]">
      {/* Chess.com-inspired Top Header */}
      <header className="sticky top-0 z-30 h-12 md:h-14 border-b border-black/10 dark:border-white/[0.08] bg-[#FFFFFF]/95 dark:bg-[#262421]/95 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('board')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-[#F1F0EE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.appName}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'brilliant' || item.id === 'openings') stockfishEngine.stop();
                  setActiveTab(item.id);
                }}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? item.id === 'brilliant'
                      ? 'rainbow-text font-semibold'
                      : 'text-[#6DA33B] dark:text-[#81B64C] font-semibold'
                    : 'text-slate-600 dark:text-[#BAB7B2] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCoachModalTab('coaches');
                setCoachModalOpen(true);
              }}
              title={COACH_PROFILES[settings.coachId].name[settings.language]}
              className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1B1529]/10 dark:bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-slate-800 dark:text-purple-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CoachAvatar coachId={settings.coachId} size="xs" glow />
              <span className="hidden sm:inline">
                {COACH_PROFILES[settings.coachId].id === 'nexo'
                  ? 'NEXO'
                  : COACH_PROFILES[settings.coachId].name[settings.language].split(' ')[0]}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setNewGameModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold bg-[#81B64C] hover:bg-[#95C563] text-white shadow-[0_2px_0_#5B8A33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.actions.newGame}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-4 md:px-6 py-3 md:py-5 pb-20 md:pb-8">
        {activeTab === 'board' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
            {/* Large Realistic Chessboard + Player Strips + Eval Bar */}
            <div className="lg:col-span-7 xl:col-span-7 flex flex-col items-center">
              <div className="w-full max-w-[700px] space-y-1.5">
                {/* Turn & Status line */}
                <div className="flex items-center justify-between gap-2 px-1 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-[#E5E3DE] truncate">
                    {statusLabel}
                  </span>
                  <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-[#9C9A96] shrink-0">
                    {gameConfig.mode === 'computer'
                      ? `${t.game.vsComputer} · ${BOT_LEVELS[gameConfig.botDifficulty].name[settings.language]}`
                      : t.game.localTwoPlayer}
                  </span>
                </div>

                {/* Top Player Strip */}
                <div className="sm:pl-10">
                  <PlayerStrip {...buildStripProps(actualTopColor)} />
                </div>

                {/* Mobile horizontal eval bar */}
                <div className="sm:hidden">
                  <EvaluationBar
                    score={currentEvalScore}
                    flipped={settings.flipBoard}
                    orientation="horizontal"
                    isAnalyzing={engine.isAnalyzing}
                  />
                </div>

                {/* Eval Bar + Large Playable Chessboard */}
                <div className="flex items-stretch gap-2">
                  <div className="hidden sm:flex">
                    <EvaluationBar
                      score={currentEvalScore}
                      flipped={settings.flipBoard}
                      orientation="vertical"
                      isAnalyzing={engine.isAnalyzing}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <ChessBoard
                      fen={currentFen}
                      flipped={settings.flipBoard}
                      boardTheme={settings.boardTheme}
                      showCoordinates={settings.showCoordinates}
                      showArrows={settings.showArrows}
                      showArrowNumbers={settings.showArrowNumbers}
                      showClassifications={settings.showClassifications}
                      engineLines={
                        engine.fen === currentFen && !isBotsTurn && !isBotThinking
                          ? engine.lines
                          : []
                      }
                      lastMove={lastMove}
                      interactive={!isReviewing && !isBotThinking}
                      allowedColor={allowedUserColor}
                      language={settings.language}
                      onMove={applyMove}
                    />
                  </div>
                </div>

                {/* Bottom Player Strip */}
                <div className="sm:pl-10">
                  <PlayerStrip {...buildStripProps(actualBottomColor)} />
                </div>
              </div>
            </div>

            {/* Right Analysis Column */}
            <div className="lg:col-span-5 xl:col-span-5 min-w-0 space-y-3">
              {/* Game Over Summary Banner */}
              {currentPosition.isGameOver && (
                <section className="rounded-lg bg-white dark:bg-[#262421] border border-[#81B64C]/50 p-4 space-y-3 shadow-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {statusLabel}
                    </h2>
                    <span className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-[#BAB7B2]">
                      {headers.Result}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleRestartCurrentGame}
                      className="flex-1 min-w-[96px] py-2 px-3 rounded-md text-xs font-bold bg-[#81B64C] hover:bg-[#95C563] text-white cursor-pointer"
                    >
                      {t.game.restartBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startConfiguredGame({
                          ...gameConfig,
                          playerColor: gameConfig.playerColor === 'w' ? 'b' : 'w',
                        })
                      }
                      className="flex-1 min-w-[96px] py-2 px-3 rounded-md text-xs font-semibold bg-slate-100 dark:bg-[#302E2B] text-slate-800 dark:text-[#E5E3DE] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                    >
                      {gameConfig.playerColor === 'w' ? t.game.blackSide : t.game.whiteSide}
                    </button>
                    {moves.length > 0 && !isReviewing && (
                      <button
                        type="button"
                        onClick={handleReviewGame}
                        className="flex-1 min-w-[96px] py-2 px-3 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                      >
                        {t.actions.analyzeGame}
                      </button>
                    )}
                  </div>
                </section>
              )}

              {/* Quick Start as White / Black strip when position is fresh */}
              {moves.length === 0 && !currentPosition.isGameOver && (
                <section className="rounded-lg bg-white dark:bg-[#262421] border border-black/10 dark:border-white/[0.08] p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-600 dark:text-[#BAB7B2] truncate">
                    {t.game.playAsLabel} ({t.game.vsComputer})
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        startConfiguredGame({
                          ...gameConfig,
                          mode: 'computer',
                          playerColor: 'w',
                        })
                      }
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        gameConfig.mode === 'computer' && gameConfig.playerColor === 'w'
                          ? 'bg-[#81B64C] text-white'
                          : 'bg-slate-100 dark:bg-[#302E2B] text-slate-800 dark:text-[#E5E3DE] hover:bg-black/10 dark:hover:bg-white/10'
                      }`}
                    >
                      {t.game.whiteSide}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startConfiguredGame({
                          ...gameConfig,
                          mode: 'computer',
                          playerColor: 'b',
                        })
                      }
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        gameConfig.mode === 'computer' && gameConfig.playerColor === 'b'
                          ? 'bg-[#81B64C] text-white'
                          : 'bg-slate-100 dark:bg-[#302E2B] text-slate-800 dark:text-[#E5E3DE] hover:bg-black/10 dark:hover:bg-white/10'
                      }`}
                    >
                      {t.game.blackSide}
                    </button>
                  </div>
                </section>
              )}

              <AnalysisPanel
                moves={moves}
                currentPly={currentPly}
                engine={engine}
                detectedOpening={detectedOpening}
                language={settings.language}
                coachId={settings.coachId}
                coachSkillLevel={settings.coachSkillLevel}
                coachFunnyEnabled={settings.coachFunnyEnabled}
                coachMotivationEnabled={settings.coachMotivationEnabled}
                isGameOver={currentPosition.isGameOver}
                isReviewing={isReviewing}
                reviewProgress={reviewProgress}
                whiteAccuracy={whiteAccuracy}
                blackAccuracy={blackAccuracy}
                multiPv={settings.multiPv}
                showArrows={settings.showArrows}
                onToggleArrows={() =>
                  setSettings((prev) => ({ ...prev, showArrows: !prev.showArrows }))
                }
                onSelectPly={setCurrentPly}
                onPlayUciMove={handlePlayUciMove}
                onToggleAnalyze={handleToggleAnalyze}
                onReviewGame={handleReviewGame}
                onCancelReview={handleCancelReview}
                onFlipBoard={() =>
                  setSettings((prev) => ({ ...prev, flipBoard: !prev.flipBoard }))
                }
                onUndo={handleUndo}
                onRestart={handleRestartCurrentGame}
                onOpenSaveModal={handleOpenSaveModal}
                onOpenCoachMenu={() => setCoachModalOpen(true)}
                onOpenOpening={(id) => {
                  setFocusedOpeningId(id);
                  setActiveTab('openings');
                }}
              />
            </div>
          </div>
        )}

        {activeTab === 'brilliant' && (
          <BrilliantHunterView
            language={settings.language}
            coachId={settings.coachId}
            coachSkillLevel={settings.coachSkillLevel}
            coachFunnyEnabled={settings.coachFunnyEnabled}
            coachMotivationEnabled={settings.coachMotivationEnabled}
            boardTheme={settings.boardTheme}
            showCoordinates={settings.showCoordinates}
            soundEnabled={settings.soundEnabled}
            engineReady={engine.ready}
            progress={brilliantProgress}
            onUpdateProgress={setBrilliantProgress}
            onOpenCoachMenu={() => setCoachModalOpen(true)}
            onOpenInMainBoard={(fen, title) => {
              handleLoadFen(fen);
              setHeaders({ ...defaultHeaders(), Event: title });
            }}
          />
        )}

        {activeTab === 'openings' && (
          <OpeningsView
            language={settings.language}
            coachId={settings.coachId}
            coachSkillLevel={settings.coachSkillLevel}
            boardTheme={settings.boardTheme}
            showCoordinates={settings.showCoordinates}
            soundEnabled={settings.soundEnabled}
            engineReady={engine.ready}
            initialOpeningId={focusedOpeningId}
            defaultSubMode={openingSubMode}
            onLoadMoves={handleLoadOpeningMoves}
            onOpenCoachMenu={(tab = 'coaches') => {
              setCoachModalTab(tab);
              setCoachModalOpen(true);
            }}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            language={settings.language}
            savedGames={savedGames}
            onLoadGame={handleLoadSavedGame}
            onDeleteGame={handleDeleteGame}
          />
        )}

        {activeTab === 'pgn' && (
          <PgnView
            language={settings.language}
            moves={moves}
            headers={headers}
            currentFen={currentFen}
            startFen={startFen !== INITIAL_FEN ? startFen : undefined}
            onUpdateHeaders={setHeaders}
            onImportPgn={handleImportPgn}
            onLoadFen={handleLoadFen}
            onNotify={notify}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onChange={setSettings}
            onOpenCoachMenu={() => setCoachModalOpen(true)}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 pb-safe border-t border-black/10 dark:border-white/[0.08] bg-[#FFFFFF]/95 dark:bg-[#262421]/95 backdrop-blur-md grid grid-cols-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'brilliant' || item.id === 'openings') stockfishEngine.stop();
                setActiveTab(item.id);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active
                  ? item.id === 'brilliant'
                    ? 'text-fuchsia-500'
                    : 'text-[#6DA33B] dark:text-[#81B64C]'
                  : 'text-slate-500 dark:text-[#9C9A96]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium leading-none truncate max-w-full px-0.5">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* New Game Setup Modal (White/Black/Random + Computer/Local 2P + Strength) */}
      <NewGameModal
        open={newGameModalOpen}
        language={settings.language}
        currentConfig={gameConfig}
        onClose={() => setNewGameModalOpen(false)}
        onStart={startConfiguredGame}
      />

      {/* Right-Corner Floating Coach Widget (Board, Brilliant, Library, PGN, Settings) */}
      {activeTab !== 'openings' && (
        <FloatingCoachCorner
          coachId={settings.coachId}
          language={settings.language}
          onOpenCoachStudio={(tab) => {
            setCoachModalTab(tab);
            setCoachModalOpen(true);
          }}
          onOpenBlackboard={() => {
            stockfishEngine.stop();
            setOpeningSubMode('blackboard');
            setActiveTab('openings');
          }}
        />
      )}

      {/* Selectable Chess Coaches Studio & Visual Lessons Modal */}
      <CoachSelectorModal
        open={coachModalOpen}
        initialTab={coachModalTab}
        boardTheme={settings.boardTheme}
        settings={settings}
        onChangeSettings={setSettings}
        onClose={() => setCoachModalOpen(false)}
      />

      {/* Save Game Modal */}
      {saveModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/15 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {t.library.saveCurrentTitle}
              </h2>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label={t.actions.close}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-600 dark:text-[#BAB7B2] font-medium">
                {t.library.gameTitleLabel}
              </span>
              <input
                type="text"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                className="w-full h-10 px-3 rounded-lg text-sm bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#81B64C]"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-600 dark:text-[#BAB7B2] font-medium">
                {t.library.notesLabel}
              </span>
              <textarea
                rows={3}
                value={saveNotes}
                onChange={(e) => setSaveNotes(e.target.value)}
                placeholder={t.library.notesPlaceholder}
                className="w-full p-3 rounded-lg text-sm bg-slate-50 dark:bg-[#1E1C1A] border border-black/10 dark:border-white/10 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#81B64C] resize-none"
              />
            </label>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-[#BAB7B2] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                {t.actions.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-[#81B64C] hover:bg-[#95C563] text-white cursor-pointer"
              >
                {t.actions.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg text-xs font-medium shadow-xl border ${
            toast.isError
              ? 'bg-red-600 text-white border-red-400/40'
              : 'bg-[#21201D] text-white dark:bg-[#F1F0EE] dark:text-[#1D1B18] border-white/10 dark:border-black/10'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
