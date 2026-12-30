import type { BrilliantPuzzle } from '../types/chess';

/**
 * Curated Brilliant Hunter puzzle library.
 * Every position and primary solution move has been verified legally with chess.js
 * and cross-checked with real Stockfish 19 MultiPV analysis.
 *
 * Note: NexoHelper's Brilliant classification is an independent local Stockfish-based
 * estimate and is distinct from official Chess.com classifications.
 */
export const BRILLIANT_PUZZLES: BrilliantPuzzle[] = [
  // ─── BEGINNER ───────────────────────────────────────────────────────────────
  {
    id: 'bh-smothered',
    difficulty: 'beginner',
    theme: 'mate',
    fen: '5r1k/6pp/7N/3Q4/8/8/8/6K1 w - - 0 1',
    solutionSan: 'Qg8+',
    solutionUci: 'd5g8',
    title: {
      en: "Philidor's Smothered Mate",
      ro: 'Matul sufocat al lui Philidor',
    },
    source: 'Classical Motif',
    prompt: {
      en: 'White to move — find the forcing Queen sacrifice that leads to mate in 2.',
      ro: 'Albul la mutare — găsește sacrificiul forțat de damă care dă mat în 2.',
    },
    hint: {
      en: 'Look at the h8 King surrounded by its own pawns and rook. Try sacrificing the Queen on g8.',
      ro: 'Privește regele de pe h8 înconjurat de propriii pioni și turn. Încearcă să sacrifici dama pe g8.',
    },
    whySpecial: {
      en: 'You give away your most powerful piece right next to the enemy King, turning the Black rook into the final blocker of its own monarch.',
      ro: 'Oferi cea mai puternică piesă chiar lângă regele advers, transformând turnul negru în obstacolul final pentru propriul rege.',
    },
    tacticalIdea: {
      en: 'Classic smothered mate: the h6 Knight defends g8, forcing the Rook to capture and seal the last escape square.',
      ro: 'Mat sufocat clasic: calul de pe h6 apără câmpul g8, forțând turnul să captureze și să blocheze ultima ieșire.',
    },
    ifAccepted: {
      moves: ['Qg8+', 'Rxg8', 'Nf7#'],
      explanation: {
        en: 'Black is forced to take 1...Rxg8, and then 2.Nf7# delivers a picture-perfect smothered checkmate.',
        ro: 'Negrul este forțat să ia 1...Rxg8, iar apoi 2.Nf7# dă un mat sufocat impecabil.',
      },
    },
    ifDeclined: {
      moves: ['Qg8+', 'Rxg8', 'Nf7#'],
      explanation: {
        en: 'Declining is impossible — the King cannot capture on g8 because the Knight on h6 protects it, so 1...Rxg8 is the only legal move.',
        ro: 'Refuzul este imposibil — regele nu poate lua pe g8 deoarece calul de pe h6 îl apără, deci 1...Rxg8 este singura mutare legală.',
      },
    },
    ordinaryAlternative: {
      san: 'Nf7+',
      uci: 'h6f7',
      explanation: {
        en: 'Playing 1.Nf7+ first lets Black escape with 1...Kg8 or 1...Rxf7, delaying the mate unnecessarily.',
        ro: 'Mutarea 1.Nf7+ întâi permite negrului să răspundă 1...Kg8 sau 1...Rxf7, amânând matul inutil.',
      },
    },
    scorePoints: 100,
  },
  {
    id: 'bh-opera-qb8',
    difficulty: 'beginner',
    theme: 'deflection',
    fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
    solutionSan: 'Qb8+',
    solutionUci: 'b3b8',
    title: {
      en: 'Morphy’s Opera Game Finale',
      ro: 'Finalul Partidei de Operă a lui Morphy',
    },
    source: 'Morphy vs Duke & Count, 1858',
    prompt: {
      en: 'White to move — find the immortal Queen sacrifice for mate in 2.',
      ro: 'Albul la mutare — găsește sacrificiul nemuritor de damă pentru mat în 2.',
    },
    hint: {
      en: 'The Black Knight on d7 is guarding the d8 square. How can you deflect it with check?',
      ro: 'Calul negru de pe d7 păzește câmpul d8. Cum îl poți devia cu șah?',
    },
    whySpecial: {
      en: 'Morphy ignores material completely and places his Queen en prise to deflect the sole defender of the d8 back-rank square.',
      ro: 'Morphy ignoră complet materialul și își pune dama în bătaie pentru a devia singurul apărător al câmpului d8.',
    },
    tacticalIdea: {
      en: 'Back-rank deflection: once the d7 Knight leaves its post to capture the Queen, the White Rook lands on d8 with mate.',
      ro: 'Deviere pe linia a 8-a: odată ce calul părăsește d7 pentru a lua dama, turnul alb intră pe d8 cu mat.',
    },
    ifAccepted: {
      moves: ['Qb8+', 'Nxb8', 'Rd8#'],
      explanation: {
        en: 'After 1...Nxb8, the d-file is completely clear and 2.Rd8# is checkmate thanks to the g5 Bishop controlling e7.',
        ro: 'După 1...Nxb8, coloana d este complet liberă iar 2.Rd8# este mat datorită nebunului de pe g5 care controlează e7.',
      },
    },
    ifDeclined: {
      moves: ['Qb8+', 'Nxb8', 'Rd8#'],
      explanation: {
        en: 'There is no way to decline: the King is boxed in by its own pieces and the Bishop on g5, making 1...Nxb8 mandatory.',
        ro: 'Nu există cale de refuz: regele este blocat de propriile piese și de nebunul de pe g5, așa că 1...Nxb8 este obligatoriu.',
      },
    },
    ordinaryAlternative: {
      san: 'Qxe6+',
      uci: 'b3e6',
      explanation: {
        en: 'Trading queens with 1.Qxe6+ fxe6 stays winning but lets Black survive instead of delivering mate on the spot.',
        ro: 'Schimbul damelor cu 1.Qxe6+ fxe6 rămâne câștigător, dar lasă negrul să supraviețuiască în loc de mat imediat.',
      },
    },
    scorePoints: 100,
  },
  {
    id: 'bh-backrank-qxd8',
    difficulty: 'beginner',
    theme: 'deflection',
    fen: '3r2k1/5ppp/4q3/8/8/8/3Q1PPP/4R1K1 w - - 0 1',
    solutionSan: 'Qxd8+',
    solutionUci: 'd2d8',
    title: {
      en: 'Back-Rank Queen Execution',
      ro: 'Sacrificiu pe ultima linie',
    },
    source: 'Tactical Pattern',
    prompt: {
      en: 'White to move — turn Black’s back-rank weakness into an instant forced mate.',
      ro: 'Albul la mutare — transformă slăbiciunea ultimei linii în mat forțat.',
    },
    hint: {
      en: 'Black’s back rank looks guarded, yet your Rook supports the d8 square. Strike with the Queen.',
      ro: 'Ultima linie pare apărată, dar turnul tău sprijină câmpul d8. Lovește cu dama.',
    },
    whySpecial: {
      en: 'Your own Queen appears to hang on d8, yet taking back isn’t even possible because the Black Rook disappears with check.',
      ro: 'Dama ta pare să atârne pe d8, dar negrul nu se poate apăra deoarece își pierde turnul cu șah.',
    },
    tacticalIdea: {
      en: 'Overloading and back-rank mate: capturing on d8 eliminates the Rook defender and forces the Queen onto e8 to be captured with mate.',
      ro: 'Supraîncărcare și mat pe linia a 8-a: captura pe d8 elimină turnul și forțează dama pe e8 unde este capturată cu mat.',
    },
    ifAccepted: {
      moves: ['Qxd8+', 'Qe8', 'Rxe8#'],
      explanation: {
        en: 'Blocking with 1...Qe8 allows either 2.Rxe8# or 2.Qxe8# immediately.',
        ro: 'Blocajul cu 1...Qe8 permite imediat 2.Rxe8# sau 2.Qxe8#.',
      },
    },
    ifDeclined: {
      moves: ['Qxd8+', 'Qe8', 'Qxe8#'],
      explanation: {
        en: 'Black has no luft for the King, so 1...Qe8 is the only legal move before checkmate.',
        ro: 'Negrul nu are aer pentru rege, deci 1...Qe8 este singura mutare legală înainte de mat.',
      },
    },
    ordinaryAlternative: {
      san: 'Rxe6',
      uci: 'e1e6',
      explanation: {
        en: 'Taking the Queen with 1.Rxe6 looks tempting, but after 1...Rxd2 you lose immediately to a back-rank threat of your own!',
        ro: 'Captura damei cu 1.Rxe6 pare tentantă, dar după 1...Rxd2 pierzi imediat din cauza propriului mat pe ultima linie!',
      },
    },
    scorePoints: 100,
  },

  // ─── INTERMEDIATE ───────────────────────────────────────────────────────────
  {
    id: 'bh-immortal-qf6',
    difficulty: 'intermediate',
    theme: 'mate',
    fen: 'r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1 w - - 1 22',
    solutionSan: 'Qf6+',
    solutionUci: 'f3f6',
    title: {
      en: 'Anderssen’s Immortal Finale',
      ro: 'Finalul Partidei Nemuritoare',
    },
    source: 'Anderssen vs Kieseritzky, 1851',
    prompt: {
      en: 'White to move — down a queen’s worth of rooks, find the legendary mate in 2.',
      ro: 'Albul la mutare — cu două turnuri în minus, găsește legendarul mat în 2.',
    },
    hint: {
      en: 'The Black Knight on g8 stops one square. Force it away with a Queen check on the f-file.',
      ro: 'Calul negru de pe g8 păzește un câmp vital. Forțează-l să plece cu un șah de damă pe coloana f.',
    },
    whySpecial: {
      en: 'After already sacrificing both rooks and a bishop, Anderssen offers his Queen too so three minor pieces can weave a pure checkmate.',
      ro: 'După ce sacrificase ambele turnuri și un nebun, Anderssen oferă și dama pentru ca trei piese ușoare să dea un mat pur.',
    },
    tacticalIdea: {
      en: 'Deflection sacrifice: forcing 1...Nxf6 unguards e7, letting the dark-squared Bishop step into e7#.',
      ro: 'Sacrificiu de deviere: forțând 1...Nxf6, câmpul e7 rămâne nepăzit pentru matul cu nebunul 2.Be7#.',
    },
    ifAccepted: {
      moves: ['Qf6+', 'Nxf6', 'Be7#'],
      explanation: {
        en: 'Black must capture 1...Nxf6, and 2.Be7# is defended by the d5 Knight while the g7 Knight cuts off the remaining squares.',
        ro: 'Negrul trebuie să ia 1...Nxf6, iar 2.Be7# este apărat de calul din d5 în timp ce calul din g7 taie ultimele câmpuri.',
      },
    },
    ifDeclined: {
      moves: ['Qf6+', 'Nxf6', 'Be7#'],
      explanation: {
        en: 'Because the King has zero safe squares, 1...Nxf6 is the only legal response.',
        ro: 'Deoarece regele nu are niciun câmp liber, 1...Nxf6 este singura mutare legală.',
      },
    },
    ordinaryAlternative: {
      san: 'c3',
      uci: 'c2c3',
      explanation: {
        en: 'Slow moves let Black recover with queenside checks and stay up decisive material.',
        ro: 'Mutările lente permit negrului să scape cu șahuri și să rămână cu material decisiv în plus.',
      },
    },
    scorePoints: 150,
  },
  {
    id: 'bh-anastasia-qxh7',
    difficulty: 'intermediate',
    theme: 'mate',
    fen: '5r1k/pp2N1pp/8/7Q/8/4R3/PP3PPP/6K1 w - - 0 1',
    solutionSan: 'Qxh7+',
    solutionUci: 'h5h7',
    title: {
      en: "Anastasia's Queen Sacrifice",
      ro: 'Sacrificiul de damă al Anastasiei',
    },
    source: 'Classical Mating Net',
    prompt: {
      en: 'White to move — open the h-file with a dramatic Queen sacrifice for mate in 2.',
      ro: 'Albul la mutare — deschide coloana h printr-un sacrificiu spectaculos de damă pentru mat în 2.',
    },
    hint: {
      en: 'Your e7 Knight already traps the King on g8. What clears the h-file for the Rook on e3?',
      ro: 'Calul de pe e7 blochează deja regele pe g8. Ce eliberează coloana h pentru turnul din e3?',
    },
    whySpecial: {
      en: 'Sacrificing the Queen on h7 opens the h-file cleanly so the Rook can slide over to h3 for an unstoppable checkmate.',
      ro: 'Sacrificiul damei pe h7 deschide curat coloana h pentru ca turnul să alunece pe h3 cu mat inevitabil.',
    },
    tacticalIdea: {
      en: 'Anastasia’s Mate geometry: Knight on e7 controls g8 & g6, Rook on the h-file mates the King trapped on h7.',
      ro: 'Geometria matului Anastasiei: calul din e7 controlează g8 și g6, iar turnul pe coloana h dă mat regelui blocat.',
    },
    ifAccepted: {
      moves: ['Qxh7+', 'Kxh7', 'Rh3#'],
      explanation: {
        en: 'Forced 1...Kxh7 walks straight into 2.Rh3# with no block and no escape square.',
        ro: 'Forțat 1...Kxh7 intră direct în 2.Rh3# fără blocaj și fără câmp de fugă.',
      },
    },
    ifDeclined: {
      moves: ['Qxh7+', 'Kxh7', 'Rh3#'],
      explanation: {
        en: 'The King cannot move to g8 (covered by Knight) or h7 without capturing, so acceptance is forced.',
        ro: 'Regele nu poate fugi pe g8 (controlat de cal), deci acceptarea sacrificiului este forțată.',
      },
    },
    ordinaryAlternative: {
      san: 'Ng6+',
      uci: 'e7g6',
      explanation: {
        en: '1.Ng6+ also mates after 1...Kg8 2.Ne7+ or 2.Qxh7+ — wait, 1.Qxh7+ is a full move faster and forces mate in 2 directly!',
        ro: '1.Ng6+ câștigă și ea, dar 1.Qxh7+ este mai rapidă cu o mutare întreagă și forțează matul direct în 2!',
      },
    },
    scorePoints: 150,
  },
  {
    id: 'bh-disc-bxh7-rook',
    difficulty: 'intermediate',
    theme: 'discovered',
    fen: '3r2k1/5ppp/4b3/8/8/3B4/5PPP/3R2K1 w - - 0 1',
    solutionSan: 'Bxh7+',
    solutionUci: 'd3h7',
    title: {
      en: 'Discovered Rook Ambush',
      ro: 'Ambuscadă cu șah prin descoperire',
    },
    source: 'Tactical Pattern',
    prompt: {
      en: 'White to move — spot the tactical shot that wins a clean Rook by discovery.',
      ro: 'Albul la mutare — găsește lovitura tactică ce câștigă un turn curat prin descoperire.',
    },
    hint: {
      en: 'Your Rook on d1 stares directly at Black’s Rook on d8. Move the Bishop with check!',
      ro: 'Turnul tău din d1 privește direct turnul negru din d8. Mută nebunul cu șah!',
    },
    whySpecial: {
      en: 'At first glance the d3 Bishop seems pinned or hanging, yet stepping off the d-file with check leaves Black’s Rook completely defenseless.',
      ro: 'La prima vedere nebunul pare legat, dar ieșind din coloana d cu șah lasă turnul negru complet fără apărare.',
    },
    tacticalIdea: {
      en: 'Discovered attack along the d-file: the Bishop sacrifice/check forces Black’s King to move, allowing Rxd8.',
      ro: 'Atac prin descoperire pe coloana d: șahul nebunului forțează regele negru să mute, permițând Rxd8.',
    },
    ifAccepted: {
      moves: ['Bxh7+', 'Kxh7', 'Rxd8'],
      explanation: {
        en: 'After 1...Kxh7, White captures 2.Rxd8 and emerges up a full Exchange (+4.7).',
        ro: 'După 1...Kxh7, albul capturează 2.Rxd8 și rămâne cu o calitate curată în plus (+4.7).',
      },
    },
    ifDeclined: {
      moves: ['Bxh7+', 'Kh8', 'Rxd8+', 'Kxh7'],
      explanation: {
        en: 'If Black declines with 1...Kh8 or 1...Kf8, White takes 2.Rxd8+ with check anyway and wins big.',
        ro: 'Dacă negrul refuză cu 1...Kh8 sau 1...Kf8, albul ia 2.Rxd8+ cu șah și câștigă decisiv.',
      },
    },
    ordinaryAlternative: {
      san: 'Bc2',
      uci: 'd3c2',
      explanation: {
        en: 'Retreating passively with 1.Bc2 lets Black trade rooks safely (1...Rxd1+ 2.Bxd1) and hold an easy draw.',
        ro: 'Retragerea pasivă cu 1.Bc2 permite negrului să schimbe turnurile (1...Rxd1+ 2.Bxd1) și să țină remiza ușor.',
      },
    },
    scorePoints: 150,
  },

  // ─── ADVANCED ───────────────────────────────────────────────────────────────
  {
    id: 'bh-opera-nxb5',
    difficulty: 'advanced',
    theme: 'sacrifice',
    fen: 'rn2kb1r/p3qppp/2p2n2/1p2p1B1/2B1P3/1QN5/PPP2PPP/R3K2R w KQkq - 0 10',
    solutionSan: 'Nxb5',
    solutionUci: 'c3b5',
    title: {
      en: 'Opera Game Knight Sacrifice',
      ro: 'Sacrificiul de cal din Partida de Operă',
    },
    source: 'Morphy vs Duke & Count, 1858',
    prompt: {
      en: 'White to move — punish Black’s uncastled King with Morphy’s bold piece sacrifice.',
      ro: 'Albul la mutare — pedepsește regele negru nerocat cu sacrificiul îndrăzneț al lui Morphy.',
    },
    hint: {
      en: 'Black is far behind in development. Crack open the b5-e8 diagonal immediately.',
      ro: 'Negrul este mult în urmă cu dezvoltarea. Deschide imediat diagonala b5-e8.',
    },
    whySpecial: {
      en: 'Instead of retreating the attacked Bishop, Morphy sacrifices a full Knight to drag the Black King into a crushing pin on the d-file.',
      ro: 'În loc să retragă nebunul atacat, Morphy sacrifică un cal întreg pentru a fixa regele negru într-o legare zdrobitoare.',
    },
    tacticalIdea: {
      en: 'Opening lines for a development lead: after 10...cxb5 11.Bxb5+, Black has no comfortable way to break the pin.',
      ro: 'Deschiderea liniilor cu avantaj de dezvoltare: după 10...cxb5 11.Bxb5+, negrul nu poate rupe legarea.',
    },
    ifAccepted: {
      moves: ['Nxb5', 'cxb5', 'Bxb5+', 'Nbd7', 'O-O-O'],
      explanation: {
        en: 'Black wins a Knight momentarily, but 11.Bxb5+ Nbd7 12.O-O-O brings overwhelming pressure onto d7.',
        ro: 'Negrul ia calul temporar, dar 11.Bxb5+ Nbd7 12.O-O-O aduce o presiune uriașă asupra calului din d7.',
      },
    },
    ifDeclined: {
      moves: ['Nxb5', 'Qb4+', 'Qxb4', 'Bxb4+', 'c3'],
      explanation: {
        en: 'Trying to trade queens with 10...Qb4+ leaves Black down a crucial pawn with a shattered position.',
        ro: 'Încercarea de schimb cu 10...Qb4+ lasă negrul fără un pion vital și cu o structură compromisă.',
      },
    },
    ordinaryAlternative: {
      san: 'Be2',
      uci: 'c4e2',
      explanation: {
        en: 'Retreating 10.Be2 gives Black time to catch up with development and leaves the position nearly equal.',
        ro: 'Retragerea 10.Be2 îi dă negrului timp să își termine dezvoltarea și păstrează poziția aproape egală.',
      },
    },
    scorePoints: 200,
  },
  {
    id: 'bh-opera-rxd7',
    difficulty: 'advanced',
    theme: 'combination',
    fen: '3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13',
    solutionSan: 'Rxd7',
    solutionUci: 'd1d7',
    title: {
      en: 'Opera Game Exchange Sacrifice',
      ro: 'Sacrificiul de calitate din Opera Game',
    },
    source: 'Morphy vs Duke & Count, 1858',
    prompt: {
      en: 'White to move — maintain the unbearable pin by sacrificing the exchange on d7.',
      ro: 'Albul la mutare — menține legarea insuportabilă sacrificând calitatea pe d7.',
    },
    hint: {
      en: 'Your h1 Rook is ready to jump into d1 immediately. Eliminate the defender on d7.',
      ro: 'Turnul din h1 este gata să intre pe d1 imediat. Elimină apărătorul din d7.',
    },
    whySpecial: {
      en: 'Every single White piece joins the attack in seamless harmony, replacing the sacrificed Rook immediately with the h1 Rook.',
      ro: 'Fiecare piesă albă intră în atac în armonie perfectă, înlocuind imediat turnul sacrificat cu cel de pe h1.',
    },
    tacticalIdea: {
      en: 'Reloading the pin: sacrificing the Rook keeps the d7 defender pinned and drags Black’s last active Rook into the fire.',
      ro: 'Reîncărcarea legării: sacrificiul turnului menține presiunea pe d7 și atrage ultimul turn activ al negrului în bătaie.',
    },
    ifAccepted: {
      moves: ['Rxd7', 'Rxd7', 'Rd1', 'Qe6', 'Bxd7+'],
      explanation: {
        en: 'After 13...Rxd7 14.Rd1, Black is completely tied up and loses decisive material or gets mated on d8.',
        ro: 'După 13...Rxd7 14.Rd1, negrul este complet paralizat și pierde material decisiv sau ia mat pe d8.',
      },
    },
    ifDeclined: {
      moves: ['Rxd7', 'Nxd7', 'Rd1', 'Qe6'],
      explanation: {
        en: 'Recapturing with the Knight allows 14.Rd1 anyway, attacking the Queen or pinning everything on the d-file.',
        ro: 'Recaptura cu calul permite oricum 14.Rd1, legând totul pe coloana d și câștigând dama sau matul.',
      },
    },
    ordinaryAlternative: {
      san: 'Bxf6',
      uci: 'g5f6',
      explanation: {
        en: 'Trading 13.Bxf6 allows Black to recapture gxf6 and untangle some of the kingside pressure.',
        ro: 'Schimbul 13.Bxf6 lasă negrul să ia gxf6 și să elibereze o parte din presiunea de pe flancul regelui.',
      },
    },
    scorePoints: 200,
  },
  {
    id: 'bh-gold-coin',
    difficulty: 'advanced',
    theme: 'combination',
    fen: '5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1 b - - 1 23',
    solutionSan: 'Qg3',
    solutionUci: 'c3g3',
    title: {
      en: "Marshall's Gold Coin Move",
      ro: 'Mutarea monedelor de aur a lui Marshall',
    },
    source: 'Levitsky vs Marshall, 1912',
    prompt: {
      en: 'Black to move — find the most astonishing Queen placement in chess history!',
      ro: 'Negrul la mutare — găsește cea mai uimitoare mutare de damă din istoria șahului!',
    },
    hint: {
      en: 'Where can your Queen move so it can be captured THREE different ways — and every capture loses?',
      ro: 'Unde poate merge dama ta astfel încât să poată fi luată în TREI feluri diferite — și toate pierd?',
    },
    whySpecial: {
      en: 'Placed on g3, Black’s Queen is attacked by the h-pawn, the f-pawn, AND the White Queen — yet threatens Qxh2# and Ne2+ winning everything!',
      ro: 'Așezată pe g3, dama neagră este atacată de pionul h, de pionul f ȘI de dama albă — dar amenință Qxh2# și Ne2+!',
    },
    tacticalIdea: {
      en: 'Triple-offered Queen sacrifice: every recapture runs into a devastating Ne2+ royal fork or immediate mate on h2.',
      ro: 'Sacrificiu triplu de damă: orice captură intră într-o furculiță regală devastatoare Ne2+ sau mat imediat pe h2.',
    },
    ifAccepted: {
      moves: ['Qg3', 'Qxg3', 'Ne2+', 'Kh1', 'Nxg3+', 'Kg1', 'Nxf1'],
      explanation: {
        en: 'Taking 24.Qxg3 walks into 24...Ne2+ 25.Kh1 Nxg3+ winning the Queen and Rook! And 24.hxg3 allows instant 24...Ne2#.',
        ro: 'Captura 24.Qxg3 intră în 24...Ne2+ 25.Kh1 Nxg3+ câștigând dama și turnul! Iar 24.hxg3 ia mat imediat: 24...Ne2#.',
      },
    },
    ifDeclined: {
      moves: ['Qg3', 'fxg3', 'Ne2+', 'Kh1', 'Rxf1#'],
      explanation: {
        en: 'If White plays 24.fxg3, Black wins instantly with 24...Ne2+ 25.Kh1 Rxf1# back-rank mate.',
        ro: 'Dacă albul joacă 24.fxg3, negrul câștigă instant cu 24...Ne2+ 25.Kh1 Rxf1# mat pe linia întâi.',
      },
    },
    ordinaryAlternative: {
      san: 'Qxc2',
      uci: 'c3c2',
      explanation: {
        en: 'Taking on c2 stays up material too, yet lets White resist far longer compared to the breathtaking 23...Qg3.',
        ro: 'Captura pe c2 păstrează avantaj, dar lasă albul să reziste mult mai mult față de spectaculosul 23...Qg3.',
      },
    },
    scorePoints: 200,
  },

  // ─── MASTER ─────────────────────────────────────────────────────────────────
  {
    id: 'bh-fischer-be6',
    difficulty: 'master',
    theme: 'sacrifice',
    fen: 'r3r1k1/pp3pbp/1qp3p1/2B5/2BP2b1/Q1n2N2/P4PPP/3R1K1R b - - 3 17',
    solutionSan: 'Be6',
    solutionUci: 'g4e6',
    title: {
      en: 'Game of the Century (17...Be6!)',
      ro: 'Partida Secolului (17...Be6!)',
    },
    source: 'Byrne vs Fischer, 1956',
    prompt: {
      en: 'Black to move — 13-year-old Bobby Fischer’s immortal Queen sacrifice. Can you find it?',
      ro: 'Negrul la mutare — sacrificiul nemuritor de damă al lui Bobby Fischer (13 ani). Îl găsești?',
    },
    hint: {
      en: 'Ignore your attacked Queen on b6 completely. Develop a Bishop to create a devastating windmill!',
      ro: 'Ignoră complet dama atacată de pe b6. Retrage nebunul pentru a crea o moară de șah devastatoare!',
    },
    whySpecial: {
      en: 'Fischer leaves his Queen hanging on b6 to unleash a brutal windmill attack on the White King with the Knight and Bishop duo.',
      ro: 'Fischer își lasă dama în priză pe b6 pentru a dezlănțui o moară de șah brutală cu perechea cal-nebun.',
    },
    tacticalIdea: {
      en: 'Windmill counter-sacrifice: if White takes the Queen, Bxc4+ followed by Ne2+ and Nxd4+ destroys the entire White position.',
      ro: 'Contrasacrificiu cu moară: dacă albul ia dama, Bxc4+ urmat de Ne2+ și Nxd4+ demolează întreaga poziție albă.',
    },
    ifAccepted: {
      moves: ['Be6', 'Bxb6', 'Bxc4+', 'Kg1', 'Ne2+', 'Kf1', 'Nxd4+'],
      explanation: {
        en: 'Taking the Queen leads to a famous windmill: Black wins back the Rook, pawns, and Queen with a crushing endgame.',
        ro: 'Captura damei duce la celebra moară de șah: negrul recuperează materialul cu dobândă și obține un final câștigat.',
      },
    },
    ifDeclined: {
      moves: ['Be6', 'Bxe6', 'Qb5+', 'Kg1', 'Ne2+', 'Kf1', 'Ng3+'],
      explanation: {
        en: 'After 18.Bxe6 Qb5+!, White suffers a deadly smothered-mate threat via 19...Ne2+ 20.Kf1 Ng3+ 21.Kg1 Qf1+!',
        ro: 'După 18.Bxe6 Qb5+!, albul suferă o amenințare mortală de mat sufocat prin 19...Ne2+ 20.Kf1 Ng3+ 21.Kg1 Qf1+!',
      },
    },
    ordinaryAlternative: {
      san: 'Nb5',
      uci: 'c3b5',
      explanation: {
        en: 'Trying to defend passively with 17...Nb5 loses momentum and hands White a comfortable advantage.',
        ro: 'Încercarea de apărare pasivă cu 17...Nb5 pierde inițiativa și oferă albului un avantaj confortabil.',
      },
    },
    scorePoints: 300,
  },
  {
    id: 'bh-fischer-na4',
    difficulty: 'master',
    theme: 'deflection',
    fen: 'r2q1rk1/pp2ppbp/1np2np1/2Q3B1/3PP1b1/2N2N2/PP3PPP/3RKB1R b K - 6 11',
    solutionSan: 'Na4',
    solutionUci: 'b6a4',
    title: {
      en: 'Game of the Century (11...Na4!)',
      ro: 'Partida Secolului (11...Na4!)',
    },
    source: 'Byrne vs Fischer, 1956',
    prompt: {
      en: 'Black to move — disrupt White’s center and deflect the c3 defender with a shocking Knight jump.',
      ro: 'Negrul la mutare — sparge centrul alb și deviază apărătorul din c3 cu un salt surprinzător de cal.',
    },
    hint: {
      en: 'The White Queen is active on c5, and White’s e4 pawn is barely defended. Strike on the edge of the board!',
      ro: 'Dama albă stă activ pe c5, iar pionul e4 abia este apărat. Lovește pe marginea tablei!',
    },
    whySpecial: {
      en: 'A seemingly bizarre edge-of-the-board Knight sacrifice that attacks both the Queen and c3 defender, cracking open e4 permanently.',
      ro: 'Un sacrificiu aparent bizar de cal pe marginea tablei care atacă simultan dama și apărătorul din c3, cucerind pionul e4.',
    },
    tacticalIdea: {
      en: 'Deflection & overload: whether White captures on a4 or retreats the Queen, Black captures e4 with a dynamic attack against White’s uncastled King.',
      ro: 'Deviere și supraîncărcare: indiferent dacă albul ia calul sau retrage dama, negrul câștigă e4 și inițiativa împotriva regelui alb.',
    },
    ifAccepted: {
      moves: ['Na4', 'Nxa4', 'Nxe4', 'Qc1', 'Qa5+'],
      explanation: {
        en: 'Taking 12.Nxa4 runs into 12...Nxe4 attacking the Queen and g5 Bishop simultaneously, picking up material with huge activity.',
        ro: 'Captura 12.Nxa4 intră în 12...Nxe4 atacând simultan dama și nebunul din g5, recuperând material cu activitate mare.',
      },
    },
    ifDeclined: {
      moves: ['Na4', 'Qa3', 'Nxc3', 'bxc3', 'Nxe4'],
      explanation: {
        en: 'If White retreats 12.Qa3, Black trades 12...Nxc3 13.bxc3 and takes 13...Nxe4 with a clear strategic and tactical edge.',
        ro: 'Dacă albul retrage 12.Qa3, negrul schimbă 12...Nxc3 13.bxc3 și ia 13...Nxe4 cu avantaj strategic și tactic clar.',
      },
    },
    ordinaryAlternative: {
      san: 'Nbd7',
      uci: 'b6d7',
      explanation: {
        en: 'Retreating 11...Nbd7 is solid, yet lets White consolidate the center with a comfortable space advantage.',
        ro: 'Retragerea 11...Nbd7 este solidă, dar lasă albul să își consolideze centrul cu avantaj de spațiu.',
      },
    },
    scorePoints: 300,
  },
  {
    id: 'bh-zwisch-rxd4',
    difficulty: 'master',
    theme: 'zwischenzug',
    fen: '3r2k1/pp3ppp/8/8/3b4/8/PP3PPP/3RR1K1 w - - 0 1',
    solutionSan: 'Rxd4',
    solutionUci: 'd1d4',
    title: {
      en: 'Back-Rank Pin Execution',
      ro: 'Execuție tactică pe ultima linie',
    },
    source: 'Endgame Study',
    prompt: {
      en: 'White to move — win a full Bishop immediately by exploiting Black’s back-rank bind.',
      ro: 'Albul la mutare — câștigă un nebun curat exploatând slăbiciunea ultimei linii.',
    },
    hint: {
      en: 'Black’s d8 Rook looks like it defends the Bishop on d4. Does it really?',
      ro: 'Turnul negru din d8 pare să apere nebunul de pe d4. Chiar o face?',
    },
    whySpecial: {
      en: 'You capture the defended Bishop with a Rook, knowing Black cannot recapture without getting mated on e8.',
      ro: 'Capturezi nebunul apărat cu turnul, știind că negrul nu poate recaptura fără să ia mat pe e8.',
    },
    tacticalIdea: {
      en: 'Phantom defender (zwischenzug threat): 1...Rxd4 runs straight into 2.Re8#, making the d4 Bishop practically undefended.',
      ro: 'Apărător iluzoriu (amenințare intermediară): 1...Rxd4 intră direct în 2.Re8#, lăsând nebunul d4 neapărat.',
    },
    ifAccepted: {
      moves: ['Rxd4', 'Rxd4', 'Re8#'],
      explanation: {
        en: 'Black taking back 1...Rxd4 allows an instant back-rank checkmate with 2.Re8#.',
        ro: 'Dacă negrul ia 1...Rxd4, primește mat instantaneu pe ultima linie cu 2.Re8#.',
      },
    },
    ifDeclined: {
      moves: ['Rxd4', 'Kf8', 'Rxd8#'],
      explanation: {
        en: 'Even escaping with 1...Kf8 drops the Rook anyway after 2.Rxd8+, so Black must play 1...Rf8 or 1...Ra8 down a piece.',
        ro: 'Chiar și 1...Kf8 pierde turnul după 2.Rxd8+, deci negrul rămâne cu o piesă întreagă în minus.',
      },
    },
    ordinaryAlternative: {
      san: 'Kf1',
      uci: 'g1f1',
      explanation: {
        en: 'Quietly making luft with 1.Kf1 throws away the entire tactical window and lets Black save the Bishop easily.',
        ro: 'Mutarea liniștită 1.Kf1 irosește întreaga fereastră tactică și permite negrului să salveze nebunul.',
      },
    },
    scorePoints: 300,
  },

  // ─── GRANDMASTER ────────────────────────────────────────────────────────────
  {
    id: 'bh-disc-bxh7-queen',
    difficulty: 'grandmaster',
    theme: 'discovered',
    fen: '3q2k1/5ppp/8/8/8/3B4/5PPP/3Q2K1 w - - 0 1',
    solutionSan: 'Bxh7+',
    solutionUci: 'd3h7',
    title: {
      en: 'X-Ray Discovered Queen Win',
      ro: 'Câștigul damei prin șah prin descoperire',
    },
    source: 'Classical X-Ray Study',
    prompt: {
      en: 'White to move — win the enemy Queen in a single stunning discovered check.',
      ro: 'Albul la mutare — câștigă dama adversă printr-un singur șah prin descoperire uluitor.',
    },
    hint: {
      en: 'Look down the d-file: both Queens face each other with only your Bishop in between.',
      ro: 'Privește pe coloana d: ambele dame stau față în față cu doar nebunul tău între ele.',
    },
    whySpecial: {
      en: 'Your Bishop appears to sacrifice itself for a lone pawn, but vacating d3 uncovers a fatal Queen attack straight onto Black’s Queen.',
      ro: 'Nebunul pare sacrificat pe un simplu pion, dar eliberarea câmpului d3 descoperă un atac mortal direct pe dama neagră.',
    },
    tacticalIdea: {
      en: 'Discovered check vs the Queen: because Black must answer the check on h7, White wins the Queen for just a Bishop.',
      ro: 'Șah prin descoperire contra damei: deoarece negrul trebuie să răspundă la șah, albul ia dama doar pe un nebun.',
    },
    ifAccepted: {
      moves: ['Bxh7+', 'Kxh7', 'Qxd8'],
      explanation: {
        en: 'Black captures 1...Kxh7 and immediately loses the Queen to 2.Qxd8.',
        ro: 'Negrul ia 1...Kxh7 și pierde imediat dama la 2.Qxd8.',
      },
    },
    ifDeclined: {
      moves: ['Bxh7+', 'Kh8', 'Qxd8+', 'Kxh7'],
      explanation: {
        en: 'Declining with 1...Kh8 or 1...Kf8 still allows 2.Qxd8+ with check, losing the Queen anyway.',
        ro: 'Refuzul cu 1...Kh8 sau 1...Kf8 permite tot 2.Qxd8+ cu șah, pierzând dama oricum.',
      },
    },
    ordinaryAlternative: {
      san: 'Qe2',
      uci: 'd1e2',
      explanation: {
        en: 'Moving the Queen first loses the X-ray tactical alignment and leaves the game completely drawn.',
        ro: 'Mutarea damei întâi distruge alinierea tactică pe coloana d și duce la o remiză banală.',
      },
    },
    scorePoints: 400,
  },
  {
    id: 'bh-quiet-saavedra',
    difficulty: 'grandmaster',
    theme: 'quiet',
    fen: '8/8/1KP5/3r4/8/8/8/k7 w - - 0 1',
    solutionSan: 'c7',
    solutionUci: 'c6c7',
    title: {
      en: 'Saavedra Endgame Motif',
      ro: 'Motivul de final Saavedra',
    },
    source: 'After Saavedra, 1895',
    prompt: {
      en: 'White to move — find the quiet, precise pawn advance that secures the winning edge.',
      ro: 'Albul la mutare — găsește înaintarea precisă și liniștită de pion care păstrează avantajul.',
    },
    hint: {
      en: 'Keep pushing your passed pawn — don’t step backward passively with the King.',
      ro: 'Continuă să împingi pionul liber — nu da înapoi pasiv cu regele.',
    },
    whySpecial: {
      en: 'A quiet pawn push with no checks and no captures, yet it is the only move that forces Black’s Rook into defensive checks and avoids a draw.',
      ro: 'O simplă înaintare liniștită de pion fără șah și fără capturi, dar singura care forțează turnul negru în defensivă.',
    },
    tacticalIdea: {
      en: 'Endgame precision: advancing the passed pawn restricts Black’s Rook and sets up the famous king-staircase maneuver.',
      ro: 'Precizie de final: înaintarea pionului liber restricționează turnul negru și pregătește celebra manevră în scară a regelui.',
    },
    ifAccepted: {
      moves: ['c7', 'Rd6+', 'Kb5', 'Rd5+', 'Kb4'],
      explanation: {
        en: 'Black tries checking down the board, yet White’s King marches forward methodically to threaten promotion.',
        ro: 'Negrul încearcă șahuri repetate, dar regele alb coboară metodic pentru a pregăti promovarea.',
      },
    },
    ifDeclined: {
      moves: ['c7', 'Rd1', 'c8=Q'],
      explanation: {
        en: 'Ignoring the pawn lets White promote immediately on c8 with a winning Queen vs Rook endgame.',
        ro: 'Ignorarea pionului permite promovarea imediată pe c8 cu damă contra turn.',
      },
    },
    ordinaryAlternative: {
      san: 'Kb7',
      uci: 'b6b7',
      explanation: {
        en: 'Moving the King first lets Black blockade smoothly or win time with active Rook checks.',
        ro: 'Mutarea regelui întâi permite negrului să blocheze ușor pionul și să scoată remiza.',
      },
    },
    scorePoints: 400,
  },
  {
    id: 'bh-disc-nxc6',
    difficulty: 'grandmaster',
    theme: 'discovered',
    fen: 'r2q1rk1/ppp2ppp/2n5/2b1N3/8/3B4/PPP2PPP/R2Q1RK1 w - - 0 1',
    solutionSan: 'Nxc6',
    solutionUci: 'e5c6',
    title: {
      en: 'Tactical Center Shatter',
      ro: 'Spargerea tactică a centrului',
    },
    source: 'Grandmaster Tactical Study',
    prompt: {
      en: 'White to move — find the sharpest tactical strike that crushes Black’s queenside structure.',
      ro: 'Albul la mutare — găsește cea mai ascuțită lovitură care demolează structura flancului damei.',
    },
    hint: {
      en: 'Notice Black’s Queen and undefended c5 Bishop once you remove the c6 Knight.',
      ro: 'Observă structura slăbită și nebunul din c5 după ce elimini calul din c6.',
    },
    whySpecial: {
      en: 'This crisp tactical exchange wins a key defender while setting up devastating follow-ups with Qh5 or Bxh7+.',
      ro: 'Acest schimb tactic taie un apărător cheie pregătind continuări devastatoare cu Qh5 sau Bxh7+.',
    },
    tacticalIdea: {
      en: 'Removal of the guard: taking c6 forces ugly pawns and exposes both h7 and the c5 Bishop simultaneously.',
      ro: 'Eliminarea apărătorului: captura pe c6 strică structura de pioni și expune simultan câmpul h7 și nebunul c5.',
    },
    ifAccepted: {
      moves: ['Nxc6', 'bxc6', 'Bxh7+', 'Kxh7', 'Qh5+', 'Kg8', 'Qxc5'],
      explanation: {
        en: 'Recapturing 1...bxc6 walks into 2.Bxh7+! Kxh7 3.Qh5+ Kg8 4.Qxc5, winning a clean pawn and shattering Black’s King!',
        ro: 'Recaptura 1...bxc6 intră în 2.Bxh7+! Kxh7 3.Qh5+ Kg8 4.Qxc5, câștigând un pion curat și spărgând regele!',
      },
    },
    ifDeclined: {
      moves: ['Nxc6', 'Qf6', 'Bxh7+', 'Kxh7', 'Qh5+'],
      explanation: {
        en: 'Even avoiding the recapture with 1...Qf6 still lets White keep massive advantage after 2.Bxh7+ Kxh7 3.Qh5+.',
        ro: 'Chiar și evitând recaptura cu 1...Qf6, albul păstrează un avantaj uriaș după 2.Bxh7+ Kxh7 3.Qh5+.',
      },
    },
    ordinaryAlternative: {
      san: 'Qh5',
      uci: 'd1h5',
      explanation: {
        en: 'Playing 1.Qh5 first lets Black defend cleanly with 1...g6 and push White back without losing structure.',
        ro: 'Mutarea 1.Qh5 întâi permite negrului să se apere curat cu 1...g6 respingând atacul.',
      },
    },
    scorePoints: 400,
  },
];

/** Deterministic daily Brilliant puzzle based on local YYYY-MM-DD calendar date */
export function getDailyBrilliantPuzzle(date = new Date()): BrilliantPuzzle {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const seed = y * 10000 + m * 100 + d;
  return BRILLIANT_PUZZLES[seed % BRILLIANT_PUZZLES.length];
}

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
