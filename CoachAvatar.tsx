import { useState } from 'react';
import { Crown } from 'lucide-react';
import { COACH_PROFILES } from '../data/coaches';
import type { CoachId } from '../types/chess';

interface CoachAvatarProps {
  coachId: CoachId;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
  showCrown?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CoachAvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-[11px]',
  md: 'w-11 h-11 text-xs',
  lg: 'w-16 h-16 text-sm',
  xl: 'w-24 h-24 text-lg',
};

export function CoachAvatar({
  coachId,
  size = 'md',
  glow = false,
  showCrown = false,
  className = '',
}: CoachAvatarProps) {
  const coach = COACH_PROFILES[coachId];
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative rounded-full shrink-0 ${SIZE_CLASSES[size]} ${
        glow ? 'nexo-avatar-glow' : ''
      } ${className}`}
      style={{
        boxShadow: glow
          ? `0 0 0 2px ${coach.accentHex}, 0 0 22px ${coach.glowHex}`
          : `0 0 0 1.5px ${coach.accentHex}88`,
      }}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-[#171222] flex items-center justify-center">
        {!imgFailed ? (
          <img
            src={coach.avatarUrl}
            alt={coach.name.en}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-[50%_18%]"
          />
        ) : (
          <span
            className={`w-full h-full flex items-center justify-center font-bold font-mono-tabular text-white ${
              coach.isRainbow ? 'rainbow-brilliant' : ''
            }`}
            style={coach.isRainbow ? undefined : { backgroundColor: coach.accentHex }}
          >
            {coach.initials}
          </span>
        )}
      </div>

      {showCrown && coachId === 'nexo' && (
        <span className="absolute -top-1.5 -right-1 w-5 h-5 rounded-full bg-[#1C142B] border border-purple-400/70 flex items-center justify-center shadow-lg">
          <Crown className="w-3 h-3 text-purple-300" />
        </span>
      )}
    </div>
  );
}
