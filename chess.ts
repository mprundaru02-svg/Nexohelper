export type Language = 'en' | 'ro';
export type LanguageMode = 'en' | 'ro' | 'auto';
export type CoachId = 'levy' | 'magnus' | 'hikaru' | 'alireza' | 'nexo';
export type CoachSkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type ThemeMode = 'dark' | 'light';
export type BoardThemeId = 'emerald' | 'walnut' | 'slate' | 'obsidian';
export type ActiveTab = 'board' | 'brilliant' | 'openings' | 'library' | 'pgn' | 'settings';
export type GameMode = 'human' | 'computer';
export type PlayerColorChoice = 'w' | 'b' | 'random';
export type BotDifficulty = 'beginner' | 'casual' | 'club' | 'strong' | 'master';

export interface BotLevelConfig {
  id: BotDifficulty;
  ratingLabel: string;
  depth: number;
  skillLevel: number;
  thinkMs: number;
  name: Record<Language, string>;
}

export const BOT_LEVELS: Record<BotDifficulty, BotLevelConfig> = {
  beginner: {
    id: 'beginner',
    ratingLabel: '~700',
    depth: 2,
    skillLevel: 1,
    thinkMs: 420,
    name: { en: 'Beginner', ro: 'Începător' },
  },
  casual: {
    id: 'casual',
    ratingLabel: '~1100',
    depth: 4,
    skillLevel: 5,
    thinkMs: 480,
    name: { en: 'Casual', ro: 'Amator' },
  },
  club: {
    id: 'club',
    ratingLabel: '~1500',
    depth: 6,
    skillLevel: 10,
    thinkMs: 520,
    name: { en: 'Club', ro: 'Club' },
  },
  strong: {
    id: 'strong',
    ratingLabel: '~1900',
    depth: 9,
    skillLevel: 15,
    thinkMs: 550,
    name: { en: 'Strong', ro: 'Avansat' },
  },
  master: {
    id: 'master',
    ratingLabel: '~2300+',
    depth: 12,
    skillLevel: 20,
    thinkMs: 600,
    name: { en: 'Master', ro: 'Maestru' },
  },
};

export interface GameConfig {
  mode: GameMode;
  playerColor: 'w' | 'b'; // User's side when mode === 'computer' (or bottom preference in 'human')
  botDifficulty: BotDifficulty;
}

export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'tricky'
  | 'best'
  | 'excellent'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export interface EngineScore {
  type: 'cp' | 'mate';
  value: number; // Always normalized from White's perspective (+ = White better, - = Black better)
}

export interface EngineLine {
  multipv: number; // 1 = best (blue), 2 = second (green), 3 = third (yellow)
  depth: number;
  seldepth: number;
  nodes: number;
  nps: number;
  timeMs: number;
  score: EngineScore;
  pvUci: string[];
  pvSan: string[];
  bestMoveUci: string;
  bestMoveSan: string;
}

export interface EngineAnalysis {
  fen: string;
  depth: number;
  targetDepth: number;
  isAnalyzing: boolean;
  lines: EngineLine[];
  bestScore: EngineScore;
  nodes: number;
  nps: number;
  ready: boolean;
  error: string | null;
}

export interface MoveRecord {
  ply: number; // 1-based ply index
  moveNumber: number;
  color: 'w' | 'b';
  san: string;
  uci: string;
  from: string;
  to: string;
  promotion?: string;
  fenBefore: string;
  fenAfter: string;
  captured?: string;
  isCheck: boolean;
  isCheckmate: boolean;
  classification?: MoveClassification;
  evalBefore?: EngineScore;
  evalAfter?: EngineScore;
  evalLossCp?: number;
  bestMoveBefore?: string;
  bestMoveBeforeSan?: string;
  winPercentLoss?: number;
  isBook?: boolean;
}

export interface GameHeaders {
  Event: string;
  Site: string;
  Date: string;
  White: string;
  Black: string;
  Result: string;
  ECO?: string;
  Opening?: string;
}

export interface SavedGame {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  headers: GameHeaders;
  pgn: string;
  startFen?: string;
  movesCount: number;
  whiteAccuracy?: number;
  blackAccuracy?: number;
  openingName?: string;
  openingEco?: string;
  moveEvaluations?: Record<
    number,
    {
      classification: MoveClassification;
      evalBefore?: EngineScore;
      evalAfter?: EngineScore;
      evalLossCp?: number;
      bestMoveBefore?: string;
      bestMoveBeforeSan?: string;
      winPercentLoss?: number;
      isBook?: boolean;
    }
  >;
  notes?: string;
}

export interface AppSettings {
  language: Language;
  languageMode: LanguageMode;
  coachId: CoachId;
  coachSkillLevel: CoachSkillLevel;
  coachFunnyEnabled: boolean;
  coachMotivationEnabled: boolean;
  theme: ThemeMode;
  boardTheme: BoardThemeId;
  depth: number; // 6..22
  multiPv: 1 | 2 | 3;
  autoAnalyze: boolean;
  showArrows: boolean;
  showArrowNumbers: boolean;
  showCoordinates: boolean;
  showClassifications: boolean;
  soundEnabled: boolean;
  flipBoard: boolean;
}

export interface OpeningVariation {
  id: string;
  name: Record<Language, string>;
  moves: string[];
  summary: Record<Language, string>;
  evalNote: string;
}

export type OpeningCategory =
  | 'open'
  | 'semiOpen'
  | 'closed'
  | 'indian'
  | 'gambit'
  | 'flank';

export interface OpeningEntry {
  id: string;
  eco: string;
  category: OpeningCategory;
  name: Record<Language, string>;
  moves: string[];
  description: Record<Language, string>;
  keyIdeas: Record<Language, string[]>;
  traps: Record<Language, string>;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  variations: OpeningVariation[];
}

export interface BoardThemeConfig {
  id: BoardThemeId;
  name: Record<Language, string>;
  light: string;
  dark: string;
  lightCoord: string;
  darkCoord: string;
  highlightLastLight: string;
  highlightLastDark: string;
  selected: string;
}

export const BOARD_THEMES: Record<BoardThemeId, BoardThemeConfig> = {
  emerald: {
    id: 'emerald',
    name: { en: 'Tournament Green', ro: 'Verde turneu' },
    light: '#EBECD0',
    dark: '#739552',
    lightCoord: '#628044',
    darkCoord: '#EBECD0',
    highlightLastLight: '#F5F682',
    highlightLastDark: '#BACA44',
    selected: '#7AB3E8',
  },
  walnut: {
    id: 'walnut',
    name: { en: 'Classic Walnut', ro: 'Nuc clasic' },
    light: '#F0D9B5',
    dark: '#B58863',
    lightCoord: '#946A48',
    darkCoord: '#F0D9B5',
    highlightLastLight: '#CDD26A',
    highlightLastDark: '#AAA23A',
    selected: '#6EA8E5',
  },
  slate: {
    id: 'slate',
    name: { en: 'Ice Slate', ro: 'Ardezie' },
    light: '#DEE3E6',
    dark: '#8CA2AD',
    lightCoord: '#5E7582',
    darkCoord: '#EEF2F5',
    highlightLastLight: '#DCE694',
    highlightLastDark: '#9CB259',
    selected: '#4C93E8',
  },
  obsidian: {
    id: 'obsidian',
    name: { en: 'Charcoal Wood', ro: 'Cărbune' },
    light: '#BCC2C8',
    dark: '#575E66',
    lightCoord: '#394047',
    darkCoord: '#DDE2E7',
    highlightLastLight: '#D4CD73',
    highlightLastDark: '#9D9342',
    selected: '#4C93E8',
  },
};

export const ARROW_COLORS: Record<number, { hex: string; label: Record<Language, string> }> = {
  1: { hex: '#3B82F6', label: { en: 'Best', ro: 'Top 1' } },
  2: { hex: '#22C55E', label: { en: '2nd', ro: 'Top 2' } },
  3: { hex: '#EAB308', label: { en: '3rd', ro: 'Top 3' } },
};

export type BrilliantDifficulty =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'master'
  | 'grandmaster';

export type BrilliantTheme =
  | 'sacrifice'
  | 'combination'
  | 'deflection'
  | 'discovered'
  | 'zwischenzug'
  | 'quiet'
  | 'mate';

export interface BrilliantPuzzle {
  id: string;
  difficulty: BrilliantDifficulty;
  theme: BrilliantTheme;
  fen: string;
  solutionSan: string;
  solutionUci: string;
  title: Record<Language, string>;
  source: string;
  prompt: Record<Language, string>;
  hint: Record<Language, string>;
  whySpecial: Record<Language, string>;
  tacticalIdea: Record<Language, string>;
  ifAccepted: {
    moves: string[];
    explanation: Record<Language, string>;
  };
  ifDeclined: {
    moves: string[];
    explanation: Record<Language, string>;
  };
  ordinaryAlternative: {
    san: string;
    uci: string;
    explanation: Record<Language, string>;
  };
  scorePoints: number;
}

export interface BrilliantAttempt {
  puzzleId: string;
  theme: BrilliantTheme;
  difficulty: BrilliantDifficulty;
  solved: boolean;
  classification: MoveClassification;
  playedSan: string;
  evalLossCp: number;
  pointsEarned: number;
  usedHint: boolean;
  timestamp: number;
}

export interface BrilliantProgressState {
  score: number;
  streak: number;
  bestStreak: number;
  brilliantsFound: number;
  completedIds: string[];
  failedIds: string[];
  dailyCompletedDates: string[];
  attempts: BrilliantAttempt[];
}

