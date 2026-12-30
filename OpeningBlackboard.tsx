import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  RefreshCw,
  BookOpen,
} from 'lucide-react';
import { OPENING_LESSONS } from '../data/openingLessons';
import { COACH_PROFILES } from '../data/coaches';
import type { BoardThemeId, CoachId, EngineLine, Language } from '../types/chess';
import { ChessBoard } from './ChessBoard';
import { CoachAvatar } from './CoachAvatar';

interface OpeningBlackboardProps {
  language: Language;
  coachId: CoachId;
  boardTheme: BoardThemeId;
  showCoordinates: boolean;
  onOpenCoachMenu: (initialTab?: 'coaches' | 'visual') => void;
  onStartAdaptiveLesson?: () => void;
}

type LineMode = 'main' | 'accepted' | 'declined';

export function OpeningBlackboard({
  language,
  coachId,
  boardTheme,
  showCoordinates,
  onOpenCoachMenu,
}: OpeningBlackboardProps) {
  const isRo = language === 'ro';
  const coach = COACH_PROFILES[coachId];

  const [selectedLessonId, setSelectedLessonId] = useState<string>(OPENING_LESSONS[0].id);
  const [lineMode, setLineMode] = useState<LineMode>('main');
  const [stepPly, setStepPly] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const lesson = useMemo(
    () => OPENING_LESSONS.find((l) => l.id === selectedLessonId) ?? OPENING_LESSONS[0],
    [selectedLessonId]
  );

  const activeMoves = useMemo(() => {
    if (lineMode === 'accepted' && lesson.gambitGuide) return lesson.gambitGuide.accepted.moves;
    if (lineMode === 'declined' && lesson.gambitGuide) return lesson.gambitGuide.declined.moves;
    return lesson.moves;
  }, [lesson, lineMode]);

  useEffect(() => {
    setStepPly(Math.min(activeMoves.length, 4));
    setIsPlaying(false);
  }, [lesson.id, lineMode, activeMoves.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepPly >= activeMoves.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepPly((p) => Math.min(activeMoves.length, p + 1));
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [activeMoves.length, isPlaying, stepPly]);

  // Build board position + next move arrow + highlighted sacrifice square
  const boardData = useMemo(() => {
    const chess = new Chess();
    let lastMove: { from: string; to: string } | null = null;
    for (let i = 0; i < Math.min(stepPly, activeMoves.length); i++) {
      const m = chess.move(activeMoves[i]);
      if (m) lastMove = { from: m.from, to: m.to };
    }

    const arrows: EngineLine[] = [];
    let nextSan: string | null = null;
    if (stepPly < activeMoves.length) {
      const nextPreview = new Chess(chess.fen());
      const nm = nextPreview.move(activeMoves[stepPly]);
      if (nm) {
        nextSan = nm.san;
        arrows.push({
          multipv: 1,
          depth: 12,
          seldepth: 12,
          nodes: 0,
          nps: 0,
          timeMs: 0,
          score: { type: 'cp', value: 0 },
          pvUci: [`${nm.from}${nm.to}${nm.promotion ?? ''}`],
          pvSan: [nm.san],
          bestMoveUci: `${nm.from}${nm.to}${nm.promotion ?? ''}`,
          bestMoveSan: nm.san,
        });
      }
    }

    const highlights: Array<{ square: string; color: string }> = [];
    if (lesson.gambitGuide?.keySacrifice.square) {
      highlights.push({
        square: lesson.gambitGuide.keySacrifice.square,
        color: '#A855F7',
      });
    }
    const currentPlanned = lesson.steps[stepPly]?.plannedSquare;
    if (currentPlanned) {
      highlights.push({ square: currentPlanned, color: '#22C55E' });
    }

    return {
      fen: chess.fen(),
      lastMove,
      arrows,
      highlights,
      nextSan,
    };
  }, [activeMoves, lesson.gambitGuide?.keySacrifice.square, lesson.steps, stepPly]);

  const currentStepNote = useMemo(() => {
    if (lineMode === 'accepted' && lesson.gambitGuide) {
      return lesson.gambitGuide.accepted.explanation[language];
    }
    if (lineMode === 'declined' && lesson.gambitGuide) {
      return lesson.gambitGuide.declined.explanation[language];
    }
    const step = lesson.steps[stepPly] ?? lesson.steps[Math.max(0, stepPly - 1)];
    if (step) return step.why[language];
    return lesson.description[language];
  }, [language, lesson, lineMode, stepPly]);

  const coachBubbleText = useMemo(() => {
    const next = boardData.nextSan;
    if (!next) {
      return isRo
        ? `Bravo! Linia din ${lesson.name.ro} s-a încheiat. Încearcă alt gambit sau vezi Lecțiile Vizuale!`
        : `Clean! That completes the ${lesson.name.en} line. Try another gambit or open Visual Lessons!`;
    }
    if (lesson.gambitGuide && next === lesson.gambitGuide.keySacrifice.san) {
      return isRo
        ? `Moment cheie! Urmărește sacrificiul ${next} pe tabla neagră.`
        : `Key moment! Watch the sacrifice ${next} on the blackboard.`;
    }
    return isRo
      ? `Privește săgeata albastră: ${next}. Apasă ▶ pentru explicație pas cu pas.`
      : `Watch the blue arrow: ${next}. Press ▶ to walk through step by step.`;
  }, [boardData.nextSan, isRo, lesson.gambitGuide, lesson.name]);

  return (
    <div className="space-y-4">
      {/* Opening / Gambit Chalk Selector Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto nexo-scroll pb-1">
        {OPENING_LESSONS.map((op) => {
          const active = op.id === lesson.id;
          return (
            <button
              key={op.id}
              type="button"
              onClick={() => {
                setSelectedLessonId(op.id);
                setLineMode('main');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                active
                  ? 'bg-purple-600 border-purple-400 text-white shadow-[0_0_16px_rgba(147,51,234,0.45)]'
                  : 'bg-white dark:bg-[#191426] border-black/10 dark:border-white/10 text-slate-700 dark:text-purple-100/80 hover:border-purple-400/50'
              }`}
            >
              {op.category === 'gambit' && <Flame className="w-3 h-3 text-amber-400" />}
              {op.name[language]}
            </button>
          );
        })}
      </div>

      {/* Authentic Dark Slate Chalk Blackboard with Coach in the Right Corner */}
      <section className="relative rounded-2xl nexo-blackboard p-4 sm:p-6 pb-24 sm:pb-6 overflow-hidden">
        {/* Chalk Header */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-4 border-b border-dashed border-white/15">
          <div>
            <span className="text-[11px] font-mono-tabular tracking-widest uppercase text-purple-300/90">
              {lesson.eco} · {lesson.category === 'gambit' ? (isRo ? 'GAMBIT PE TABLA NEAGRĂ' : 'GAMBIT BLACKBOARD') : (isRo ? 'DESCHIDERE PE TABLA NEAGRĂ' : 'OPENING BLACKBOARD')}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F7F5EE] tracking-tight mt-0.5">
              {lesson.name[language]}
            </h2>
          </div>

          {lesson.gambitGuide && (
            <div className="inline-flex rounded-lg bg-black/35 border border-white/15 p-0.5 text-xs font-semibold">
              {(['main', 'accepted', 'declined'] as LineMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setLineMode(m)}
                  className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                    lineMode === m
                      ? 'bg-purple-600 text-white'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {m === 'main'
                    ? isRo ? 'Principală' : 'Main'
                    : m === 'accepted'
                      ? isRo ? 'Acceptat' : 'Accepted'
                      : isRo ? 'Refuzat' : 'Declined'}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Blackboard Chessboard Diagram */}
          <div className="lg:col-span-6 space-y-3">
            <div className="max-w-[500px] mx-auto">
              <ChessBoard
                fen={boardData.fen}
                flipped={lesson.defaultSide === 'b'}
                boardTheme={boardTheme}
                showCoordinates={showCoordinates}
                showArrows={true}
                showArrowNumbers={false}
                showClassifications={false}
                engineLines={boardData.arrows}
                lastMove={boardData.lastMove}
                highlightSquares={boardData.highlights}
                interactive={false}
                language={language}
                onMove={() => false}
              />
            </div>

            {/* Playback Controls */}
            <div className="max-w-[500px] mx-auto flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepPly(0);
                }}
                aria-label="Reset"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepPly((p) => Math.max(0, p - 1));
                }}
                disabled={stepPly === 0}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (stepPly >= activeMoves.length) setStepPly(0);
                  setIsPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? (isRo ? 'Pauză' : 'Pause') : isRo ? 'Redă' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepPly((p) => Math.min(activeMoves.length, p + 1));
                }}
                disabled={stepPly >= activeMoves.length}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chalk Notes Column */}
          <div className="lg:col-span-6 space-y-4 lg:pb-24">
            {/* Chalk Move Trail */}
            <div className="rounded-xl bg-black/30 border border-dashed border-white/20 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/55 mb-1.5">
                {isRo ? 'Mutări pe tablă' : 'Chalk Move Line'}
              </p>
              <div className="flex flex-wrap gap-x-2 gap-y-1 font-mono-tabular text-sm">
                {activeMoves.map((san, idx) => (
                  <button
                    key={`${san}-${idx}`}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepPly(idx + 1);
                    }}
                    className={`cursor-pointer transition-colors ${
                      idx + 1 === stepPly
                        ? 'text-purple-300 font-bold underline decoration-purple-400 underline-offset-4'
                        : idx < stepPly
                          ? 'text-[#F7F5EE]'
                          : 'text-white/40 hover:text-white/75'
                    }`}
                  >
                    {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}.` : ''}
                    {san}
                  </button>
                ))}
              </div>
            </div>

            {/* Key Chalk Annotation */}
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 space-y-2">
              <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 shrink-0" />
                {boardData.nextSan
                  ? `${isRo ? 'Următoarea mutare:' : 'Next move:'} ${boardData.nextSan}`
                  : isRo ? 'Sfârșitul liniei' : 'End of variation'}
              </p>
              <p className="text-sm text-[#EDEAE0] leading-relaxed">
                {currentStepNote}
              </p>
            </div>

            {lesson.gambitGuide && (
              <div className="rounded-xl bg-purple-500/10 border border-purple-400/25 p-3.5 space-y-1.5 text-xs text-purple-100/90">
                <p className="font-bold text-purple-200 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-300" />
                  {isRo ? 'Sacrificiul cheie:' : 'Key sacrifice:'}{' '}
                  <span className="font-mono-tabular text-white">
                    {lesson.gambitGuide.keySacrifice.san}
                  </span>
                </p>
                <p className="leading-relaxed">
                  {lesson.gambitGuide.whyItWorks[language]}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => onOpenCoachMenu('visual')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-purple-600/40 border border-white/15 text-white cursor-pointer transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-300" />
              {isRo ? 'Deschide Lecții Vizuale' : 'Open Visual Lessons'}
            </button>
          </div>
        </div>

        {/* ── COACH PINNED IN THE RIGHT CORNER OF THE BLACKBOARD ── */}
        <div className="mt-5 sm:mt-0 sm:absolute sm:bottom-4 sm:right-4 max-w-[330px] w-full flex items-end justify-end gap-2.5">
          <div className="flex-1 rounded-2xl rounded-br-sm bg-[#1A1329]/95 border border-purple-400/40 p-3 shadow-[0_12px_30px_rgba(88,28,135,0.5)] text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-white truncate">
                {coach.name[language]}
              </span>
              <button
                type="button"
                onClick={() => onOpenCoachMenu('coaches')}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-purple-300 hover:text-white cursor-pointer shrink-0"
              >
                <RefreshCw className="w-2.5 h-2.5" />
                {isRo ? 'Schimbă' : 'Switch'}
              </button>
            </div>
            <p className="text-purple-100/90 leading-snug text-[11px]">
              {coachBubbleText}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenCoachMenu('coaches')}
            title={coach.name[language]}
            className="shrink-0 cursor-pointer transition-transform hover:scale-105"
          >
            <CoachAvatar coachId={coachId} size="lg" glow showCrown />
          </button>
        </div>
      </section>
    </div>
  );
}
