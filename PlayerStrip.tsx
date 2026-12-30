import type { Color, PieceSymbol } from 'chess.js';
import { Bot, User } from 'lucide-react';
import { ChessPiece } from './ChessPieces';

interface PlayerStripProps {
  name: string;
  subtitle?: string;
  color: Color;
  isActiveTurn: boolean;
  isComputer?: boolean;
  isThinking?: boolean;
  thinkingLabel?: string;
  capturedPieces: Array<'q' | 'r' | 'b' | 'n' | 'p'>;
  materialAdvantage: number;
}

export function PlayerStrip({
  name,
  subtitle,
  color,
  isActiveTurn,
  isComputer = false,
  isThinking = false,
  thinkingLabel = 'Thinking…',
  capturedPieces,
  materialAdvantage,
}: PlayerStripProps) {
  const capturedColor: Color = color === 'w' ? 'b' : 'w';

  return (
    <div
      className={`flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-md transition-colors ${
        isActiveTurn
          ? 'bg-black/[0.06] dark:bg-[#262421]'
          : 'bg-transparent'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 border ${
            color === 'w'
              ? 'bg-[#F0EFEA] text-[#262421] border-black/15'
              : 'bg-[#1E1C1A] text-[#EAE8E3] border-white/15'
          }`}
        >
          {isComputer ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900 dark:text-[#F1F0EE] truncate">
              {name}
            </span>
            {subtitle && (
              <span className="text-xs font-mono-tabular text-slate-500 dark:text-[#9C9A96] shrink-0">
                {subtitle}
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5 min-h-[16px]">
            {capturedPieces.map((pt, idx) => (
              <span key={`${pt}-${idx}`} className="w-3.5 h-3.5 -mr-1 first:ml-0 inline-block opacity-90">
                <ChessPiece color={capturedColor} type={pt as PieceSymbol} />
              </span>
            ))}
            {materialAdvantage > 0 && (
              <span className="ml-2 text-[11px] font-mono-tabular font-semibold text-slate-700 dark:text-[#C5C3BE]">
                +{materialAdvantage}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isThinking && (
          <span className="text-xs font-medium text-[#81B64C]">
            {thinkingLabel}
          </span>
        )}
        <span
          className={`px-2 py-0.5 rounded text-[11px] font-semibold font-mono-tabular border ${
            isActiveTurn
              ? color === 'w'
                ? 'bg-[#F5F4F0] text-[#1F1E1B] border-black/15'
                : 'bg-[#1B1A17] text-[#F1F0EE] border-white/20'
              : 'opacity-30 border-transparent text-slate-500 dark:text-[#9C9A96]'
          }`}
        >
          {color === 'w' ? 'W' : 'B'}
        </span>
      </div>
    </div>
  );
}
