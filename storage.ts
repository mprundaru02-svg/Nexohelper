import type {
  AppSettings,
  BrilliantProgressState,
  CoachId,
  CoachSkillLevel,
  Language,
  LanguageMode,
  SavedGame,
} from '../types/chess';

const SETTINGS_KEY = 'nexohelper_settings_v1';
const GAMES_KEY = 'nexohelper_saved_games_v1';
const BRILLIANT_KEY = 'nexohelper_brilliant_v1';

const VALID_COACHES: CoachId[] = ['levy', 'magnus', 'hikaru', 'alireza', 'nexo'];
const VALID_SKILLS: CoachSkillLevel[] = ['beginner', 'intermediate', 'advanced'];

export function resolveLanguageMode(mode: LanguageMode): Language {
  if (mode === 'en' || mode === 'ro') return mode;
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ro')) {
    return 'ro';
  }
  return 'en';
}

export const DEFAULT_BRILLIANT_PROGRESS: BrilliantProgressState = {
  score: 0,
  streak: 0,
  bestStreak: 0,
  brilliantsFound: 0,
  completedIds: [],
  failedIds: [],
  dailyCompletedDates: [],
  attempts: [],
};

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  languageMode: 'en',
  coachId: 'nexo',
  coachSkillLevel: 'intermediate',
  coachFunnyEnabled: true,
  coachMotivationEnabled: true,
  theme: 'dark',
  boardTheme: 'emerald',
  depth: 14,
  multiPv: 3,
  autoAnalyze: true,
  showArrows: true,
  showArrowNumbers: true,
  showCoordinates: true,
  showClassifications: true,
  soundEnabled: true,
  flipBoard: false,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const languageMode: LanguageMode =
      parsed.languageMode === 'en' || parsed.languageMode === 'ro' || parsed.languageMode === 'auto'
        ? parsed.languageMode
        : parsed.language === 'ro'
          ? 'ro'
          : 'en';
    const coachId: CoachId =
      parsed.coachId && VALID_COACHES.includes(parsed.coachId) ? parsed.coachId : 'nexo';
    const coachSkillLevel: CoachSkillLevel =
      parsed.coachSkillLevel && VALID_SKILLS.includes(parsed.coachSkillLevel)
        ? parsed.coachSkillLevel
        : 'intermediate';

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      languageMode,
      language: resolveLanguageMode(languageMode),
      coachId,
      coachSkillLevel,
      coachFunnyEnabled:
        typeof parsed.coachFunnyEnabled === 'boolean' ? parsed.coachFunnyEnabled : true,
      coachMotivationEnabled:
        typeof parsed.coachMotivationEnabled === 'boolean' ? parsed.coachMotivationEnabled : true,
      depth: Math.max(6, Math.min(22, Number(parsed.depth) || DEFAULT_SETTINGS.depth)),
      multiPv: parsed.multiPv === 1 || parsed.multiPv === 2 || parsed.multiPv === 3 ? parsed.multiPv : 3,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedGames(): SavedGame[] {
  try {
    const raw = localStorage.getItem(GAMES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedGames(games: SavedGame[]): void {
  try {
    localStorage.setItem(GAMES_KEY, JSON.stringify(games));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadBrilliantProgress(): BrilliantProgressState {
  try {
    const raw = localStorage.getItem(BRILLIANT_KEY);
    if (!raw) return DEFAULT_BRILLIANT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<BrilliantProgressState>;
    return {
      score: Number(parsed.score) || 0,
      streak: Number(parsed.streak) || 0,
      bestStreak: Number(parsed.bestStreak) || 0,
      brilliantsFound: Number(parsed.brilliantsFound) || 0,
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      failedIds: Array.isArray(parsed.failedIds) ? parsed.failedIds : [],
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates) ? parsed.dailyCompletedDates : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    };
  } catch {
    return DEFAULT_BRILLIANT_PROGRESS;
  }
}

export function saveBrilliantProgress(state: BrilliantProgressState): void {
  try {
    localStorage.setItem(BRILLIANT_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
