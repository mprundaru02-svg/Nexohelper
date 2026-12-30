import { Sparkles, Smile, RefreshCw } from 'lucide-react';
import { COACH_PROFILES } from '../data/coaches';
import type { CoachMessage } from '../engine/coachEngine';
import type { CoachId, Language } from '../types/chess';
import { CoachAvatar } from './CoachAvatar';

interface CoachCommentCardProps {
  coachId: CoachId;
  language: Language;
  message: CoachMessage;
  highlightRainbow?: boolean;
  label?: string;
  onOpenCoachMenu?: () => void;
}

export function CoachCommentCard({
  coachId,
  language,
  message,
  highlightRainbow,
  label,
  onOpenCoachMenu,
}: CoachCommentCardProps) {
  const coach = COACH_PROFILES[coachId];
  const switchLabel = language === 'ro' ? 'Schimbă' : 'Switch';

  return (
    <div
      className={`rounded-xl px-3.5 py-3 space-y-2.5 shadow-sm transition-all ${
        highlightRainbow
          ? 'rainbow-border'
          : 'bg-white dark:bg-[#191426] border border-purple-500/20 dark:border-purple-400/25 shadow-[0_8px_24px_-12px_rgba(124,58,237,0.35)]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <CoachAvatar coachId={coachId} size="sm" glow showCrown />
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 dark:text-[#F6F2FF] truncate leading-tight">
              {coach.name[language]}
            </p>
            <p className="text-[10px] text-purple-600 dark:text-purple-300/80 truncate leading-tight font-medium">
              {label || coach.styleTag[language]}
            </p>
          </div>
        </div>

        {onOpenCoachMenu && (
          <button
            type="button"
            onClick={onOpenCoachMenu}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-purple-700 dark:text-purple-200 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/25 shrink-0 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            {switchLabel}
          </button>
        )}
      </div>

      <div className="space-y-1">
        <p
          className={`text-xs font-bold ${
            highlightRainbow ? 'rainbow-text' : 'text-slate-900 dark:text-white'
          }`}
        >
          {message.headline}
        </p>
        <p className="text-xs text-slate-600 dark:text-[#D5CEE3] leading-relaxed">
          {message.body}
        </p>
      </div>

      {(message.funny || message.motivation) && (
        <div className="space-y-1 pt-1.5 border-t border-black/5 dark:border-white/[0.08] text-[11px]">
          {message.funny && (
            <p className="flex items-start gap-1.5 text-amber-700 dark:text-amber-300/95">
              <Smile className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{message.funny}</span>
            </p>
          )}
          {message.motivation && (
            <p className="flex items-start gap-1.5 text-emerald-700 dark:text-emerald-300/95">
              <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{message.motivation}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
