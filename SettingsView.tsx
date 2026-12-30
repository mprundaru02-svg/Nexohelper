import { RotateCcw, Info, Users } from 'lucide-react';
import {
  BOARD_THEMES,
  type AppSettings,
  type BoardThemeId,
  type CoachSkillLevel,
  type LanguageMode,
} from '../types/chess';
import { COACH_PROFILES } from '../data/coaches';
import { TRANSLATIONS } from '../i18n/translations';
import { DEFAULT_SETTINGS, resolveLanguageMode } from '../utils/storage';
import { CoachAvatar } from './CoachAvatar';

interface SettingsViewProps {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onOpenCoachMenu: () => void;
}

function ToggleRow({
  label,
  desc,
  checked,
  onToggle,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-black/5 dark:border-white/5 last:border-none">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onToggle(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-white/15'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-150 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsView({ settings, onChange, onOpenCoachMenu }: SettingsViewProps) {
  const t = TRANSLATIONS[settings.language];
  const boardThemeIds = Object.keys(BOARD_THEMES) as BoardThemeId[];
  const activeCoach = COACH_PROFILES[settings.coachId];
  const isRo = settings.language === 'ro';

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {t.settings.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {t.settings.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_SETTINGS)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t.settings.resetDefaults}
        </button>
      </div>

      {/* Language & Theme */}
      <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          {t.settings.languageSection}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t.settings.languageLabel}
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5">
              {(
                [
                  ['en', t.settings.english],
                  ['ro', t.settings.romanian],
                  ['auto', isRo ? 'Automat' : 'Auto'],
                ] as Array<[LanguageMode, string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...settings,
                      languageMode: mode,
                      language: resolveLanguageMode(mode),
                    })
                  }
                  className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    settings.languageMode === mode
                      ? 'bg-white dark:bg-[#262421] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t.settings.themeLabel}
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5">
              <button
                type="button"
                onClick={() => onChange({ ...settings, theme: 'dark' })}
                className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-white dark:bg-[#262421] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.settings.themeDark}
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...settings, theme: 'light' })}
                className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-white dark:bg-[#262421] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.settings.themeLight}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Chess Coach Preferences */}
      <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CoachAvatar coachId={settings.coachId} size="md" glow showCrown />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {activeCoach.name[settings.language]}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {activeCoach.styleTag[settings.language]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenCoachMenu}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#81B64C] hover:bg-[#95C563] text-white cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            {isRo ? 'Schimbă antrenorul' : 'Switch Coach'}
          </button>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {isRo ? 'Nivel explicații (NEXO Adaptiv)' : 'Explanation Level (NEXO Adaptive)'}
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5 max-w-sm">
            {(
              [
                ['beginner', isRo ? 'Începător' : 'Beginner'],
                ['intermediate', isRo ? 'Intermediar' : 'Intermediate'],
                ['advanced', isRo ? 'Avansat' : 'Advanced'],
              ] as Array<[CoachSkillLevel, string]>
            ).map(([lvl, label]) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onChange({ ...settings, coachSkillLevel: lvl })}
                className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  settings.coachSkillLevel === lvl
                    ? 'bg-white dark:bg-[#262421] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-1">
          <ToggleRow
            label={isRo ? 'Comentarii amuzante opționale' : 'Optional funny comments'}
            desc={isRo ? 'Include replici ușoare și glume în stilul antrenorului ales.' : 'Adds light jokes and reactions in your active coach’s style.'}
            checked={settings.coachFunnyEnabled}
            onToggle={(v) => onChange({ ...settings, coachFunnyEnabled: v })}
          />
          <ToggleRow
            label={isRo ? 'Mesaje motivaționale' : 'Motivational messages'}
            desc={isRo ? 'Încurajări scurte după greșeli sau mutări geniale.' : 'Short encouragement after mistakes, blunders, and brilliancies.'}
            checked={settings.coachMotivationEnabled}
            onToggle={(v) => onChange({ ...settings, coachMotivationEnabled: v })}
          />
        </div>
      </section>

      {/* Engine Configuration */}
      <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          {t.settings.engineSection}
        </h2>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {t.settings.depthLabel}
            </span>
            <span className="font-mono-tabular font-semibold text-blue-600 dark:text-blue-400">
              {settings.depth}
            </span>
          </div>
          <input
            type="range"
            min={6}
            max={22}
            step={1}
            value={settings.depth}
            onChange={(e) => onChange({ ...settings, depth: Number(e.target.value) })}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.settings.depthHint}</p>
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {t.settings.multiPvLabel}
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/5 max-w-xs">
            {([1, 2, 3] as const).map((pv) => (
              <button
                key={pv}
                type="button"
                onClick={() => onChange({ ...settings, multiPv: pv })}
                className={`py-2 rounded-md text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                  settings.multiPv === pv
                    ? 'bg-white dark:bg-[#262421] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {pv} {pv === 1 ? 'line' : 'lines'}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.settings.multiPvHint}</p>
        </div>

        <div className="pt-2">
          <ToggleRow
            label={t.settings.autoAnalyzeLabel}
            desc={t.settings.autoAnalyzeDesc}
            checked={settings.autoAnalyze}
            onToggle={(v) => onChange({ ...settings, autoAnalyze: v })}
          />
        </div>
      </section>

      {/* Board Palette */}
      <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          {t.settings.boardThemeSection}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {boardThemeIds.map((id) => {
            const theme = BOARD_THEMES[id];
            const active = settings.boardTheme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChange({ ...settings, boardTheme: id })}
                className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                }`}
              >
                <div className="grid grid-cols-2 w-full aspect-[2/1] rounded-md overflow-hidden mb-2">
                  <span style={{ backgroundColor: theme.light }} />
                  <span style={{ backgroundColor: theme.dark }} />
                </div>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  {theme.name[settings.language]}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Visual & Sound Toggles */}
      <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
          {t.settings.displaySection}
        </h2>
        <ToggleRow
          label={t.settings.showArrowsLabel}
          desc={t.settings.showArrowsDesc}
          checked={settings.showArrows}
          onToggle={(v) => onChange({ ...settings, showArrows: v })}
        />
        <ToggleRow
          label={t.settings.showArrowNumbersLabel}
          desc={t.settings.showArrowNumbersDesc}
          checked={settings.showArrowNumbers}
          onToggle={(v) => onChange({ ...settings, showArrowNumbers: v })}
        />
        <ToggleRow
          label={t.settings.showCoordsLabel}
          desc={t.settings.showCoordsDesc}
          checked={settings.showCoordinates}
          onToggle={(v) => onChange({ ...settings, showCoordinates: v })}
        />
        <ToggleRow
          label={t.settings.showClassificationsLabel}
          desc={t.settings.showClassificationsDesc}
          checked={settings.showClassifications}
          onToggle={(v) => onChange({ ...settings, showClassifications: v })}
        />
        <ToggleRow
          label={t.settings.soundLabel}
          desc={t.settings.soundDesc}
          checked={settings.soundEnabled}
          onToggle={(v) => onChange({ ...settings, soundEnabled: v })}
        />
      </section>

      {/* Honest Platform / Android Build Info */}
      <section className="rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Info className="w-4 h-4 text-blue-500 shrink-0" />
          {t.settings.platformNoticeTitle}
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.settings.platformNoticeBody}
        </p>
        <div className="space-y-1.5 pt-1">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {t.settings.androidStepsTitle} (ANDROID_BUILD.md)
          </p>
          <ol className="list-decimal list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
            {t.settings.androidSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-black/5 dark:border-white/5 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">{t.settings.engineVersionLabel}</p>
            <p className="font-mono-tabular font-medium text-slate-900 dark:text-slate-100 mt-0.5">
              Stockfish 19 Lite WASM
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">{t.settings.rulesEngineLabel}</p>
            <p className="font-mono-tabular font-medium text-slate-900 dark:text-slate-100 mt-0.5">
              chess.js 1.4 (FIDE)
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">{t.settings.storageLabel}</p>
            <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
              {t.settings.storageValue}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
