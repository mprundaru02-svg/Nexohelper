import { useState } from 'react';
import { Bot, Shuffle, Users, X } from 'lucide-react';
import {
  BOT_LEVELS,
  type BotDifficulty,
  type GameConfig,
  type GameMode,
  type Language,
  type PlayerColorChoice,
} from '../types/chess';
import { TRANSLATIONS } from '../i18n/translations';
import { ChessPiece } from './ChessPieces';

interface NewGameModalProps {
  open: boolean;
  language: Language;
  currentConfig: GameConfig;
  onClose: () => void;
  onStart: (config: GameConfig) => void;
}

const DIFFICULTY_ORDER: BotDifficulty[] = ['beginner', 'casual', 'club', 'strong', 'master'];

export function NewGameModal({ open, language, currentConfig, onClose, onStart }: NewGameModalProps) {
  const t = TRANSLATIONS[language];
  const [mode, setMode] = useState<GameMode>(currentConfig.mode);
  const [colorChoice, setColorChoice] = useState<PlayerColorChoice>(currentConfig.playerColor);
  const [difficulty, setDifficulty] = useState<BotDifficulty>(currentConfig.botDifficulty);

  if (!open) return null;

  function handleConfirm() {
    const resolvedColor: 'w' | 'b' =
      colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorChoice;
    onStart({
      mode,
      playerColor: resolvedColor,
      botDifficulty: difficulty,
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#262421] border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-100 dark:bg-[#21201D] border-b border-black/10 dark:border-white/10">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F1F0EE]">
            {t.game.setupTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="p-1.5 rounded-lg text-slate-500 dark:text-[#9C9A96] hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Game Mode */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-[#BAB7B2]">
              {t.game.modeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('computer')}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                  mode === 'computer'
                    ? 'bg-[#81B64C]/20 border-[#81B64C] text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#302E2B] border-black/10 dark:border-white/10 text-slate-600 dark:text-[#BAB7B2]'
                }`}
              >
                <Bot className="w-4 h-4" />
                {t.game.vsComputer}
              </button>
              <button
                type="button"
                onClick={() => setMode('human')}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                  mode === 'human'
                    ? 'bg-[#81B64C]/20 border-[#81B64C] text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#302E2B] border-black/10 dark:border-white/10 text-slate-600 dark:text-[#BAB7B2]'
                }`}
              >
                <Users className="w-4 h-4" />
                {t.game.localTwoPlayer}
              </button>
            </div>
          </div>

          {/* Play As White / Random / Black */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-[#BAB7B2]">
              {t.game.playAsLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setColorChoice('w')}
                className={`flex flex-col items-center gap-1.5 py-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  colorChoice === 'w'
                    ? 'bg-[#81B64C]/20 border-[#81B64C] text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#302E2B] border-black/10 dark:border-white/10 text-slate-600 dark:text-[#BAB7B2]'
                }`}
              >
                <span className="w-8 h-8">
                  <ChessPiece color="w" type="k" />
                </span>
                {t.game.whiteSide}
              </button>
              <button
                type="button"
                onClick={() => setColorChoice('random')}
                className={`flex flex-col items-center gap-1.5 py-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  colorChoice === 'random'
                    ? 'bg-[#81B64C]/20 border-[#81B64C] text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#302E2B] border-black/10 dark:border-white/10 text-slate-600 dark:text-[#BAB7B2]'
                }`}
              >
                <span className="w-8 h-8 flex items-center justify-center">
                  <Shuffle className="w-6 h-6" />
                </span>
                {t.game.randomSide}
              </button>
              <button
                type="button"
                onClick={() => setColorChoice('b')}
                className={`flex flex-col items-center gap-1.5 py-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  colorChoice === 'b'
                    ? 'bg-[#81B64C]/20 border-[#81B64C] text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#302E2B] border-black/10 dark:border-white/10 text-slate-600 dark:text-[#BAB7B2]'
                }`}
              >
                <span className="w-8 h-8">
                  <ChessPiece color="b" type="k" />
                </span>
                {t.game.blackSide}
              </button>
            </div>
          </div>

          {/* Bot Difficulty */}
          {mode === 'computer' && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-[#BAB7B2]">
                {t.game.difficultyLabel}
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {DIFFICULTY_ORDER.map((id) => {
                  const lvl = BOT_LEVELS[id];
                  const active = difficulty === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDifficulty(id)}
                      className={`py-2 px-1 rounded-lg border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#81B64C]/20 border-[#81B64C] text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-[#302E2B] border-black/10 dark:border-white/10 text-slate-600 dark:text-[#BAB7B2]'
                      }`}
                    >
                      <p className="text-[11px] font-semibold truncate">{lvl.name[language]}</p>
                      <p className="text-[10px] font-mono-tabular opacity-75">{lvl.ratingLabel}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Start Game Button (Chess.com green) */}
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-3 rounded-lg bg-[#81B64C] hover:bg-[#95C563] active:scale-[0.99] text-white font-display font-bold text-base shadow-[0_4px_0_#5B8A33] transition-all cursor-pointer"
          >
            {t.game.startGameBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
