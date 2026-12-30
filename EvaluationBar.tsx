import type { EngineScore } from '../types/chess';
import { formatScore, scoreToBarPercent } from '../utils/chessHelpers';

interface EvaluationBarProps {
  score: EngineScore | undefined;
  flipped: boolean;
  orientation: 'vertical' | 'horizontal';
  isAnalyzing?: boolean;
}

export function EvaluationBar({ score, flipped, orientation }: EvaluationBarProps) {
  const whitePct = scoreToBarPercent(score); // 0..100 for White
  const displayScore = formatScore(score);
  const whiteWinning = score ? (score.type === 'mate' ? score.value >= 0 : score.value >= 0) : true;

  if (orientation === 'horizontal') {
    return (
      <div className="relative h-6 w-full rounded-md overflow-hidden border border-black/15 dark:border-white/10 bg-[#1B1F24] select-none">
        <div
          className="absolute inset-y-0 left-0 bg-[#F4F6F8] origin-left eval-transition"
          style={{
            width: '100%',
            transform: `scaleX(${whitePct / 100})`,
          }}
        />
        <div
          className={`absolute inset-y-0 flex items-center px-2 text-[11px] font-mono-tabular font-semibold ${
            whiteWinning ? 'left-0 text-[#111827]' : 'right-0 text-[#F4F6F8]'
          }`}
        >
          {displayScore}
        </div>
      </div>
    );
  }

  // Vertical bar synced with board orientation
  // When not flipped: White is at bottom. When flipped: White is at top.
  const whiteHeightScale = whitePct / 100;

  return (
    <div
      className="relative w-8 shrink-0 rounded-md overflow-hidden border border-black/15 dark:border-white/10 bg-[#1B1F24] select-none flex flex-col justify-between"
      title={`Evaluation: ${displayScore}`}
    >
      <div
        className={`absolute inset-x-0 bg-[#F4F6F8] eval-transition ${
          flipped ? 'top-0 origin-top' : 'bottom-0 origin-bottom'
        }`}
        style={{
          height: '100%',
          transform: `scaleY(${whiteHeightScale})`,
        }}
      />
      {/* Top label */}
      <span
        className={`relative z-10 text-center text-[10px] font-mono-tabular font-bold leading-none pt-1.5 ${
          flipped
            ? whitePct > 12
              ? 'text-[#111827]'
              : 'text-[#F4F6F8]'
            : whitePct < 88
              ? 'text-[#F4F6F8]'
              : 'text-[#111827]'
        }`}
      >
        {!whiteWinning ? displayScore.replace('-', '') : ''}
      </span>
      {/* Bottom label */}
      <span
        className={`relative z-10 text-center text-[10px] font-mono-tabular font-bold leading-none pb-1.5 ${
          !flipped
            ? whitePct > 12
              ? 'text-[#111827]'
              : 'text-[#F4F6F8]'
            : whitePct < 88
              ? 'text-[#F4F6F8]'
              : 'text-[#111827]'
        }`}
      >
        {whiteWinning ? displayScore : ''}
      </span>
    </div>
  );
}
