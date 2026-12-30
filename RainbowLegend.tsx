import { CLASSIFICATION_META } from '../engine/moveClassifier';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, MoveClassification } from '../types/chess';

const RAINBOW_TIERS: MoveClassification[] = [
  'blunder',
  'mistake',
  'good',
  'excellent',
  'best',
  'great',
  'brilliant',
];

interface RainbowLegendProps {
  language: Language;
  title?: string;
  counts?: Partial<Record<MoveClassification, number>>;
}

export function RainbowLegend({ language, title, counts }: RainbowLegendProps) {
  const t = TRANSLATIONS[language];

  return (
    <div className="space-y-2">
      {title && (
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-[#D5D3CE]">
            {title}
          </h3>
          <span className="text-[10px] font-mono-tabular rainbow-text font-bold">
            !!
          </span>
        </div>
      )}
      <div className="h-2 w-full rounded-full rainbow-bar opacity-90" />
      <div className="grid grid-cols-7 gap-1 text-center">
        {RAINBOW_TIERS.map((tier) => {
          const meta = CLASSIFICATION_META[tier];
          const count = counts?.[tier];
          return (
            <div key={tier} className="min-w-0 space-y-0.5">
              <div className="flex items-center justify-center gap-0.5">
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold font-mono-tabular text-white shrink-0 ${
                    meta.isRainbow ? 'rainbow-brilliant' : ''
                  }`}
                  style={meta.isRainbow ? undefined : { backgroundColor: meta.color }}
                >
                  {meta.symbol}
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-600 dark:text-[#BAB7B2] truncate">
                {t.classifications[tier].label}
              </p>
              {counts !== undefined && (
                <p className="text-[10px] font-mono-tabular font-semibold text-slate-900 dark:text-white">
                  {count ?? 0}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
