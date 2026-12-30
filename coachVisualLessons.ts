import type { CoachId, Language, MoveClassification } from '../types/chess';

export interface VisualLesson {
  id: string;
  coachId: CoachId;
  category: 'sacrifice' | 'tactic' | 'brilliant' | 'positional' | 'opening';
  classification: MoveClassification;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  fenBefore: string;
  moveSan: string;
  moveUci: string;
  fenAfter: string;
  followUpLine: string[]; // continuation starting from fenAfter
  highlightBefore: Array<{ square: string; color: string }>;
  highlightAfter: Array<{ square: string; color: string }>;
  whyHeadline: Record<Language, string>;
  explanation: Record<Language, string>;
  chalkNote: Record<Language, string>;
}

export const COACH_VISUAL_LESSONS: VisualLesson[] = [
  {
    id: 'vl-nexo-carokann',
    coachId: 'nexo',
    category: 'opening',
    classification: 'great',
    title: { en: 'Caro-Kann Outpost Freedom', ro: 'Libertatea Nebunului în Caro-Kann' },
    subtitle: { en: 'Before ...e6, activate Bf5 outside the pawn chain!', ro: 'Înainte de ...e6, scoate nebunul pe f5!' },
    fenBefore: 'rnbqkbnr/pp2pppp/2p5/8/3PN3/8/PPP2PPP/R1BQKBNR b KQkq - 0 4',
    moveSan: 'Bf5',
    moveUci: 'c8f5',
    fenAfter: 'rn1qkbnr/pp2pppp/2p5/5b2/3PN3/8/PPP2PPP/R1BQKBNR w KQkq - 1 5',
    followUpLine: ['Ng3', 'Bg6', 'h4', 'h6', 'Nf3', 'Nd7'],
    highlightBefore: [
      { square: 'c8', color: '#A855F7' },
      { square: 'f5', color: '#22C55E' },
    ],
    highlightAfter: [
      { square: 'f5', color: '#A855F7' },
      { square: 'g6', color: '#38BDF8' },
    ],
    whyHeadline: {
      en: 'Tempo + Activity + Safe Escape Route',
      ro: 'Tempo + Activitate + Retragere Sigură',
    },
    explanation: {
      en: 'After 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4, NEXO develops Bf5 immediately with tempo on the e4 knight. If White plays Ng3, you calmly tuck away to g6 and create luft with ...h6!',
      ro: 'După 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4, NEXO scoate imediat nebunul pe f5 cu tempo asupra calului. La Ng3 te retragi calm pe g6 și faci loc cu ...h6!',
    },
    chalkNote: {
      en: 'Rule of thumb: Free your bishop BEFORE locking pawns with ...e6.',
      ro: 'Regulă de aur: Eliberează nebunul ÎNAINTE să blochezi pionii cu ...e6.',
    },
  },
  {
    id: 'vl-levy-stafford',
    coachId: 'levy',
    category: 'brilliant',
    classification: 'brilliant',
    title: { en: 'Oh No My Queen! (Stafford Mate)', ro: 'Oh nu, Dama mea! (Mat Stafford)' },
    subtitle: { en: 'Famous queen sacrifice trap after 6.Bg5??', ro: 'Celebra capcană cu sacrificiu de damă după 6.Bg5??' },
    fenBefore: 'r1bqk2r/ppp2ppp/2p2n2/2b3B1/4P3/3P4/PPP2PPP/RN1QKB1R b KQkq - 2 6',
    moveSan: 'Nxe4',
    moveUci: 'f6e4',
    fenAfter: 'r1bqk2r/ppp2ppp/2p5/2b3B1/4n3/3P4/PPP2PPP/RN1QKB1R w KQkq - 0 7',
    followUpLine: ['Bxd8', 'Bxf2+', 'Ke2', 'Bg4#'],
    highlightBefore: [
      { square: 'd8', color: '#F43F5E' },
      { square: 'e4', color: '#F59E0B' },
      { square: 'f2', color: '#A855F7' },
    ],
    highlightAfter: [
      { square: 'e4', color: '#A855F7' },
      { square: 'f2', color: '#EF4444' },
    ],
    whyHeadline: {
      en: 'Deflection Sacrifice Leading to Forced Checkmate!!',
      ro: 'Sacrificiu de deviere cu mat forțat!!',
    },
    explanation: {
      en: 'White thinks Black blundered the d8 queen! If 7.Bxd8??, Black delivers pure lightning: 7...Bxf2+ 8.Ke2 Bg4# — a picture-perfect checkmate.',
      ro: 'Albul crede că Negrul și-a lăsat dama pe d8! După 7.Bxd8??, urmează matul fulger: 7...Bxf2+ 8.Ke2 Bg4#.',
    },
    chalkNote: {
      en: 'Honest note: Works only if White blunders Bg5?? — defend with c3/Be2 against Stafford.',
      ro: 'Notă onestă: Funcționează doar dacă Albul greșește cu Bg5??.',
    },
  },
  {
    id: 'vl-magnus-qg',
    coachId: 'magnus',
    category: 'positional',
    classification: 'best',
    title: { en: 'Queen’s Gambit Central Squeeze', ro: 'Strângerea Pozițională în Gambitul Damei' },
    subtitle: { en: 'Punish greedy pawn grabs with a4!', ro: 'Pedepsirea lăcomiei prin a4!' },
    fenBefore: 'rnbqkbnr/p1p1pppp/8/1p6/2pP4/4P3/PP3PPP/RNBQKBNR w KQkq - 0 4',
    moveSan: 'a4',
    moveUci: 'a2a4',
    fenAfter: 'rnbqkbnr/p1p1pppp/8/1p6/P1pP4/4P3/1P3PPP/RNBQKBNR b KQkq - 0 4',
    followUpLine: ['c6', 'axb5', 'cxb5', 'Qf3'],
    highlightBefore: [
      { square: 'b5', color: '#EF4444' },
      { square: 'a8', color: '#3B82F6' },
      { square: 'a4', color: '#22C55E' },
    ],
    highlightAfter: [
      { square: 'a4', color: '#3B82F6' },
      { square: 'b5', color: '#F59E0B' },
    ],
    whyHeadline: {
      en: 'Undermine the Wing Chain & Open the a-File',
      ro: 'Subminează lanțul lateral și deschide coloana a',
    },
    explanation: {
      en: 'Trying to keep the c4 pawn with ...b5? ruins Black’s queenside. Calm positional strike 4.a4! rips apart the pawns (if 4...a6? 5.axb5 wins material because the a6 pawn is pinned to the rook!).',
      ro: 'Încercarea de a păstra pionul cu ...b5? strică structura Negrului. Lovitura calmă 4.a4! distruge baza (după 4...a6? 5.axb5 câștigă material prin legarea la turn!).',
    },
    chalkNote: {
      en: 'Positional truth: Never wreck your structure just to cling to one pawn.',
      ro: 'Adevăr pozițional: Nu îți distruge structura doar ca să păstrezi un pion.',
    },
  },
  {
    id: 'vl-hikaru-friedliver',
    coachId: 'hikaru',
    category: 'tactic',
    classification: 'brilliant',
    title: { en: 'Fried Liver Blitz Strike (Nxf7!)', ro: 'Atacul Fulger Fried Liver (Nxf7!)' },
    subtitle: { en: 'Drag the king into the open center!', ro: 'Scoate regele în mijlocul tablei!' },
    fenBefore: 'r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 0 6',
    moveSan: 'Nxf7',
    moveUci: 'g5f7',
    fenAfter: 'r1bqkb1r/ppp2Npp/2n5/3np3/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 6',
    followUpLine: ['Kxf7', 'Qf3+', 'Ke6', 'Nc3'],
    highlightBefore: [
      { square: 'f7', color: '#EF4444' },
      { square: 'd5', color: '#F59E0B' },
      { square: 'c4', color: '#3B82F6' },
    ],
    highlightAfter: [
      { square: 'f7', color: '#A855F7' },
      { square: 'd5', color: '#F43F5E' },
    ],
    whyHeadline: {
      en: 'Double Fork on d8 Queen & h8 Rook + King Exposure',
      ro: 'Furculiță pe damă și turn + expunerea regelui',
    },
    explanation: {
      en: 'White sacrifices the knight on f7, forking queen and rook. After 6...Kxf7 7.Qf3+!, White pins and piles up on the d5 knight while Black’s king walks out into a tornado.',
      ro: 'Albul sacrifică calul pe f7 cu furculiță pe damă și turn. După 6...Kxf7 7.Qf3+!, Albul atacă decisiv calul din d5 și regele expus.',
    },
    chalkNote: {
      en: 'Keep calculating forcing moves: checks, captures, attacks — in that order!',
      ro: 'Calculează mereu mutările forțate: șahuri, capturi, atacuri!',
    },
  },
  {
    id: 'vl-alireza-greekgift',
    coachId: 'alireza',
    category: 'sacrifice',
    classification: 'brilliant',
    title: { en: 'Classic Greek Gift (Bxh7+!)', ro: 'Sacrificiul Clasic Greek Gift (Bxh7+!)' },
    subtitle: { en: 'Rip open the castled king with pure imagination!', ro: 'Deschide regele din rocadă cu un sacrificiu curajos!' },
    fenBefore: 'r2qr1k1/pb1n1ppp/1p1bp3/2p5/3P3R/2PB1N2/PP3PPP/R1BQ2K1 w - - 2 13',
    moveSan: 'Bxh7+',
    moveUci: 'd3h7',
    fenAfter: 'r2qr1k1/pb1n1ppB/1p1bp3/2p5/3P3R/2P2N2/PP3PPP/R1BQ2K1 b - - 0 13',
    followUpLine: ['Kf8', 'Ng5'],
    highlightBefore: [
      { square: 'h7', color: '#EF4444' },
      { square: 'g5', color: '#A855F7' },
      { square: 'h5', color: '#F43F5E' },
    ],
    highlightAfter: [
      { square: 'h7', color: '#A855F7' },
      { square: 'g8', color: '#EF4444' },
    ],
    whyHeadline: {
      en: 'Bishop Sacrifice Clearing the Diagonal for Ng5+ & Qh5!',
      ro: 'Sacrificiu de nebun ce pregătește Ng5+ și Qh5!',
    },
    explanation: {
      en: 'When Black’s king lacks a defensive knight on f6 (or after ...Nxh7), Bxh7+! tears open the kingside shelter, launching Ng5+ and Qh5 attacks with devastating dynamic energy.',
      ro: 'Bxh7+! rupe scutul de pioni din fața regelui, lansând o coordonare fulgerătoare între cal (Ng5+) și damă (Qh5).',
    },
    chalkNote: {
      en: 'Checklist: Bishop aims at h7, Knight jumps to g5, Queen glides to h5!',
      ro: 'Lista magică: Nebunul lovește h7, Calul sare pe g5, Dama intră pe h5!',
    },
  },
];
