import type { OpeningEntry } from '../types/chess';

export const OPENINGS: OpeningEntry[] = [
  {
    id: 'italian-game',
    eco: 'C50',
    category: 'open',
    name: { en: 'Italian Game', ro: 'Partida Italiană' },
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    difficulty: 'beginner',
    description: {
      en: 'One of chess’s oldest and most principled openings. White rapidly develops the bishop to c4, eyeing the vulnerable f7 square while preparing to castle early and contest the center with c3 and d4.',
      ro: 'Una dintre cele mai vechi și principiale deschideri. Albul dezvoltă rapid nebunul la c4, vizând punctul vulnerabil f7 și pregătind rocada scurtă și controlul centrului cu c3 și d4.',
    },
    keyIdeas: {
      en: [
        'Apply steady pressure on f7 and the central d5 square.',
        'Prepare c3 followed by d4 to build a classical pawn center.',
        'Castle kingside swiftly before launching central tactics.',
      ],
      ro: [
        'Presiune constantă asupra câmpului f7 și a centrului d5.',
        'Pregătirea mutărilor c3 și d4 pentru un centru clasic de pioni.',
        'Rocadă scurtă rapidă înaintea acțiunilor tactice centrale.',
      ],
    },
    traps: {
      en: 'After 3...Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+, playing careless moves can drop the e4 pawn or expose the king.',
      ro: 'După 3...Bc5 4.c3 Nf6 5.d4 exd4 6.cxd4 Bb4+, mutările neatente pot pierde pionul din e4 sau expune regele.',
    },
    variations: [
      {
        id: 'giuoco-piano',
        name: { en: 'Giuoco Piano', ro: 'Giuoco Piano' },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3'],
        summary: {
          en: 'A slow, strategic Italian focusing on maneuvering pieces like d3, O-O, Nbd2-f1-g3.',
          ro: 'O italiană lentă, strategică, axată pe manevre de piese precum d3, O-O, Nbd2-f1-g3.',
        },
        evalNote: '+0.3',
      },
      {
        id: 'two-knights-fried-liver',
        name: { en: 'Fried Liver Attack', ro: 'Atacul Fried Liver' },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7'],
        summary: {
          en: 'An explosive knight sacrifice on f7 that drags the Black king into the open center.',
          ro: 'Un sacrificiu exploziv de cal pe f7 care atrage regele Negru în centrul tablei.',
        },
        evalNote: '+1.6',
      },
      {
        id: 'evans-gambit',
        name: { en: 'Evans Gambit', ro: 'Gambitul Evans' },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'b4', 'Bxb4', 'c3', 'Ba5', 'd4'],
        summary: {
          en: 'White sacrifices the b4 pawn for blistering development and an immediate central storm.',
          ro: 'Albul sacrifică pionul b4 pentru o dezvoltare fulgerătoare și un atac central imediat.',
        },
        evalNote: '+0.4',
      },
    ],
  },
  {
    id: 'ruy-lopez',
    eco: 'C60',
    category: 'open',
    name: { en: 'Ruy Lopez (Spanish Game)', ro: 'Partida Spaniolă (Ruy Lopez)' },
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
    difficulty: 'intermediate',
    description: {
      en: 'A cornerstone of world championship chess. White pins or undermines the c6 knight defending e5, creating rich, long-term positional pressure.',
      ro: 'Un pilon al șahului de campionat mondial. Albul pune presiune indirectă pe pionul e5 atacând calul din c6 și construind un avantaj pozițional de durată.',
    },
    keyIdeas: {
      en: [
        'Challenge Black’s hold on the e5 square through Bb5 and Re1.',
        'Build a center with c3 and d4 while retreating the bishop to c2 if kicked.',
        'Maneuver the b1-knight via d2-f1 to g3 or e3.',
      ],
      ro: [
        'Subminează controlul Negrului asupra centrului e5 prin Bb5 și Re1.',
        'Construiește centrul cu c3 și d4 păstrând nebunul pe diagonala a2-g8.',
        'Manevrează calul din b1 pe traseul d2-f1-g3 sau e3.',
      ],
    },
    traps: {
      en: 'Noah’s Ark Trap: Black can trap White’s light-squared bishop on b3 with ...a6, ...b5, ...c5, ...c4 if White plays carelessly.',
      ro: 'Capcana Arcei lui Noe: Negrul poate prinde nebunul Alb de pe b3 prin ...a6, ...b5, ...c5 și ...c4.',
    },
    variations: [
      {
        id: 'morphy-defense',
        name: { en: 'Morphy Defense (Closed)', ro: 'Apărarea Morphy (închisă)' },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3'],
        summary: {
          en: 'The classical main line leading to complex strategic battles.',
          ro: 'Linia principală clasică, ce duce la lupte strategice complexe.',
        },
        evalNote: '+0.4',
      },
      {
        id: 'berlin-defense',
        name: { en: 'Berlin Defense', ro: 'Apărarea Berlin' },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O', 'Nxe4', 'd4', 'Nd6', 'Bxc6', 'dxc6', 'dxe5', 'Nf5', 'Qxd8+', 'Kxd8'],
        summary: {
          en: 'Ultra-solid endgame choice favored by elite players to neutralize White’s attack.',
          ro: 'O variantă extrem de solidă în final, preferată de marii maeștri pentru a neutraliza inițiativa Albului.',
        },
        evalNote: '+0.2',
      },
    ],
  },
  {
    id: 'scotch-gambit',
    eco: 'C44',
    category: 'gambit',
    name: { en: 'Scotch Gambit', ro: 'Gambitul Scoțian' },
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4'],
    difficulty: 'intermediate',
    description: {
      en: 'An energetic gambit combining the early central break d4 with rapid bishop development aimed directly at f7.',
      ro: 'Un gambit energic care combină ruptura centrală timpurie d4 cu dezvoltarea rapidă a nebunului spre f7.',
    },
    keyIdeas: {
      en: [
        'Prioritize rapid piece mobilization and castling over grabbing the d4 pawn back immediately.',
        'Open files against an uncastled Black king.',
        'Watch for tactical shots involving Ng5 or c3.',
      ],
      ro: [
        'Prioritizează mobilizarea rapidă a pieselor în detrimentul recuperării imediate a pionului d4.',
        'Deschide coloane împotriva regelui Negru rămas în centru.',
        'Caută idei tactice rapide cu Ng5 sau c3.',
      ],
    },
    traps: {
      en: 'If Black plays 4...Bc5 5.c3 d3?, White obtains huge lead in development after 6.b4 or 6.O-O.',
      ro: 'Dacă Negrul joacă 4...Bc5 5.c3 d3?, Albul obține un avans mare de dezvoltare după 6.b4 sau 6.O-O.',
    },
    variations: [
      {
        id: 'scotch-gambit-main',
        name: { en: 'Classical Bc5', ro: 'Varianta clasică Bc5' },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Bc5', 'c3', 'Nf6', 'O-O'],
        summary: {
          en: 'Leads to sharp open lines where both sides fight actively for the initiative.',
          ro: 'Conduce la linii deschise și tactice unde ambele părți luptă activ pentru inițiativă.',
        },
        evalNote: '+0.1',
      },
      {
        id: 'scotch-gambit-nf6',
        name: { en: 'Haxo / Max Lange Line', ro: 'Linia Max Lange' },
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Bc4', 'Nf6', 'O-O', 'Bc5', 'e5', 'd5'],
        summary: {
          en: 'Extremely tactical line with mutual piece attacks in the center.',
          ro: 'O linie extrem de tactică cu atacuri reciproce în centrul tablei.',
        },
        evalNote: '+0.3',
      },
    ],
  },
  {
    id: 'kings-gambit',
    eco: 'C30',
    category: 'gambit',
    name: { en: "King's Gambit", ro: 'Gambitul Regelui' },
    moves: ['e4', 'e5', 'f4'],
    difficulty: 'intermediate',
    description: {
      en: 'The iconic romantic-era gambit. White offers the f-pawn to deflect Black’s e5 pawn, seize the center with d4, and open the f-file for the kingside rook.',
      ro: 'Gambitul emblematic al epocii romantice. Albul sacrifică pionul f pentru a devia pionul e5 al Negrului, a ocupa centrul cu d4 și a deschide coloana f pentru turn.',
    },
    keyIdeas: {
      en: [
        'Seize full central space with Nf3 and d4.',
        'Use the open f-file against f7 after castling kingside.',
        'Maintain active piece coordination even down a pawn.',
      ],
      ro: [
        'Cucerește centrul cu Nf3 și d4.',
        'Folosește coloana f deschisă pentru a ataca punctul f7.',
        'Menține o coordonare activă a pieselor chiar cu un pion în minus.',
      ],
    },
    traps: {
      en: 'Foolish defense 2...exf4 3.Nf3 g5 4.Bc4 g4? allows the wild Muzio Gambit (5.O-O gxf3 6.Qxf3)!',
      ro: 'Apărarea lacomă 2...exf4 3.Nf3 g5 4.Bc4 g4? permite faimosul Gambit Muzio (5.O-O gxf3 6.Qxf3)!',
    },
    variations: [
      {
        id: 'kings-gambit-accepted',
        name: { en: 'Accepted (Knight’s Gambit)', ro: 'Acceptat (Gambitul Calului)' },
        moves: ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'd5', 'exd5', 'Nf6'],
        summary: {
          en: 'Modern critical reply: Black gives back the pawn quickly to fight for central control.',
          ro: 'Răspunsul modern critic: Negrul returnează rapid pionul pentru a lupta pentru centru.',
        },
        evalNote: '-0.1',
      },
      {
        id: 'falkbeer-countergambit',
        name: { en: 'Falkbeer Countergambit', ro: 'Contragambitul Falkbeer' },
        moves: ['e4', 'e5', 'f4', 'd5', 'exd5', 'e4', 'd3', 'Nf6'],
        summary: {
          en: 'Black refuses the pawn and strikes back straight at the center.',
          ro: 'Negrul refuză pionul și contraatacă imediat în centru.',
        },
        evalNote: '+0.4',
      },
    ],
  },
  {
    id: 'danish-gambit',
    eco: 'C21',
    category: 'gambit',
    name: { en: 'Danish Gambit', ro: 'Gambitul Danez' },
    moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4'],
    difficulty: 'beginner',
    description: {
      en: 'An ultra-aggressive double-pawn sacrifice that aims to open BOTH bishop diagonals straight at Black’s castling side.',
      ro: 'Un sacrificiu ultra-agresiv de doi pioni care deschide ambele diagonale ale nebunilor direct spre flancul regelui Negru.',
    },
    keyIdeas: {
      en: [
        'Offer b2 as well so bishops sweep h7 and g7.',
        'Target f7 immediately with Qb3 or Nf3-g5.',
        'Avoid trading queens while down material.',
      ],
      ro: [
        'Sacrifică și pionul b2 pentru ca nebunii să domine ambele diagonale.',
        'Atacă f7 imediat cu Qb3 sau Nf3-g5.',
        'Evită schimbul damelor cât timp ești în minus de material.',
      ],
    },
    traps: {
      en: 'After 4...cxb2 5.Bxb2, Black must avoid passive moves or get crushed by Bxf7+ and Qd5 tactics.',
      ro: 'După 4...cxb2 5.Bxb2, mutările pasive ale Negrului sunt zdrobite prin tactici cu Bxf7+ și Qd5.',
    },
    variations: [
      {
        id: 'danish-double',
        name: { en: 'Double Gambit Accepted', ro: 'Dublu gambit acceptat' },
        moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2'],
        summary: {
          en: 'Two terrifying bishops stare straight at the Black kingside.',
          ro: 'Ambii nebuni domină amenințător flancul regelui Negru.',
        },
        evalNote: '-0.2',
      },
      {
        id: 'danish-schlechter',
        name: { en: 'Schlechter Defense', ro: 'Apărarea Schlechter' },
        moves: ['e4', 'e5', 'd4', 'exd4', 'c3', 'dxc3', 'Bc4', 'cxb2', 'Bxb2', 'd5', 'Bxd5', 'Nf6', 'Bxf7+'],
        summary: {
          en: 'Black returns material early to neutralize White’s devastating bishop pair.',
          ro: 'Negrul returnează rapid materialul pentru a neutraliza perechea de nebuni.',
        },
        evalNote: '0.0',
      },
    ],
  },
  {
    id: 'vienna-gambit',
    eco: 'C29',
    category: 'gambit',
    name: { en: 'Vienna Gambit', ro: 'Gambitul Vienez' },
    moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4'],
    difficulty: 'intermediate',
    description: {
      en: 'A sharper, more flexible relative of the King’s Gambit. Playing Nc3 first stops ...Qh4+ ideas and sets deadly central traps.',
      ro: 'O variantă mai sigură și mai flexibilă a Gambitului Regelui. Mutarea Nc3 oprește șahurile premature cu dama pe h4.',
    },
    keyIdeas: {
      en: [
        'Punish greedy pawn grabs (...exf4) with e5! driving the f6 knight away.',
        'Control the center with Nc3, d4, and Nf3.',
        'Launch fast kingside attacks down the f-file.',
      ],
      ro: [
        'Pedepsirea capturii 3...exf4 prin 4.e5!, alungând calul din f6.',
        'Control central puternic cu Nc3, d4 și Nf3.',
        'Atac rapid pe coloana f.',
      ],
    },
    traps: {
      en: '3...exf4? runs directly into 4.e5!, forcing the knight back to g8 with a crushing +2 advantage.',
      ro: '3...exf4? intră direct în 4.e5!, obligând calul să se retragă la g8 cu un avantaj zdrobitor.',
    },
    variations: [
      {
        id: 'vienna-d5-main',
        name: { en: 'Main Line (3...d5)', ro: 'Linia principală (3...d5)' },
        moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4', 'Nf3'],
        summary: {
          en: 'The soundest reply for Black, leading to balanced tactical skirmishes.',
          ro: 'Cel mai solid răspuns al Negrului, ducând la lupte tactice echilibrate.',
        },
        evalNote: '+0.1',
      },
      {
        id: 'vienna-refuted-exf4',
        name: { en: 'Trap: 3...exf4 4.e5', ro: 'Capcana 3...exf4 4.e5' },
        moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'exf4', 'e5', 'Qe7', 'Qe2'],
        summary: {
          en: 'White gains tremendous space and pins Black’s pieces uncomfortably.',
          ro: 'Albul câștigă un spațiu uriaș și blochează incomod piesele Negrului.',
        },
        evalNote: '+2.0',
      },
    ],
  },
  {
    id: 'stafford-gambit',
    eco: 'C42',
    category: 'gambit',
    name: { en: 'Stafford Gambit', ro: 'Gambitul Stafford' },
    moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6'],
    difficulty: 'beginner',
    description: {
      en: 'A notorious, trap-filled gambit from Black out of the Petrov Defense. Objectively dubious against exact engine play, yet lethal in rapid chess if White gets careless.',
      ro: 'Un gambit celebru, plin de capcane, jucat de Negru din Apărarea Petrov. Obiectiv riscant contra motorului, dar devastator în partide rapide.',
    },
    keyIdeas: {
      en: [
        'Recapture toward the center with ...dxc6 to open lines for both bishops and queen.',
        'Threaten ...Bc5, ...Ng4, and rapid attacks on f2.',
        'If playing White, stay solid with d3, Be2, or Nc3 instead of grabbing pawns.',
      ],
      ro: [
        'Recapturează spre centru cu ...dxc6 pentru a deschide linii pentru nebuni și damă.',
        'Amenință ...Bc5, ...Ng4 și presiune imediată pe f2.',
        'Cu Albul, joacă solid cu d3, Be2 sau Nc3 fără să fii lacom.',
      ],
    },
    traps: {
      en: 'After 4.Nxc6 dxc6 5.d3 Bc5 6.Bg5?, Black strikes with 6...Nxe4! winning on the spot if 7.Bxd8 Bxf2+ 8.Ke2 Bg4#.',
      ro: 'După 4.Nxc6 dxc6 5.d3 Bc5 6.Bg5?, Negrul lovește cu 6...Nxe4! câștigând imediat după 7.Bxd8 Bxf2+ 8.Ke2 Bg4#.',
    },
    variations: [
      {
        id: 'stafford-refutation',
        name: { en: 'Solid Refutation (d3 + Be2)', ro: 'Combatere solidă (d3 + Be2)' },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Be2'],
        summary: {
          en: 'Calm, accurate play stops every trick and retains a clean extra pawn.',
          ro: 'Un joc calm oprește toate capcanele și păstrează un pion curat în plus.',
        },
        evalNote: '+1.8',
      },
      {
        id: 'stafford-trap-line',
        name: { en: 'Oh No My Queen Trap', ro: 'Capcana damei' },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Bg5', 'Nxe4', 'Bxd8', 'Bxf2+', 'Ke2', 'Bg4#'],
        summary: {
          en: 'One of chess’s flashiest forced checkmates if White grabs the queen.',
          ro: 'Unul dintre cele mai spectaculoase maturi dacă Albul capturează dama.',
        },
        evalNote: 'Mate',
      },
    ],
  },
  {
    id: 'sicilian-defense',
    eco: 'B20',
    category: 'semiOpen',
    name: { en: 'Sicilian Defense', ro: 'Apărarea Siciliană' },
    moves: ['e4', 'c5'],
    difficulty: 'intermediate',
    description: {
      en: 'Black’s most ambitious and statistically highest-scoring reply to 1.e4. Instead of mirroring the center, Black fights asymmetrically for d4 with the c-pawn.',
      ro: 'Cel mai ambițios răspuns al Negrului la 1.e4. În loc de simetrie, Negrul luptă asimetric pentru câmpul d4 cu pionul c.',
    },
    keyIdeas: {
      en: [
        'Trade the c-pawn for White’s d-pawn to obtain an extra central pawn.',
        'Use the half-open c-file for queenside counterplay (...Rc8, ...b5).',
        'Strike back centrally with ...d5 when White overextends.',
      ],
      ro: [
        'Schimbă pionul c pe pionul d al Albului pentru superioritate centrală.',
        'Folosește coloana c semi-deschisă pentru contraatac pe flancul damei.',
        'Lovește în centru cu ...d5 când Albul se extinde excesiv.',
      ],
    },
    traps: {
      en: 'In the Dragon and Najdorf, slow moves on the queenside allow White to break through first on the h-file with mating attacks.',
      ro: 'În variantele Dragon și Najdorf, mutările lente permit Albului să străpungă primul pe coloana h.',
    },
    variations: [
      {
        id: 'sicilian-najdorf',
        name: { en: 'Najdorf Variation', ro: 'Varianta Najdorf' },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
        summary: {
          en: 'Bobby Fischer and Garry Kasparov’s legendary weapon full of dynamic counterplay.',
          ro: 'Arma legendară a lui Fischer și Kasparov, plină de contraatac dinamic.',
        },
        evalNote: '+0.4',
      },
      {
        id: 'sicilian-dragon',
        name: { en: 'Dragon Variation', ro: 'Varianta Dragon' },
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6'],
        summary: {
          en: 'Sharp opposite-side castling battles featuring Black’s fianchettoed g7 bishop.',
          ro: 'Lupte tăioase pe rocade opuse cu nebunul Negru fianchetat la g7.',
        },
        evalNote: '+0.7',
      },
      {
        id: 'smith-morra',
        name: { en: 'Smith-Morra Gambit', ro: 'Gambitul Smith-Morra' },
        moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3'],
        summary: {
          en: 'White sacrifices a pawn to gain rapid, effortless piece activity against the Sicilian.',
          ro: 'Albul sacrifică un pion pentru o dezvoltare rapidă și activitate imediată contra Sicilienei.',
        },
        evalNote: '-0.2',
      },
    ],
  },
  {
    id: 'french-defense',
    eco: 'C00',
    category: 'semiOpen',
    name: { en: 'French Defense', ro: 'Apărarea Franceză' },
    moves: ['e4', 'e6', 'd4', 'd5'],
    difficulty: 'intermediate',
    description: {
      en: 'A resilient counterattacking defense that builds a rock-solid d5 pawn outpost immediately, accepting a temporarily cramped light-squared bishop.',
      ro: 'O apărare rezistentă care contestă imediat centrul cu pionul d5, acceptând temporar un nebun de alb închis.',
    },
    keyIdeas: {
      en: [
        'Immediately undermine White’s central pawn chain with ...c5 and ...Qb6.',
        'Contest the kingside with ...f6 in Advance and Classical structures.',
        'Trade off the bad light-squared bishop whenever possible (...Ba6).',
      ],
      ro: [
        'Atacă imediat lanțul central al Albului prin ...c5 și ...Qb6.',
        'Contestă centrul cu ...f6 în structurile închise.',
        'Schimbă nebunul rău de câmpuri albe atunci când ai ocazia.',
      ],
    },
    traps: {
      en: 'Milner-Barry Gambit: In the Advance variation, grabbing d4 carelessly can walk into sharp pieces storming h7 and d5.',
      ro: 'În varianta de înaintare, capturarea lacomă a pionului d4 poate declanșa un atac rapid asupra regelui Negru.',
    },
    variations: [
      {
        id: 'french-advance',
        name: { en: 'Advance Variation', ro: 'Varianta de înaintare' },
        moves: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6', 'Nf3', 'Qb6'],
        summary: {
          en: 'Direct battle over the d4 square where Black piles pressure on White’s base.',
          ro: 'Luptă directă pentru câmpul d4, Negrul punând presiune constantă pe baza lanțului.',
        },
        evalNote: '+0.4',
      },
      {
        id: 'french-winawer',
        name: { en: 'Winawer Variation', ro: 'Varianta Winawer' },
        moves: ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Bb4', 'e5', 'c5', 'a3', 'Bxc3+', 'bxc3'],
        summary: {
          en: 'Ultra-imbalanced clash: White gets the bishop pair, Black gets damaged pawns to target.',
          ro: 'Ciocnire dezechilibrată: Albul ia perechea de nebuni, Negrul atacă structura slăbită.',
        },
        evalNote: '+0.5',
      },
    ],
  },
  {
    id: 'caro-kann',
    eco: 'B10',
    category: 'semiOpen',
    name: { en: 'Caro-Kann Defense', ro: 'Apărarea Caro-Kann' },
    moves: ['e4', 'c6', 'd4', 'd5'],
    difficulty: 'beginner',
    description: {
      en: 'Renowned for structural solidity and safety. Unlike the French, Black keeps the light-squared bishop free to develop outside the pawn chain to f5 or g4.',
      ro: 'Renumită pentru soliditatea structurală. Spre deosebire de Franceză, Negrul păstrează nebunul de alb liber spre f5 sau g4.',
    },
    keyIdeas: {
      en: [
        'Challenge White’s center with ...d5 supported by c6.',
        'Develop ...Bf5 or ...Bg4 before sealing the center with ...e6.',
        'Aim for favorable endgames thanks to a clean pawn structure.',
      ],
      ro: [
        'Atacă centrul cu ...d5 susținut de c6.',
        'Dezvoltă ...Bf5 sau ...Bg4 înainte de a închide centrul cu ...e6.',
        'Vizează finaluri favorabile datorită structurii curate de pioni.',
      ],
    },
    traps: {
      en: 'Avoid 4.Nc3 dxe4 5.Nxe4 Nd7 6.Qe2 Ngf6?? 7.Nd6# — the infamous smothered mate!',
      ro: 'Evită 4.Nc3 dxe4 5.Nxe4 Nd7 6.Qe2 Ngf6?? 7.Nd6# — celebrul mat sufocat!',
    },
    variations: [
      {
        id: 'caro-advance',
        name: { en: 'Advance Variation', ro: 'Varianta de înaintare' },
        moves: ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6'],
        summary: {
          en: 'Space advantage for White against Black’s rock-solid setup.',
          ro: 'Avantaj de spațiu pentru Alb împotriva unei structuri extrem de solide.',
        },
        evalNote: '+0.4',
      },
      {
        id: 'caro-classical',
        name: { en: 'Classical (4...Bf5)', ro: 'Varianta clasică (4...Bf5)' },
        moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5', 'Ng3', 'Bg6'],
        summary: {
          en: 'Very resilient line giving Black harmonious piece development.',
          ro: 'Linie rezistentă ce oferă Negrului o dezvoltare armonioasă.',
        },
        evalNote: '+0.3',
      },
    ],
  },
  {
    id: 'scandinavian-defense',
    eco: 'B01',
    category: 'semiOpen',
    name: { en: 'Scandinavian Defense', ro: 'Apărarea Scandinavă' },
    moves: ['e4', 'd5', 'exd5', 'Qxd5'],
    difficulty: 'beginner',
    description: {
      en: 'Direct and pragmatic: Black immediately challenges the e4 pawn on move one, eliminating huge amounts of opposing opening theory.',
      ro: 'Directă și pragmatică: Negrul atacă pionul e4 încă din prima mutare, evitând volume mari de teorie.',
    },
    keyIdeas: {
      en: [
        'Retreat the queen safely to a5 or d6 after Nc3.',
        'Build a Caro-Kann-like setup with ...c6, ...Bf5, and ...e6.',
        'Castle early and pressure the d4 square.',
      ],
      ro: [
        'Retrage dama în siguranță la a5 sau d6 după Nc3.',
        'Construiește o structură tip Caro-Kann cu ...c6, ...Bf5 și ...e6.',
        'Fă rocada devreme și pune presiune pe d4.',
      ],
    },
    traps: {
      en: 'After 3.Nc3 Qa5 4.d4 c6 5.Nf3 Bg4, Black must stay alert for Ne5 tactics targeting g4 and c6.',
      ro: 'După 3.Nc3 Qa5 4.d4 c6 5.Nf3 Bg4, Negrul trebuie să fie atent la tactici cu Ne5.',
    },
    variations: [
      {
        id: 'scandi-qa5',
        name: { en: 'Main Line (3...Qa5)', ro: 'Linia principală (3...Qa5)' },
        moves: ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6', 'Nf3', 'Bf5'],
        summary: {
          en: 'Classical retreat keeping the queen active on the diagonal.',
          ro: 'Retragere clasică păstrând dama activă pe diagonală.',
        },
        evalNote: '+0.6',
      },
      {
        id: 'scandi-modern',
        name: { en: 'Modern (2...Nf6)', ro: 'Varianta modernă (2...Nf6)' },
        moves: ['e4', 'd5', 'exd5', 'Nf6', 'd4', 'Nxd5', 'Nf3', 'g6'],
        summary: {
          en: 'Avoids bringing the queen out early and plays for active knight play.',
          ro: 'Evită scoaterea prematură a damei și joacă activ cu calul.',
        },
        evalNote: '+0.7',
      },
    ],
  },
  {
    id: 'queens-gambit',
    eco: 'D06',
    category: 'closed',
    name: { en: "Queen's Gambit", ro: 'Gambitul Damei' },
    moves: ['d4', 'd5', 'c4'],
    difficulty: 'beginner',
    description: {
      en: 'The king of classical positional chess. White offers the c4 pawn to lure Black’s central d5 pawn away and command the center with e4.',
      ro: 'Regele șahului pozițional clasic. Albul oferă pionul c4 pentru a devia pionul central d5 și a domina centrul cu e4.',
    },
    keyIdeas: {
      en: [
        'Use the c-pawn offer to secure central dominance.',
        'If Black takes (...dxc4), recapture smoothly with e3/e4 and Bxc4.',
        'Apply long-term pressure down the semi-open c-file.',
      ],
      ro: [
        'Folosește oferta pionului c4 pentru dominație centrală.',
        'Dacă Negrul acceptă (...dxc4), recuperează elegant prin e3/e4 și Bxc4.',
        'Pune presiune constantă pe coloana c.',
      ],
    },
    traps: {
      en: 'If Black stubbornly defends c4 with ...b5?, White destroys the queenside with a4! c6? axb5 cxb5?? Qf3!',
      ro: 'Dacă Negrul apără încăpățânat c4 cu ...b5?, Albul demolează flancul cu a4! c6? axb5 cxb5?? Qf3!',
    },
    variations: [
      {
        id: 'qgd',
        name: { en: 'Declined (QGD)', ro: 'Refuzat (QGD)' },
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O'],
        summary: {
          en: 'Deep, classical battlegrounds of world championship history.',
          ro: 'Lupte clasice profunde din istoria campionatelor mondiale.',
        },
        evalNote: '+0.4',
      },
      {
        id: 'qga',
        name: { en: 'Accepted (QGA)', ro: 'Acceptat (QGA)' },
        moves: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6', 'e3', 'e6', 'Bxc4', 'c5'],
        summary: {
          en: 'Black takes the pawn only to give it back immediately for quick piece freedom.',
          ro: 'Negrul ia pionul doar pentru a-l returna rapid în schimbul unei dezvoltări libere.',
        },
        evalNote: '+0.4',
      },
      {
        id: 'albin-countergambit',
        name: { en: 'Albin Countergambit', ro: 'Contragambitul Albin' },
        moves: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4'],
        summary: {
          en: 'Sharp Romanian-origin countergambit creating an annoying passed pawn wedge on d4.',
          ro: 'Contragambit tăios de origine română (Adolf Albin), instalând un pion incomod la d4.',
        },
        evalNote: '+0.8',
      },
    ],
  },
  {
    id: 'london-system',
    eco: 'D02',
    category: 'closed',
    name: { en: 'London System', ro: 'Sistemul Londra' },
    moves: ['d4', 'd5', 'Nf3', 'Nf6', 'Bf4'],
    difficulty: 'beginner',
    description: {
      en: 'A remarkably solid and adaptable opening system. White builds a resilient pyramid (d4-e3-c3) with the dark-squared bishop outside the chain on f4.',
      ro: 'Un sistem extrem de solid și ușor de adaptat. Albul construiește o piramidă de pioni (d4-e3-c3) cu nebunul de negru activ pe f4.',
    },
    keyIdeas: {
      en: [
        'Anchor a strong knight outpost on e5 supported by d4 and f4.',
        'Keep the bishop pair safe with h3/c3 retreats.',
        'Attack patiently on the kingside with Bd3, Nd2, and Ne5.',
      ],
      ro: [
        'Ancorează un cal puternic pe câmpul e5 susținut de d4 și f4.',
        'Protejează nebunul din f4 cu h3 și c3.',
        'Atacă răbdător pe flancul regelui cu Bd3, Nd2 și Ne5.',
      ],
    },
    traps: {
      en: 'Be alert to ...c5 and ...Qb6 hitting b2; respond cleanly with c3 or Qb3.',
      ro: 'Fii atent la ...c5 și ...Qb6 atacând pionul b2; răspunde calm cu c3 sau Qb3.',
    },
    variations: [
      {
        id: 'london-pyramid',
        name: { en: 'Classical Pyramid', ro: 'Piramida clasică' },
        moves: ['d4', 'd5', 'Nf3', 'Nf6', 'Bf4', 'e6', 'e3', 'c5', 'c3', 'Nc6', 'Nbd2'],
        summary: {
          en: 'Balanced positional foundation suitable against nearly every Black setup.',
          ro: 'Fundație pozițională echilibrată împotriva aproape oricărui plan Negru.',
        },
        evalNote: '+0.2',
      },
      {
        id: 'jobava-london',
        name: { en: 'Jobava London', ro: 'Londra Jobava' },
        moves: ['d4', 'd5', 'Nc3', 'Nf6', 'Bf4', 'e6', 'Nb5'],
        summary: {
          en: 'Aggressive modern twist threatening Nc7+ forks immediately!',
          ro: 'Variantă modernă agresivă care amenință imediat furculița la c7!',
        },
        evalNote: '+0.3',
      },
    ],
  },
  {
    id: 'kings-indian',
    eco: 'E60',
    category: 'indian',
    name: { en: "King's Indian Defense", ro: 'Apărarea Indiană a Regelui' },
    moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7'],
    difficulty: 'advanced',
    description: {
      en: 'A fearless fighting weapon. Black allows White to erect a vast pawn center, then launches blistering counterattacks with ...e5 and a kingside pawn storm (...f5-...g5).',
      ro: 'O armă de luptă curajoasă. Negrul permite Albului să construiască un centru mare, apoi contraatacă furios cu ...e5 și furtună de pioni pe flancul regelui.',
    },
    keyIdeas: {
      en: [
        'Counter White’s space by breaking with ...e5 or ...c5.',
        'In closed Mar del Plata centers, attack White’s king via ...f5, ...f4, and ...g5.',
        'Keep the fianchettoed g7 bishop alive — it is the star defender and attacker.',
      ],
      ro: [
        'Contracarează spațiul Albului cu ...e5 sau ...c5.',
        'În centrele închise, atacă regele Alb prin ...f5, ...f4 și ...g5.',
        'Păstrează în viață nebunul din g7 — piesa cheie a apărării.',
      ],
    },
    traps: {
      en: 'White must react briskly on the queenside (c5, Rc1, Nb5) or Black’s ...f4-g5-g4 wave mates rapidly.',
      ro: 'Albul trebuie să contraatace rapid pe flancul damei, altfel valul ...f4-g5-g4 dă mat.',
    },
    variations: [
      {
        id: 'kid-classical',
        name: { en: 'Classical Mar del Plata', ro: 'Varianta clasică Mar del Plata' },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O', 'Be2', 'e5', 'O-O', 'Nc6', 'd5', 'Ne7'],
        summary: {
          en: 'The ultimate opposite-wing race in chess.',
          ro: 'Cursa supremă pe flancuri opuse din șah.',
        },
        evalNote: '+0.6',
      },
      {
        id: 'kid-samisch',
        name: { en: 'Sämisch Variation', ro: 'Varianta Sämisch' },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'f3'],
        summary: {
          en: 'Concrete, solid setup reinforcing e4 and preparing Be3-Qd2-g4.',
          ro: 'Sistem concret care întărește e4 și pregătește Be3-Qd2-g4.',
        },
        evalNote: '+0.7',
      },
    ],
  },
  {
    id: 'nimzo-indian',
    eco: 'E20',
    category: 'indian',
    name: { en: 'Nimzo-Indian Defense', ro: 'Apărarea Nimzo-Indiană' },
    moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'],
    difficulty: 'intermediate',
    description: {
      en: 'Aron Nimzowitsch’s hypermodern masterpiece. Black controls the central e4 square with pieces instead of pawns, pinning the c3 knight immediately.',
      ro: 'Capodopera hipermodernă a lui Nimzowitsch. Negrul controlează câmpul e4 cu piese, legând imediat calul din c3.',
    },
    keyIdeas: {
      en: [
        'Prevent White from playing e4 freely.',
        'Trade the bishop on c3 if White loses time, then blockade the doubled c-pawns.',
        'Fight for central flexibility with ...c5, ...d5, or ...b6.',
      ],
      ro: [
        'Împiedică Albul să joace liber e4.',
        'Schimbă nebunul pe c3 când poți și blochează pionii dublați de pe c.',
        'Păstrează flexibilitate centrală cu ...c5, ...d5 sau ...b6.',
      ],
    },
    traps: {
      en: 'White’s bishop pair becomes devastating if Black closes the center poorly without blockading light squares.',
      ro: 'Perechea de nebuni a Albului devine devastatoare dacă Negrul nu blochează câmpurile albe.',
    },
    variations: [
      {
        id: 'nimzo-rubinstein',
        name: { en: 'Rubinstein Variation', ro: 'Varianta Rubinstein' },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'e3', 'O-O', 'Bd3', 'd5', 'Nf3', 'c5'],
        summary: {
          en: 'Rich, balanced positional main line played at every level.',
          ro: 'Linie pozițională bogată și echilibrată jucată la toate nivelurile.',
        },
        evalNote: '+0.2',
      },
      {
        id: 'nimzo-samisch',
        name: { en: 'Sämisch (4.a3)', ro: 'Varianta Sämisch (4.a3)' },
        moves: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'a3', 'Bxc3+', 'bxc3'],
        summary: {
          en: 'Direct challenge: White accepts doubled pawns for the bishop pair and big center.',
          ro: 'Albul acceptă pionii dublați în schimbul perechii de nebuni și al centrului mare.',
        },
        evalNote: '+0.3',
      },
    ],
  },
  {
    id: 'benko-gambit',
    eco: 'A57',
    category: 'gambit',
    name: { en: 'Benko Gambit', ro: 'Gambitul Benko' },
    moves: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5'],
    difficulty: 'advanced',
    description: {
      en: 'A positional gambit masterpiece! Black sacrifices the b-pawn permanently for open a- and b-files, relentless pressure on White’s queenside, and effortless piece activity.',
      ro: 'Un gambit pozițional genial! Negrul sacrifică definitiv un pion pentru coloanele deschise a și b și presiune nesfârșită pe flancul damei.',
    },
    keyIdeas: {
      en: [
        'Fianchetto the dark-squared bishop to g7 to rake down the long diagonal.',
        'Double rooks on the open a- and b-files.',
        'Maintain pressure even into the endgame — compensation lasts long!',
      ],
      ro: [
        'Fianchetează nebunul la g7 pentru a controla marea diagonală.',
        'Dublează turnurile pe coloanele deschise a și b.',
        'Compensația persistă adesea chiar și în final.',
      ],
    },
    traps: {
      en: 'Avoid accepting blindly if you don’t know how to untangle White’s queenside rook and bishop.',
      ro: 'Nu accepta orbește gambitul dacă nu știi cum să neutralizezi presiunea pe flancul damei.',
    },
    variations: [
      {
        id: 'benko-accepted',
        name: { en: 'Accepted Main Line', ro: 'Varianta acceptată' },
        moves: ['d4', 'Nf6', 'c4', 'c5', 'd5', 'b5', 'cxb5', 'a6', 'bxa6', 'Bxa6', 'Nc3', 'd6', 'e4', 'Bxf1', 'Kxf1', 'g6'],
        summary: {
          en: 'White loses castling rights while Black glides into full queenside compensation.',
          ro: 'Albul pierde dreptul la rocadă iar Negrul primește compensație pozițională completă.',
        },
        evalNote: '+0.6',
      },
    ],
  },
  {
    id: 'budapest-gambit',
    eco: 'A52',
    category: 'gambit',
    name: { en: 'Budapest Gambit', ro: 'Gambitul Budapesta' },
    moves: ['d4', 'Nf6', 'c4', 'e5'],
    difficulty: 'intermediate',
    description: {
      en: 'An energetic surprise weapon against 1.d4. Black sacrifices a pawn to unleash knights onto e4/g4 and create quick kingside threats.',
      ro: 'O armă surpriză energică contra 1.d4. Negrul sacrifică un pion pentru a lansa caii spre e4/g4 și a crea amenințări rapide.',
    },
    keyIdeas: {
      en: [
        'Play ...Ng4 immediately to recapture on e5 with active pieces.',
        'Target White’s f2 square and weak e5 pawn.',
        'Watch for the classic smothered mate motif with ...Nd3#.',
      ],
      ro: [
        'Joacă ...Ng4 imediat pentru a recupera pionul e5 cu piese active.',
        'Țintește punctul f2 și pionul izolat e5.',
        'Urmărește celebra idee de mat sufocat cu ...Nd3#.',
      ],
    },
    traps: {
      en: 'Smothered mate trap: 1.d4 Nf6 2.c4 e5 3.dxe5 Ng4 4.Bf4 Nc6 5.Nf3 Bb4+ 6.Nbd2 Qe7 7.a3 Ngxe5 8.axb4?? Nd3#!',
      ro: 'Capcana matului sufocat: după ...Bb4+, ...Qe7, 7.a3 Ngxe5 8.axb4?? Nd3# este mat!',
    },
    variations: [
      {
        id: 'budapest-adler',
        name: { en: 'Adler Variation (4.Nf3)', ro: 'Varianta Adler (4.Nf3)' },
        moves: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ng4', 'Nf3', 'Nc6', 'Bf4', 'Bb4+', 'Nbd2', 'Qe7'],
        summary: {
          en: 'Rich tactical battle where Black recovers the pawn quickly.',
          ro: 'Luptă tactică bogată în care Negrul recuperează rapid pionul.',
        },
        evalNote: '+0.8',
      },
      {
        id: 'budapest-fajarowicz',
        name: { en: 'Fajarowicz Variation', ro: 'Varianta Fajarowicz' },
        moves: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ne4'],
        summary: {
          en: 'Tricky sideline keeping the knight aggressively placed on e4.',
          ro: 'Variantă plină de trucuri cu calul plasat agresiv la e4.',
        },
        evalNote: '+1.0',
      },
    ],
  },
  {
    id: 'english-opening',
    eco: 'A10',
    category: 'flank',
    name: { en: 'English Opening', ro: 'Deschiderea Engleză' },
    moves: ['c4'],
    difficulty: 'intermediate',
    description: {
      en: 'A flexible, hypermodern flank opening fighting for the d5 square from afar. Often transposes into favorable Sicilian Reversed, Queen’s Gambit, or Indian structures.',
      ro: 'O deschidere de flanc flexibilă, hipermodernă, care controlează câmpul d5 de la distanță și permite numeroase transpoziții.',
    },
    keyIdeas: {
      en: [
        'Combine c4 with g3, Bg2, and Nc3 to hammer the long diagonal.',
        'Maintain flexible central pawns before deciding on d3 or d4.',
        'Adapt smoothly against 1...e5 (Reversed Sicilian) or 1...c5 (Symmetrical).',
      ],
      ro: [
        'Combină c4 cu g3, Bg2 și Nc3 pentru a domina marea diagonală.',
        'Păstrează flexibilitatea centrului înainte de a alege d3 sau d4.',
        'Adaptează-te ușor împotriva 1...e5 sau 1...c5.',
      ],
    },
    traps: {
      en: 'Don’t neglect central development if Black plays aggressively with ...d5 or ...e5 and ...f5.',
      ro: 'Nu neglija dezvoltarea centrală dacă Negrul atacă devreme cu ...d5 sau ...e5 și ...f5.',
    },
    variations: [
      {
        id: 'english-reversed-sicilian',
        name: { en: 'Reversed Sicilian (1...e5)', ro: 'Siciliană inversată (1...e5)' },
        moves: ['c4', 'e5', 'Nc3', 'Nf6', 'g3', 'd5', 'cxd5', 'Nxd5', 'Bg2'],
        summary: {
          en: 'White plays a Sicilian Dragon with an extra tempo.',
          ro: 'Albul joacă un fel de Siciliană Dragon cu un tempo în plus.',
        },
        evalNote: '+0.2',
      },
      {
        id: 'english-symmetrical',
        name: { en: 'Symmetrical (1...c5)', ro: 'Simetrică (1...c5)' },
        moves: ['c4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6', 'Bg2', 'Bg7', 'Nf3'],
        summary: {
          en: 'Subtle maneuvering battle rewarding deep positional judgment.',
          ro: 'Luptă subtilă de manevre ce recompensează judecata pozițională.',
        },
        evalNote: '+0.2',
      },
    ],
  },
  {
    id: 'englund-gambit',
    eco: 'A40',
    category: 'gambit',
    name: { en: 'Englund Gambit', ro: 'Gambitul Englund' },
    moves: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7'],
    difficulty: 'beginner',
    description: {
      en: 'A bold, cheeky counter-gambit against 1.d4 trying to catch White with quick queen forks and a back-rank checkmate trap.',
      ro: 'Un contragambit îndrăzneț contra 1.d4 care încearcă să surprindă Albul cu furculițe rapide și un mat pe ultima linie.',
    },
    keyIdeas: {
      en: [
        'Attack e5 repeatedly with ...Nc6, ...Qe7, and ...Qb4+.',
        'If playing White, stay calm — 4.Bf4 Qb4+ 5.Bd2! Qxb2 6.Nc3! gives White a winning attack.',
      ],
      ro: [
        'Atacă pionul e5 prin ...Nc6, ...Qe7 și ...Qb4+.',
        'Cu Albul, joacă calm: 5.Bd2! Qxb2 6.Nc3! câștigă rapid datorită dezvoltării.',
      ],
    },
    traps: {
      en: 'Classic cheapo: 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Bc3?? Bb4! wins White’s rook or bishop.',
      ro: 'Capcana clasică: 4.Bf4 Qb4+ 5.Bd2 Qxb2 6.Bc3?? Bb4! câștigă turnul sau nebunul Albului.',
    },
    variations: [
      {
        id: 'englund-refuted',
        name: { en: 'Refutation (6.Nc3)', ro: 'Combaterea corectă (6.Nc3)' },
        moves: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7', 'Bf4', 'Qb4+', 'Bd2', 'Qxb2', 'Nc3'],
        summary: {
          en: 'White sacrifices b2 only to trap Black’s queen and unleash Rb1 and Nd5.',
          ro: 'Albul lasă b2 pentru a lansa Rb1 și Nd5 asupra damei blocate.',
        },
        evalNote: '+2.3',
      },
    ],
  },
  {
    id: 'philidor-defense',
    eco: 'C41',
    category: 'open',
    name: { en: 'Philidor Defense', ro: 'Apărarea Philidor' },
    moves: ['e4', 'e5', 'Nf3', 'd6', 'd4'],
    difficulty: 'beginner',
    description: {
      en: 'A resilient, compact defense reinforcing e5 with the d-pawn. Solid against premature tactics, though Black must play actively to avoid getting cramped.',
      ro: 'O apărare compactă și rezistentă care întărește pionul e5 cu pionul d. Solidă, dar Negrul trebuie să caute activitate pentru a nu rămâne înghesuit.',
    },
    keyIdeas: {
      en: [
        'Keep the center sturdy with ...Nf6, ...Nbd7, and ...Be7.',
        'Avoid weakening f7 prematurely before castling.',
        'Challenge White’s center later with ...c6 and ...b5 or ...exd4.',
      ],
      ro: [
        'Menține centrul solid cu ...Nf6, ...Nbd7 și ...Be7.',
        'Evită slăbirea punctului f7 înainte de rocadă.',
        'Contestă centrul mai târziu cu ...c6 și ...exd4.',
      ],
    },
    traps: {
      en: '3...Bg4? 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 gives White Morphy’s famous Opera Game attack!',
      ro: '3...Bg4? 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 oferă Albului faimosul atac din Partida de la Operă!',
    },
    variations: [
      {
        id: 'philidor-hanham',
        name: { en: 'Hanham Variation', ro: 'Varianta Hanham' },
        moves: ['e4', 'e5', 'Nf3', 'd6', 'd4', 'Nd7', 'Bc4', 'c6', 'O-O', 'Be7'],
        summary: {
          en: 'Tough, flexible fortress where Black counters cleanly once developed.',
          ro: 'Fortăreață flexibilă în care Negrul contraatacă după terminarea dezvoltării.',
        },
        evalNote: '+0.6',
      },
    ],
  },
  {
    id: 'petrov-defense',
    eco: 'C42',
    category: 'open',
    name: { en: 'Petrov (Russian) Defense', ro: 'Apărarea Petrov (Rusă)' },
    moves: ['e4', 'e5', 'Nf3', 'Nf6'],
    difficulty: 'intermediate',
    description: {
      en: 'A rock-solid counterattacking reply to 2.Nf3. Instead of defending e5 passively, Black immediately counterattacks White’s e4 pawn.',
      ro: 'Un răspuns ultra-solid la 2.Nf3. În loc să apere pasiv pionul e5, Negrul contraatacă imediat pionul e4.',
    },
    keyIdeas: {
      en: [
        'Push White’s knight away with ...d6 before capturing on e4.',
        'Maintain symmetrical, ultra-safe central structures.',
        'Aim for equal endgames with zero structural weaknesses.',
      ],
      ro: [
        'Alungă mai întâi calul Albului cu ...d6 înainte de a captura pe e4.',
        'Păstrează structuri centrale simetrice și sigure.',
        'Vizează finaluri echilibrate fără slăbiciuni structurale.',
      ],
    },
    traps: {
      en: 'Never mimic blindly: 3.Nxe5 Nxe4?? 4.Qe2! wins the knight immediately or opens fatal discovered check.',
      ro: 'Nu copia orbește: 3.Nxe5 Nxe4?? 4.Qe2! câștigă imediat calul prin șah descoperit.',
    },
    variations: [
      {
        id: 'petrov-classical',
        name: { en: 'Classical Main Line', ro: 'Linia principală clasică' },
        moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4', 'd4', 'd5', 'Bd3'],
        summary: {
          en: 'Balanced grandmaster staple featuring safe kings and open central play.',
          ro: 'Alegere clasică de mare maestru cu regi siguri și joc central deschis.',
        },
        evalNote: '+0.3',
      },
    ],
  },
  {
    id: 'pirc-defense',
    eco: 'B07',
    category: 'semiOpen',
    name: { en: 'Pirc Defense', ro: 'Apărarea Pirc' },
    moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6'],
    difficulty: 'intermediate',
    description: {
      en: 'A hypermodern, dynamic defense inviting White to construct a big pawn center so Black can undermine it with ...Bg7, ...O-O, and ...c5 or ...e5.',
      ro: 'O apărare hipermodernă și dinamică ce invită Albul să construiască un centru mare pentru a-l submina cu ...Bg7, ...O-O și ...c5 sau ...e5.',
    },
    keyIdeas: {
      en: [
        'Fianchetto swiftly with ...g6 and ...Bg7.',
        'Castle early before launching central counterplay.',
        'Strike White’s center with ...c5 or ...e5.',
      ],
      ro: [
        'Fianchetează rapid cu ...g6 și ...Bg7.',
        'Fă rocada devreme înaintea contraatacului central.',
        'Lovește centrul Albului cu ...c5 sau ...e5.',
      ],
    },
    traps: {
      en: 'Against the sharp Austrian Attack (4.f4), Black must react dynamically or get pushed off the board.',
      ro: 'Împotriva Atacului Austriac (4.f4), Negrul trebuie să joace foarte activ pentru a nu fi strivit.',
    },
    variations: [
      {
        id: 'pirc-austrian',
        name: { en: 'Austrian Attack', ro: 'Atacul Austriac' },
        moves: ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'f4', 'Bg7', 'Nf3', 'O-O'],
        summary: {
          en: 'White’s most aggressive attempt with three central pawns charging forward.',
          ro: 'Cea mai agresivă încercare a Albului cu trei pioni centrali avansați.',
        },
        evalNote: '+0.8',
      },
    ],
  },
  {
    id: 'slav-defense',
    eco: 'D10',
    category: 'closed',
    name: { en: 'Slav Defense', ro: 'Apărarea Slavă' },
    moves: ['d4', 'd5', 'c4', 'c6'],
    difficulty: 'intermediate',
    description: {
      en: 'One of the safest and most dependable defenses to the Queen’s Gambit. Black reinforces d5 with c6 while keeping the c8-bishop completely free.',
      ro: 'Una dintre cele mai sigure apărări contra Gambitului Damei. Negrul susține d5 cu c6 păstrând nebunul din c8 complet liber.',
    },
    keyIdeas: {
      en: [
        'Develop ...Bf5 or ...Bg4 before closing the diagonal with ...e6.',
        'Be prepared to capture ...dxc4 and hold queenside space with ...b5 in sharp lines.',
        'Keep a remarkably clean, resilient pawn structure.',
      ],
      ro: [
        'Dezvoltă ...Bf5 sau ...Bg4 înainte de a închide diagonala cu ...e6.',
        'Fii pregătit pentru ...dxc4 și ...b5 în liniile tactice.',
        'Păstrează o structură curată și rezistentă de pioni.',
      ],
    },
    traps: {
      en: 'After 3.Nf3 Nf6 4.Nc3 dxc4 5.a4 Bf5, failing to control e5 allows strong White central expansion.',
      ro: 'După ...dxc4 5.a4 Bf5, neglijarea câmpului e5 permite Albului să domine centrul.',
    },
    variations: [
      {
        id: 'semi-slav',
        name: { en: 'Semi-Slav Setup', ro: 'Varianta Semi-Slavă' },
        moves: ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'e6'],
        summary: {
          en: 'Combines the solidity of the Slav and QGD with sharp Meran counterplay.',
          ro: 'Combină soliditatea Slavei cu contraatacul dinamic din varianta Meran.',
        },
        evalNote: '+0.3',
      },
    ],
  },
  {
    id: 'grunfeld-defense',
    eco: 'D80',
    category: 'indian',
    name: { en: 'Grünfeld Defense', ro: 'Apărarea Grünfeld' },
    moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5'],
    difficulty: 'advanced',
    description: {
      en: 'A fearless hypermodern defense championed by Kasparov and Fischer. Black willingly gives White a giant center, then blasts it apart with piece pressure.',
      ro: 'O apărare hipermodernă neînfricată, preferată de Kasparov și Fischer. Negrul cedează centrul pentru a-l demola apoi cu presiune maximă de piese.',
    },
    keyIdeas: {
      en: [
        'Target White’s d4 pawn directly with ...Bg7, ...c5, ...Nc6, and ...Bg4.',
        'Use the open queenside diagonals and files for constant counterplay.',
        'Create a passed queenside pawn majority in the endgame.',
      ],
      ro: [
        'Atacă direct pionul d4 cu ...Bg7, ...c5, ...Nc6 și ...Bg4.',
        'Folosește diagonalele deschise pentru contraatac continuu.',
        'Creează o majoritate de pioni pe flancul damei în final.',
      ],
    },
    traps: {
      en: 'White’s Exchange Variation creates a monster center — Black must know exact ...c5 and ...Bg4 breaks.',
      ro: 'În varianta de schimb, Negrul trebuie să cunoască rupturile exacte cu ...c5 și ...Bg4.',
    },
    variations: [
      {
        id: 'grunfeld-exchange',
        name: { en: 'Exchange Variation', ro: 'Varianta de schimb' },
        moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'cxd5', 'Nxd5', 'e4', 'Nxc3', 'bxc3', 'Bg7'],
        summary: {
          en: 'White builds a classic center while Black relentlessly attacks d4.',
          ro: 'Albul construiește un centru clasic în timp ce Negrul atacă neîncetat câmpul d4.',
        },
        evalNote: '+0.4',
      },
    ],
  },
  {
    id: 'reti-opening',
    eco: 'A04',
    category: 'flank',
    name: { en: 'Réti Opening', ro: 'Deschiderea Réti' },
    moves: ['Nf3', 'd5', 'c4'],
    difficulty: 'intermediate',
    description: {
      en: 'Richárd Réti’s quintessential hypermodern opening: control the center from the wings using knights and fianchettoed bishops before committing central pawns.',
      ro: 'Deschiderea hipermodernă clasică a lui Réti: controlează centrul de pe flancuri cu caii și nebunii fianchetați înainte de a muta pionii centrali.',
    },
    keyIdeas: {
      en: [
        'Combine Nf3, c4, g3, and Bg2 to apply flexible diagonal pressure.',
        'Transpose seamlessly into Catalan, English, or Queen’s Gambit setups.',
        'Exploit overextended Black central pawns.',
      ],
      ro: [
        'Combină Nf3, c4, g3 și Bg2 pentru presiune flexibilă pe diagonale.',
        'Permite transpoziții elegante în Catalană, Engleză sau Gambitul Damei.',
        'Exploatează pionii centrali avansați prea devreme.',
      ],
    },
    traps: {
      en: 'If Black defends c4 stubbornly with ...dxc4, White smoothly regains it with Na3 or Qa4+.',
      ro: 'Dacă Negrul ia pionul cu ...dxc4, Albul îl recuperează ușor cu Na3 sau Qa4+.',
    },
    variations: [
      {
        id: 'reti-fianchetto',
        name: { en: 'King’s Indian Attack / Double Fianchetto', ro: 'Dublu fianchetto' },
        moves: ['Nf3', 'd5', 'c4', 'd4', 'e3', 'c5', 'exd4', 'cxd4', 'g3', 'Nc6', 'Bg2'],
        summary: {
          en: 'Dynamic Benoni-reversed structure with huge pressure on the long diagonal.',
          ro: 'Structură dinamică cu presiune puternică pe marea diagonală.',
        },
        evalNote: '+0.2',
      },
    ],
  },
  {
    id: 'alekhine-defense',
    eco: 'B02',
    category: 'semiOpen',
    name: { en: "Alekhine's Defense", ro: 'Apărarea Alehin' },
    moves: ['e4', 'Nf6', 'e5', 'Nd5'],
    difficulty: 'advanced',
    description: {
      en: 'A provocative defense where Black tempts White’s pawns forward aggressively in hopes of overextending and dismantling them later.',
      ro: 'O apărare provocatoare în care Negrul atrage pionii Albului înainte pentru a-i ataca și demonta ulterior.',
    },
    keyIdeas: {
      en: [
        'Dance the knight through d5-b6 while White pushes e5, c4, and d4.',
        'Strike back sharply against White’s broad pawn front with ...d6 and ...c5.',
        'Ideal for creative players comfortable defending temporarily cramped positions.',
      ],
      ro: [
        'Retrage calul prin d5-b6 în timp ce Albul avansează pionii.',
        'Atacă frontul întins al Albului prin ...d6 și ...c5.',
        'Potrivită pentru jucători creativi care iubesc pozițiile asimetrice.',
      ],
    },
    traps: {
      en: 'Four Pawns Attack (2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.f4) punishes passive play swiftly.',
      ro: 'Atacul celor Patru Pioni (4.c4 Nb6 5.f4) pedepsește rapid orice mutare pasivă.',
    },
    variations: [
      {
        id: 'alekhine-modern',
        name: { en: 'Modern Variation (4.Nf3)', ro: 'Varianta modernă (4.Nf3)' },
        moves: ['e4', 'Nf6', 'e5', 'Nd5', 'd4', 'd6', 'Nf3', 'Bg4', 'Be2'],
        summary: {
          en: 'Sensible, principled approach giving White a pleasant space advantage.',
          ro: 'Abordare principială ce oferă Albului un avantaj plăcut de spațiu.',
        },
        evalNote: '+0.6',
      },
    ],
  },
];
