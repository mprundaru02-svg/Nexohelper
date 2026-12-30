import type { CoachId, Language } from '../types/chess';

export interface CoachProfile {
  id: CoachId;
  initials: string;
  accentHex: string;
  glowHex: string;
  avatarUrl: string;
  isRainbow?: boolean;
  name: Record<Language, string>;
  styleTag: Record<Language, string>;
  tagline: Record<Language, string>;
  description: Record<Language, string>;
  focusAreas: Record<Language, string[]>;
  inspiredNote: Record<Language, string>;
  /** Proper attribution for openly licensed Wikimedia Commons photographs */
  photoCredit?: string;
}

/**
 * Original educational coaching personalities inspired by publicly known chess playing styles.
 * Photographs of real players are properly licensed Wikimedia Commons Creative Commons images (credited below).
 * Coaching commentary is NOT voice impersonation and NOT officially endorsed by any real player.
 */
export const COACH_PROFILES: Record<CoachId, CoachProfile> = {
  nexo: {
    id: 'nexo',
    initials: 'NX',
    accentHex: '#A855F7',
    glowHex: 'rgba(168, 85, 247, 0.65)',
    avatarUrl: '/coaches/nexo.jpg',
    isRainbow: true,
    name: {
      en: 'NEXO AI Coach',
      ro: 'Antrenor NEXO AI',
    },
    styleTag: {
      en: 'Friendly Adaptive Tutor',
      ro: 'Tutor Personal Prietenos',
    },
    tagline: {
      en: 'Purple-crown hoodie, simple explanations, jokes & live Stockfish brain.',
      ro: 'Hanorac cu coroană mov, explicații simple, glume și calcul real Stockfish.',
    },
    description: {
      en: 'Your friendly personal chess trainer that explains moves simply, teaches tactical habits, cracks witty jokes, and adapts to your chosen skill level.',
      ro: 'Antrenorul tău personal prietenos care explică simplu mutările, predă tactici, face glume și se adaptează la nivelul tău de joc.',
    },
    focusAreas: {
      en: ['Adaptive Level', 'Simple Explanations', 'Tactics & Fun'],
      ro: ['Nivel adaptiv', 'Explicații simple', 'Tactică & voie bună'],
    },
    inspiredNote: {
      en: 'Original NexoHelper mascot avatar powered locally by Stockfish analysis.',
      ro: 'Avatar mascotă original NexoHelper, bazat local pe analiza Stockfish.',
    },
  },
  levy: {
    id: 'levy',
    initials: 'LR',
    accentHex: '#F59E0B',
    glowHex: 'rgba(245, 158, 11, 0.5)',
    avatarUrl: '/coaches/levy-real-2024.jpg',
    name: {
      en: 'Levy Rozman Coach',
      ro: 'Antrenor Levy Rozman',
    },
    styleTag: {
      en: 'Traps, Tactics & Humor',
      ro: 'Capcane, Tactică & Umor',
    },
    tagline: {
      en: 'Spotting sneaky gambit traps, forcing sacrifices & dramatic blunders.',
      ro: 'Capcane șirete în gambituri, sacrificii forțate și gafe memorabile.',
    },
    description: {
      en: 'Entertaining explanations focused on opening traps, forcing tactics, practical blunders, and memorable jokes.',
      ro: 'Explicații distractive axate pe capcane în deschidere, tactică forțată, greșeli practice și glume memorabile.',
    },
    focusAreas: {
      en: ['Opening Traps', 'Tactics', 'Practical Humor'],
      ro: ['Capcane', 'Tactică', 'Umor practic'],
    },
    inspiredNote: {
      en: 'Photo: Collision Conf (Wikimedia Commons, CC BY 2.0). Original coaching persona — not an official endorsement.',
      ro: 'Foto: Collision Conf (Wikimedia Commons, CC BY 2.0). Personalitate educațională — nu este susținere oficială.',
    },
    photoCredit: 'Collision Conf · CC BY 2.0',
  },
  magnus: {
    id: 'magnus',
    initials: 'MC',
    accentHex: '#3B82F6',
    glowHex: 'rgba(59, 130, 246, 0.52)',
    avatarUrl: '/coaches/magnus-real-2025.jpg',
    name: {
      en: 'Magnus Carlsen Coach',
      ro: 'Antrenor Magnus Carlsen',
    },
    styleTag: {
      en: 'Strategy, Patience & Endgames',
      ro: 'Strategie, Răbdare & Finaluri',
    },
    tagline: {
      en: 'Calm positional pressure, structure mastery & clean endgame technique.',
      ro: 'Presiune pozițională calmă, structură impecabilă și tehnică de final.',
    },
    description: {
      en: 'Calm positional feedback highlighting piece harmony, pawn structure, squeezing small edges, and clean endgame conversion.',
      ro: 'Feedback pozițional calm despre armonia pieselor, structura pionilor, valorificarea micilor avantaje și tehnica de final.',
    },
    focusAreas: {
      en: ['Positional Play', 'Endgames', 'Patience'],
      ro: ['Joc pozițional', 'Finaluri', 'Răbdare'],
    },
    inspiredNote: {
      en: 'Photo: Miroslav.vajdic (Wikimedia Commons, CC BY 4.0). Original coaching persona — not an official endorsement.',
      ro: 'Foto: Miroslav.vajdic (Wikimedia Commons, CC BY 4.0). Personalitate educațională — nu este susținere oficială.',
    },
    photoCredit: 'Miroslav.vajdic · CC BY 4.0',
  },
  hikaru: {
    id: 'hikaru',
    initials: 'HN',
    accentHex: '#F43F5E',
    glowHex: 'rgba(244, 63, 94, 0.52)',
    avatarUrl: '/coaches/hikaru-real-2016.jpg',
    name: {
      en: 'Hikaru Nakamura Coach',
      ro: 'Antrenor Hikaru Nakamura',
    },
    styleTag: {
      en: 'Fast Tactics & Sharp Play',
      ro: 'Tactică Rapidă & Joc Ascuțit',
    },
    tagline: {
      en: 'Lightning pattern recognition, relentless initiative & sharp calculation.',
      ro: 'Recunoaștere fulger a tiparelor, inițiativă neobosită și calcul ascuțit.',
    },
    description: {
      en: 'Snappy tactical calculation, aggressive initiative, sharp counterplay, and rapid pattern recognition.',
      ro: 'Calcul tactic rapid, inițiativă agresivă, contrajoc ascuțit și recunoaștere rapidă a tiparelor.',
    },
    focusAreas: {
      en: ['Fast Calculation', 'Sharp Tactics', 'Initiative'],
      ro: ['Calcul rapid', 'Tactică ascuțită', 'Inițiativă'],
    },
    inspiredNote: {
      en: 'Photo: Andreas Kontokanis (Wikimedia Commons, CC BY-SA 2.0). Original coaching persona — not an official endorsement.',
      ro: 'Foto: Andreas Kontokanis (Wikimedia Commons, CC BY-SA 2.0). Personalitate educațională — nu este susținere oficială.',
    },
    photoCredit: 'Andreas Kontokanis · CC BY-SA 2.0',
  },
  alireza: {
    id: 'alireza',
    initials: 'AF',
    accentHex: '#9333EA',
    glowHex: 'rgba(147, 51, 234, 0.58)',
    avatarUrl: '/coaches/alireza-real-2024.jpg',
    name: {
      en: 'Alireza Firouzja Coach',
      ro: 'Antrenor Alireza Firouzja',
    },
    styleTag: {
      en: 'Creative Attacks & Sacrifices',
      ro: 'Atacuri Creative & Sacrificii',
    },
    tagline: {
      en: 'Fearless king hunts, dynamic imbalances & dazzling sacrifices.',
      ro: 'Atacuri neînfricate la rege, dezechilibre dinamice și sacrificii spectaculoase.',
    },
    description: {
      en: 'Fearless, imaginative coaching celebrating dynamic imbalances, bold piece sacrifices, and relentless king attacks.',
      ro: 'Antrenament creativ și curajos care celebrează dezechilibrele dinamice, sacrificiile îndrăznețe și atacurile la rege.',
    },
    focusAreas: {
      en: ['Sacrifices', 'Creativity', 'Dynamic Attack'],
      ro: ['Sacrificii', 'Creativitate', 'Atac dinamic'],
    },
    inspiredNote: {
      en: 'Photo: Frans Peeters (Wikimedia Commons, CC BY-SA 2.0). Original coaching persona — not an official endorsement.',
      ro: 'Foto: Frans Peeters (Wikimedia Commons, CC BY-SA 2.0). Personalitate educațională — nu este susținere oficială.',
    },
    photoCredit: 'Frans Peeters · CC BY-SA 2.0',
  },
};

export const COACH_LIST: CoachProfile[] = [
  COACH_PROFILES.nexo,
  COACH_PROFILES.levy,
  COACH_PROFILES.magnus,
  COACH_PROFILES.hikaru,
  COACH_PROFILES.alireza,
];
