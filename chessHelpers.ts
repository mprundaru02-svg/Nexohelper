import { Chess } from 'chess.js';
import type { EngineScore, GameHeaders, MoveClassification, MoveRecord } from '../types/chess';
import { OPENINGS } from '../data/openings';

export function formatScore(score: EngineScore | undefined): string {
  if (!score) return '0.00';
  if (score.type === 'mate') {
    if (score.value === 0) return '#';
    return `${score.value > 0 ? '+' : '-'}M${Math.abs(score.value)}`;
  }
  const pawns = score.value / 100;
  if (Math.abs(pawns) < 0.005) return '0.00';
  return `${pawns > 0 ? '+' : ''}${pawns.toFixed(2)}`;
}

export function scoreToBarPercent(score: EngineScore | undefined): number {
  if (!score) return 50;
  if (score.type === 'mate') {
    return score.value >= 0 ? 100 : 0;
  }
  // Smooth logistic bar scaling (matches tournament eval bars: +3 pawns ≈ 80%)
  const cp = Math.max(-1200, Math.min(1200, score.value));
  const pct = 50 + 50 * Math.tanh(cp / 450);
  return Math.max(2, Math.min(98, pct));
}

export function formatNps(nps: number): string {
  if (!nps || nps <= 0) return '—';
  if (nps >= 1_000_000) return `${(nps / 1_000_000).toFixed(1)}M`;
  if (nps >= 1_000) return `${(nps / 1_000).toFixed(0)}k`;
  return String(nps);
}

export function squareToCoords(square: string, flipped: boolean): { file: number; rank: number } {
  const f = square.charCodeAt(0) - 97; // a=0..h=7
  const r = parseInt(square[1], 10) - 1; // 1=0..8=7
  if (flipped) {
    return { file: 7 - f, rank: r };
  }
  return { file: f, rank: 7 - r };
}

export function buildMovesFromChess(chess: Chess, startFen?: string): MoveRecord[] {
  const history = chess.history({ verbose: true });
  const replay = startFen ? new Chess(startFen) : new Chess();
  const records: MoveRecord[] = [];
  for (let i = 0; i < history.length; i++) {
    const h = history[i];
    const fenBefore = replay.fen();
    const res = replay.move({
      from: h.from,
      to: h.to,
      promotion: h.promotion,
    });
    if (!res) break;
    const fenAfter = replay.fen();
    records.push({
      ply: i + 1,
      moveNumber: Math.floor(i / 2) + 1,
      color: res.color,
      san: res.san,
      uci: `${res.from}${res.to}${res.promotion ?? ''}`,
      from: res.from,
      to: res.to,
      promotion: res.promotion,
      fenBefore,
      fenAfter,
      captured: res.captured,
      isCheck: replay.inCheck(),
      isCheckmate: replay.isCheckmate(),
    });
  }
  return records;
}

export interface DetectedOpening {
  openingId: string;
  eco: string;
  name: { en: string; ro: string };
  variationName?: { en: string; ro: string };
  matchedPlies: number;
}

export function detectOpening(sanMoves: string[]): DetectedOpening | null {
  if (sanMoves.length === 0) return null;
  let best: DetectedOpening | null = null;

  for (const op of OPENINGS) {
    // Check variations first for deeper matches
    for (const v of op.variations) {
      if (v.moves.length > sanMoves.length) continue;
      let matches = true;
      for (let i = 0; i < v.moves.length; i++) {
        if (v.moves[i] !== sanMoves[i]) {
          matches = false;
          break;
        }
      }
      if (matches && (!best || v.moves.length > best.matchedPlies)) {
        best = {
          openingId: op.id,
          eco: op.eco,
          name: op.name,
          variationName: v.name,
          matchedPlies: v.moves.length,
        };
      }
    }

    // Check main line
    if (op.moves.length <= sanMoves.length) {
      let matches = true;
      for (let i = 0; i < op.moves.length; i++) {
        if (op.moves[i] !== sanMoves[i]) {
          matches = false;
          break;
        }
      }
      if (matches && (!best || op.moves.length > best.matchedPlies)) {
        best = {
          openingId: op.id,
          eco: op.eco,
          name: op.name,
          matchedPlies: op.moves.length,
        };
      }
    }
  }

  return best;
}

export function checkIsBookMove(sanMovesUpToPly: string[]): boolean {
  if (sanMovesUpToPly.length === 0 || sanMovesUpToPly.length > 16) return false;
  for (const op of OPENINGS) {
    if (sanMovesUpToPly.length <= op.moves.length) {
      if (sanMovesUpToPly.every((m, idx) => op.moves[idx] === m)) return true;
    }
    for (const v of op.variations) {
      if (sanMovesUpToPly.length <= v.moves.length) {
        if (sanMovesUpToPly.every((m, idx) => v.moves[idx] === m)) return true;
      }
    }
  }
  return false;
}

const CLASSIFICATION_NAG: Record<MoveClassification, string> = {
  brilliant: '$3',
  great: '$1',
  tricky: '$5',
  best: '',
  excellent: '',
  good: '',
  inaccuracy: '$6',
  mistake: '$2',
  blunder: '$4',
};

export function exportGamePgn(
  moves: MoveRecord[],
  headers: GameHeaders,
  startFen?: string,
  includeComments = true
): string {
  const headerLines: string[] = [
    `[Event "${headers.Event || 'NexoHelper Analysis'}"]`,
    `[Site "${headers.Site || 'NexoHelper'}"]`,
    `[Date "${headers.Date || new Date().toISOString().slice(0, 10).replace(/-/g, '.')}"]`,
    `[White "${headers.White || 'White'}"]`,
    `[Black "${headers.Black || 'Black'}"]`,
    `[Result "${headers.Result || '*'}"]`,
  ];
  if (headers.ECO) headerLines.push(`[ECO "${headers.ECO}"]`);
  if (headers.Opening) headerLines.push(`[Opening "${headers.Opening}"]`);
  if (startFen && startFen !== new Chess().fen()) {
    headerLines.push(`[SetUp "1"]`);
    headerLines.push(`[FEN "${startFen}"]`);
  }

  const tokens: string[] = [];
  for (const m of moves) {
    if (m.color === 'w') {
      tokens.push(`${m.moveNumber}.`);
    } else if (m.ply === 1) {
      tokens.push(`${m.moveNumber}...`);
    }
    let token = m.san;
    if (includeComments && m.classification) {
      const nag = CLASSIFICATION_NAG[m.classification];
      if (nag) token += ` ${nag}`;
      const evalStr = m.evalAfter ? formatScore(m.evalAfter) : '';
      const commentParts: string[] = [m.classification];
      if (evalStr) commentParts.push(evalStr);
      token += ` {${commentParts.join(' · ')}}`;
    }
    tokens.push(token);
  }
  tokens.push(headers.Result || '*');

  return `${headerLines.join('\n')}\n\n${tokens.join(' ')}`;
}

export function parsePgnInput(rawPgn: string): {
  headers: GameHeaders;
  moves: MoveRecord[];
  startFen?: string;
  error?: string;
} {
  const trimmed = rawPgn.trim();
  if (!trimmed) {
    return {
      headers: defaultHeaders(),
      moves: [],
      error: 'Empty PGN input.',
    };
  }

  try {
    const chess = new Chess();
    chess.loadPgn(trimmed, { strict: false });
    const parsedHeaders = chess.getHeaders();
    const startFen = parsedHeaders.FEN || undefined;
    const headers: GameHeaders = {
      Event: parsedHeaders.Event || 'Imported Game',
      Site: parsedHeaders.Site || 'NexoHelper',
      Date: parsedHeaders.Date || new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
      White: parsedHeaders.White || 'White',
      Black: parsedHeaders.Black || 'Black',
      Result: parsedHeaders.Result || (chess.isCheckmate() ? (chess.turn() === 'w' ? '0-1' : '1-0') : chess.isDraw() ? '1/2-1/2' : '*'),
      ECO: parsedHeaders.ECO || undefined,
      Opening: parsedHeaders.Opening || undefined,
    };

    const moves = buildMovesFromChess(chess, startFen);
    return { headers, moves, startFen };
  } catch (err) {
    return {
      headers: defaultHeaders(),
      moves: [],
      error: err instanceof Error ? err.message : 'Invalid PGN format.',
    };
  }
}

export function defaultHeaders(): GameHeaders {
  return {
    Event: 'NexoHelper Training Game',
    Site: 'Local Analysis',
    Date: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    White: 'White',
    Black: 'Black',
    Result: '*',
  };
}

export function downloadTextFile(filename: string, content: string, mime = 'application/x-chess-pgn') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const STARTING_COUNTS: Record<'p' | 'n' | 'b' | 'r' | 'q', number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
};

const MAT_VALUES: Record<'p' | 'n' | 'b' | 'r' | 'q', number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
};

export interface CapturedSummary {
  whiteCaptured: Array<'q' | 'r' | 'b' | 'n' | 'p'>; // Black pieces captured by White
  blackCaptured: Array<'q' | 'r' | 'b' | 'n' | 'p'>; // White pieces captured by Black
  whiteAdvantage: number; // >0 if White is up material
  blackAdvantage: number; // >0 if Black is up material
}

export function computeCapturedPieces(fen: string): CapturedSummary {
  const order: Array<'q' | 'r' | 'b' | 'n' | 'p'> = ['q', 'r', 'b', 'n', 'p'];
  const whiteLeft = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  const blackLeft = { p: 0, n: 0, b: 0, r: 0, q: 0 };

  try {
    const board = new Chess(fen).board();
    for (const row of board) {
      for (const sq of row) {
        if (!sq || sq.type === 'k') continue;
        if (sq.color === 'w') whiteLeft[sq.type]++;
        else blackLeft[sq.type]++;
      }
    }
  } catch {
    return { whiteCaptured: [], blackCaptured: [], whiteAdvantage: 0, blackAdvantage: 0 };
  }

  const whiteCaptured: Array<'q' | 'r' | 'b' | 'n' | 'p'> = [];
  const blackCaptured: Array<'q' | 'r' | 'b' | 'n' | 'p'> = [];
  let whiteMat = 0;
  let blackMat = 0;

  for (const pt of order) {
    whiteMat += whiteLeft[pt] * MAT_VALUES[pt];
    blackMat += blackLeft[pt] * MAT_VALUES[pt];
    const missingBlack = Math.max(0, STARTING_COUNTS[pt] - blackLeft[pt]);
    const missingWhite = Math.max(0, STARTING_COUNTS[pt] - whiteLeft[pt]);
    for (let i = 0; i < missingBlack; i++) whiteCaptured.push(pt);
    for (let i = 0; i < missingWhite; i++) blackCaptured.push(pt);
  }

  const diff = whiteMat - blackMat;
  return {
    whiteCaptured,
    blackCaptured,
    whiteAdvantage: diff > 0 ? diff : 0,
    blackAdvantage: diff < 0 ? -diff : 0,
  };
}

export function isUciLegal(fen: string, uci: string): boolean {
  if (!uci || uci.length < 4) return false;
  try {
    const board = new Chess(fen);
    const move = board.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length >= 5 ? uci[4] : undefined,
    });
    return Boolean(move);
  } catch {
    return false;
  }
}

