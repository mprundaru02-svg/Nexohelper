import type { Language, OpeningEntry } from '../types/chess';

export type LessonCategory = 'opening' | 'defense' | 'gambit';

export type MoveIntent =
  | 'center'
  | 'develop'
  | 'capture'
  | 'defend'
  | 'attack'
  | 'sacrifice'
  | 'castle'
  | 'exchange'
  | 'escape';

export interface LessonStep {
  san: string;
  intent: MoveIntent;
  title: Record<Language, string>;
  why: Record<Language, string>;
  hint: Record<Language, string>;
  /** Optional square this move aims to develop a piece to (for Tactical Escape detection) */
  plannedSquare?: string;
  /** Optional safe alternative moves at this ply */
  alternatives?: Array<{
    san: string;
    reason: Record<Language, string>;
  }>;
}

export interface DeviationBranch {
  id: string;
  name: Record<Language, string>;
  triggerPly: number; // 0-based index in main moves where opponent deviates
  triggerSan: string; // the opponent's deviating move
  moves: string[]; // full move list from ply 0 including the deviation and follow-up lesson
  whyChanged: Record<Language, string>; // explains why the previous opening variation no longer applies
  planSummary: Record<Language, string>; // best adaptive plan for the user
  followUpNotes?: Record<number, { intent: MoveIntent; why: Record<Language, string>; hint: Record<Language, string> }>;
}

export interface GambitGuide {
  keySacrifice: {
    san: string;
    square: string;
    materialNote: Record<Language, string>;
    explanation: Record<Language, string>;
  };
  specialMove: {
    san: string;
    explanation: Record<Language, string>;
  };
  whyItWorks: Record<Language, string>;
  accepted: {
    moves: string[];
    explanation: Record<Language, string>;
  };
  declined: {
    moves: string[];
    explanation: Record<Language, string>;
  };
  commonTraps: Record<Language, string[]>;
  honestNote: Record<Language, string>;
}

export interface OpeningLesson {
  id: string;
  eco: string;
  category: LessonCategory;
  defaultSide: 'w' | 'b';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  featured?: boolean;
  name: Record<Language, string>;
  tagline: Record<Language, string>;
  description: Record<Language, string>;
  moves: string[];
  steps: Record<number, LessonStep>; // keyed by 0-based ply index
  deviations: DeviationBranch[];
  gambitGuide?: GambitGuide;
}

export const OPENING_LESSONS: OpeningLesson[] = [
  {
    id: 'caro-kann-master',
    eco: 'B10',
    category: 'defense',
    defaultSide: 'b',
    difficulty: 'beginner',
    featured: true,
    name: { en: 'Caro-Kann Defense', ro: 'Apărarea Caro-Kann' },
    tagline: {
      en: 'Featured adaptive lesson: handle 3.Nc3, 3.e5, 3.exd5, 3.f3 & surprise deviations.',
      ro: 'Lecție adaptivă recomandată: învață contra 3.Nc3, 3.e5, 3.exd5, 3.f3 și devieri surpriză.',
    },
    description: {
      en: 'Black prepares ...d5 with the solid c6 pawn, keeping the light-squared bishop free to escape outside the pawn chain. If White deviates from the Classical line, this trainer stops the fixed script and adapts with Stockfish.',
      ro: 'Negrul pregătește ...d5 cu pionul solid c6, păstrând nebunul de câmpuri albe liber să iasă din lanțul de pioni. Dacă Albul deviază de la linia clasică, antrenorul oprește scenariul fix și se adaptează cu Stockfish.',
    },
    moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6', 'h4', 'h6', 'Nf3', 'Nd7'],
    steps: {
      1: {
        san: 'c6',
        intent: 'center',
        plannedSquare: 'd5',
        title: { en: 'Support the d5 strike', ro: 'Pregătește lovitura d5' },
        why: {
          en: 'Plays solidly to back up ...d5 on the next move without locking your light-squared bishop inside the pawn chain (unlike the French 1...e6).',
          ro: 'Pregătește solid ...d5 la mutarea următoare fără să blochezi nebunul de câmpuri albe în spatele pionilor (spre deosebire de Franceza 1...e6).',
        },
        hint: {
          en: 'Move a pawn one square forward to prepare challenging e4 with d5.',
          ro: 'Mută un pion un câmp înainte pentru a pregăti atacul asupra centrului cu d5.',
        },
        alternatives: [
          { san: 'e6', reason: { en: 'French Defense — equally solid, but locks in the c8 bishop.', ro: 'Apărarea Franceză — solidă, dar blochează nebunul din c8.' } },
          { san: 'e5', reason: { en: 'Open Game — fights immediately for e4 but allows tactical Italian/Ruy lines.', ro: 'Partidă deschisă — luptă imediat în centru cu linii tactice ascuțite.' } },
        ],
      },
      3: {
        san: 'd5',
        intent: 'center',
        plannedSquare: 'd5',
        title: { en: 'Challenge White’s center', ro: 'Atacă centrul Albului' },
        why: {
          en: 'Immediately contests the e4 pawn. Your c6 pawn guarantees you can recapture with a pawn if White trades on d5.',
          ro: 'Contestă imediat pionul e4. Pionul c6 garantează că poți recaptura cu pionul dacă Albul ia pe d5.',
        },
        hint: {
          en: 'Push the d-pawn two squares to confront White’s e4 pawn.',
          ro: 'Împinge pionul d două câmpuri pentru a ataca pionul e4.',
        },
        alternatives: [
          { san: 'Nf6', reason: { en: 'Slow against d4; lets White gain space with e5.', ro: 'Lent contra d4; îi oferă Albului spațiu cu e5.' } },
        ],
      },
      5: {
        san: 'dxe4',
        intent: 'capture',
        title: { en: 'Simplify the center', ro: 'Simplifică centrul' },
        why: {
          en: 'Captures the central pawn so the light-squared bishop can develop actively to f5 with tempo against the centralized knight.',
          ro: 'Capturează pionul central pentru ca nebunul de câmpuri albe să iasă activ pe f5 cu tempo asupra calului.',
        },
        hint: {
          en: 'Trade your d5 pawn for White’s e4 pawn.',
          ro: 'Schimbă pionul d5 pe pionul e4 al Albului.',
        },
      },
      7: {
        san: 'Bf5',
        intent: 'develop',
        plannedSquare: 'f5',
        title: { en: 'Develop outside the chain', ro: 'Dezvoltă nebunul în afara lanțului' },
        why: {
          en: 'The trademark Caro-Kann move! You develop your bishop actively attacking the e4 knight BEFORE playing ...e6.',
          ro: 'Mutarea semnătură din Caro-Kann! Dezvolți nebunul activ atacând calul din e4 ÎNAINTE de a juca ...e6.',
        },
        hint: {
          en: 'Bring your light-squared bishop out to pressure White’s knight on e4.',
          ro: 'Scoate nebunul de câmpuri albe pentru a ataca calul de pe e4.',
        },
        alternatives: [
          { san: 'Nd7', reason: { en: 'Karpov Variation — flexible and avoids h4-h5 harassment, also strong!', ro: 'Varianta Karpov — flexibilă, evită h4-h5, foarte solidă!' } },
          { san: 'Nf6', reason: { en: 'Tartakower/Bronstein — fights fast for piece activity, accepting doubled pawns.', ro: 'Tartakower/Bronstein — activează piesele rapid acceptând pioni dubli.' } },
        ],
      },
      9: {
        san: 'Bg6',
        intent: 'escape',
        plannedSquare: 'g6',
        title: { en: 'Tactical retreat to safety', ro: 'Retragere tactică la adăpost' },
        why: {
          en: 'When Ng3 attacks your bishop, calmly tuck it onto g6. It keeps eyeing the h7-b1 diagonal while preparing ...e6 and ...Nf6.',
          ro: 'Când Ng3 atacă nebunul, retrage-l calm pe g6. Rămâne activ pe diagonala h7-b1 și pregătește ...e6 și ...Nf6.',
        },
        hint: {
          en: 'Retreat the attacked f5 bishop one square along the same diagonal.',
          ro: 'Retrage nebunul atacat din f5 un câmp pe aceeași diagonală.',
        },
      },
      11: {
        san: 'h6',
        intent: 'escape',
        plannedSquare: 'h7',
        title: { en: 'Create an escape square', ro: 'Creează un câmp de retragere' },
        why: {
          en: 'White’s h4 threatens h5 trapping your bishop on g6! Creating a luft square on h7 saves your bishop safely.',
          ro: 'Albul amenință h5 pentru a-ți prinde nebunul din g6! Pionul h6 îi deschide câmpul de salvare h7.',
        },
        hint: {
          en: 'Give your g6 bishop a safe retreat square against h5.',
          ro: 'Oferă-i nebunului din g6 un câmp sigur de retragere împotriva lui h5.',
        },
        alternatives: [
          { san: 'e6', reason: { en: 'DANGEROUS: allows 7.h5 winning or crippling your bishop!', ro: 'PERICULOS: permite 7.h5 care prinde sau izolează nebunul!' } },
        ],
      },
      13: {
        san: 'Nd7',
        intent: 'develop',
        plannedSquare: 'd7',
        title: { en: 'Control e5 and avoid doubled f-pawns', ro: 'Controlează e5 și evită pionii dubli' },
        why: {
          en: 'Prepares ...Ngf6 so if White plays Ne5 or Nxf6+, you can recapture cleanly with a knight while maintaining a rock-solid structure.',
          ro: 'Pregătește ...Ngf6 astfel încât să poți recaptura cu calul dacă Albul schimbă pe f6, păstrând structura solidă.',
        },
        hint: {
          en: 'Develop the queenside knight to support f6 and control e5.',
          ro: 'Dezvoltă calul de pe flancul damei pentru a susține f6 și e5.',
        },
      },
    },
    deviations: [
      {
        id: 'ck-advance',
        name: { en: 'Advance Deviation (3.e5)', ro: 'Devierea Avansului (3.e5)' },
        triggerPly: 4,
        triggerSan: 'e5',
        moves: ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6', 'Be2', 'c5'],
        whyChanged: {
          en: 'White pushed 3.e5 instead of 3.Nc3. The d5 pawn is no longer attacking e4, so ...dxe4 is impossible! The center is now locked, and the plan shifts to developing the bishop outside the chain and undermining d4 with ...c5.',
          ro: 'Albul a jucat 3.e5 în loc de 3.Nc3. Nu mai poți captura pe e4 (...dxe4 nu există)! Centrul este blocat, iar planul se schimbă spre dezvoltarea nebunului din c8 și atacarea pionului d4 cu ...c5.',
        },
        planSummary: {
          en: 'Develop ...Bf5 first, lock solidly with ...e6, then strike the d4 base with ...c5 and maneuver ...Nc6.',
          ro: 'Scoate mai întâi nebunul cu ...Bf5, consolidează cu ...e6, apoi atacă baza d4 cu ...c5 și ...Nc6.',
        },
        followUpNotes: {
          5: {
            intent: 'develop',
            why: { en: 'Because e5 closed the center, develop the bishop immediately to f5 before closing it in with ...e6.', ro: 'Deoarece e5 a închis centrul, dezvoltă nebunul imediat pe f5 înainte de a juca ...e6.' },
            hint: { en: 'Develop your light-squared bishop outside the future pawn chain.', ro: 'Scoate nebunul de câmpuri albe înainte de ...e6.' },
          },
          7: {
            intent: 'defend',
            why: { en: 'Now lock down the center safely with ...e6, preparing ...c5 to attack d4.', ro: 'Acum consolidează centrul cu ...e6, pregătind ruptura ...c5 asupra pionului d4.' },
            hint: { en: 'Support the d5 pawn and open a path for your dark-squared bishop.', ro: 'Susține pionul d5 și deschide diagonala nebunului negru.' },
          },
          9: {
            intent: 'center',
            why: { en: 'Strike the base of White’s pawn chain! Attacking d4 puts immediate pressure on e5.', ro: 'Atacă baza lanțului de pioni al Albului! Presiunea pe d4 slăbește indirect și pionul e5.' },
            hint: { en: 'Challenge White’s d4 pawn from the c-file.', ro: 'Atacă pionul d4 al Albului cu pionul c.' },
          },
        },
      },
      {
        id: 'ck-exchange',
        name: { en: 'Exchange Deviation (3.exd5)', ro: 'Devierea Schimbului (3.exd5)' },
        triggerPly: 4,
        triggerSan: 'exd5',
        moves: ['e4', 'c6', 'd4', 'd5', 'exd5', 'cxd5', 'Bd3', 'Nc6', 'c3', 'Nf6'],
        whyChanged: {
          en: 'White captured 3.exd5 instead of defending e4 with 3.Nc3. The tension is gone — you must recapture cleanly on d5 to maintain central control and open the c-file for your pieces.',
          ro: 'Albul a capturat 3.exd5 în loc să apere e4 cu 3.Nc3. Tensiunea centrală a dispărut — trebuie să recapturăm curat pe d5 pentru a controla centrul și a deschide coloana c.',
        },
        planSummary: {
          en: 'Recapture 3...cxd5, develop knights to c6 and f6, then target the semi-open c-file and fight the Carlsbad structure.',
          ro: 'Recapturează 3...cxd5, dezvoltă caii la c6 și f6, apoi pregătește joc activ pe coloana c.',
        },
        followUpNotes: {
          5: {
            intent: 'capture',
            why: { en: 'Recapture with the pawn to keep a strong central pawn on d5 and free c6 for your knight.', ro: 'Recapturează cu pionul pentru a păstra centrul d5 și a elibera câmpul c6 pentru cal.' },
            hint: { en: 'Recapture White’s pawn on d5.', ro: 'Recapturează pionul Albului pe d5.' },
          },
          7: {
            intent: 'develop',
            why: { en: 'Put pressure straight on White’s d4 pawn before White builds a comfortable setup.', ro: 'Pune imediat presiune pe pionul d4 al Albului.' },
            hint: { en: 'Develop the queenside knight toward the center.', ro: 'Dezvoltă calul damei spre centru.' },
          },
        },
      },
      {
        id: 'ck-fantasy',
        name: { en: 'Fantasy Deviation (3.f3)', ro: 'Devierea Fantasy (3.f3)' },
        triggerPly: 4,
        triggerSan: 'f3',
        moves: ['e4', 'c6', 'd4', 'd5', 'f3', 'dxe4', 'fxe4', 'e5', 'Nf3', 'Bg4'],
        whyChanged: {
          en: 'White played the aggressive 3.f3 Fantasy Variation instead of 3.Nc3. This weakens White’s king diagonal (e1-h4), so the Classical ...Bf5 setup no longer works best — strike immediately in the center!',
          ro: 'Albul a jucat agresiv 3.f3 (Varianta Fantasy) în loc de 3.Nc3. Aceasta slăbește diagonala regelui (e1-h4), așa că planul clasic ...Bf5 nu mai e optim — lovește imediat centrul!',
        },
        planSummary: {
          en: 'Take 3...dxe4 and punish White’s weakened king with the energetic central counterstrike 4...e5!',
          ro: 'Capturează 3...dxe4 și pedepsește slăbirea regelui prin contraatacul central energic 4...e5!',
        },
        followUpNotes: {
          5: {
            intent: 'capture',
            why: { en: 'Force White to expose the f-file and king diagonal by capturing e4.', ro: 'Forțează Albul să deschidă diagonala regelui capturând pe e4.' },
            hint: { en: 'Capture on e4 to test White’s weakened kingside.', ro: 'Capturează pe e4 pentru a testa flancul regelui slăbit.' },
          },
          7: {
            intent: 'attack',
            why: { en: 'Key tactical counterblow! Threatens ...Qh4+ if White plays passively (like 5.dxe5?? Qh4+).', ro: 'Contraatac tactic cheie! Amenință ...Qh4+ dacă Albul joacă neglijent (ex: 5.dxe5?? Qh4+).' },
            hint: { en: 'Strike the center with your e-pawn to exploit White’s open king diagonal.', ro: 'Lovește centrul cu pionul e pentru a exploata diagonala slabă a regelui Alb.' },
          },
        },
      },
      {
        id: 'ck-two-knights',
        name: { en: 'Two Knights Surprise (2.Nf3)', ro: 'Surpriza Doi Cai (2.Nf3)' },
        triggerPly: 2,
        triggerSan: 'Nf3',
        moves: ['e4', 'c6', 'Nf3', 'd5', 'Nc3', 'Bg4', 'h3', 'Bxf3', 'Qxf3', 'e6'],
        whyChanged: {
          en: 'White skipped 2.d4 and developed 2.Nf3 immediately. You still strike with 2...d5, and against 3.Nc3 you can pin the knight with 3...Bg4 instead of exchanging right away.',
          ro: 'Albul a sărit peste 2.d4 și a jucat 2.Nf3. Rămâi activ cu 2...d5, iar contra 3.Nc3 poți lega calul cu 3...Bg4.',
        },
        planSummary: {
          en: 'Play 2...d5, pin with 3...Bg4, and trade bishop for knight when attacked by h3 to build an impregnable dark-square structure.',
          ro: 'Joacă 2...d5, leagă calul cu 3...Bg4 și consolidează solid pe câmpuri negre cu ...e6.',
        },
      },
    ],
  },
  {
    id: 'italian-master',
    eco: 'C50',
    category: 'opening',
    defaultSide: 'w',
    difficulty: 'beginner',
    name: { en: 'Italian Game', ro: 'Partida Italiană' },
    tagline: {
      en: 'Rapid development, pressure on f7, and central storm preparation.',
      ro: 'Dezvoltare rapidă, presiune pe f7 și pregătirea centrului.',
    },
    description: {
      en: 'Learn the core principles of active opening play: claim the center, bring knights and bishops toward key squares, and castle early while adapting if Black plays Petrov or Philidor.',
      ro: 'Învață principiile esențiale ale deschiderii: ocupă centrul, dezvoltă caii și nebunii activ și fă rocada devreme, adaptându-te dacă Negrul joacă Petrov sau Philidor.',
    },
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O'],
    steps: {
      0: {
        san: 'e4',
        intent: 'center',
        title: { en: 'Claim the center', ro: 'Ocupă centrul' },
        why: { en: 'Controls d5 and opens lines for both your queen and light-squared bishop.', ro: 'Controlează d5 și deschide diagonalele pentru damă și nebun.' },
        hint: { en: 'Push the king’s pawn two squares.', ro: 'Avansează pionul din fața regelui două câmpuri.' },
      },
      2: {
        san: 'Nf3',
        intent: 'attack',
        plannedSquare: 'f3',
        title: { en: 'Develop with tempo', ro: 'Dezvoltă cu tempo' },
        why: { en: 'Brings the knight to its best square while immediately attacking Black’s e5 pawn.', ro: 'Aduce calul pe cel mai bun câmp și atacă imediat pionul e5.' },
        hint: { en: 'Develop your kingside knight attacking e5.', ro: 'Dezvoltă calul de pe flancul regelui atacând e5.' },
      },
      4: {
        san: 'Bc4',
        intent: 'attack',
        plannedSquare: 'c4',
        title: { en: 'Target f7', ro: 'Vizează punctul f7' },
        why: { en: 'Develops the bishop actively eyeing the weakest square near Black’s king (f7), defended only by the king.', ro: 'Dezvoltă nebunul vizând cel mai slab punct de lângă regele Negru (f7), apărat doar de rege.' },
        hint: { en: 'Place your light-squared bishop on the a2-g8 diagonal pointing at f7.', ro: 'Așază nebunul alb pe diagonala a2-g8 spre f7.' },
      },
      6: {
        san: 'c3',
        intent: 'center',
        title: { en: 'Prepare d4 center', ro: 'Pregătește d4' },
        why: { en: 'Prepares to support a classical pawn push d4 and gives the c4 bishop a retreat route if attacked.', ro: 'Pregătește înaintarea centrală d4 și îi asigură nebunului o retragere sigură.' },
        hint: { en: 'Support the d4 square with a pawn.', ro: 'Susține câmpul d4 cu un pion.' },
      },
      8: {
        san: 'd3',
        intent: 'defend',
        title: { en: 'Solid Giuoco Pianissimo', ro: 'Soliditate în Giuoco Pianissimo' },
        why: { en: 'Defends e4 cleanly and opens the dark-squared bishop while avoiding sharp tactical counterplay.', ro: 'Apără e4 sigur și deschide nebunul de câmpuri negre evitând contraatacuri premature.' },
        hint: { en: 'Reinforce e4 and open a diagonal for the c1 bishop.', ro: 'Întărește e4 și deschide diagonala nebunului c1.' },
      },
      10: {
        san: 'O-O',
        intent: 'castle',
        title: { en: 'Secure your king', ro: 'Asigură siguranța regelui' },
        why: { en: 'Completes opening safety goals: your king leaves the center and your rook activates toward e1.', ro: 'Finalizează siguranța regelui și conectează turnul spre coloana e.' },
        hint: { en: 'Castle kingside.', ro: 'Efectuează rocada mică.' },
      },
    },
    deviations: [
      {
        id: 'italian-two-knights',
        name: { en: 'Two Knights Defense (3...Nf6)', ro: 'Apărarea Doi Cai (3...Nf6)' },
        triggerPly: 5,
        triggerSan: 'Nf6',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd3', 'Bc5', 'c3'],
        whyChanged: {
          en: 'Black developed 3...Nf6 attacking e4 instead of mirroring with 3...Bc5. Your planned c3 leaves e4 hanging — defend e4 with d3 (or attack aggressively with Ng5!).',
          ro: 'Negrul a jucat 3...Nf6 atacând pionul e4 în loc de 3...Bc5. Mutarea c3 ar lăsa e4 descoperit — apără-l cu d3 (sau atacă cu Ng5!).',
        },
        planSummary: {
          en: 'Protect e4 immediately with 4.d3 (solid) or test Black with 4.Ng5 attacking f7.',
          ro: 'Protejează e4 imediat cu 4.d3 (solid) sau testează Negrul cu 4.Ng5 atacând f7.',
        },
      },
      {
        id: 'italian-petrov',
        name: { en: 'Petrov Surprise (2...Nf6)', ro: 'Surpriza Petrov (2...Nf6)' },
        triggerPly: 3,
        triggerSan: 'Nf6',
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4', 'd4'],
        whyChanged: {
          en: 'Instead of defending e5 with 2...Nc6, Black counterattacked e4 with 2...Nf6! Grab e5 right away — never play 3.Bc4 blindly before respecting the counterattack.',
          ro: 'În loc să apere e5 cu 2...Nc6, Negrul contraatacă e4 cu 2...Nf6! Capturează pe e5 și reacționează activ.',
        },
        planSummary: {
          en: 'Capture 3.Nxe5, drop back 4.Nf3 after 3...d6, then fight for central space with 5.d4.',
          ro: 'Ia 3.Nxe5, retrage-te cu 4.Nf3 după 3...d6, apoi revendică centrul cu 5.d4.',
        },
      },
    ],
  },
  {
    id: 'queens-gambit-master',
    eco: 'D06',
    category: 'gambit',
    defaultSide: 'w',
    difficulty: 'beginner',
    name: { en: "Queen's Gambit", ro: 'Gambitul Damei' },
    tagline: {
      en: 'Classic positional gambit: dominate the center whether Black accepts or declines.',
      ro: 'Gambit pozițional clasic: domină centrul indiferent dacă Negrul acceptă sau refuză.',
    },
    description: {
      en: 'Not a risky sacrifice at all — White offers the c4 wing pawn to deflect Black’s central d5 pawn. Learn why Black cannot cling to the extra pawn and how to fight both QGA and QGD.',
      ro: 'Nu este un sacrificiu riscant — Albul oferă pionul c4 pentru a devia pionul central d5. Învață de ce Negrul nu poate păstra pionul și cum să joci contra QGA și QGD.',
    },
    moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3'],
    steps: {
      0: {
        san: 'd4',
        intent: 'center',
        title: { en: 'Stake out the center', ro: 'Controlează centrul cu d4' },
        why: { en: 'Opens the c1 bishop and defends e5 and c5 while establishing a protected central base.', ro: 'Deschide nebunul c1 și construiește o bază centrală solidă apărată de damă.' },
        hint: { en: 'Advance the queen’s pawn two squares.', ro: 'Avansează pionul damei două câmpuri.' },
      },
      2: {
        san: 'c4',
        intent: 'sacrifice',
        title: { en: 'Offer the Queen’s Gambit', ro: 'Oferă Gambitul Damei' },
        why: { en: 'Offers the c4 pawn to deflect Black’s d5 pawn. If Black accepts (2...dxc4), White takes full central control with e4/e3 and recovers c4 easily.', ro: 'Oferă pionul c4 pentru a devia pionul central d5. Dacă Negrul acceptă, Albul preia centrul și recuperează rapid pionul.' },
        hint: { en: 'Challenge Black’s d5 pawn from the c-file.', ro: 'Atacă pionul d5 cu pionul c.' },
      },
      4: {
        san: 'Nc3',
        intent: 'develop',
        plannedSquare: 'c3',
        title: { en: 'Increase pressure on d5', ro: 'Mărește presiunea pe d5' },
        why: { en: 'Develops toward the center and threatens cxd5 followed by winning control of e4.', ro: 'Dezvoltă calul spre centru și crește presiunea asupra câmpului d5.' },
        hint: { en: 'Bring the queenside knight out to attack d5.', ro: 'Scoate calul damei pentru a presa d5.' },
      },
      6: {
        san: 'Bg5',
        intent: 'attack',
        plannedSquare: 'g5',
        title: { en: 'Pin the defender of d5', ro: 'Leagă apărătorul câmpului d5' },
        why: { en: 'Pins Black’s f6 knight to the queen, indirectly weakening Black’s hold on d5.', ro: 'Leagă calul f6 de damă, slăbind indirect apărarea punctului d5.' },
        hint: { en: 'Pin Black’s kingside knight against the queen.', ro: 'Leagă calul de pe flancul regelui cu nebunul.' },
      },
      8: {
        san: 'e3',
        intent: 'defend',
        title: { en: 'Unleash the f1 bishop', ro: 'Eliberează nebunul de pe f1' },
        why: { en: 'Protects d4 and opens the path for the light-squared bishop to develop to d3 or e2 and recapture on c4 if needed.', ro: 'Protejează d4 și pregătește dezvoltarea nebunului f1.' },
        hint: { en: 'Open your light-squared bishop with a small pawn push.', ro: 'Deschide nebunul alb mutând pionul e.' },
      },
    },
    deviations: [
      {
        id: 'qg-accepted',
        name: { en: 'Queen’s Gambit Accepted (2...dxc4)', ro: 'Gambitul Damei Acceptat (2...dxc4)' },
        triggerPly: 3,
        triggerSan: 'dxc4',
        moves: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6', 'e3', 'e6', 'Bxc4'],
        whyChanged: {
          en: 'Black accepted the pawn with 2...dxc4! Stop pushing Nc3-Bg5 for now — instead develop Nf3 (preventing ...e5), play e3 attacking c4, and recapture with the bishop.',
          ro: 'Negrul a acceptat pionul cu 2...dxc4! Planul se schimbă: joacă Nf3 (împiedicând ...e5), apoi e3 și recuperează pionul cu nebunul.',
        },
        planSummary: {
          en: 'Control e5 with 3.Nf3, prepare 4.e3, and develop with tempo via 5.Bxc4.',
          ro: 'Controlează e5 cu 3.Nf3, pregătește 4.e3 și recuperează dezvoltând cu tempo: 5.Bxc4.',
        },
      },
      {
        id: 'qg-albin',
        name: { en: 'Albin Countergambit (2...e5)', ro: 'Contragambitul Albin (2...e5)' },
        triggerPly: 3,
        triggerSan: 'e5',
        moves: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'Nf3', 'Nc6', 'g3'],
        whyChanged: {
          en: 'Black countered aggressively with 2...e5 instead of defending d5! Accept the pawn on e5 and undermine Black’s overextended d4 pawn carefully.',
          ro: 'Negrul contraatacă agresiv cu 2...e5! Ia pionul din e5 și subminează cu atenție pionul avansat din d4.',
        },
        planSummary: {
          en: 'Capture 3.dxe5, develop 4.Nf3, and avoid the Lasker trap (...Bb4+ and ...dxe3!).',
          ro: 'Capturează 3.dxe5, dezvoltă 4.Nf3 și evită capcana Lasker (...Bb4+ și ...dxe3!).',
        },
      },
    ],
    gambitGuide: {
      keySacrifice: {
        san: 'c4',
        square: 'c4',
        materialNote: { en: 'Temporary pawn offer (recovered quickly)', ro: 'Ofertă temporară de pion (recuperat rapid)' },
        explanation: {
          en: 'White offers the c4 wing pawn to tempt Black’s central d5 pawn away from the center.',
          ro: 'Albul oferă pionul lateral c4 pentru a devia pionul central d5 al Negrului.',
        },
      },
      specialMove: {
        san: 'e3',
        explanation: {
          en: 'After 2...dxc4, White smoothly attacks c4 with e3/Bxc4 while building an uncontested center.',
          ro: 'După 2...dxc4, Albul atacă curat pionul c4 cu e3 și Bxc4 dominând centrul.',
        },
      },
      whyItWorks: {
        en: 'Trying to cling to c4 with ...b5? runs straight into a4! and Qf3! hitting the exposed a8 rook.',
        ro: 'Încercarea de a păstra pionul cu ...b5? este pedepsită de a4! și Qf3! vizând turnul din a8.',
      },
      accepted: {
        moves: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'b5', 'a4', 'c6', 'axb5', 'cxb5', 'e3'],
        explanation: {
          en: 'If Black greedily tries to guard c4 with ...b5?, White undermines it via a4! (and after ...a6? 5.axb5 wins the rook because the a-pawn is pinned to a8!).',
          ro: 'Dacă Negrul încearcă lacom să apere c4 cu ...b5?, Albul rupe structura cu a4! (după ...a6? turnul din a8 cade prin legare).',
        },
      },
      declined: {
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O'],
        explanation: {
          en: 'Black keeps the d5 stronghold with ...e6 (solid, though the c8 bishop temporarily stays locked inside).',
          ro: 'Negrul menține centrul d5 cu ...e6 (solid, dar nebunul c8 rămâne temporar închis).',
        },
      },
      commonTraps: {
        en: [
          'If Black plays 2...dxc4 3.e3 b5? 4.a4 c6? 5.axb5 cxb5 6.Qf3! wins a full rook or minor piece.',
          'Elephant Trap in QGD: watch out for ...Nxd5?? ideas after Nxd5 Qxd5 if you miscalculate pins.',
        ],
        ro: [
          'După 2...dxc4 3.e3 b5? 4.a4 c6? 5.axb5 cxb5 6.Qf3! câștigă o piesă sau turnul din a8.',
          'Capcana Elefantului în QGD: fii atent la legările de pe diagonala f1-a6 când joci cxd5.',
        ],
      },
      honestNote: {
        en: 'Objectively rock-solid (~+0.3 to +0.5). You still must navigate accurate middlegame plans; it never guarantees an automatic win.',
        ro: 'Obiectiv extrem de solid (~+0.3 până la +0.5). Necesită în continuare joc atent în jocul de mijloc.',
      },
    },
  },
  {
    id: 'kings-gambit-master',
    eco: 'C30',
    category: 'gambit',
    defaultSide: 'w',
    difficulty: 'intermediate',
    name: { en: "King's Gambit", ro: 'Gambitul Regelui' },
    tagline: {
      en: 'Romantic pawn sacrifice opening the f-file for immediate kingside initiative.',
      ro: 'Sacrificiu romantic de pion ce deschide coloana f pentru atac rapid.',
    },
    description: {
      en: 'White immediately attacks Black’s e5 center with f4. Learn the key kingside attacking principles, the Muzio tactical motif, and how to adapt against the Falkbeer Countergambit.',
      ro: 'Albul atacă imediat centrul e5 cu pionul f4. Învață principiile de atac, motivul tactic Muzio și cum să te adaptezi contra Contragambitului Falkbeer.',
    },
    moves: ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'd5', 'exd5', 'Nf6', 'Bc4'],
    steps: {
      0: {
        san: 'e4',
        intent: 'center',
        title: { en: 'Open the board', ro: 'Deschide jocul' },
        why: { en: 'Stakes central space and prepares the aggressive f4 strike.', ro: 'Ocupă centrul și pregătește lovitura agresivă f4.' },
        hint: { en: 'Start with the king’s pawn.', ro: 'Începe cu pionul e.' },
      },
      2: {
        san: 'f4',
        intent: 'sacrifice',
        title: { en: 'Deflect the e5 pawn', ro: 'Deviează pionul e5' },
        why: { en: 'Offers the f4 pawn to remove Black’s central pawn, opening the f-file for your rook after castling.', ro: 'Oferă pionul f4 pentru a elimina pionul central Negru și a deschide coloana f pentru turn.' },
        hint: { en: 'Push the f-pawn two squares to challenge e5.', ro: 'Avansează pionul f două câmpuri pentru a ataca e5.' },
      },
      4: {
        san: 'Nf3',
        intent: 'defend',
        plannedSquare: 'f3',
        title: { en: 'Stop ...Qh4+', ro: 'Oprește șahul ...Qh4+' },
        why: { en: 'Essential safety move! Because f2 is empty, Black threatens ...Qh4+. Nf3 blocks the check while developing rapidly.', ro: 'Mutare vitală de siguranță! Cu f2 gol, Negrul amenință ...Qh4+. Nf3 oprește șahul și dezvoltă calul.' },
        hint: { en: 'Develop your kingside knight to block the h4-e1 diagonal.', ro: 'Dezvoltă calul de pe flancul regelui pentru a bloca ...Qh4+.' },
      },
      6: {
        san: 'exd5',
        intent: 'capture',
        title: { en: 'Accept the central trade', ro: 'Acceptă schimbul central' },
        why: { en: 'Against Black’s modern 3...d5 counter, capture cleanly to open central files while your development stays strong.', ro: 'Contra replicii moderne 3...d5, capturează curat pentru a păstra coloane deschise.' },
        hint: { en: 'Capture Black’s d5 pawn with your e-pawn.', ro: 'Capturează pionul d5 cu pionul e.' },
      },
      8: {
        san: 'Bc4',
        intent: 'attack',
        plannedSquare: 'c4',
        title: { en: 'Pressure d5 & f7', ro: 'Presiune pe d5 și f7' },
        why: { en: 'Develops actively toward f7 and prepares kingside castling to activate the rook on the open f-file.', ro: 'Dezvoltă nebunul activ spre f7 și pregătește rocada scurtă.' },
        hint: { en: 'Develop the light-squared bishop pointing at f7.', ro: 'Dezvoltă nebunul alb spre f7.' },
      },
    },
    deviations: [
      {
        id: 'kg-falkbeer',
        name: { en: 'Falkbeer Countergambit (2...d5)', ro: 'Contragambitul Falkbeer (2...d5)' },
        triggerPly: 3,
        triggerSan: 'd5',
        moves: ['e4', 'e5', 'f4', 'd5', 'exd5', 'e4', 'd3', 'Nf6', 'dxe4'],
        whyChanged: {
          en: 'Black declined the gambit and struck straight back with 2...d5! Never grab 3.fxe5?? (allows 3...Qh4+ crushing your king). Capture 3.exd5 and undermine e4 with d3.',
          ro: 'Negrul a refuzat gambitul și contraatacă cu 2...d5! Nu lua 3.fxe5?? (permite 3...Qh4+!). Ia 3.exd5 și atacă pionul e4 cu d3.',
        },
        planSummary: {
          en: 'Play 3.exd5 and after 3...e4 challenge the intruder immediately with 4.d3!',
          ro: 'Joacă 3.exd5 și după 3...e4 atacă imediat pionul intrus cu 4.d3!',
        },
      },
    ],
    gambitGuide: {
      keySacrifice: {
        san: 'f4',
        square: 'f4',
        materialNote: { en: '1 pawn sacrifice for f-file + center', ro: 'Sacrificiu de 1 pion pentru coloana f și centru' },
        explanation: {
          en: 'White gives up the f4 pawn to eliminate e5 and clear the f-file for attacking pieces.',
          ro: 'Albul renunță la pionul f4 pentru a elimina e5 și a deschide coloana f.',
        },
      },
      specialMove: {
        san: 'Nf3',
        explanation: {
          en: 'Simultaneously develops a piece and stops the dangerous ...Qh4+ check along the weakened e1-h4 diagonal.',
          ro: 'Dezvoltă calul și oprește în același timp periculosul șah ...Qh4+.',
        },
      },
      whyItWorks: {
        en: 'Black’s king safety can collapse rapidly if Black chases material with ...g5-g4 instead of developing.',
        ro: 'Siguranța regelui Negru se prăbușește rapid dacă acesta aleargă după material (...g5-g4) în loc să dezvolte.',
      },
      accepted: {
        moves: ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'g5', 'Bc4', 'g4', 'O-O'],
        explanation: {
          en: 'If Black greedily hunts your knight with 3...g5 4.Bc4 g4?, White can unleash the Muzio Gambit (5.O-O gxf3 6.Qxf3) with huge attacking compensation!',
          ro: 'Dacă Negrul atacă lacom calul cu ...g5-g4?, Albul poate declanșa Gambitul Muzio (5.O-O gxf3 6.Qxf3) cu inițiativă uriașă!',
        },
      },
      declined: {
        moves: ['e4', 'e5', 'f4', 'Bc5', 'Nf3', 'd6', 'c3'],
        explanation: {
          en: 'Against 2...Bc5 (Classical Declined), Black prevents White from castling easily; White fights centrally with Nf3 and c3-d4.',
          ro: 'Contra 2...Bc5 (Refuzat), Negrul controlează diagonala g1-a7; Albul pregătește centrul cu Nf3, c3 și d4.',
        },
      },
      commonTraps: {
        en: [
          'Never take 2...d5 3.fxe5?? — after 3...Qh4+ 4.g3 Qxe4+ White loses the h1 rook!',
          'Avoid moving the f-pawn carelessly when Black’s queen can access h4 without Nf3 defending.',
        ],
        ro: [
          'Nu captura niciodată 2...d5 3.fxe5?? — după 3...Qh4+ 4.g3 Qxe4+ pierzi turnul din h1!',
          'Nu omite mutarea de siguranță Nf3 înainte ca dama Neagră să intre pe h4.',
        ],
      },
      honestNote: {
        en: 'Double-edged and exciting! Stockfish considers modern defenses like 3...d5 roughly equal or slightly better for Black (~-0.1 to -0.4), so play accurately.',
        ro: 'O deschidere dinamică cu două tăișuri! Stockfish evaluează apărările moderne (ex: 3...d5) drept aproximativ egale (~-0.1 până la -0.4).',
      },
    },
  },
  {
    id: 'evans-gambit-master',
    eco: 'C51',
    category: 'gambit',
    defaultSide: 'w',
    difficulty: 'intermediate',
    name: { en: 'Evans Gambit', ro: 'Gambitul Evans' },
    tagline: {
      en: 'Deflect the c5 bishop with b4! and seize an unstoppable central storm.',
      ro: 'Deviează nebunul din c5 cu b4! și declanșează furtuna centrală.',
    },
    description: {
      en: 'One of the sharpest, most practical gambits in the Italian Game. White sacrifices the b4 pawn to win huge tempos for c3 and d4.',
      ro: 'Unul dintre cele mai ascuțite și practice gambituri din Italiană. Albul sacrifică pionul b4 pentru a câștiga tempo-uri uriașe pentru c3 și d4.',
    },
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Ba5', 'd4'],
    steps: {
      6: {
        san: 'b4',
        intent: 'sacrifice',
        title: { en: 'Unleash the Evans Gambit!', ro: 'Lansează Gambitul Evans!' },
        why: { en: 'Sacrifices the b4 wing pawn to pull Black’s bishop off its prime spot and gain tempos for c3 and d4.', ro: 'Sacrifică pionul lateral b4 pentru a scoate nebunul Negru de pe câmpul optim și a câștiga tempo cu c3 și d4.' },
        hint: { en: 'Attack Black’s c5 bishop with a wing pawn.', ro: 'Atacă nebunul din c5 cu un pion de pe flancul damei.' },
      },
      8: {
        san: 'c3',
        intent: 'attack',
        title: { en: 'Gain tempo on the bishop', ro: 'Câștigă tempo asupra nebunului' },
        why: { en: 'Attacks the bishop a second time while preparing the crushing d4 center push!', ro: 'Atacă nebunul a doua oară pregătind simultan ruptura centrală d4!' },
        hint: { en: 'Kick the b4 bishop with your c-pawn.', ro: 'Alungă nebunul de pe b4 cu pionul c.' },
      },
      10: {
        san: 'd4',
        intent: 'center',
        title: { en: 'Storm the center', ro: 'Atacă centrul în forță' },
        why: { en: 'Opens the e-file and c1 bishop against Black’s uncastled king.', ro: 'Deschide coloana e și nebunul c1 spre regele Negru rămas în centru.' },
        hint: { en: 'Strike Black’s center with the d-pawn.', ro: 'Lovește centrul cu pionul d.' },
      },
    },
    deviations: [
      {
        id: 'evans-declined',
        name: { en: 'Declined (4...Bb6)', ro: 'Refuzat (4...Bb6)' },
        triggerPly: 7,
        triggerSan: 'Bb6',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bb6', 'a4', 'a6', 'Nc3'],
        whyChanged: {
          en: 'Black refused your b4 pawn and retreated 4...Bb6! Now c3 doesn’t come with tempo — shift to gaining queenside space with 5.a4 threatening a5 to trap the bishop!',
          ro: 'Negrul a refuzat pionul și s-a retras cu 4...Bb6! Acum c3 nu mai are tempo — câștigă spațiu cu 5.a4 amenințând a5 asupra nebunului!',
        },
        planSummary: {
          en: 'Expand on the queenside with 5.a4 (threatening a5!) and enjoy free space with zero material deficit.',
          ro: 'Avansează cu 5.a4 (amenințând a5!) și bucură-te de spațiu gratuit fără minus de material.',
        },
      },
    ],
    gambitGuide: {
      keySacrifice: {
        san: 'b4',
        square: 'b4',
        materialNote: { en: '1 wing pawn for 2+ rapid tempos', ro: '1 pion lateral pentru 2+ tempo-uri rapide' },
        explanation: {
          en: 'White sacrifices b4 to force Black’s bishop to spend moves retreating while White builds a dream pawn center.',
          ro: 'Albul sacrifică b4 forțând nebunul Negru să piardă timp în timp ce Albul construiește centrul perfect.',
        },
      },
      specialMove: {
        san: 'd4',
        explanation: {
          en: 'The follow-up d4 rips open the board while Black’s king is still stuck on e8.',
          ro: 'Urmarea d4 deschide centrul cât timp regele Negru încă este blocat pe e8.',
        },
      },
      whyItWorks: {
        en: 'Rapid tempos create real threats on f7 (with Qb3!) and along the central files before Black can castle.',
        ro: 'Tempo-urile câștigate creează amenințări reale asupra lui f7 (cu Qb3!) înainte ca Negrul să facă rocada.',
      },
      accepted: {
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Ba5', 'd4', 'exd4', 'O-O'],
        explanation: {
          en: 'After 4...Bxb4 5.c3 Ba5 6.d4, White castles swiftly and brings overwhelming pressure down the e-file and a3-f8 diagonal.',
          ro: 'După 4...Bxb4 5.c3 Ba5 6.d4, Albul face rocada și exercită presiune uriașă pe coloana e.',
        },
      },
      declined: {
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bb6', 'a4', 'a6', 'a5', 'Ba7'],
        explanation: {
          en: 'If Black retreats 4...Bb6, White gains free queenside space with a4-a5 while staying materially equal.',
          ro: 'Dacă Negrul refuză cu 4...Bb6, Albul câștigă spațiu gratuit pe flancul damei cu a4-a5.',
        },
      },
      commonTraps: {
        en: [
          'If Black plays 4...Nxb4?, White plays 5.c3 Nc6 6.d4 and gets the exact same dream center without losing a tempo.',
          'After 4...Bxb4 5.c3 Bd6?, Black traps the d7 pawn and cramps their entire queenside.',
        ],
        ro: [
          'Dacă Negrul ia cu calul 4...Nxb4?, Albul joacă 5.c3 și preia centrul ideal.',
          'După 4...Bxb4 5.c3 Bd6?, Negrul își blochează pionul d7 și propria dezvoltare.',
        ],
      },
      honestNote: {
        en: 'Strong practical weapon (~+0.2 to +0.5). Black can survive with sharp defense like 5...Ba5 and ...d6, so calculate tactics carefully.',
        ro: 'Armă practică puternică (~+0.2 până la +0.5). Negrul poate rezista cu apărare exactă, deci calculează atent.',
      },
    },
  },
  {
    id: 'danish-gambit-master',
    eco: 'C21',
    category: 'gambit',
    defaultSide: 'w',
    difficulty: 'beginner',
    name: { en: 'Danish Gambit', ro: 'Gambitul Danez' },
    tagline: {
      en: 'Sacrifice two wing pawns to point BOTH bishops straight at Black’s king.',
      ro: 'Sacrifică doi pioni pentru a îndrepta ambii nebuni spre regele Negru.',
    },
    description: {
      en: 'An exhilarating open gambit for aggressive players. You’ll also learn the honest Schlechter defense refutation so you know how Black can return the pawns safely.',
      ro: 'Un gambit deschis electrizant pentru jucătorii agresivi. Vei învăța și apărarea corectă Schlechter prin care Negrul poate returna pionii.',
    },
    moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2'],
    steps: {
      2: {
        san: 'd4',
        intent: 'center',
        title: { en: 'Crack the center open', ro: 'Deschide centrul imediat' },
        why: { en: 'Invites Black to capture and spend time moving pawns while your pieces swarm out.', ro: 'Invită Negrul să consume tempo-uri luând pioni în timp ce piesele tale ies rapid.' },
        hint: { en: 'Challenge e5 immediately with the d-pawn.', ro: 'Atacă e5 imediat cu pionul d.' },
      },
      4: {
        san: 'c3',
        intent: 'sacrifice',
        title: { en: 'First pawn sacrifice', ro: 'Primul sacrificiu de pion' },
        why: { en: 'Offers the c3 pawn to accelerate piece development (Nxc3 or Bc4).', ro: 'Oferă pionul c3 pentru a accelera dezvoltarea rapidă.' },
        hint: { en: 'Offer your c-pawn to Black’s d4 pawn.', ro: 'Oferă pionul c pionului d4.' },
      },
      6: {
        san: 'Bc4',
        intent: 'sacrifice',
        plannedSquare: 'c4',
        title: { en: 'Second pawn offer!', ro: 'Al doilea sacrificiu!' },
        why: { en: 'Develops toward f7 while leaving b2 unprotected — if Black grabs it, BOTH White bishops become monsters aimed at the kingside!', ro: 'Vizează f7 lăsând b2 liber — dacă Negrul îl ia, ambii nebuni devin letali!' },
        hint: { en: 'Develop your light-squared bishop pointing at f7.', ro: 'Dezvoltă nebunul alb spre f7.' },
      },
      8: {
        san: 'Bxb2',
        intent: 'capture',
        title: { en: 'Unleash the twin bishops', ro: 'Dezlănțuie ambii nebuni' },
        why: { en: 'White is down two pawns, but both bishops slice straight at g7 and f7! Avoid trading queens.', ro: 'Albul are doi pioni în minus, dar ambii nebuni taie tabla spre g7 și f7!' },
        hint: { en: 'Recapture on b2 with the dark-squared bishop.', ro: 'Recapturează pe b2 cu nebunul negru.' },
      },
    },
    deviations: [
      {
        id: 'danish-schlechter',
        name: { en: 'Schlechter Defense (5...d5!)', ro: 'Apărarea Schlechter (5...d5!)' },
        triggerPly: 9,
        triggerSan: 'd5',
        moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'd5', 'Bxd5', 'Nf6'],
        whyChanged: {
          en: 'Strong defensive idea! Black returns a pawn immediately with 5...d5 to blunt your bishop diagonal and neutralize the attack.',
          ro: 'Idee defensivă excelentă! Negrul returnează un pion cu 5...d5 pentru a închide diagonala nebunului.',
        },
        planSummary: {
          en: 'Capture 6.Bxd5 (watch out for 6.exd5 Bb4+!) and prepare rapid piece activity with Bxf7+ tactics if Black slips.',
          ro: 'Capturează 6.Bxd5 (atenție la 6.exd5 Bb4+!) și păstrează inițiativa cu dezvoltare rapidă.',
        },
      },
    ],
    gambitGuide: {
      keySacrifice: {
        san: 'Bc4',
        square: 'b2',
        materialNote: { en: 'Double pawn sacrifice (c3 + b2)', ro: 'Dublu sacrificiu de pioni (c3 + b2)' },
        explanation: {
          en: 'Leaves b2 hanging intentionally so Bxb2 activates the dark-squared bishop targeting g7.',
          ro: 'Lasă b2 descoperit intenționat pentru ca Bxb2 să activeze nebunul negru spre g7.',
        },
      },
      specialMove: {
        san: 'Bxb2',
        explanation: {
          en: 'Twin bishops slice across the a2-g8 and a1-h8 diagonals simultaneously.',
          ro: 'Ambii nebuni domină simultan diagonalele a2-g8 și a1-h8.',
        },
      },
      whyItWorks: {
        en: 'Black lags dangerously in development; careless moves allow Bxf7+! or Qb3/Qd5 double attacks.',
        ro: 'Negrul rămâne mult în urmă cu dezvoltarea; orice pasivă permite Bxf7+! sau atacuri duble.',
      },
      accepted: {
        moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'Nf6', 'Nc3'],
        explanation: {
          en: 'Keep pieces racing into the attack; never trade queens while two pawns down.',
          ro: 'Continuă mobilizarea rapidă a pieselor și evită schimbul damelor cu doi pioni în minus.',
        },
      },
      declined: {
        moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'd5', 'exd5', 'Qxd5', 'cxd4'],
        explanation: {
          en: 'If Black declines with 3...d5!, the game simplifies safely to equality — avoid chasing non-existent sacrifices.',
          ro: 'Dacă Negrul refuză cu 3...d5!, jocul se simplifică echilibrat.',
        },
      },
      commonTraps: {
        en: [
          'If Black plays 5...Bb4+ 6.Nc3 Nf6 7.Nge2, watch out for crushing Bxf7+ motifs if the queen stays overloaded.',
        ],
        ro: [
          'Dacă Negrul joacă neglijent după 5.Bxb2, caută mereu sacrificii Bxf7+ sau Qb3 atacând f7 și b7.',
        ],
      },
      honestNote: {
        en: 'Exciting for learning attack play, but objectively slightly better for Black (~-0.3 to -0.6) against the accurate 5...d5! defense.',
        ro: 'Excelent pentru antrenamentul atacului, dar obiectiv Negrul poate egala sau sta ușor mai bine cu 5...d5! (~-0.3 până la -0.6).',
      },
    },
  },
  {
    id: 'stafford-gambit-master',
    eco: 'C42',
    category: 'gambit',
    defaultSide: 'b',
    difficulty: 'intermediate',
    name: { en: 'Stafford Gambit', ro: 'Gambitul Stafford' },
    tagline: {
      en: 'High-voltage trap gambit — learn both its lethal traps and Stockfish’s refutation.',
      ro: 'Gambit de capcane tactice — învață atât capcanele cât și refutarea reală a motorului.',
    },
    description: {
      en: 'Popularized as a sharp blitz weapon after 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6. Here you get the honest engine truth: dangerous if White drifts, refutable with accurate defense like d3/Nc3.',
      ro: 'Popular în blitz după 1.e4 e5 2.Nf3 Nf6 3.Nxe5 Nc6. Aici primești evaluarea onestă a motorului: letal la greșeli, dar refutabil cu d3 sau Nc3.',
    },
    moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5'],
    steps: {
      3: {
        san: 'Nf6',
        intent: 'attack',
        title: { en: 'Petrov setup', ro: 'Poziția Petrov' },
        why: { en: 'Invites 3.Nxe5 to prepare the surprise Stafford counter-sacrifice.', ro: 'Invită 3.Nxe5 pentru a pregăti surpriza tactică Stafford.' },
        hint: { en: 'Counterattack White’s e4 pawn with your knight.', ro: 'Contraatacă pionul e4 cu calul.' },
      },
      5: {
        san: 'Nc6',
        intent: 'sacrifice',
        title: { en: 'Offer the Stafford Gambit!', ro: 'Oferă Gambitul Stafford!' },
        why: { en: 'Sacrifices a pawn to open the d-file and c8 bishop diagonal instantly after Nxc6 dxc6.', ro: 'Sacrifică un pion pentru a deschide instantaneu coloana d și ambii nebuni.' },
        hint: { en: 'Develop the queenside knight directly attacking e5.', ro: 'Dezvoltă calul damei atacând e5.' },
      },
      7: {
        san: 'dxc6',
        intent: 'capture',
        title: { en: 'Open both attacking lines', ro: 'Deschide liniile de atac' },
        why: { en: 'Frees the queen down the d-file and the light-squared bishop immediately.', ro: 'Eliberează dama pe coloana d și nebunul din c8.' },
        hint: { en: 'Recapture toward the edge to open the d-file.', ro: 'Recapturează cu pionul d pentru a deschide liniile.' },
      },
      9: {
        san: 'Bc5',
        intent: 'attack',
        plannedSquare: 'c5',
        title: { en: 'Aim at f2!', ro: 'Vizează punctul f2!' },
        why: { en: 'Sets up ...Ng4 threats against f2 if White plays routinely (like 6.Be2? or 6.Bg5??).', ro: 'Pregătește ...Ng4 asupra lui f2 dacă Albul joacă mecanic (ex: 6.Be2? sau 6.Bg5??).' },
        hint: { en: 'Point your dark-squared bishop at White’s f2 square.', ro: 'Îndreaptă nebunul spre f2.' },
      },
    },
    deviations: [
      {
        id: 'stafford-e5-trap',
        name: { en: 'Aggressive 5.e5 Surprise', ro: 'Surpriza agresivă 5.e5' },
        triggerPly: 8,
        triggerSan: 'e5',
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'e5', 'Ne4', 'd4', 'Qh4'],
        whyChanged: {
          en: 'White pushed 5.e5 attacking your knight! Don’t retreat passively — jump to e4 putting pressure on f2 and preparing ...Qh4 threats.',
          ro: 'Albul a împins 5.e5! Nu te retrage pasiv — sari cu calul pe e4 pregătind atacuri pe f2 și ...Qh4.',
        },
        planSummary: {
          en: 'Hop into 5...Ne4 and maintain fierce piece activity against f2.',
          ro: 'Sari pe 5...Ne4 și menține presiunea pe f2.',
        },
      },
    ],
    gambitGuide: {
      keySacrifice: {
        san: 'Nc6',
        square: 'e5',
        materialNote: { en: '1 pawn sacrifice for ultra-fast tactics', ro: '1 pion pentru tactici ultra-rapide' },
        explanation: {
          en: 'Black lets White take e5/c6 to activate queen and bishops in a single move.',
          ro: 'Negrul cedează pionul pentru a-și activa dama și ambii nebuni instantaneu.',
        },
      },
      specialMove: {
        san: 'Nxe4',
        explanation: {
          en: 'Classic trap motif: if White plays 5.d3 Bc5 6.Bg5??, Black plays 6...Nxe4! sacrificing the queen for mate (7.Bxd8 Bxf2+ 8.Ke2 Bg4#)!',
          ro: 'Motiv celebru: după 5.d3 Bc5 6.Bg5??, 6...Nxe4! sacrifică dama pentru mat (7.Bxd8 Bxf2+ 8.Ke2 Bg4#)!',
        },
      },
      whyItWorks: {
        en: 'Pure psychology and rapid piece coordination — many opponents fall for ...Nxe4 and ...Bxf2+ pins.',
        ro: 'Funcționează contra adversarilor nepregătiți prin coordonare rapidă spre f2.',
      },
      accepted: {
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Be2'],
        explanation: {
          en: 'If White defends calmly with 5.d3 and 6.Be2/c3 (stopping ...Ng4 and ...Qd4), White keeps an extra solid pawn.',
          ro: 'Dacă Albul joacă calm 5.d3 și 6.Be2/c3, păstrează un pion sănătos în plus.',
        },
      },
      declined: {
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nf3', 'Nxe4', 'd4'],
        explanation: {
          en: 'White can simply decline with 4.Nf3! returning to a comfortable, equal position without giving any traps.',
          ro: 'Albul poate refuza simplu cu 4.Nf3! revenind într-o poziție liniștită și egală.',
        },
      },
      commonTraps: {
        en: [
          'Against 5.d3 Bc5 6.Bg5?? Nxe4! 7.Bxd8 Bxf2+ 8.Ke2 Bg4# is the famous Stafford mate.',
          'Never blindly play ...Nxe4 if White has already defended e4 with Nc3 or c3.',
        ],
        ro: [
          'Contra 5.d3 Bc5 6.Bg5?? Nxe4! 7.Bxd8 Bxf2+ 8.Ke2 Bg4# este matul celebru.',
          'Nu sacrifica orbește pe e4 dacă Albul a jucat deja c3/Nc3 și își apără regele.',
        ],
      },
      honestNote: {
        en: 'HONEST ENGINE NOTE: Stockfish evaluates Stafford as clearly better for White (~+1.5 to +2.0) after accurate defense (5.d3 / 5.Nc3 / 6.c3). Great for learning tactical vision, risky against strong engines or well-prepared opponents.',
        ro: 'NOTĂ ONESTĂ: Stockfish evaluează Stafford drept clar mai bun pentru Alb (~+1.5 până la +2.0) la apărare exactă (5.d3 / 5.Nc3). Excelent pentru viziune tactică, dar riscant contra adversarilor pregătiți.',
      },
    },
  },
  {
    id: 'sicilian-master',
    eco: 'B20',
    category: 'defense',
    defaultSide: 'b',
    difficulty: 'intermediate',
    name: { en: 'Sicilian Defense', ro: 'Apărarea Siciliană' },
    tagline: {
      en: 'Asymmetric fight for the d4 center with dynamic counterplay on the c-file.',
      ro: 'Luptă asimetrică pentru centru cu contrajoc dinamic pe coloana c.',
    },
    description: {
      en: 'Black’s most ambitious answer to 1.e4. Instead of mirroring with ...e5, Black fights for d4 from the flank and pivots rapidly if White chooses the Alapin (2.c3) or Closed Sicilian (2.Nc3).',
      ro: 'Cel mai ambițios răspuns al Negrului la 1.e4. Luptă pentru d4 de pe flancul c și se adaptează rapid contra Alapin (2.c3) sau Sicilianei Închise (2.Nc3).',
    },
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
    steps: {
      1: {
        san: 'c5',
        intent: 'center',
        title: { en: 'Fight asymmetrically for d4', ro: 'Luptă asimetric pentru d4' },
        why: { en: 'Stops White from effortlessly building e4+d4 and secures an imbalanced fight where Black gets the semi-open c-file.', ro: 'Împiedică Albul să construiască ușor centrul e4+d4 și îți asigură contrajoc pe coloana c.' },
        hint: { en: 'Advance the c-pawn two squares to control d4.', ro: 'Avansează pionul c două câmpuri spre d4.' },
      },
      3: {
        san: 'd6',
        intent: 'defend',
        title: { en: 'Control e5', ro: 'Controlează câmpul e5' },
        why: { en: 'Prepares ...Nf6 cleanly without letting White harass the knight immediately with e5.', ro: 'Pregătește dezvoltarea ...Nf6 fără să permită atacul imediat cu e5.' },
        hint: { en: 'Support the e5 square with your d-pawn.', ro: 'Apără câmpul e5 cu pionul d.' },
      },
      5: {
        san: 'cxd4',
        intent: 'capture',
        title: { en: 'Trade a flank pawn for a center pawn', ro: 'Schimbă pion lateral pe pion central' },
        why: { en: 'Core Sicilian positional victory: you end up with TWO central pawns (d and e) against White’s one (e)!', ro: 'Câștig pozițional esențial: rămâi cu doi pioni centrali (d și e) contra unuia (e)!' },
        hint: { en: 'Capture White’s d4 pawn with your c5 pawn.', ro: 'Capturează pionul d4 cu pionul c5.' },
      },
      7: {
        san: 'Nf6',
        intent: 'attack',
        plannedSquare: 'f6',
        title: { en: 'Develop attacking e4', ro: 'Dezvoltă atacând pionul e4' },
        why: { en: 'Forces White to defend e4 (usually 5.Nc3) while completing your kingside knight development.', ro: 'Forțează Albul să apere e4 (de regulă 5.Nc3) dezvoltând activ calul.' },
        hint: { en: 'Develop your kingside knight hitting e4.', ro: 'Dezvoltă calul de pe flancul regelui atacând e4.' },
      },
      9: {
        san: 'a6',
        intent: 'defend',
        title: { en: 'Najdorf prophylactic move', ro: 'Profilaxia Najdorf (a6)' },
        why: { en: 'Denies White’s pieces the critical b5 square (preventing Bb5+/Nb5 tactics) and prepares ...b5 expansion.', ro: 'Blochează câmpul b5 pentru piesele Albului și pregătește expansiunea ...b5.' },
        hint: { en: 'Stop Nb5 and Bb5+ with a queenside pawn push.', ro: 'Oprește Nb5 și Bb5+ cu un pion pe flancul damei.' },
      },
    },
    deviations: [
      {
        id: 'sicilian-alapin',
        name: { en: 'Alapin Anti-Sicilian (2.c3)', ro: 'Anti-Siciliana Alapin (2.c3)' },
        triggerPly: 2,
        triggerSan: 'c3',
        moves: ['e4', 'c5', 'c3', 'd5', 'exd5', 'Qxd5', 'd4', 'Nf6'],
        whyChanged: {
          en: 'White skipped 2.Nf3 to prepare a giant d4 center with 2.c3! Don’t play passive ...d6 — strike immediately with 2...d5!',
          ro: 'Albul a evitat Open Sicilian jucând 2.c3! Nu juca pasiv ...d6 — contraatacă imediat centrul cu 2...d5!',
        },
        planSummary: {
          en: 'Play 2...d5! contesting the center before White can establish e4+d4.',
          ro: 'Joacă 2...d5! contestând centrul înainte ca Albul să stabilească duo-ul e4+d4.',
        },
      },
    ],
  },
  {
    id: 'london-master',
    eco: 'D02',
    category: 'opening',
    defaultSide: 'w',
    difficulty: 'beginner',
    name: { en: 'London System', ro: 'Sistemul London' },
    tagline: {
      en: 'Dependable pyramid setup — plus how to react when Black strikes early with ...c5.',
      ro: 'Sistem solid de piramidă — și cum să reacționezi la contraatacul ...c5.',
    },
    description: {
      en: 'Easy to learn and deeply solid. White secures the dark-squared bishop outside the chain on f4 and builds a sturdy d4-e3-c3 triangle. Adapt carefully if Black tries 2...c5 or ...Qb6 attacking b2!',
      ro: 'Ușor de învățat și extrem de solid. Albul scoate nebunul pe f4 și construiește triunghiul d4-e3-c3. Adaptează-te inteligent la ...c5 sau ...Qb6!',
    },
    moves: ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'c5', 'c3', 'Nc6', 'Nd2'],
    steps: {
      0: {
        san: 'd4',
        intent: 'center',
        title: { en: 'Claim the center', ro: 'Deschide cu d4' },
        why: { en: 'Establishes a solid anchor and immediately opens the path for your dark-squared bishop.', ro: 'Stabilește centrul și deschide imediat drumul nebunului negru.' },
        hint: { en: 'Push the d-pawn two squares.', ro: 'Avansează pionul d două câmpuri.' },
      },
      2: {
        san: 'Bf4',
        intent: 'develop',
        plannedSquare: 'f4',
        title: { en: 'Develop the bishop first', ro: 'Dezvoltă nebunul pe f4' },
        why: { en: 'Bring the bishop outside the pawn chain BEFORE playing e3, controlling the important e5 square.', ro: 'Scoate nebunul din lanțul de pioni ÎNAINTE de e3, controlând câmpul e5.' },
        hint: { en: 'Develop your dark-squared bishop to f4.', ro: 'Dezvoltă nebunul de câmpuri negre pe f4.' },
      },
      4: {
        san: 'e3',
        intent: 'defend',
        title: { en: 'Reinforce d4', ro: 'Consolidează d4' },
        why: { en: 'Starts forming the unshakeable London pawn pyramid while freeing the f1 bishop.', ro: 'Începe piramida solidă London și deschide nebunul alb.' },
        hint: { en: 'Support d4 with your e-pawn.', ro: 'Susține d4 cu pionul e.' },
      },
      6: {
        san: 'c3',
        intent: 'defend',
        title: { en: 'Complete the pyramid', ro: 'Completează piramida' },
        why: { en: 'Neutralizes Black’s ...c5 pressure on d4 so you can recapture cleanly with a pawn if Black takes.', ro: 'Neutralizează presiunea lui ...c5 asupra pionului d4.' },
        hint: { en: 'Support d4 from the c-file.', ro: 'Întărește d4 cu pionul c.' },
      },
      8: {
        san: 'Nd2',
        intent: 'develop',
        plannedSquare: 'd2',
        title: { en: 'Prepare e4/Ne5 flexibility', ro: 'Dezvoltă flexibil Nd2' },
        why: { en: 'Supports both e4 breaks and the f3-e5 knight outpost without blocking your c3 pawn.', ro: 'Susține și o eventuală ruptură e4, dar și saltul Ne5.' },
        hint: { en: 'Bring the b1 knight to d2.', ro: 'Adu calul din b1 pe d2.' },
      },
    },
    deviations: [
      {
        id: 'london-qb6',
        name: { en: 'Early ...Qb6 Threat', ro: 'Amenințarea timpurie ...Qb6' },
        triggerPly: 5,
        triggerSan: 'Qb6',
        moves: ['d4', 'd5', 'Bf4', 'c5', 'e3', 'Qb6', 'Nc3', 'cxd4', 'exd4'],
        whyChanged: {
          en: 'Black attacked your b2 pawn with ...Qb6! Do NOT play blindly — counter with active piece threats (like Nc3 hitting b5/d5) or protect b2 with Qb1/Qc1.',
          ro: 'Negrul atacă pionul b2 cu ...Qb6! Nu juca automat c3 — contraatacă activ cu Nc3 sau protejează inteligent b2!',
        },
        planSummary: {
          en: 'Use 4.Nc3 (tactical counter against b5/d5) or 4.Qc1 to keep the position completely safe.',
          ro: 'Folosește 4.Nc3 (contraatac tactic) sau 4.Qc1 pentru a apăra b2 în siguranță.',
        },
      },
    ],
  },
  {
    id: 'smith-morra-master',
    eco: 'B21',
    category: 'gambit',
    defaultSide: 'w',
    difficulty: 'intermediate',
    name: { en: 'Smith-Morra Gambit', ro: 'Gambitul Smith-Morra' },
    tagline: {
      en: 'Fastest Sicilian attack: sacrifice one pawn for towering c/d-file rooks.',
      ro: 'Cel mai rapid atac contra Sicilienei: sacrifică un pion pentru turnuri letale.',
    },
    description: {
      en: 'Instead of wrestling in long Sicilian theory, White sacrifices the c3 pawn for a giant lead in development, immediate open files, and devastating attacking squares on d6 and e6.',
      ro: 'Albul sacrifică pionul c3 pentru un mare avans de dezvoltare și linii deschise imediat spre regele Negru.',
    },
    moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'd6', 'Bc4'],
    steps: {
      4: {
        san: 'c3',
        intent: 'sacrifice',
        title: { en: 'Offer the Morra pawn', ro: 'Oferă pionul Smith-Morra' },
        why: { en: 'Sacrifices a pawn so Nxc3 develops with tempo and opens the c-file straight against Black’s queen and king.', ro: 'Sacrifică pionul pentru dezvoltare rapidă cu Nxc3 și deschiderea coloanei c.' },
        hint: { en: 'Offer the c-pawn against d4.', ro: 'Oferă pionul c contra d4.' },
      },
      6: {
        san: 'Nxc3',
        intent: 'develop',
        title: { en: 'Activate knight effortlessly', ro: 'Activează calul pe c3' },
        why: { en: 'You get rapid piece mobilization with zero pawn bottlenecks — aim for Nf3, Bc4, O-O, Qe2, Rd1!', ro: 'Obții dezvoltare fulgerătoare — planul ideal este Nf3, Bc4, O-O, Qe2 și Rd1!' },
        hint: { en: 'Recapture on c3 with your knight.', ro: 'Recapturează pe c3 cu calul.' },
      },
      10: {
        san: 'Bc4',
        intent: 'attack',
        plannedSquare: 'c4',
        title: { en: 'Target f7 and d5', ro: 'Presiune pe f7 și d5' },
        why: { en: 'Puts instant pressure on f7 and prepares O-O, Qe2, and Rd1.', ro: 'Presiune imediată pe f7 pregătind rocada și aducerea turnurilor în centru.' },
        hint: { en: 'Develop your light-squared bishop to c4.', ro: 'Dezvoltă nebunul alb la c4.' },
      },
    },
    deviations: [
      {
        id: 'morra-declined-d3',
        name: { en: 'Declined (3...d3)', ro: 'Refuzat (3...d3)' },
        triggerPly: 5,
        triggerSan: 'd3',
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'd3', 'Bxd3', 'Nc6', 'Nf3'],
        whyChanged: {
          en: 'Black declined the pawn by pushing 3...d3. Recapture happily with Bxd3 — free development and a strong center!',
          ro: 'Negrul a refuzat pionul cu 3...d3. Recapturează cu Bxd3 — dezvoltare gratuită și centru puternic!',
        },
        planSummary: {
          en: 'Capture 4.Bxd3, then play 5.c4/Nf3 transitioning into a huge Maroczy bind!',
          ro: 'Ia 4.Bxd3 și construiește o structură excelentă Maroczy cu c4 și Nf3.',
        },
      },
    ],
    gambitGuide: {
      keySacrifice: {
        san: 'c3',
        square: 'c3',
        materialNote: { en: '1 pawn for massive development lead', ro: '1 pion pentru avans uriaș de dezvoltare' },
        explanation: {
          en: 'Clears the c-file for White’s rook and pulls Black’s c-pawn off the board.',
          ro: 'Deschide coloana c pentru turnul Alb și elimină pionul c al Negrului.',
        },
      },
      specialMove: {
        san: 'Nd5',
        explanation: {
          en: 'After Nf3/Bc4/O-O/Qe2/Rd1, tactical sacrifices on d5, e6, or f7 frequently blow Black’s king wide open.',
          ro: 'După dezvoltarea completă, sacrificiile pe d5, e6 sau f7 pot distruge rapid apărarea Negrului.',
        },
      },
      whyItWorks: {
        en: 'Black’s king frequently stays stuck in the center with an open d-file staring right at the queen.',
        ro: 'Regele Negru rămâne des în centru în timp ce turnurile Albe domină coloanele c și d.',
      },
      accepted: {
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'e6', 'Bc4', 'a6', 'O-O'],
        explanation: {
          en: 'Develop effortlessly to c4, f3, e2, and d1 — then seek dynamic central breakthroughs.',
          ro: 'Dezvoltă rapid pe c4, f3, e2 și d1, apoi caută rupturi dinamice centrale.',
        },
      },
      declined: {
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'Nf6', 'e5', 'Nd5', 'Nf3'],
        explanation: {
          en: 'Against 3...Nf6, transpose into an advantageous Alapin with 4.e5 Nd5.',
          ro: 'Contra 3...Nf6, poți transpune într-un Alapin foarte activ cu 4.e5 Nd5.',
        },
      },
      commonTraps: {
        en: [
          'If Black plays careless ...e6/...d6/...Nge7 setups, watch for sacrifices on d5 and b5 hitting c7 and d6!',
        ],
        ro: [
          'Contra setup-urilor lente, caută sacrificii tactice pe d5, b5 și e6 vizând dama și regele!',
        ],
      },
      honestNote: {
        en: 'Practical club powerhouse! Objectively Stockfish favors Black slightly (~-0.3 to -0.6) against grandmaster accuracy, so stay energetic.',
        ro: 'Armă practică excelentă! Obiectiv Stockfish dă un mic avantaj Negrului (~-0.3 până la -0.6) la apărare de mare maestru.',
      },
    },
  },
];

/** Build an interactive fallback lesson dynamically from any encyclopedia opening */
export function lessonFromOpeningEntry(entry: OpeningEntry): OpeningLesson {
  const isBlack = entry.category === 'semiOpen' || entry.category === 'indian';
  const steps: Record<number, LessonStep> = {};
  entry.moves.forEach((san, idx) => {
    const isUserPly = isBlack ? idx % 2 === 1 : idx % 2 === 0;
    if (isUserPly) {
      steps[idx] = {
        san,
        intent: san.includes('x') ? 'capture' : san === 'O-O' || san === 'O-O-O' ? 'castle' : /^[NBRQ]/.test(san) ? 'develop' : 'center',
        title: {
          en: `Book move: ${san}`,
          ro: `Mutare de carte: ${san}`,
        },
        why: {
          en: entry.keyIdeas.en[idx % entry.keyIdeas.en.length] || entry.description.en,
          ro: entry.keyIdeas.ro[idx % entry.keyIdeas.ro.length] || entry.description.ro,
        },
        hint: {
          en: `Continue the ${entry.name.en} theory with an active move.`,
          ro: `Continuă teoria din ${entry.name.ro} cu o mutare activă.`,
        },
      };
    }
  });

  return {
    id: `encyclopedia-${entry.id}`,
    eco: entry.eco,
    category: entry.category === 'gambit' ? 'gambit' : isBlack ? 'defense' : 'opening',
    defaultSide: isBlack ? 'b' : 'w',
    difficulty: entry.difficulty,
    name: entry.name,
    tagline: {
      en: `${entry.eco} · Adaptive Stockfish walkthrough`,
      ro: `${entry.eco} · Antrenament adaptiv cu Stockfish`,
    },
    description: entry.description,
    moves: entry.moves,
    steps,
    deviations: [],
  };
}
