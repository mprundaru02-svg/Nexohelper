import { Chess, type Color, type PieceSymbol, type Square } from 'chess.js';
import type { EngineLine, EngineScore, Language } from '../types/chess';
import type {
  DeviationBranch,
  MoveIntent,
  OpeningLesson,
} from '../data/openingLessons';
import { formatScore } from '../utils/chessHelpers';

const PIECE_VALUE: Record<PieceSymbol, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 100,
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const CENTER_SQUARES: Square[] = ['e4', 'd4', 'e5', 'd5'];

function sqToCoords(sq: string): { f: number; r: number } {
  return { f: FILES.indexOf(sq[0]), r: parseInt(sq[1], 10) - 1 };
}

function coordsToSq(f: number, r: number): Square | null {
  if (f < 0 || f > 7 || r < 0 || r > 7) return null;
  return `${FILES[f]}${r + 1}` as Square;
}

function scoreToPerspectiveCp(score: EngineScore, color: Color): number {
  const raw = score.type === 'mate' ? (score.value > 0 ? 10000 - score.value * 20 : -10000 - score.value * 20) : score.value;
  return color === 'w' ? raw : -raw;
}

export interface PinInfo {
  pinnedSquare: Square;
  pinnedPiece: PieceSymbol;
  pinnerSquare: Square;
  targetSquare: Square; // king or queen
  color: Color;
}

export interface ForkInfo {
  attackerSquare: Square;
  attackerPiece: PieceSymbol;
  targets: Square[];
  color: Color;
}

export interface PositionalFactors {
  userDeveloped: number;
  oppDeveloped: number;
  userCenterControl: number;
  oppCenterControl: number;
  userKingSafe: boolean;
  oppKingSafe: boolean;
  userPawnShield: number;
  oppPawnShield: number;
  materialBalance: number; // positive = user ahead
  queensOnBoard: number;
  isEndgame: boolean;
  hangingUserSquares: Square[];
  hangingOppSquares: Square[];
  pinsAgainstUser: PinInfo[];
  forksByOpp: ForkInfo[];
  discoveredOpportunities: Array<{ moveSan: string; targetSquare: Square; sliderSquare: Square }>;
  inCheck: boolean;
}

function countDevelopedMinorPieces(chess: Chess, color: Color): number {
  const backRank = color === 'w' ? 1 : 8;
  const startingMinorSquares = new Set<string>([
    `b${backRank}`,
    `g${backRank}`,
    `c${backRank}`,
    `f${backRank}`,
  ]);
  let count = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = board[r][f];
      if (!p || p.color !== color) continue;
      if ((p.type === 'n' || p.type === 'b') && !startingMinorSquares.has(p.square)) {
        count++;
      }
    }
  }
  return count;
}

function countCenterControl(chess: Chess, color: Color): number {
  let score = 0;
  for (const sq of CENTER_SQUARES) {
    const piece = chess.get(sq);
    if (piece && piece.color === color) {
      score += piece.type === 'p' ? 2 : 1;
    }
    const attackers = chess.attackers(sq, color);
    if (attackers.length > 0) score += 1;
  }
  return score;
}

function analyzeKingSafety(chess: Chess, color: Color): { safe: boolean; shield: number } {
  const board = chess.board();
  let kingSq: Square | null = null;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = board[r][f];
      if (p && p.color === color && p.type === 'k') {
        kingSq = p.square;
        break;
      }
    }
  }
  if (!kingSq) return { safe: false, shield: 0 };
  const { f, r } = sqToCoords(kingSq);
  const backRank = color === 'w' ? 0 : 7;
  const castled = r === backRank && (f <= 2 || f >= 6);
  const shieldRank = color === 'w' ? r + 1 : r - 1;
  let shield = 0;
  for (const df of [-1, 0, 1]) {
    const sq = coordsToSq(f + df, shieldRank);
    if (!sq) continue;
    const p = chess.get(sq);
    if (p && p.color === color && p.type === 'p') shield++;
  }
  return { safe: castled && shield >= 2, shield };
}

function detectPins(chess: Chess, defenderColor: Color): PinInfo[] {
  const attackerColor: Color = defenderColor === 'w' ? 'b' : 'w';
  const board = chess.board();
  const pins: PinInfo[] = [];

  const dirs: Array<{ df: number; dr: number; sliders: PieceSymbol[] }> = [
    { df: 1, dr: 0, sliders: ['r', 'q'] },
    { df: -1, dr: 0, sliders: ['r', 'q'] },
    { df: 0, dr: 1, sliders: ['r', 'q'] },
    { df: 0, dr: -1, sliders: ['r', 'q'] },
    { df: 1, dr: 1, sliders: ['b', 'q'] },
    { df: 1, dr: -1, sliders: ['b', 'q'] },
    { df: -1, dr: 1, sliders: ['b', 'q'] },
    { df: -1, dr: -1, sliders: ['b', 'q'] },
  ];

  // Find defender king & queen
  const targets: Array<{ square: Square; type: PieceSymbol }> = [];
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = board[r][f];
      if (p && p.color === defenderColor && (p.type === 'k' || p.type === 'q')) {
        targets.push({ square: p.square, type: p.type });
      }
    }
  }

  for (const target of targets) {
    const tc = sqToCoords(target.square);
    for (const d of dirs) {
      let blocker: { square: Square; type: PieceSymbol } | null = null;
      let f = tc.f + d.df;
      let r = tc.r + d.dr;
      while (f >= 0 && f <= 7 && r >= 0 && r <= 7) {
        const sq = coordsToSq(f, r)!;
        const p = chess.get(sq);
        if (p) {
          if (!blocker) {
            if (p.color === defenderColor && p.type !== 'k') {
              blocker = { square: sq, type: p.type };
            } else {
              break;
            }
          } else {
            if (p.color === attackerColor && d.sliders.includes(p.type)) {
              pins.push({
                pinnedSquare: blocker.square,
                pinnedPiece: blocker.type,
                pinnerSquare: sq,
                targetSquare: target.square,
                color: defenderColor,
              });
            }
            break;
          }
        }
        f += d.df;
        r += d.dr;
      }
    }
  }
  return pins;
}

function detectHangingAndForks(chess: Chess, defenderColor: Color): {
  hanging: Square[];
  forks: ForkInfo[];
} {
  const attackerColor: Color = defenderColor === 'w' ? 'b' : 'w';
  const board = chess.board();
  const hanging: Square[] = [];
  const attackedBySquare = new Map<Square, Square[]>();

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = board[r][f];
      if (!p || p.color !== defenderColor || p.type === 'k') continue;
      const attackers = chess.attackers(p.square, attackerColor);
      if (attackers.length === 0) continue;
      const defenders = chess.attackers(p.square, defenderColor);
      const lowestAttacker = Math.min(
        ...attackers.map((sq) => PIECE_VALUE[chess.get(sq)?.type || 'q'])
      );
      if (defenders.length === 0 || lowestAttacker < PIECE_VALUE[p.type]) {
        hanging.push(p.square);
      }
      for (const aSq of attackers) {
        const list = attackedBySquare.get(aSq) ?? [];
        if (PIECE_VALUE[p.type] >= 3 || defenders.length === 0) {
          list.push(p.square);
          attackedBySquare.set(aSq, list);
        }
      }
    }
  }

  const forks: ForkInfo[] = [];
  attackedBySquare.forEach((targets, attackerSq) => {
    const attackerPiece = chess.get(attackerSq);
    if (!attackerPiece || targets.length < 2) return;
    // Count only genuine multi-piece forks (exclude pawn double hits unless hitting pieces >= N)
    const highValueCount = targets.filter((sq) => {
      const t = chess.get(sq);
      return t && PIECE_VALUE[t.type] >= 3;
    }).length;
    if (highValueCount >= 2 || (attackerPiece.type === 'n' && targets.length >= 2)) {
      forks.push({
        attackerSquare: attackerSq,
        attackerPiece: attackerPiece.type,
        targets,
        color: attackerColor,
      });
    }
  });

  return { hanging, forks };
}

function detectDiscoveredOpportunities(fen: string, userColor: Color): Array<{
  moveSan: string;
  targetSquare: Square;
  sliderSquare: Square;
}> {
  const chess = new Chess(fen);
  if (chess.turn() !== userColor) return [];
  const oppColor: Color = userColor === 'w' ? 'b' : 'w';
  const board = chess.board();
  const opportunities: Array<{ moveSan: string; targetSquare: Square; sliderSquare: Square }> = [];

  // Find opponent king/queen positions
  const oppTargets: Square[] = [];
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = board[r][f];
      if (p && p.color === oppColor && (p.type === 'k' || p.type === 'q')) {
        oppTargets.push(p.square);
      }
    }
  }
  if (oppTargets.length === 0) return [];

  const baselineAttacks = new Map<Square, Set<string>>();
  for (const t of oppTargets) {
    baselineAttacks.set(t, new Set(chess.attackers(t, userColor)));
  }

  const legal = chess.moves({ verbose: true }).slice(0, 32);
  for (const m of legal) {
    const test = new Chess(fen);
    const played = test.move({ from: m.from, to: m.to, promotion: m.promotion });
    if (!played) continue;
    for (const t of oppTargets) {
      const afterAttackers = test.attackers(t, userColor);
      const before = baselineAttacks.get(t)!;
      for (const aSq of afterAttackers) {
        if (aSq === m.to) continue; // direct attack, not discovered!
        if (!before.has(aSq)) {
          const slider = test.get(aSq);
          if (slider && (slider.type === 'b' || slider.type === 'r' || slider.type === 'q')) {
            opportunities.push({
              moveSan: m.san,
              targetSquare: t,
              sliderSquare: aSq,
            });
            if (opportunities.length >= 2) return opportunities;
          }
        }
      }
    }
  }
  return opportunities;
}

export function analyzePositionFactors(fen: string, userColor: Color): PositionalFactors {
  const chess = new Chess(fen);
  const oppColor: Color = userColor === 'w' ? 'b' : 'w';
  const board = chess.board();

  let userMat = 0;
  let oppMat = 0;
  let nonPawnTotal = 0;
  let queensOnBoard = 0;

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const p = board[r][f];
      if (!p || p.type === 'k') continue;
      const val = PIECE_VALUE[p.type];
      if (p.type === 'q') queensOnBoard++;
      if (p.type !== 'p') nonPawnTotal += val;
      if (p.color === userColor) userMat += val;
      else oppMat += val;
    }
  }

  const userKing = analyzeKingSafety(chess, userColor);
  const oppKing = analyzeKingSafety(chess, oppColor);
  const userHF = detectHangingAndForks(chess, userColor);
  const oppHF = detectHangingAndForks(chess, oppColor);

  return {
    userDeveloped: countDevelopedMinorPieces(chess, userColor),
    oppDeveloped: countDevelopedMinorPieces(chess, oppColor),
    userCenterControl: countCenterControl(chess, userColor),
    oppCenterControl: countCenterControl(chess, oppColor),
    userKingSafe: userKing.safe,
    oppKingSafe: oppKing.safe,
    userPawnShield: userKing.shield,
    oppPawnShield: oppKing.shield,
    materialBalance: userMat - oppMat,
    queensOnBoard,
    isEndgame: queensOnBoard === 0 || nonPawnTotal <= 24,
    hangingUserSquares: userHF.hanging,
    hangingOppSquares: oppHF.hanging,
    pinsAgainstUser: detectPins(chess, userColor),
    forksByOpp: userHF.forks,
    discoveredOpportunities: detectDiscoveredOpportunities(fen, userColor),
    inCheck: chess.inCheck(),
  };
}

export function inferMoveIntent(fen: string, moveUci: string): MoveIntent {
  try {
    const chess = new Chess(fen);
    const from = moveUci.slice(0, 2) as Square;
    const to = moveUci.slice(2, 4) as Square;
    const promo = moveUci.length >= 5 ? (moveUci[4] as PieceSymbol) : undefined;
    const mover = chess.get(from);
    if (!mover) return 'develop';
    const wasInCheck = chess.inCheck();

    const m = chess.move({ from, to, promotion: promo });
    if (!m) return 'develop';

    if (m.flags.includes('k') || m.flags.includes('q')) return 'castle';
    if (wasInCheck) return 'escape';

    // Check if the moved piece is left undefended / sacrifice offer
    const oppColor: Color = m.color === 'w' ? 'b' : 'w';
    const attackersOnDest = chess.attackers(m.to, oppColor);
    const defendersOnDest = chess.attackers(m.to, m.color);
    const moverVal = PIECE_VALUE[m.piece];
    const capVal = m.captured ? PIECE_VALUE[m.captured] : 0;

    if (
      attackersOnDest.length > 0 &&
      (defendersOnDest.length === 0 ||
        Math.min(...attackersOnDest.map((sq) => PIECE_VALUE[chess.get(sq)?.type || 'q'])) < moverVal) &&
      capVal < moverVal
    ) {
      return 'sacrifice';
    }

    if (m.captured) {
      return capVal === moverVal ? 'exchange' : 'capture';
    }
    if (chess.inCheck()) return 'attack';

    const backRank = m.color === 'w' ? '1' : '8';
    if ((m.piece === 'n' || m.piece === 'b') && from[1] === backRank) {
      return 'develop';
    }
    if (m.piece === 'p' && CENTER_SQUARES.includes(to)) return 'center';

    // Does it defend a previously attacked piece?
    const oppAttackersBefore = new Chess(fen).attackers(from, oppColor);
    if (oppAttackersBefore.length > 0 && attackersOnDest.length === 0) return 'escape';

    // Does it attack an enemy piece?
    const enemyTargets = chess
      .moves({ square: to, verbose: true })
      .some((mv) => Boolean(mv.captured));
    if (enemyTargets) return 'attack';

    return 'defend';
  } catch {
    return 'develop';
  }
}

export interface DeviationCheckResult {
  deviated: boolean;
  isOffBook: boolean;
  matchedBranch: DeviationBranch | null;
  triggerSan?: string;
  explanation?: Record<Language, string>;
}

export function detectLessonDeviation(
  lesson: OpeningLesson,
  activeBranch: DeviationBranch | null,
  historySan: string[]
): DeviationCheckResult {
  const referenceMoves = activeBranch ? activeBranch.moves : lesson.moves;

  // Check if history still strictly matches active reference moves
  let mismatchIdx = -1;
  for (let i = 0; i < historySan.length; i++) {
    if (i >= referenceMoves.length || historySan[i] !== referenceMoves[i]) {
      mismatchIdx = i;
      break;
    }
  }

  if (mismatchIdx === -1) {
    return {
      deviated: Boolean(activeBranch),
      isOffBook: false,
      matchedBranch: activeBranch,
      triggerSan: activeBranch?.triggerSan,
      explanation: activeBranch?.whyChanged,
    };
  }

  const playedSan = historySan[mismatchIdx];
  const expectedSan = referenceMoves[mismatchIdx];

  // Check if the deviation matches any named branch inside this lesson
  for (const branch of lesson.deviations) {
    if (
      branch.moves.length > mismatchIdx &&
      historySan.every((s, idx) => branch.moves[idx] === s)
    ) {
      return {
        deviated: true,
        isOffBook: false,
        matchedBranch: branch,
        triggerSan: playedSan,
        explanation: branch.whyChanged,
      };
    }
  }

  // Otherwise genuine off-book deviation — switch to Stockfish adaptive guidance
  return {
    deviated: true,
    isOffBook: true,
    matchedBranch: null,
    triggerSan: playedSan,
    explanation: {
      en: expectedSan
        ? `Instead of the expected ${expectedSan}, the position changed after ${playedSan}. The memorized variation no longer applies — NexoHelper recalculated the actual board position using Stockfish.`
        : `The game moved beyond the opening script after ${playedSan}. NexoHelper now guides you move by move directly from real Stockfish calculations.`,
      ro: expectedSan
        ? `În loc de mutarea așteptată ${expectedSan}, poziția s-a schimbat după ${playedSan}. Varianta memorată nu se mai aplică — NexoHelper a recalculat poziția reală cu Stockfish.`
        : `Partida a ieșit din linia de deschidere după ${playedSan}. NexoHelper te ghidează acum mutare cu mutare pe baza calculelor reale Stockfish.`,
    },
  };
}

export interface AdaptiveRecommendation {
  objectiveMove: EngineLine | null;
  practicalMove: EngineLine | null;
  isSameMove: boolean;
  objectiveIntent: MoveIntent;
  practicalIntent: MoveIntent;
  reason: Record<Language, string>;
  blockedSquareAlert: {
    square: string;
    message: Record<Language, string>;
  } | null;
  safeAlternatives: Array<{ san: string; uci: string; evalText: string; intent: MoveIntent }>;
  honestNote: Record<Language, string>;
  factors: PositionalFactors;
}

export function buildAdaptiveAdvice(params: {
  fen: string;
  userColor: Color;
  engineLines: EngineLine[];
  plannedSquare?: string;
  lastOpponentSan?: string;
}): AdaptiveRecommendation {
  const { fen, userColor, engineLines, plannedSquare, lastOpponentSan } = params;
  const factors = analyzePositionFactors(fen, userColor);
  const objectiveMove = engineLines[0] ?? null;

  let practicalMove: EngineLine | null = objectiveMove;
  if (engineLines.length >= 2 && objectiveMove) {
    const objCp = scoreToPerspectiveCp(objectiveMove.score, userColor);
    const altCp = scoreToPerspectiveCp(engineLines[1].score, userColor);
    const diff = objCp - altCp;
    const objIntent = inferMoveIntent(fen, objectiveMove.bestMoveUci);
    const altIntent = inferMoveIntent(fen, engineLines[1].bestMoveUci);

    // Prefer a practical developing/castling/defensive alternative when within 45cp of #1
    const practicalIntents: MoveIntent[] = ['develop', 'castle', 'defend', 'escape', 'center'];
    if (
      diff <= 45 &&
      (objIntent === 'sacrifice' || (!practicalIntents.includes(objIntent) && practicalIntents.includes(altIntent)))
    ) {
      practicalMove = engineLines[1];
    }
  }

  const isSameMove =
    !objectiveMove ||
    !practicalMove ||
    objectiveMove.bestMoveUci === practicalMove.bestMoveUci;

  const objectiveIntent = objectiveMove
    ? inferMoveIntent(fen, objectiveMove.bestMoveUci)
    : 'develop';
  const practicalIntent = practicalMove
    ? inferMoveIntent(fen, practicalMove.bestMoveUci)
    : objectiveIntent;

  // Detect Tactical Escape / blocked planned square
  let blockedSquareAlert: AdaptiveRecommendation['blockedSquareAlert'] = null;
  if (plannedSquare) {
    const chess = new Chess(fen);
    const oppColor: Color = userColor === 'w' ? 'b' : 'w';
    const occupant = chess.get(plannedSquare as Square);
    const attackers = chess.attackers(plannedSquare as Square, oppColor);
    const userDefenders = chess.attackers(plannedSquare as Square, userColor);

    if (occupant && occupant.color === oppColor) {
      blockedSquareAlert = {
        square: plannedSquare,
        message: {
          en: `Tactical Escape: ${lastOpponentSan || 'Opponent'} occupied your planned square ${plannedSquare}. Switch plans immediately using Stockfish's safe alternatives below.`,
          ro: `Evadare tactică: ${lastOpponentSan || 'Adversarul'} a ocupat câmpul planificat ${plannedSquare}. Schimbă planul folosind alternativele sigure calculate de Stockfish.`,
        },
      };
    } else if (attackers.length > 0 && userDefenders.length === 0) {
      blockedSquareAlert = {
        square: plannedSquare,
        message: {
          en: `Tactical Escape: Your planned square ${plannedSquare} is now attacked without defense${lastOpponentSan ? ` after ${lastOpponentSan}` : ''}. Do not place a piece there blindly!`,
          ro: `Evadare tactică: Câmpul planificat ${plannedSquare} este acum atacat fără apărare${lastOpponentSan ? ` după ${lastOpponentSan}` : ''}. Nu muta o piesă acolo mecanic!`,
        },
      };
    }
  }

  // Safe alternatives strictly vetted by Stockfish (never recommend blunders > 120cp behind #1)
  const safeAlternatives: AdaptiveRecommendation['safeAlternatives'] = [];
  if (objectiveMove) {
    const bestCp = scoreToPerspectiveCp(objectiveMove.score, userColor);
    for (const line of engineLines) {
      const cp = scoreToPerspectiveCp(line.score, userColor);
      if (bestCp - cp > 120) continue;
      safeAlternatives.push({
        san: line.bestMoveSan,
        uci: line.bestMoveUci,
        evalText: formatScore(line.score),
        intent: inferMoveIntent(fen, line.bestMoveUci),
      });
    }
  }

  // Build concise plain-language recommendation explanation
  const reason: Record<Language, string> = objectiveMove
    ? isSameMove
      ? {
          en: `${objectiveMove.bestMoveSan} (${formatScore(objectiveMove.score)}) is both Stockfish's objectively strongest move and the most practical training choice here.`,
          ro: `${objectiveMove.bestMoveSan} (${formatScore(objectiveMove.score)}) este atât cea mai puternică mutare obiectiv (Stockfish), cât și cea mai practică alegere de antrenament.`,
        }
      : {
          en: `Objectively, Stockfish prefers ${objectiveMove.bestMoveSan} (${formatScore(objectiveMove.score)}). For practical play, ${practicalMove!.bestMoveSan} (${formatScore(practicalMove!.score)}) stays within ~0.45 while prioritizing clean ${practicalIntent} principles.`,
          ro: `Obiectiv, Stockfish preferă ${objectiveMove.bestMoveSan} (${formatScore(objectiveMove.score)}). Practic, ${practicalMove!.bestMoveSan} (${formatScore(practicalMove!.score)}) rămâne aproape egală și prioritizează siguranța și dezvoltarea.`,
        }
    : {
        en: 'Analyzing the actual board position with Stockfish...',
        ro: 'Analizez poziția reală de pe tablă cu Stockfish...',
      };

  const honestNote: Record<Language, string> = {
    en: 'Based on live Stockfish calculations. No opening guarantees a win — stay alert to tactics, king safety, and opponent counterplay.',
    ro: 'Bazat pe calcule reale Stockfish. Nicio deschidere nu garantează victoria — rămâi atent la tactici, siguranța regelui și contrajoc.',
  };

  return {
    objectiveMove,
    practicalMove,
    isSameMove,
    objectiveIntent,
    practicalIntent,
    reason,
    blockedSquareAlert,
    safeAlternatives,
    honestNote,
    factors,
  };
}
