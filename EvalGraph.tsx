import type { EngineScore, MoveRecord } from '../types/chess';
import { formatScore, scoreToBarPercent } from '../utils/chessHelpers';
import { CLASSIFICATION_META } from '../engine/moveClassifier';

interface EvalGraphProps {
  moves: MoveRecord[];
  currentPly: number;
  onSelectPly: (ply: number) => void;
  label: string;
}

export function EvalGraph({ moves, currentPly, onSelectPly, label }: EvalGraphProps) {
  const evaluatedMoves = moves.filter((m) => m.evalAfter);
  if (evaluatedMoves.length < 2) return null;

  const width = 400;
  const height = 84;
  const padY = 6;
  const innerH = height - padY * 2;

  const points: Array<{ ply: number; pct: number; score?: EngineScore; x: number; y: number; color?: string }> = [
    { ply: 0, pct: 50, x: 0, y: padY + innerH / 2 },
  ];

  const total = moves.length;
  for (const m of moves) {
    if (!m.evalAfter) continue;
    const pct = scoreToBarPercent(m.evalAfter);
    const x = (m.ply / Math.max(1, total)) * width;
    const y = padY + (1 - pct / 100) * innerH;
    const color =
      m.classification === 'blunder' ||
      m.classification === 'mistake' ||
      m.classification === 'brilliant' ||
      m.classification === 'great' ||
      m.classification === 'tricky'
        ? CLASSIFICATION_META[m.classification].color
        : undefined;
    points.push({ ply: m.ply, pct, score: m.evalAfter, x, y, color });
  }

  const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const midY = padY + innerH / 2;
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${midY} L 0 ${midY} Z`;

  const currentX = (currentPly / Math.max(1, total)) * width;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-medium">{label}</span>
        <span className="font-mono-tabular">
          {points.find((p) => p.ply === currentPly)?.score
            ? formatScore(points.find((p) => p.ply === currentPly)?.score)
            : '0.00'}
        </span>
      </div>
      <div className="relative rounded-md overflow-hidden bg-[#1E1C1A] border border-black/10 dark:border-white/10">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[72px] block">
          {/* Midline (0.00) */}
          <line x1="0" y1={midY} x2={width} y2={midY} stroke="rgba(148,163,184,0.35)" strokeWidth="1" strokeDasharray="3 3" />
          {/* White advantage filled area */}
          <path d={areaPath} fill="rgba(241,245,249,0.28)" />
          {/* Evaluation curve */}
          <path d={linePath} fill="none" stroke="#E2E8F0" strokeWidth="1.75" strokeLinejoin="round" />
          {/* Current ply cursor */}
          <line x1={currentX} y1="0" x2={currentX} y2={height} stroke="#3B82F6" strokeWidth="1.5" />
          {/* Clickable hit markers for notable moves */}
          {points.map((pt) => (
            <g
              key={pt.ply}
              onClick={() => onSelectPly(pt.ply)}
              className="cursor-pointer"
            >
              <rect
                x={Math.max(0, pt.x - width / (total * 2 + 2))}
                y="0"
                width={width / Math.max(1, total)}
                height={height}
                fill="transparent"
              />
              {pt.color && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="3.2"
                  fill={pt.color}
                  stroke="#0E1116"
                  strokeWidth="1"
                />
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
