import { Chess, type PieceSymbol } from 'chess.js';
import type { EngineLine, EngineScore, MoveClassification } from '../types/chess';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

/** Convert White-perspective EngineScore to winning probability (0..100) using Lichess logistic curve */
export function scoreToWinPercent(score: EngineScore): number {
  if (score.type === 'mate') {
    if (score.value > 0) return 100;
    if (score.value < 0) return 0;
    return 50;
  }
  const cp = Math.max(-1000, Math.min(1000, score.value));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

/** Normalize score to a clamped centipawn figure for delta math */
export function scoreToCp(score: EngineScore): number {
  if (score.type === 'mate') {
    if (score.value > 0) return 10000 - score.value * 50;
    if (score.value < 0) return -10000 - score.value * 50;
    return 0;
  }
  return score.value;
}

/** Compute material balance from White's perspective */
export function computeMaterial(fen: string): number {
  const board = new Chess(fen).board();
  let sum = 0;
  for (const row of board) {
    for (const sq of row) {
      if (!sq) continue;
      const val = PIECE_VALUES[sq.type];
      sum += sq.color === 'w' ? val : -val;
    }
  }
  return sum;
}

/** Detect if the played move is a genuine piece sacrifice (moved piece or newly-hung piece capturable for less or undefended) */
function isSacrificeMove(fenBefore: string, fenAfter: string, uci: string, moverColor: 'w' | 'b'): boolean {
  try {
    const before = new Chess(fenBefore);
    const after = new Chess(fenAfter);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const movingPiece = before.get(from as never);
    if (!movingPiece || movingPiece.type === 'k') return false;

    const targetPiece = before.get(to as never);
    const movingVal = PIECE_VALUES[movingPiece.type];
    const capturedVal = targetPiece ? PIECE_VALUES[targetPiece.type] : 0;

    const oppColor = moverColor === 'w' ? 'b' : 'w';
    const oppMovesAfter = after.moves({ verbose: true });

    // Case A: The moved non-pawn piece itself is offered (exchange sacrifice, Greek Gift, queen sac, undefended sac)
    if (movingPiece.type !== 'p' && capturedVal < movingVal) {
      const attackedByOpp = after.isAttacked(to as never, oppColor);
      const defendedByOwn = after.isAttacked(to as never, moverColor);
      if (attackedByOpp) {
        const lowerCapture = oppMovesAfter.some((m) => m.to === to && PIECE_VALUES[m.piece] < movingVal);
        if (lowerCapture) return true;
        if (!defendedByOwn && oppMovesAfter.some((m) => m.to === to)) return true;
      }
    }

    // Case B: Deflection / counter-sacrifice — leaves another non-pawn piece newly capturable for less or undefended
    if (capturedVal < 5) {
      const boardBefore = before.board();
      const boardAfter = after.board();
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const sqAfter = boardAfter[r][c];
          if (!sqAfter || sqAfter.color !== moverColor || sqAfter.type === 'p' || sqAfter.type === 'k') continue;
          const sqName = `${String.fromCharCode(97 + c)}${8 - r}`;
          if (sqName === to) continue;

          const sqBefore = boardBefore[r][c];
          if (!sqBefore || sqBefore.type !== sqAfter.type) continue;

          const val = PIECE_VALUES[sqAfter.type];
          const defendedAfter = after.isAttacked(sqName as never, moverColor);
          const oppCanTakeAfter = oppMovesAfter.some(
            (m) => m.to === sqName && (PIECE_VALUES[m.piece] < val || !defendedAfter)
          );
          if (!oppCanTakeAfter) continue;

          // Ensure this piece was NOT already hanging/capturable for less before our move
          const defendedBefore = before.isAttacked(sqName as never, moverColor);
          const attackedBefore = before.isAttacked(sqName as never, oppColor);
          if (!attackedBefore || (defendedBefore && !defendedAfter)) {
            return true;
          }
        }
      }
    }

    return false;
  } catch {
    return false;
  }
}

/** Detect if a move is a sharp, tricky, or double-edged practical move (!?) such as a gambit, check, or forcing threat */
function isTrickyMove(
  fenBefore: string,
  fenAfter: string,
  uci: string,
  moverColor: 'w' | 'b',
  sacrificed: boolean
): boolean {
  try {
    if (sacrificed) return true;
    const before = new Chess(fenBefore);
    const after = new Chess(fenAfter);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const movingPiece = before.get(from as never);
    if (!movingPiece) return false;

    const oppColor = moverColor === 'w' ? 'b' : 'w';

    // 1. Delivers check (forcing complication)
    if (after.inCheck()) return true;

    const oppMovesAfter = after.moves({ verbose: true });

    // 2. Gambit pawn offer (undefended pawn pushed onto a square the opponent can legally capture)
    if (movingPiece.type === 'p') {
      const attacked = after.isAttacked(to as never, oppColor);
      const defended = after.isAttacked(to as never, moverColor);
      if (attacked && !defended && oppMovesAfter.some((m) => m.to === to)) {
        return true;
      }
    }

    // 3. Moved piece creates a direct threat against a strictly higher-value enemy piece
    //    or creates a double attack against 2+ undefended enemy pieces (excluding kings/pawns unless undefended)
    const movingVal = PIECE_VALUES[movingPiece.type];
    const probeFen = after.fen().split(' ');
    probeFen[1] = moverColor;
    probeFen[3] = '-';
    const probe = new Chess(probeFen.join(' '));
    const attacks = probe.moves({ square: to as never, verbose: true }).filter((m) => m.captured);

    let undefendedTargets = 0;
    for (const atk of attacks) {
      const target = after.get(atk.to as never);
      if (!target || target.color !== oppColor) continue;
      const targetVal = PIECE_VALUES[target.type];
      if (target.type !== 'k' && targetVal > movingVal) {
        return true;
      }
      if (target.type !== 'k' && !after.isAttacked(atk.to as never, oppColor)) {
        undefendedTargets++;
      }
    }
    if (undefendedTargets >= 2) return true;

    return false;
  } catch {
    return false;
  }
}

export interface ClassificationResult {
  classification: MoveClassification;
  evalLossCp: number;
  winPercentLoss: number;
}

/**
 * Classify a move using real Stockfish evaluations BEFORE and AFTER the move.
 * All scores passed in are normalized from White's perspective.
 */
export function classifyMove(params: {
  fenBefore: string;
  fenAfter: string;
  moveUci: string;
  moverColor: 'w' | 'b';
  linesBefore: EngineLine[];
  scoreAfter: EngineScore;
  isCheckmate: boolean;
  isBook?: boolean;
}): ClassificationResult {
  const { fenBefore, fenAfter, moveUci, moverColor, linesBefore, scoreAfter, isCheckmate, isBook } = params;

  if (isCheckmate) {
    return {
      classification: 'best',
      evalLossCp: 0,
      winPercentLoss: 0,
    };
  }

  const bestLine = linesBefore[0];
  if (!bestLine) {
    return {
      classification: 'good',
      evalLossCp: 0,
      winPercentLoss: 0,
    };
  }

  const sign = moverColor === 'w' ? 1 : -1;
  const bestEvalMover = scoreToCp(bestLine.score) * sign;
  const actualEvalMover = scoreToCp(scoreAfter) * sign;
  const evalLossCp = Math.max(0, Math.round(bestEvalMover - actualEvalMover));

  const winBeforeRaw = scoreToWinPercent(bestLine.score);
  const winAfterRaw = scoreToWinPercent(scoreAfter);
  const winBefore = moverColor === 'w' ? winBeforeRaw : 100 - winBeforeRaw;
  const winAfter = moverColor === 'w' ? winAfterRaw : 100 - winAfterRaw;
  const winPercentLoss = Math.max(0, Number((winBefore - winAfter).toFixed(2)));

  const matchesTopMove = bestLine.bestMoveUci === moveUci;

  // Missed mate or walked into mate
  const wasWinningMate = bestLine.score.type === 'mate' && bestLine.score.value * sign > 0;
  const isLosingMate = scoreAfter.type === 'mate' && scoreAfter.value * sign < 0;
  const wasLosingMate = bestLine.score.type === 'mate' && bestLine.score.value * sign < 0;
  const isStillWinningMate = scoreAfter.type === 'mate' && scoreAfter.value * sign > 0;

  if (!wasLosingMate && isLosingMate) {
    return { classification: 'blunder', evalLossCp: Math.max(evalLossCp, 600), winPercentLoss: Math.max(winPercentLoss, 25) };
  }

  if (wasWinningMate && !isStillWinningMate && actualEvalMover < 400) {
    return { classification: 'blunder', evalLossCp: Math.max(evalLossCp, 500), winPercentLoss: Math.max(winPercentLoss, 20) };
  }

  const sacrificed = isSacrificeMove(fenBefore, fenAfter, moveUci, moverColor);
  const tricky = isTrickyMove(fenBefore, fenAfter, moveUci, moverColor, sacrificed);

  // Book opening move stays solid, except sharp gambits (!?) which are clearly double-edged
  if (isBook && evalLossCp <= 45) {
    if (tricky && !matchesTopMove && evalLossCp > 12) {
      return { classification: 'tricky', evalLossCp, winPercentLoss };
    }
    return { classification: matchesTopMove ? 'best' : 'excellent', evalLossCp, winPercentLoss };
  }

  // Uniqueness gap vs 2nd best engine move
  const secondLine = linesBefore[1];
  const gapCp = secondLine
    ? Math.max(0, scoreToCp(bestLine.score) * sign - scoreToCp(secondLine.score) * sign)
    : 0;

  // Brilliant (!!): best/near-best move that makes a genuine piece sacrifice while keeping an advantage/draw
  if (
    sacrificed &&
    (matchesTopMove || evalLossCp <= 25) &&
    actualEvalMover >= -50 &&
    bestEvalMover < 9000
  ) {
    return { classification: 'brilliant', evalLossCp, winPercentLoss };
  }

  // Great (!): only winning/saving move where 2nd best is much worse
  if (
    (matchesTopMove || evalLossCp <= 20) &&
    gapCp >= 150 &&
    winBefore >= 35
  ) {
    return { classification: 'great', evalLossCp, winPercentLoss };
  }

  // Best: exact Stockfish #1 or negligible <= 5cp difference
  if (matchesTopMove || evalLossCp <= 5) {
    return { classification: 'best', evalLossCp: Math.min(evalLossCp, 5), winPercentLoss };
  }

  // Tricky (!?): sharp, interesting, double-edged move with reasonable compensation
  if (
    tricky &&
    evalLossCp <= 110 &&
    winPercentLoss <= 11.5 &&
    actualEvalMover >= -140
  ) {
    return { classification: 'tricky', evalLossCp, winPercentLoss };
  }

  // Standard accuracy bands (centipawn loss & win% loss combined for robustness across positions)
  if (evalLossCp <= 25 && winPercentLoss <= 3.5) {
    return { classification: 'excellent', evalLossCp, winPercentLoss };
  }
  if (evalLossCp <= 65 && winPercentLoss <= 7.5) {
    return { classification: 'good', evalLossCp, winPercentLoss };
  }
  if (evalLossCp <= 130 && winPercentLoss <= 13) {
    return { classification: 'inaccuracy', evalLossCp, winPercentLoss };
  }
  if (evalLossCp <= 260 && winPercentLoss <= 22) {
    return { classification: 'mistake', evalLossCp, winPercentLoss };
  }
  return { classification: 'blunder', evalLossCp, winPercentLoss };
}

/** Calculate game accuracy (0..100) from array of winPercentLoss values using Lichess formula */
export function computeAccuracy(winPercentLosses: number[]): number | undefined {
  if (winPercentLosses.length === 0) return undefined;
  const moveAccuracies = winPercentLosses.map((loss) => {
    const raw = 103.1668 * Math.exp(-0.04354 * Math.max(0, loss)) - 3.1669;
    return Math.max(0, Math.min(100, raw));
  });
  const avg = moveAccuracies.reduce((acc, v) => acc + v, 0) / moveAccuracies.length;
  return Number(avg.toFixed(1));
}

export const CLASSIFICATION_META: Record<
  MoveClassification,
  {
    symbol: string;
    color: string;
    isRainbow?: boolean;
    bgClass: string;
    textClass: string;
    borderClass: string;
  }
> = {
  brilliant: {
    symbol: '!!',
    color: '#EC4899',
    isRainbow: true,
    bgClass: 'bg-fuchsia-500/15',
    textClass: 'rainbow-text font-bold',
    borderClass: 'border-fuchsia-400/50',
  },
  great: {
    symbol: '!',
    color: '#A855F7',
    bgClass: 'bg-purple-500/15',
    textClass: 'text-purple-500 dark:text-purple-400',
    borderClass: 'border-purple-500/40',
  },
  tricky: {
    symbol: '!?',
    color: '#14B8A6',
    bgClass: 'bg-teal-500/15',
    textClass: 'text-teal-600 dark:text-teal-400',
    borderClass: 'border-teal-500/40',
  },
  best: {
    symbol: '★',
    color: '#3B82F6',
    bgClass: 'bg-blue-500/15',
    textClass: 'text-blue-600 dark:text-blue-400',
    borderClass: 'border-blue-500/40',
  },
  excellent: {
    symbol: '✓',
    color: '#22C55E',
    bgClass: 'bg-emerald-500/15',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    borderClass: 'border-emerald-500/40',
  },
  good: {
    symbol: '•',
    color: '#94A3B8',
    bgClass: 'bg-slate-500/15',
    textClass: 'text-slate-600 dark:text-slate-300',
    borderClass: 'border-slate-500/35',
  },
  inaccuracy: {
    symbol: '?!',
    color: '#EAB308',
    bgClass: 'bg-yellow-500/15',
    textClass: 'text-yellow-600 dark:text-yellow-400',
    borderClass: 'border-yellow-500/40',
  },
  mistake: {
    symbol: '?',
    color: '#F97316',
    bgClass: 'bg-orange-500/15',
    textClass: 'text-orange-600 dark:text-orange-400',
    borderClass: 'border-orange-500/40',
  },
  blunder: {
    symbol: '??',
    color: '#EF4444',
    bgClass: 'bg-red-500/15',
    textClass: 'text-red-600 dark:text-red-400',
    borderClass: 'border-red-500/40',
  },
};
