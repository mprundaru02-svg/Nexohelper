import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Info,
  Sparkles,
  X,
  BookOpen,
  Users,
} from 'lucide-react';
import { COACH_LIST, COACH_PROFILES } from '../data/coaches';
import { COACH_VISUAL_LESSONS } from '../data/coachVisualLessons';
import { resolveLanguageMode } from '../utils/storage';
import type {
  AppSettings,
  BoardThemeId,
  CoachId,
  CoachSkillLevel,
  EngineLine,
  LanguageMode,
} from '../types/chess';
import { CoachAvatar } from './CoachAvatar';
import { ChessBoard } from './ChessBoard';

interface CoachSelectorModalProps {
  open: boolean;
  initialTab?: 'coaches' | 'visual';
  boardTheme?: BoardThemeId;
  settings: AppSettings;
  onChangeSettings: (next: AppSettings) => void;
  onClose: () => void;
}

export function CoachSelectorModal({
  open,
  initialTab = 'coaches',
  boardTheme = 'emerald',
  settings,
  onChangeSettings,
  onClose,
}: CoachSelectorModalProps) {
  const [studioTab, setStudioTab] = useState<'coaches' | 'visual'>(initialTab);
  const [selectedLessonCoach, setSelectedLessonCoach] = useState<CoachId>(settings.coachId);
  const [stage, setStage] = useState<'before' | 'after' | 'line'>('before');
  const [lineStep, setLineStep] = useState<number>(0);

  useEffect(() => {
    if (open) {
      setStudioTab(initialTab);
      setSelectedLessonCoach(settings.coachId);
      setStage('before');
      setLineStep(0);
    }
  }, [initialTab, open, settings.coachId]);

  const activeLesson = useMemo(
    () =>
      COACH_VISUAL_LESSONS.find((l) => l.coachId === selectedLessonCoach) ??
      COACH_VISUAL_LESSONS[0],
    [selectedLessonCoach]
  );

  const boardView = useMemo(() => {
    if (stage === 'before') {
      const arrowLine: EngineLine = {
        multipv: 1,
        depth: 12,
        seldepth: 12,
        nodes: 0,
        nps: 0,
        timeMs: 0,
        score: { type: 'cp', value: 0 },
        pvUci: [activeLesson.moveUci],
        pvSan: [activeLesson.moveSan],
        bestMoveUci: activeLesson.moveUci,
        bestMoveSan: activeLesson.moveSan,
      };
      return {
        fen: activeLesson.fenBefore,
        lastMove: null,
        arrows: [arrowLine],
        highlights: activeLesson.highlightBefore,
      };
    }

    const from = activeLesson.moveUci.slice(0, 2);
    const to = activeLesson.moveUci.slice(2, 4);
    if (stage === 'after') {
      return {
        fen: activeLesson.fenAfter,
        lastMove: { from, to, classification: activeLesson.classification },
        arrows: [],
        highlights: activeLesson.highlightAfter,
      };
    }

    // stage === 'line'
    const c = new Chess(activeLesson.fenAfter);
    let lm: { from: string; to: string; classification?: typeof activeLesson.classification } = {
      from,
      to,
      classification: activeLesson.classification,
    };
    const capped = Math.min(lineStep, activeLesson.followUpLine.length);
    for (let i = 0; i < capped; i++) {
      const m = c.move(activeLesson.followUpLine[i]);
      if (m) lm = { from: m.from, to: m.to };
    }
    return {
      fen: c.fen(),
      lastMove: lm,
      arrows: [],
      highlights: capped === 0 ? activeLesson.highlightAfter : [],
    };
  }, [activeLesson, lineStep, stage]);

  if (!open) return null;
  const lang = settings.language;
  const isRo = lang === 'ro';

  const handleLanguageMode = (mode: LanguageMode) => {
    onChangeSettings({
      ...settings,
      languageMode: mode,
      language: resolveLanguageMode(mode),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl nexo-studio-bg border border-purple-400/30 shadow-[0_24px_80px_rgba(88,28,135,0.55)] overflow-hidden text-white nexo-float-in">
        {/* Studio Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-black/25">
          <div className="flex items-center gap-3">
            <CoachAvatar coachId={settings.coachId} size="sm" glow showCrown />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight flex items-center gap-2">
                {isRo ? 'Studio Antrenori NexoHelper' : 'NexoHelper Coach Studio'}
                <Crown className="w-4 h-4 text-purple-300" />
              </h2>
              <p className="text-[11px] sm:text-xs text-purple-200/75">
                {isRo
                  ? 'Portrete originale, stiluri distincte și lecții vizuale interactive.'
                  : 'Original illustrated portraits, distinct styles & interactive visual lessons.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex p-0.5 rounded-lg bg-white/10 border border-white/10 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setStudioTab('coaches')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                  studioTab === 'coaches'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-purple-100/75 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                {isRo ? 'Antrenori' : 'Coaches'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedLessonCoach(settings.coachId);
                  setStage('before');
                  setLineStep(0);
                  setStudioTab('visual');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                  studioTab === 'visual'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-purple-100/75 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                {isRo ? 'Lecții Vizuale' : 'Visual Lessons'}
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={isRo ? 'Închide' : 'Close'}
              className="p-1.5 rounded-lg text-purple-200/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto nexo-scroll flex-1">
          {studioTab === 'coaches' ? (
            <>
              {/* Large Portrait Hero Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {COACH_LIST.map((coach) => {
                  const selected = settings.coachId === coach.id;
                  const isNexo = coach.id === 'nexo';
                  return (
                    <button
                      key={coach.id}
                      type="button"
                      onClick={() => onChangeSettings({ ...settings, coachId: coach.id })}
                      className={`group text-left rounded-2xl overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col ${
                        isNexo ? 'sm:col-span-2 lg:col-span-1' : ''
                      } ${
                        selected
                          ? 'bg-purple-500/15 border-purple-400 nexo-purple-glow scale-[1.01]'
                          : 'bg-white/[0.04] border-white/10 hover:border-purple-400/50 hover:bg-white/[0.07]'
                      }`}
                    >
                      {/* Portrait Banner */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#120d1d]">
                        <img
                          src={coach.avatarUrl}
                          alt={coach.name[lang]}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-[50%_18%] transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#120e1b] via-[#120e1b]/20 to-transparent" />

                        {isNexo && (
                          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-600/90 border border-purple-300/50 text-[10px] font-bold tracking-wide text-white shadow-lg">
                            <Crown className="w-3 h-3" />
                            NEXO AI
                          </span>
                        )}

                        {selected && (
                          <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-purple-500 border border-white/70 flex items-center justify-center shadow-lg">
                            <Check className="w-3.5 h-3.5 text-white" />
                          </span>
                        )}

                        <div className="absolute bottom-2.5 left-3 right-3">
                          <p className="font-display text-base font-bold text-white drop-shadow leading-tight">
                            {coach.name[lang]}
                          </p>
                          <p
                            className="text-[11px] font-semibold mt-0.5"
                            style={{ color: coach.accentHex }}
                          >
                            {coach.styleTag[lang]}
                          </p>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                        <p className="text-xs text-purple-100/80 leading-relaxed">
                          {coach.tagline[lang]}
                        </p>
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            {coach.focusAreas[lang].map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-md bg-white/[0.07] border border-white/10 text-[10px] font-medium text-purple-100/90"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          {coach.photoCredit && (
                            <p className="text-[9px] text-purple-200/50 truncate">
                              {coach.photoCredit} · Wikimedia Commons
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Language (EN / RO / Auto) & Adaptive Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/10">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-purple-100">
                    {isRo ? 'Limba antrenorului și a aplicației' : 'Coach & App Language'}
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
                    {(
                      [
                        ['en', 'English'],
                        ['ro', 'Română'],
                        ['auto', isRo ? 'Automat' : 'Auto'],
                      ] as Array<[LanguageMode, string]>
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => handleLanguageMode(mode)}
                        className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          settings.languageMode === mode
                            ? 'bg-purple-600 text-white shadow'
                            : 'text-purple-200/70 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-purple-100">
                    {isRo ? 'Nivel explicații (NEXO Adaptiv)' : 'Explanation Level (NEXO Adaptive)'}
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
                    {(
                      [
                        ['beginner', isRo ? 'Încep.' : 'Beginner'],
                        ['intermediate', isRo ? 'Mediu' : 'Interm.'],
                        ['advanced', isRo ? 'Avansat' : 'Advanced'],
                      ] as Array<[CoachSkillLevel, string]>
                    ).map(([lvl, label]) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onChangeSettings({ ...settings, coachSkillLevel: lvl })}
                        className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          settings.coachSkillLevel === lvl
                            ? 'bg-purple-600 text-white shadow'
                            : 'text-purple-200/70 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Optional Humor & Motivation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onChangeSettings({ ...settings, coachFunnyEnabled: !settings.coachFunnyEnabled })
                  }
                  className={`px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer transition-colors ${
                    settings.coachFunnyEnabled
                      ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                      : 'border-white/10 bg-white/[0.03] text-purple-200/60'
                  }`}
                >
                  <span>{isRo ? 'Comentarii amuzante opționale' : 'Optional funny comments'}</span>
                  <span>{settings.coachFunnyEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSettings({
                      ...settings,
                      coachMotivationEnabled: !settings.coachMotivationEnabled,
                    })
                  }
                  className={`px-4 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer transition-colors ${
                    settings.coachMotivationEnabled
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/10 bg-white/[0.03] text-purple-200/60'
                  }`}
                >
                  <span>{isRo ? 'Mesaje motivaționale' : 'Motivational messages'}</span>
                  <span>{settings.coachMotivationEnabled ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              {/* Honest Attribution & Personality Disclaimer */}
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-black/35 border border-white/10 text-[11px] text-purple-200/75 leading-relaxed">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-purple-300" />
                <span>
                  {isRo
                    ? 'Fotografiile lui Levy Rozman, Magnus Carlsen, Hikaru Nakamura și Alireza Firouzja provin din Wikimedia Commons sub licențe Creative Commons (atribuite pe fiecare card). Avatarul NEXO AI este o ilustrație originală NexoHelper. Stilurile de antrenament sunt personalități educaționale — nu sunt imitații ale vocilor și nu reprezintă susțineri oficiale.'
                    : 'Photos of Levy Rozman, Magnus Carlsen, Hikaru Nakamura, and Alireza Firouzja are openly licensed from Wikimedia Commons under Creative Commons (credited on each card). NEXO AI’s avatar is an original NexoHelper illustration. Coaching styles are educational personalities — not voice impersonations or official endorsements.'}
                </span>
              </div>
            </>
          ) : (
            /* ────────────── VISUAL LESSONS TAB ────────────── */
            <div className="space-y-5">
              {/* Coach selector strip */}
              <div className="flex items-center gap-2 overflow-x-auto nexo-scroll pb-1">
                {COACH_LIST.map((c) => {
                  const active = c.id === selectedLessonCoach;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedLessonCoach(c.id);
                        setStage('before');
                        setLineStep(0);
                      }}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                        active
                          ? 'bg-purple-600/30 border-purple-400 text-white shadow'
                          : 'bg-white/[0.04] border-white/10 text-purple-200/75 hover:text-white'
                      }`}
                    >
                      <CoachAvatar coachId={c.id} size="xs" />
                      {c.id === 'nexo' ? 'NEXO' : c.name[lang].split(' ')[0]}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                {/* Interactive Visual Diagram */}
                <div className="md:col-span-6 space-y-3">
                  <div className="rounded-xl p-2 nexo-blackboard">
                    <ChessBoard
                      fen={boardView.fen}
                      flipped={activeLesson.fenBefore.split(' ')[1] === 'b'}
                      boardTheme={boardTheme}
                      showCoordinates={true}
                      showArrows={true}
                      showArrowNumbers={false}
                      showClassifications={true}
                      engineLines={boardView.arrows}
                      lastMove={boardView.lastMove}
                      highlightSquares={boardView.highlights}
                      interactive={false}
                      language={lang}
                      onMove={() => false}
                    />
                  </div>

                  {/* Before / After / Continuation Controls */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/40 border border-white/10 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setStage('before')}
                      className={`py-2 rounded-lg cursor-pointer ${
                        stage === 'before' ? 'bg-purple-600 text-white' : 'text-purple-200/70'
                      }`}
                    >
                      {isRo ? 'Înainte' : 'Before'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStage('after')}
                      className={`py-2 rounded-lg cursor-pointer ${
                        stage === 'after' ? 'bg-purple-600 text-white' : 'text-purple-200/70'
                      }`}
                    >
                      {isRo ? 'După ' : 'After '}({activeLesson.moveSan})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStage('line');
                        setLineStep(activeLesson.followUpLine.length);
                      }}
                      className={`py-2 rounded-lg cursor-pointer ${
                        stage === 'line' ? 'bg-purple-600 text-white' : 'text-purple-200/70'
                      }`}
                    >
                      {isRo ? 'Continuare' : 'Line'}
                    </button>
                  </div>

                  {stage === 'line' && (
                    <div className="flex items-center justify-between gap-2 px-2">
                      <button
                        type="button"
                        onClick={() => setLineStep((s) => Math.max(0, s - 1))}
                        disabled={lineStep === 0}
                        className="p-1.5 rounded-lg bg-white/10 disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="font-mono-tabular text-xs text-purple-200">
                        {activeLesson.followUpLine.slice(0, lineStep).join(' ') || activeLesson.moveSan}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setLineStep((s) => Math.min(activeLesson.followUpLine.length, s + 1))
                        }
                        disabled={lineStep >= activeLesson.followUpLine.length}
                        className="p-1.5 rounded-lg bg-white/10 disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Chalk Lesson Breakdown + Coach Portrait */}
                <div className="md:col-span-6 space-y-4">
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.05] border border-purple-400/25">
                    <CoachAvatar coachId={activeLesson.coachId} size="lg" glow showCrown />
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-purple-300">
                        {COACH_PROFILES[activeLesson.coachId].name[lang]}
                      </p>
                      <h3 className="font-display text-lg font-bold text-white leading-tight">
                        {activeLesson.title[lang]}
                      </h3>
                      <p className="text-xs text-purple-200/80 mt-0.5">
                        {activeLesson.subtitle[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-black/35 border border-white/10 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <Sparkles className="w-4 h-4 text-purple-300" />
                      <span className={activeLesson.classification === 'brilliant' ? 'rainbow-text' : 'text-purple-200'}>
                        {activeLesson.moveSan} · {activeLesson.whyHeadline[lang]}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed">
                      {activeLesson.explanation[lang]}
                    </p>
                    <p className="text-xs text-amber-200/95 bg-amber-500/10 border border-amber-400/25 rounded-lg p-2.5">
                      {activeLesson.chalkNote[lang]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onChangeSettings({ ...settings, coachId: activeLesson.coachId });
                      setStudioTab('coaches');
                    }}
                    className="w-full py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white transition-colors cursor-pointer"
                  >
                    {isRo
                      ? `Selectează ${COACH_PROFILES[activeLesson.coachId].name[lang]}`
                      : `Use ${COACH_PROFILES[activeLesson.coachId].name[lang]}`}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/10 bg-black/30 flex items-center justify-between gap-3">
          <span className="text-[11px] text-purple-200/70">
            {isRo ? 'Selecția se salvează automat.' : 'Selection saves automatically between sessions.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white cursor-pointer"
          >
            {isRo ? 'Gata' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
}
