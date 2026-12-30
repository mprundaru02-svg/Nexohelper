import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type PieceSymbol, type Square } from 'chess.js';
import {
  ARROW_COLORS,
  BOARD_THEMES,
  type BoardThemeId,
  type EngineLine,
  type Language,
  type MoveClassification,
} from '../types/chess';
import { CLASSIFICATION_META } from '../engine/moveClassifier';
import { isUciLegal, squareToCoords } from '../utils/chessHelpers';
import { ChessPiece } from './ChessPieces';
import { TRANSLATIONS } from '../i18n/translations';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

interface ChessBoardProps {
  fen: string;
  flipped: boolean;
  boardTheme: BoardThemeId;
  showCoordinates: boolean;
  showArrows: boolean;
  showArrowNumbers: boolean;
  showClassifications: boolean;
  engineLines: EngineLine[];
  lastMove: { from: string; to: string; classification?: MoveClassification } | null;
  interactive?: boolean;
  /** Optional restriction when playing vs Computer (e.g. only 'w' or only 'b' can be moved by user) */
  allowedColor?: 'w' | 'b' | 'both';
  language: Language;
  /** Optional tinted ring highlights (e.g., blocked development squares in Adaptive Opening Trainer) */
  highlightSquares?: Array<{ square: string; color: string }>;
  onMove: (from: string, to: string, promotion?: PieceSymbol) => boolean;
}

interface PendingPromotion {
  from: string;
  to: string;
  color: 'w' | 'b';
}

export function ChessBoard({
  fen,
  flipped,
  boardTheme,
  showCoordinates,
  showArrows,
  showArrowNumbers,
  showClassifications,
  engineLines,
  lastMove,
  interactive = true,
  allowedColor = 'both',
  language,
  highlightSquares,
  onMove,
}: ChessBoardProps) {
  const t = TRANSLATIONS[language];
  const theme = BOARD_THEMES[boardTheme];
  const boardRef = useRef<HTMLDivElement>(null);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [dragState, setDragState] = useState<{
    from: Square;
    piece: { type: PieceSymbol; color: 'w' | 'b' };
    x: number;
    y: number;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);
  const pointerMetaRef = useRef<{
    square: Square;
    wasAlreadySelected: boolean;
    didDrag: boolean;
    skipNextClick: boolean;
  } | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<PendingPromotion | null>(null);

  // Track smooth piece glide animation offset when lastMove changes
  const prevLastMoveKeyRef = useRef<string>('');
  const [animOffset, setAnimOffset] = useState<{ square: string; dx: number; dy: number; settled: boolean } | null>(null);

  useEffect(() => {
    const key = lastMove ? `${fen}|${lastMove.from}-${lastMove.to}` : '';
    if (!lastMove || key === prevLastMoveKeyRef.current) {
      if (!lastMove) prevLastMoveKeyRef.current = '';
      return;
    }
    prevLastMoveKeyRef.current = key;
    setSelectedSquare(null);

    const fromC = squareToCoords(lastMove.from, flipped);
    const toC = squareToCoords(lastMove.to, flipped);
    const dx = (fromC.file - toC.file) * 100;
    const dy = (fromC.rank - toC.rank) * 100;

    setAnimOffset({ square: lastMove.to, dx, dy, settled: false });
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setAnimOffset((prev) => (prev && prev.square === lastMove.to ? { ...prev, settled: true } : prev));
      });
    });
    const timer = window.setTimeout(() => {
      setAnimOffset(null);
    }, 220);

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      window.clearTimeout(timer);
    };
  }, [fen, flipped, lastMove]);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const canUserMoveTurn = interactive && (allowedColor === 'both' || allowedColor === chess.turn());

  const legalMovesByFrom = useMemo(() => {
    const map = new Map<string, Set<string>>();
    const all = chess.moves({ verbose: true });
    for (const m of all) {
      let set = map.get(m.from);
      if (!set) {
        set = new Set();
        map.set(m.from, set);
      }
      set.add(m.to);
    }
    return map;
  }, [chess]);

  const selectedTargets =
    canUserMoveTurn && selectedSquare
      ? legalMovesByFrom.get(selectedSquare) ?? new Set<string>()
      : new Set<string>();

  const checkedKingSquare = useMemo(() => {
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const piece = board[r][f];
        if (piece && piece.type === 'k' && piece.color === turn) {
          return `${FILES[f]}${8 - r}`;
        }
      }
    }
    return null;
  }, [chess]);

  const boardSquares = useMemo(() => {
    const displayFiles = flipped ? [...FILES].reverse() : FILES;
    const displayRanks = flipped ? [...RANKS].reverse() : RANKS;
    const items: Array<{
      square: Square;
      isLight: boolean;
      piece: { type: PieceSymbol; color: 'w' | 'b' } | null;
      rankLabel: string | null;
      fileLabel: string | null;
    }> = [];

    for (let rIdx = 0; rIdx < 8; rIdx++) {
      for (let fIdx = 0; fIdx < 8; fIdx++) {
        const file = displayFiles[fIdx];
        const rank = displayRanks[rIdx];
        const square = `${file}${rank}` as Square;
        const fileNum = file.charCodeAt(0) - 97;
        const rankNum = parseInt(rank, 10) - 1;
        const isLight = (fileNum + rankNum) % 2 === 1;
        const piece = chess.get(square) || null;
        items.push({
          square,
          isLight,
          piece,
          rankLabel: fIdx === 0 ? rank : null,
          fileLabel: rIdx === 7 ? file : null,
        });
      }
    }
    return items;
  }, [chess, flipped]);

  function attemptMove(from: string, to: string) {
    if (!canUserMoveTurn) return;
    if (from === to) return;

    const movesFrom = chess.moves({ square: from as Square, verbose: true });
    const matching = movesFrom.filter((m) => m.to === to);
    if (matching.length === 0) return;

    const isPromotion = matching.some((m) => m.promotion);
    if (isPromotion) {
      const piece = chess.get(from as Square);
      setPendingPromotion({
        from,
        to,
        color: piece?.color === 'b' ? 'b' : 'w',
      });
      setSelectedSquare(null);
      return;
    }

    const ok = onMove(from, to);
    if (ok) {
      setSelectedSquare(null);
    }
  }

  function handleSquareClick(square: Square) {
    if (!canUserMoveTurn) return;
    const meta = pointerMetaRef.current;
    pointerMetaRef.current = null;

    if (meta && meta.skipNextClick) {
      return;
    }

    if (meta && meta.square === square && !meta.didDrag) {
      // Tapping the same friendly piece again toggles it off; first tap keeps it selected!
      if (meta.wasAlreadySelected) {
        setSelectedSquare(null);
      } else {
        setSelectedSquare(square);
      }
      return;
    }

    if (selectedSquare) {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        return;
      }
      if (selectedTargets.has(square)) {
        attemptMove(selectedSquare, square);
        return;
      }
    }
    const piece = chess.get(square);
    if (piece && piece.color === chess.turn()) {
      setSelectedSquare(square);
    } else {
      setSelectedSquare(null);
    }
  }

  function getSquareFromClientPos(clientX: number, clientY: number): Square | null {
    const el = boardRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x >= rect.width || y >= rect.height) return null;
    const col = Math.floor((x / rect.width) * 8);
    const row = Math.floor((y / rect.height) * 8);
    const displayFiles = flipped ? [...FILES].reverse() : FILES;
    const displayRanks = flipped ? [...RANKS].reverse() : RANKS;
    return `${displayFiles[col]}${displayRanks[row]}` as Square;
  }

  function handlePointerDown(e: React.PointerEvent, square: Square) {
    if (!canUserMoveTurn || e.button > 0) return;
    const piece = chess.get(square);
    if (!piece || piece.color !== chess.turn()) return;
    const el = boardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const wasAlreadySelected = selectedSquare === square;

    pointerMetaRef.current = {
      square,
      wasAlreadySelected,
      didDrag: false,
      skipNextClick: false,
    };

    setSelectedSquare(square);
    setDragState({
      from: square,
      piece,
      x: localX,
      y: localY,
      startX: localX,
      startY: localY,
      active: false,
    });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragState || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const nx = e.clientX - rect.left;
    const ny = e.clientY - rect.top;
    const dist = Math.hypot(nx - dragState.startX, ny - dragState.startY);
    const active = dragState.active || dist >= 6;
    if (active && pointerMetaRef.current) {
      pointerMetaRef.current.didDrag = true;
    }
    setDragState((prev) =>
      prev
        ? {
            ...prev,
            x: nx,
            y: ny,
            active,
          }
        : null
    );
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (!dragState) return;
    const target = getSquareFromClientPos(e.clientX, e.clientY);
    const from = dragState.from;
    const wasDragging = dragState.active;
    setDragState(null);
    if (wasDragging && target && target !== from && legalMovesByFrom.get(from)?.has(target)) {
      if (pointerMetaRef.current) pointerMetaRef.current.skipNextClick = true;
      attemptMove(from, target);
    } else if (wasDragging && pointerMetaRef.current) {
      pointerMetaRef.current.skipNextClick = true;
    }
  }

  // Build SVG arrows for top 3 Stockfish moves: Blue (#1), Green (#2), Yellow (#3)
  // Double-verifies legality against the live FEN so outdated arrows can NEVER appear!
  const arrowShapes = useMemo(() => {
    if (!showArrows || engineLines.length === 0) return [];
    const sorted = [...engineLines]
      .filter((l) => l.multipv <= 3 && isUciLegal(fen, l.bestMoveUci))
      .sort((a, b) => b.multipv - a.multipv);

    return sorted.map((line) => {
      const fromSq = line.bestMoveUci.slice(0, 2);
      const toSq = line.bestMoveUci.slice(2, 4);
      const fc = squareToCoords(fromSq, flipped);
      const tc = squareToCoords(toSq, flipped);
      const x1 = fc.file + 0.5;
      const y1 = fc.rank + 0.5;
      const x2 = tc.file + 0.5;
      const y2 = tc.rank + 0.5;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;

      const headLen = line.multipv === 1 ? 0.34 : 0.3;
      const startOffset = 0.24;
      const endOffset = 0.19;
      const sx = x1 + ux * startOffset;
      const sy = y1 + uy * startOffset;
      const ex = x2 - ux * endOffset;
      const ey = y2 - uy * endOffset;
      const lineEndX = ex - ux * headLen * 0.72;
      const lineEndY = ey - uy * headLen * 0.72;

      const headWidth = line.multipv === 1 ? 0.195 : 0.165;
      const px = -uy * headWidth;
      const py = ux * headWidth;
      const baseX = ex - ux * headLen;
      const baseY = ey - uy * headLen;

      const color = ARROW_COLORS[line.multipv]?.hex || '#3B82F6';
      const opacity = line.multipv === 1 ? 0.92 : line.multipv === 2 ? 0.84 : 0.78;
      const strokeWidth = line.multipv === 1 ? 0.165 : line.multipv === 2 ? 0.135 : 0.12;

      const badgeX = sx + (baseX - sx) * 0.56;
      const badgeY = sy + (baseY - sy) * 0.56;

      return {
        rank: line.multipv,
        color,
        opacity,
        strokeWidth,
        sx,
        sy,
        lineEndX,
        lineEndY,
        points: `${ex},${ey} ${baseX + px},${baseY + py} ${baseX - px},${baseY - py}`,
        badgeX,
        badgeY,
      };
    });
  }, [engineLines, fen, flipped, showArrows]);

  const badgeCoords = useMemo(() => {
    if (!showClassifications || !lastMove?.classification) return null;
    const coords = squareToCoords(lastMove.to, flipped);
    const meta = CLASSIFICATION_META[lastMove.classification];
    return {
      left: `${coords.file * 12.5 + 12.5}%`,
      top: `${coords.rank * 12.5}%`,
      meta,
      label: t.classifications[lastMove.classification].label,
    };
  }, [flipped, lastMove, showClassifications, t]);

  return (
    <div className="relative w-full aspect-square select-none touch-none rounded-md overflow-hidden shadow-[0_10px_28px_rgba(0,0,0,0.42)] ring-1 ring-black/25 dark:ring-white/10">
      <div
        ref={boardRef}
        className="relative grid grid-cols-8 grid-rows-8 w-full h-full"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDragState(null)}
      >
        {boardSquares.map(({ square, isLight, piece, rankLabel, fileLabel }) => {
          const isLastMoveSq = lastMove && (lastMove.from === square || lastMove.to === square);
          const isSelected = selectedSquare === square;
          const isTarget = selectedTargets.has(square);
          const isKingInCheck = checkedKingSquare === square;
          const isDraggingThis = Boolean(dragState?.active && dragState.from === square);
          const isAnimatingHere = animOffset?.square === square;

          let bg = isLight ? theme.light : theme.dark;
          if (isLastMoveSq) {
            bg = isLight ? theme.highlightLastLight : theme.highlightLastDark;
          }
          if (isSelected) {
            bg = theme.selected;
          }

          return (
            <button
              key={square}
              type="button"
              onClick={() => handleSquareClick(square)}
              onPointerDown={(e) => handlePointerDown(e, square)}
              aria-label={square}
              className={`relative w-full h-full flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#81B64C] focus-visible:z-20 ${
                canUserMoveTurn ? 'cursor-pointer' : 'cursor-default'
              }`}
              style={{ backgroundColor: bg }}
            >
              {isKingInCheck && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(239,68,68,0.92) 0%, rgba(220,38,38,0.45) 55%, rgba(220,38,38,0) 78%)',
                  }}
                />
              )}

              {highlightSquares?.find((h) => h.square === square) && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: `inset 0 0 0 3px ${highlightSquares.find((h) => h.square === square)!.color}`,
                    backgroundColor: `${highlightSquares.find((h) => h.square === square)!.color}2E`,
                  }}
                />
              )}

              {showCoordinates && rankLabel && (
                <span
                  className="absolute top-[2px] left-[3px] text-[10px] sm:text-[11px] font-mono-tabular font-bold leading-none pointer-events-none"
                  style={{ color: isLight ? theme.lightCoord : theme.darkCoord }}
                >
                  {rankLabel}
                </span>
              )}

              {showCoordinates && fileLabel && (
                <span
                  className="absolute bottom-[2px] right-[3px] text-[10px] sm:text-[11px] font-mono-tabular font-bold leading-none pointer-events-none"
                  style={{ color: isLight ? theme.lightCoord : theme.darkCoord }}
                >
                  {fileLabel}
                </span>
              )}

              {piece && (
                <div
                  className={`w-[88%] h-[88%] flex items-center justify-center pointer-events-none ${
                    isAnimatingHere ? 'piece-glide z-10' : ''
                  } ${isDraggingThis ? 'opacity-20' : 'opacity-100'}`}
                  style={
                    isAnimatingHere && !animOffset.settled
                      ? {
                          transform: `translate3d(${animOffset.dx}%, ${animOffset.dy}%, 0)`,
                          transition: 'none',
                        }
                      : isAnimatingHere && animOffset.settled
                        ? {
                            transform: 'translate3d(0%, 0%, 0)',
                          }
                        : undefined
                  }
                >
                  <ChessPiece color={piece.color} type={piece.type} />
                </div>
              )}

              {isTarget && !piece && (
                <span className="absolute w-[31%] h-[31%] rounded-full bg-black/22 pointer-events-none" />
              )}

              {isTarget && piece && (
                <span className="absolute inset-[5%] rounded-full border-[4px] sm:border-[5px] border-black/25 pointer-events-none" />
              )}
            </button>
          );
        })}

        {/* Dragging piece floating layer */}
        {dragState?.active && boardRef.current && (
          <div
            className="absolute pointer-events-none z-30"
            style={{
              width: '13.5%',
              height: '13.5%',
              left: dragState.x,
              top: dragState.y,
              transform: 'translate(-50%, -55%)',
            }}
          >
            <ChessPiece color={dragState.piece.color} type={dragState.piece.type} />
          </div>
        )}

        {/* Top-3 Engine Move Arrows Overlay (Blue = #1, Green = #2, Yellow = #3) */}
        {arrowShapes.length > 0 && (
          <svg
            viewBox="0 0 8 8"
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            <defs>
              <filter id="nexo-arrow-shadow" x="-15%" y="-15%" width="130%" height="130%">
                <feDropShadow dx="0" dy="0.04" stdDeviation="0.04" floodColor="#000000" floodOpacity="0.45" />
              </filter>
            </defs>
            {arrowShapes.map((a) => (
              <g key={`arrow-${a.rank}-${fen}`} opacity={a.opacity} filter="url(#nexo-arrow-shadow)">
                <line
                  x1={a.sx}
                  y1={a.sy}
                  x2={a.lineEndX}
                  y2={a.lineEndY}
                  stroke={a.color}
                  strokeWidth={a.strokeWidth}
                  strokeLinecap="round"
                />
                <polygon points={a.points} fill={a.color} />
                {showArrowNumbers && (
                  <g>
                    <circle cx={a.badgeX} cy={a.badgeY} r="0.18" fill={a.color} stroke="#FFFFFF" strokeWidth="0.032" />
                    <text
                      x={a.badgeX}
                      y={a.badgeY + 0.068}
                      textAnchor="middle"
                      fontSize="0.21"
                      fontWeight="700"
                      fill="#FFFFFF"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {a.rank}
                    </text>
                  </g>
                )}
              </g>
            ))}
          </svg>
        )}

        {/* Classification Corner Badge on Last Move Destination Square */}
        {badgeCoords && (
          <div
            className={`absolute z-20 -translate-x-[72%] translate-y-[6%] w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-bold font-mono-tabular text-white shadow-md pointer-events-none border border-white/85 ${
              badgeCoords.meta.isRainbow ? 'rainbow-brilliant' : ''
            }`}
            style={{
              left: badgeCoords.left,
              top: badgeCoords.top,
              backgroundColor: badgeCoords.meta.isRainbow ? undefined : badgeCoords.meta.color,
            }}
            title={badgeCoords.label}
          >
            {badgeCoords.meta.symbol}
          </div>
        )}
      </div>

      {/* Promotion Picker Modal */}
      {pendingPromotion && (
        <div className="absolute inset-0 z-40 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#262421] border border-black/15 dark:border-white/15 rounded-xl p-4 shadow-2xl w-full max-w-[260px]">
            <p className="text-xs font-semibold text-center mb-3 text-slate-800 dark:text-[#F1F0EE]">
              {t.board.promoteTitle}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    onMove(pendingPromotion.from, pendingPromotion.to, p);
                    setPendingPromotion(null);
                  }}
                  className="aspect-square rounded-lg bg-slate-100 hover:bg-[#81B64C]/25 dark:bg-[#302E2B] dark:hover:bg-[#81B64C]/30 border border-black/10 dark:border-white/10 p-1.5 transition-colors cursor-pointer"
                >
                  <ChessPiece color={pendingPromotion.color} type={p} />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPendingPromotion(null)}
              className="mt-3 w-full py-1.5 text-xs font-medium rounded-lg text-slate-600 dark:text-[#BAB7B2] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              {t.actions.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
