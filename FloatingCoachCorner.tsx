import { useState } from 'react';
import { BookOpen, LayoutTemplate, RefreshCw, X } from 'lucide-react';
import { COACH_PROFILES } from '../data/coaches';
import type { CoachId, Language } from '../types/chess';
import { CoachAvatar } from './CoachAvatar';

interface FloatingCoachCornerProps {
  coachId: CoachId;
  language: Language;
  onOpenCoachStudio: (tab: 'coaches' | 'visual') => void;
  onOpenBlackboard: () => void;
}

export function FloatingCoachCorner({
  coachId,
  language,
  onOpenCoachStudio,
  onOpenBlackboard,
}: FloatingCoachCornerProps) {
  const isRo = language === 'ro';
  const coach = COACH_PROFILES[coachId];
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="fixed bottom-16 md:bottom-5 right-3 md:right-5 z-40 flex flex-col items-end gap-2">
      {expanded && (
        <div className="w-[260px] rounded-2xl nexo-studio-bg border border-purple-400/40 p-3.5 shadow-[0_18px_46px_rgba(88,28,135,0.58)] text-white space-y-3 nexo-float-in">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold leading-tight truncate">
                {coach.name[language]}
              </p>
              <p className="text-[10px] text-purple-300 font-medium truncate">
                {coach.styleTag[language]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label={isRo ? 'Închide' : 'Close'}
              className="p-1 rounded-md text-purple-200/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-[11px] text-purple-100/85 leading-relaxed">
            {coach.tagline[language]}
          </p>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onOpenBlackboard();
              }}
              className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white cursor-pointer transition-colors"
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              {isRo ? 'Tabla Neagră (Gambituri)' : 'Opening Blackboard'}
            </button>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onOpenCoachStudio('visual');
              }}
              className="w-full inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-purple-100 cursor-pointer transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-300" />
              {isRo ? 'Lecții Vizuale' : 'Visual Lessons'}
            </button>
            <button
              type="button"
              onClick={() => {
                setExpanded(false);
                onOpenCoachStudio('coaches');
              }}
              className="w-full inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/10 text-xs font-semibold text-purple-200 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isRo ? 'Schimbă antrenorul' : 'Switch Coach'}
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-label={coach.name[language]}
        title={coach.name[language]}
        className="group relative flex items-center gap-2 pl-2 pr-1 py-1 rounded-full bg-[#171124]/95 border border-purple-400/50 shadow-[0_10px_28px_rgba(124,58,237,0.5)] hover:scale-[1.03] transition-transform cursor-pointer"
      >
        <span className="hidden sm:inline text-[11px] font-bold text-purple-100 pl-1">
          {coach.id === 'nexo' ? 'NEXO' : coach.name[language].split(' ')[0]}
        </span>
        <CoachAvatar coachId={coachId} size="md" glow showCrown />
      </button>
    </div>
  );
}
