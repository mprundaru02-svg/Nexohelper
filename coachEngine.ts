import type {
  BrilliantPuzzle,
  CoachId,
  CoachSkillLevel,
  Language,
  MoveClassification,
  MoveRecord,
} from '../types/chess';
import type { DetectedOpening } from '../utils/chessHelpers';

export interface CoachMessage {
  headline: string;
  body: string;
  funny?: string;
  motivation?: string;
}

function pick<T>(items: T[], seed: number): T {
  const idx = Math.abs(seed) % items.length;
  return items[idx];
}

function seedFromText(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

const FUNNY_POOL: Record<CoachId, Record<Language, string[]>> = {
  levy: {
    en: [
      'Somewhere, a tactical goblin just clapped its hands.',
      'Your opponent just spilled their coffee checking that line.',
      'That move deserves a dramatic zoom-in and a boom sound effect.',
      'Note to self: double-check the board before celebrating too early.',
    ],
    ro: [
      'Undeva în sală, un mic goblin tactic tocmai a aplaudat.',
      'Adversarul tocmai și-a vărsat cafeaua uitându-se la varianta asta.',
      'Mutarea asta merită un zoom dramatic și un efect sonor de explozie.',
      'Lecție rapidă: verifică toată tabla înainte să deschizi șampania.',
    ],
  },
  magnus: {
    en: [
      'Tiny edge, huge patience. The pieces eventually agree with you.',
      'No fireworks needed when the endgame slowly does the talking.',
      'If your opponent yawns, the squeeze is probably working.',
    ],
    ro: [
      'Avantaj mic, răbdare uriașă. Piesele îți vor da dreptate până la urmă.',
      'Nu ai nevoie de artificii când finalul vorbește încet, dar sigur.',
      'Dacă adversarul oftează, înseamnă că presiunea funcționează.',
    ],
  },
  hikaru: {
    en: [
      'Pre-move energy right there — just make sure it is actually legal.',
      'Three seconds on the clock? Still spotting that tactic.',
      'Speed is fun, accuracy wins the point.',
    ],
    ro: [
      'Energie de pre-move adevărată — doar verifică să fie legală!',
      'Trei secunde pe ceas? Tot vezi tactica.',
      'Viteza e distractivă, precizia aduce punctul.',
    ],
  },
  alireza: {
    en: [
      'Why save a piece when you can launch it at the King with style?',
      'Safe chess pays the rent; dynamic chess writes the poetry.',
      'Boring positions are strictly banned from this board.',
    ],
    ro: [
      'De ce să păstrezi o piesă când o poți lansa cu stil spre rege?',
      'Șahul sigur plătește chiria; șahul dinamic scrie poezia.',
      'Pozițiile plictisitoare sunt oficial interzise pe această tablă.',
    ],
  },
  nexo: {
    en: [
      'Even grandmasters have argued with a stubborn knight on the rim.',
      'Think of your pieces as a team — nobody likes sitting on the bench!',
      'Good news: no pawns were permanently confused in making this analysis.',
      'Coffee helps, but checking loose pieces helps even more.',
    ],
    ro: [
      'Până și marii maeștri s-au certat uneori cu un cal uitat pe margine.',
      'Gândește-te la piese ca la o echipă — nimănui nu-i place pe banca de rezerve!',
      'Veste bună: niciun pion nu a fost rănit permanent la analiza asta.',
      'Cafeaua ajută, dar să verifici piesele neapărate ajută și mai mult.',
    ],
  },
};

const MOTIVATION_POOL: Record<CoachId, Record<Language, string[]>> = {
  levy: {
    en: [
      'Keep looking for checks, captures, and threats every single turn!',
      'Trust the calculation — every trap you spot today wins a game tomorrow.',
    ],
    ro: [
      'Caută șahuri, capturi și amenințări la fiecare mutare!',
      'Ai încredere în calcul — fiecare capcană văzută azi îți câștigă o partidă mâine.',
    ],
  },
  magnus: {
    en: [
      'Stay calm, improve your worst piece, and let the pressure build.',
      'Strong play is built from steady, logical decisions move after move.',
    ],
    ro: [
      'Rămâi calm, îmbunătățește cea mai slabă piesă și lasă presiunea să crească.',
      'Jocul puternic se construiește din decizii logice, una câte una.',
    ],
  },
  hikaru: {
    en: [
      'Stay alert and keep the tempo high — make them answer tough questions.',
      'One sharp idea can flip the whole position. Keep calculating!',
    ],
    ro: [
      'Rămâi vigilent și ține ritmul sus — pune-i adversarului întrebări grele.',
      'O singură idee ascuțită poate întoarce toată partida. Continuă să calculezi!',
    ],
  },
  alireza: {
    en: [
      'Stay fearless — creative calculation finds resources others walk right past.',
      'Trust your imagination and look for energy in every square.',
    ],
    ro: [
      'Joacă fără frică — calculul creativ descoperă resurse pe care alții le ratează.',
      'Ai încredere în imaginație și caută energie în fiecare pătrat.',
    ],
  },
  nexo: {
    en: [
      'Every game you analyze makes your intuition noticeably sharper. You’ve got this!',
      'Progress in chess is a marathon, not a sprint — celebrate small wins too.',
    ],
    ro: [
      'Fiecare partidă analizată îți face intuiția mai ascuțită. Poți să reușești!',
      'Progresul în șah este un maraton, nu un sprint — bucură-te și de micile victorii.',
    ],
  },
};

function formatLoss(cp?: number): string {
  if (!cp || cp <= 0) return '0.00';
  return (cp / 100).toFixed(2);
}

/**
 * Generate a distinct, context-aware coach comment for any analyzed move.
 */
export function generateMoveComment(params: {
  coachId: CoachId;
  language: Language;
  skillLevel: CoachSkillLevel;
  move: MoveRecord;
  opening?: DetectedOpening | null;
  funnyEnabled: boolean;
  motivationEnabled: boolean;
}): CoachMessage {
  const { coachId, language, skillLevel, move, opening, funnyEnabled, motivationEnabled } = params;
  const cls: MoveClassification = move.classification ?? 'good';
  const san = `${move.moveNumber}${move.color === 'w' ? '.' : '...'} ${move.san}`;
  const best = move.bestMoveBeforeSan;
  const loss = formatLoss(move.evalLossCp);
  const seed = move.ply * 17 + seedFromText(move.san + coachId);
  const isEn = language === 'en';
  const openingTag = opening ? `${opening.name[language]}` : '';

  let headline = '';
  let body = '';

  const showBestHint =
    best && best !== move.san && (cls === 'inaccuracy' || cls === 'mistake' || cls === 'blunder');

  if (coachId === 'levy') {
    const map: Record<MoveClassification, { h: string; b: string }> = {
      brilliant: {
        h: isEn ? `OH! ${san} — ABSOLUTE BRILLIANCE!` : `OOOH! ${san} — PURĂ GENIALITATE!`,
        b: isEn
          ? `You tossed material straight onto the fire and Stockfish LOVES it! Pure tactical showmanship.`
          : `Ai aruncat material direct în foc și lui Stockfish îi PLACE la nebunie! Spectacol tactic pur.`,
      },
      great: {
        h: isEn ? `${san} is the golden move!` : `${san} este mutarea de aur!`,
        b: isEn
          ? `Only one move keeps the wheels spinning and you slammed it on the board.`
          : `O singură mutare ținea partida sub control și ai jucat-o fără ezitare.`,
      },
      tricky: {
        h: isEn ? `Spicy trap alert: ${san} (!?)` : `Alertă de capcană: ${san} (!?)`,
        b: isEn
          ? `That asks an awkward question! If your opponent blinks, they walk straight into trouble.`
          : `Pune o întrebare foarte incomodă! Dacă adversarul clipește, intră direct în probleme.`,
      },
      best: {
        h: isEn ? `Textbook choice: ${san}.` : `Mutare ca la carte: ${san}.`,
        b: isEn
          ? openingTag
            ? `Solid ${openingTag} theory — you’re playing like a seasoned trap hunter.`
            : `Matches the engine’s top pick. Clean, accurate, zero drama.`
          : openingTag
            ? `Teorie solidă de ${openingTag} — joci ca un adevărat vânător de capcane.`
            : `Coincide cu prima alegere a motorului. Curat, precis, fără dramă.`,
      },
      excellent: {
        h: isEn ? `Very sharp, ${san}.` : `Foarte bună, ${san}.`,
        b: isEn
          ? `Practically identical to the #1 engine move. Keep the pressure coming.`
          : `Aproape identică cu alegerea numărul 1 a motorului. Ține presiunea sus.`,
      },
      good: {
        h: isEn ? `Solid and playable: ${san}.` : `Solidă și jucabilă: ${san}.`,
        b: isEn
          ? `Nothing crazy, nothing lost — look for a tactical spark on the next move.`
          : `Nimic nebunesc, nimic pierdut — caută scânteia tactică la mutarea următoare.`,
      },
      inaccuracy: {
        h: isEn ? `Slight wobble on ${san} (?!).` : `Mică ezitare la ${san} (?!).`,
        b: isEn
          ? `You dropped about ${loss} pawns of edge.${showBestHint ? ` ${best} kept a cleaner grip.` : ''}`
          : `Ai cedat cam ${loss} pioni din avantaj.${showBestHint ? ` ${best} păstra controlul mai curat.` : ''}`,
      },
      mistake: {
        h: isEn ? `Oof — ${san} gives them chances (?).` : `Aoleu — ${san} îi dă șanse (?).`,
        b: isEn
          ? `That costs roughly ${loss} pawns and invites counterplay.${showBestHint ? ` Better was ${best}.` : ''}`
          : `Asta costă aproximativ ${loss} pioni și invită contrajoc.${showBestHint ? ` Mai bine era ${best}.` : ''}`,
      },
      blunder: {
        h: isEn ? `Stop the press! ${san} (??)` : `Opriți tot! ${san} (??)`,
        b: isEn
          ? `We just handed over a gift worth ${loss} pawns!${showBestHint ? ` ${best} was the lifeline here.` : ''} Shake it off and scan for threats next turn.`
          : `Tocmai am oferit un cadou de ${loss} pioni!${showBestHint ? ` ${best} era colacul de salvare.` : ''} Nu-i nimic, verifică amenințările tura viitoare.`,
      },
    };
    headline = map[cls].h;
    body = map[cls].b;
  } else if (coachId === 'magnus') {
    const map: Record<MoveClassification, { h: string; b: string }> = {
      brilliant: {
        h: isEn ? `A remarkable resource: ${san} (!!)` : `O resursă remarcabilă: ${san} (!!)`,
        b: isEn
          ? `The sacrifice transforms the structure and grants total harmony and initiative.`
          : `Sacrificiul transformă structura și îți oferă armonie completă și inițiativă.`,
      },
      great: {
        h: isEn ? `Precise and necessary: ${san} (!)` : `Precisă și necesară: ${san} (!)`,
        b: isEn
          ? `In critical positions, patience means finding the one accurate move.`
          : `În pozițiile critice, răbdarea înseamnă să găsești singura mutare exactă.`,
      },
      tricky: {
        h: isEn ? `Interesting practical test: ${san} (!?)` : `Test practic interesant: ${san} (!?)`,
        b: isEn
          ? `Slightly double-edged, yet creates concrete problems to solve at the board.`
          : `Ușor cu două tăișuri, dar creează probleme concrete de rezolvat la tablă.`,
      },
      best: {
        h: isEn ? `Optimal positioning with ${san}.` : `Pozitionare optimă cu ${san}.`,
        b: isEn
          ? `All your pieces work together smoothly. Keep improving the worst-placed piece.`
          : `Toate piesele tale cooperează cursiv. Continuă să îmbunătățești piesa cea mai pasivă.`,
      },
      excellent: {
        h: isEn ? `Clean, controlled play: ${san}.` : `Joc curat și controlat: ${san}.`,
        b: isEn
          ? `You maintain flexibility and keep long-term prospects bright.`
          : `Păstrezi flexibilitatea și perspectivele bune pe termen lung.`,
      },
      good: {
        h: isEn ? `Reasonable: ${san}.` : `Rezonabilă: ${san}.`,
        b: isEn
          ? `The position remains balanced; look for ways to restrict your opponent’s plans.`
          : `Poziția rămâne echilibrată; caută moduri de a limita planurile adversarului.`,
      },
      inaccuracy: {
        h: isEn ? `Small concession: ${san} (?!).` : `Mică concesie: ${san} (?!).`,
        b: isEn
          ? `A loss of ${loss} pawns in positional precision.${showBestHint ? ` ${best} preserved stronger control.` : ''}`
          : `O pierdere de ${loss} pioni în precizie pozițională.${showBestHint ? ` ${best} păstra un control mai ferm.` : ''}`,
      },
      mistake: {
        h: isEn ? `Structural slip: ${san} (?).` : `Alunecare pozițională: ${san} (?).`,
        b: isEn
          ? `This loosens the position by ${loss} pawns.${showBestHint ? ` Prefer ${best} to keep harmony.` : ''}`
          : `Aceasta slăbește poziția cu ${loss} pioni.${showBestHint ? ` Preferă ${best} pentru armonie.` : ''}`,
      },
      blunder: {
        h: isEn ? `Critical oversight: ${san} (??).` : `Greșeală critică: ${san} (??).`,
        b: isEn
          ? `The evaluation swings by ${loss} pawns.${showBestHint ? ` ${best} was essential to hold the position.` : ''} Reset calmly and defend stubbornly.`
          : `Evaluarea se răstoarnă cu ${loss} pioni.${showBestHint ? ` ${best} era esențială.` : ''} Resetează-te calm și apără-te tenace.`,
      },
    };
    headline = map[cls].h;
    body = map[cls].b;
  } else if (coachId === 'hikaru') {
    const map: Record<MoveClassification, { h: string; b: string }> = {
      brilliant: {
        h: isEn ? `BOOM! ${san} (!!) — crushing!` : `BOOM! ${san} (!!) — zdrobitoare!`,
        b: isEn
          ? `Calculated like a bullet game! Sacrificing material for immediate concrete initiative.`
          : `Calculată cu viteză fulger! Sacrificiu de material pentru inițiativă concretă.`,
      },
      great: {
        h: isEn ? `Clutch find: ${san} (!)` : `Lovitură decisivă: ${san} (!)`,
        b: isEn
          ? `Sharp eyes — nothing else works nearly as cleanly.`
          : `Ochi ascuțiți — nicio altă mutare nu funcționează la fel de curat.`,
      },
      tricky: {
        h: isEn ? `Sharp complication: ${san} (!?)` : `Complicație ascuțită: ${san} (!?)`,
        b: isEn
          ? `Fast-paced chaos that rewards the better calculator.`
          : `Haotic și rapid — avantajează jucătorul care calculează mai bine.`,
      },
      best: {
        h: isEn ? `Instant top move: ${san}.` : `Prima mutare instant: ${san}.`,
        b: isEn
          ? `Fast, accurate, active. Keep pushing the tempo.`
          : `Rapidă, precisă, activă. Ține ritmul ridicat.`,
      },
      excellent: {
        h: isEn ? `Super clean: ${san}.` : `Foarte curat: ${san}.`,
        b: isEn
          ? `Strong practical move — barely loses a sliver.`
          : `Mutare practică foarte puternică — pierde insesizabil.`,
      },
      good: {
        h: isEn ? `Solid tempo: ${san}.` : `Ritmul e bun: ${san}.`,
        b: isEn
          ? `Keeps the clock and board ticking nicely. Watch for forcing shots.`
          : `Menține poziția în echilibru. Fii gata de lovituri forțate.`,
      },
      inaccuracy: {
        h: isEn ? `Slight drift: ${san} (?!).` : `Ușoară abatere: ${san} (?!).`,
        b: isEn
          ? `Gives back ${loss} pawns.${showBestHint ? ` ${best} was sharper and faster.` : ''}`
          : `Cedează ${loss} pioni.${showBestHint ? ` ${best} era mai ascuțită și mai rapidă.` : ''}`,
      },
      mistake: {
        h: isEn ? `Careful! ${san} (?) lets them counter.` : `Atenție! ${san} (?) le dă contrajoc.`,
        b: isEn
          ? `Drops ${loss} pawns of eval.${showBestHint ? ` Play ${best} to stay ahead tactically.` : ''}`
          : `Pierde ${loss} pioni în evaluare.${showBestHint ? ` Joacă ${best} ca să rămâi în față tactic.` : ''}`,
      },
      blunder: {
        h: isEn ? `Flagged tactically on ${san} (??)` : `Eroare tactică mare la ${san} (??)`,
        b: isEn
          ? `Huge ${loss}-pawn swing!${showBestHint ? ` ${best} saved the day.` : ''} Always check your opponent’s checks first.`
          : `Prăbușire de ${loss} pioni!${showBestHint ? ` ${best} salva poziția.` : ''} Verifică mereu întâi șahurile adversarului.`,
      },
    };
    headline = map[cls].h;
    body = map[cls].b;
  } else if (coachId === 'alireza') {
    const map: Record<MoveClassification, { h: string; b: string }> = {
      brilliant: {
        h: isEn ? `Pure artistry: ${san} (!!)` : `Artă pură: ${san} (!!)`,
        b: isEn
          ? `Fearless imagination! You gave up material to unlock explosive dynamic energy.`
          : `Imaginație fără frică! Ai sacrificat material pentru energie dinamică explozivă.`,
      },
      great: {
        h: isEn ? `Inspired strike: ${san} (!)` : `Lovitură inspirată: ${san} (!)`,
        b: isEn
          ? `Bold and exact — the only move that captures the full momentum.`
          : `Îndrăzneață și exactă — singura mutare care prinde tot elanul.`,
      },
      tricky: {
        h: isEn ? `Creative spark: ${san} (!?)` : `Scânteie creativă: ${san} (!?)`,
        b: isEn
          ? `Double-edged and daring — exactly the kind of imbalance attackers love.`
          : `Îndrăzneață și cu două tăișuri — exact dezechilibrul preferat de atacatori.`,
      },
      best: {
        h: isEn ? `Maximum energy: ${san}.` : `Energie maximă: ${san}.`,
        b: isEn
          ? `Dynamic and exact. Your pieces radiate pressure across the board.`
          : `Dinamică și precisă. Piesele tale radiază presiune pe toată tabla.`,
      },
      excellent: {
        h: isEn ? `Flowing nicely: ${san}.` : `Cursiv și armonios: ${san}.`,
        b: isEn
          ? `Almost optimal and full of attacking intent.`
          : `Aproape optimă și plină de intenție ofensivă.`,
      },
      good: {
        h: isEn ? `Keeping flexibility: ${san}.` : `Flexibilitate păstrată: ${san}.`,
        b: isEn
          ? `Solid bridge move — watch for a pawn break or sacrificial motif next.`
          : `Mutare de tranziție bună — caută o spargere de pion sau un sacrificiu.`,
      },
      inaccuracy: {
        h: isEn ? `Slight hesitation: ${san} (?!).` : `Mică ezitare: ${san} (?!).`,
        b: isEn
          ? `Loses about ${loss} pawns of dynamism.${showBestHint ? ` ${best} kept the fire alive.` : ''}`
          : `Pierde cam ${loss} pioni din dinamism.${showBestHint ? ` ${best} ținea focul aprins.` : ''}`,
      },
      mistake: {
        h: isEn ? `Lost the initiative on ${san} (?).` : `Inițiativă pierdută la ${san} (?).`,
        b: isEn
          ? `This concedes ${loss} pawns.${showBestHint ? ` ${best} created far sharper attacking threats.` : ''}`
          : `Cedează ${loss} pioni.${showBestHint ? ` ${best} crea amenințări mult mai tăioase.` : ''}`,
      },
      blunder: {
        h: isEn ? `Overextended with ${san} (??).` : `Prea riscant cu ${san} (??).`,
        b: isEn
          ? `The attack backfired for ${loss} pawns.${showBestHint ? ` ${best} kept the balance intact.` : ''} Boldness shines brightest when backed by concrete checks.`
          : `Atacul s-a întors cu ${loss} pioni.${showBestHint ? ` ${best} păstra echilibrul.` : ''} Curajul strălucește când e susținut de calcul.`,
      },
    };
    headline = map[cls].h;
    body = map[cls].b;
  } else {
    // NEXO AI COACH — explicitly adapts tone & depth to skillLevel!
    const prefix =
      skillLevel === 'beginner'
        ? isEn
          ? 'Simple tip: '
          : 'Sfat simplu: '
        : skillLevel === 'advanced'
          ? isEn
            ? 'Engine note: '
            : 'Notă avansată: '
          : '';

    const map: Record<MoveClassification, { h: string; b: string }> = {
      brilliant: {
        h: isEn ? `Wow! ${san} is Brilliant (!!)` : `Uau! ${san} este Genială (!!)`,
        b:
          skillLevel === 'beginner'
            ? isEn
              ? `${prefix}You offered a piece on purpose, and it actually helps you win! That’s true tactical vision.`
              : `${prefix}Ai oferit o piesă intenționat, și chiar te ajută să câștigi! Asta înseamnă viziune tactică.`
            : isEn
              ? `${prefix}A genuine Stockfish-backed sacrifice that holds or increases your advantage.`
              : `${prefix}Un sacrificiu autentic confirmat de Stockfish care menține sau crește avantajul.`,
      },
      great: {
        h: isEn ? `Great find: ${san} (!)` : `Găsire excelentă: ${san} (!)`,
        b: isEn
          ? `${prefix}Almost every alternative drops significant value, so spotting ${san} was huge.`
          : `${prefix}Aproape orice alternativă pierde avantaj, deci ${san} a fost o mutare mare.`,
      },
      tricky: {
        h: isEn ? `Clever and tricky: ${san} (!?)` : `Isteață și capcană: ${san} (!?)`,
        b: isEn
          ? `${prefix}This creates sharp complications that force your opponent to calculate carefully.`
          : `${prefix}Creează complicații ascuțite care obligă adversarul să calculeze atent.`,
      },
      best: {
        h: isEn ? `Spot-on! ${san} is best.` : `La țintă! ${san} e cea mai bună.`,
        b: isEn
          ? openingTag
            ? `${prefix}Great theory in the ${openingTag} — keeps your pieces safe and active.`
            : `${prefix}Matches Stockfish’s #1 recommendation. Very clean!`
          : openingTag
            ? `${prefix}Teorie excelentă în ${openingTag} — piesele rămân active și sigure.`
            : `${prefix}Coincide cu prima recomandare Stockfish. Foarte curat!`,
      },
      excellent: {
        h: isEn ? `Really strong: ${san}.` : `Foarte tare: ${san}.`,
        b: isEn
          ? `${prefix}Close to Stockfish’s top line with virtually no downside.`
          : `${prefix}Aproape de prima linie Stockfish, practic fără dezavantaj.`,
      },
      good: {
        h: isEn ? `Nice steady move: ${san}.` : `Mutare solidă: ${san}.`,
        b: isEn
          ? skillLevel === 'beginner'
            ? isEn
              ? `${prefix}Safe and helpful! Next, check if any opponent piece is undefended.`
              : `${prefix}Sigură și utilă! Apoi verifică dacă vreo piesă adversă e neapărată.`
            : isEn
              ? `${prefix}Keeps the position balanced while preparing your next plan.`
              : `${prefix}Păstrează echilibrul în timp ce îți pregătești planul.`
          : `${prefix}Păstrează echilibrul în timp ce îți pregătești planul.`,
      },
      inaccuracy: {
        h: isEn ? `Tiny slip on ${san} (?!).` : `Mică scăpare la ${san} (?!).`,
        b: isEn
          ? `${prefix}Costs about ${loss} pawns.${showBestHint ? ` Try looking at ${best} next time.` : ''}`
          : `${prefix}Costă cam ${loss} pioni.${showBestHint ? ` Încearcă să analizezi ${best} data viitoare.` : ''}`,
      },
      mistake: {
        h: isEn ? `Learning moment: ${san} (?).` : `Moment de învățare: ${san} (?).`,
        b: isEn
          ? `${prefix}That gives up ${loss} pawns.${showBestHint ? ` ${best} protected your position much better.` : ''} Pause and scan checks and captures first.`
          : `${prefix}Cedează ${loss} pioni.${showBestHint ? ` ${best} îți proteja poziția mult mai bine.` : ''} Scanează întâi șahurile și capturile.`,
      },
      blunder: {
        h: isEn ? `Oops! Big swing on ${san} (??).` : `Hopa! Eroare mare la ${san} (??).`,
        b: isEn
          ? `${prefix}This drops ${loss} pawns.${showBestHint ? ` ${best} was the best defense.` : ''} No worries — even pros blunder; let’s learn the pattern!`
          : `${prefix}Pierde ${loss} pioni.${showBestHint ? ` ${best} era cea mai bună apărare.` : ''} Nicio grijă — și profesioniștii greșesc; reținem tiparul!`,
      },
    };
    headline = map[cls].h;
    body = map[cls].b;
  }

  const shouldShowJoke =
    funnyEnabled && (cls === 'brilliant' || cls === 'blunder' || cls === 'tricky' || seed % 3 === 0);
  const shouldShowMotivation =
    motivationEnabled && (cls === 'mistake' || cls === 'blunder' || cls === 'brilliant' || cls === 'great' || seed % 4 === 0);

  return {
    headline,
    body,
    funny: shouldShowJoke ? pick(FUNNY_POOL[coachId][language], seed) : undefined,
    motivation: shouldShowMotivation ? pick(MOTIVATION_POOL[coachId][language], seed + 3) : undefined,
  };
}

/**
 * Post-game summary & actionable coaching advice computed from real game stats.
 */
export function generatePostGameAdvice(params: {
  coachId: CoachId;
  language: Language;
  skillLevel: CoachSkillLevel;
  moves: MoveRecord[];
  whiteAccuracy?: number;
  blackAccuracy?: number;
  funnyEnabled: boolean;
  motivationEnabled: boolean;
}): CoachMessage {
  const { coachId, language, moves, whiteAccuracy, blackAccuracy, funnyEnabled, motivationEnabled } = params;
  const isEn = language === 'en';

  const brilliants = moves.filter((m) => m.classification === 'brilliant').length;
  const greats = moves.filter((m) => m.classification === 'great').length;
  const trickies = moves.filter((m) => m.classification === 'tricky').length;
  const mistakes = moves.filter((m) => m.classification === 'mistake').length;
  const blunders = moves.filter((m) => m.classification === 'blunder').length;

  const avgAcc =
    whiteAccuracy !== undefined && blackAccuracy !== undefined
      ? ((whiteAccuracy + blackAccuracy) / 2).toFixed(1)
      : undefined;

  let focusAdvice = '';
  if (blunders >= 2) {
    focusAdvice = isEn
      ? `Primary focus: cut down blunders (${blunders} this game) by running a 2-second blunder check before releasing each piece.`
      : `Prioritate: redu gafele (${blunders} în partida asta) cu o verificare rapidă de 2 secunde înainte de fiecare mutare.`;
  } else if (mistakes >= 2) {
    focusAdvice = isEn
      ? `Primary focus: tighten tactical accuracy — ${mistakes} mistakes swung the evaluation. Jump into Brilliant Hunter to sharpen pattern spotting.`
      : `Prioritate: îmbunătățește precizia — ${mistakes} greșeli au schimbat evaluarea. Exersează în Vânătorul de Geniale.`;
  } else if (brilliants > 0 || greats > 0) {
    focusAdvice = isEn
      ? `Highlight: you landed ${brilliants} Brilliant and ${greats} Great moves! Keep hunting forcing lines and creative sacrifices.`
      : `Punct forte: ai reușit ${brilliants} mutări Geniale și ${greats} Excelente! Continuă să cauți linii forțate.`;
  } else {
    focusAdvice = isEn
      ? `Clean, disciplined game (${trickies} tricky tries). Review your top inaccuracy to push accuracy even higher.`
      : `Partidă curată și disciplinată (${trickies} încercări capcană). Revizuiește principala imprecizie pentru o precizie și mai mare.`;
  }

  const headlines: Record<CoachId, Record<Language, string>> = {
    levy: {
      en: 'Post-Game Recap: What a ride!',
      ro: 'Recapitulare: Ce partidă!',
    },
    magnus: {
      en: 'Post-Game Debrief: Key Lessons',
      ro: 'Analiză post-partidă: Lecții cheie',
    },
    hikaru: {
      en: 'Quick Wrap-Up & Takeaways',
      ro: 'Concluzie rapidă și puncte cheie',
    },
    alireza: {
      en: 'Creative Review of the Battle',
      ro: 'Analiza creativă a luptei',
    },
    nexo: {
      en: 'Your Personal Post-Game Summary',
      ro: 'Rezumatul tău personal post-partidă',
    },
  };

  const accLine = avgAcc
    ? isEn
      ? `Average accuracy: ${avgAcc}%. `
      : `Precizie medie: ${avgAcc}%. `
    : '';

  const seed = moves.length * 13 + blunders * 7 + brilliants * 3;
  return {
    headline: headlines[coachId][language],
    body: `${accLine}${focusAdvice}`,
    funny: funnyEnabled ? pick(FUNNY_POOL[coachId][language], seed) : undefined,
    motivation: motivationEnabled ? pick(MOTIVATION_POOL[coachId][language], seed + 1) : undefined,
  };
}

/**
 * Distinct coach feedback inside Brilliant Hunter puzzles.
 */
export function generateBrilliantHunterComment(params: {
  coachId: CoachId;
  language: Language;
  skillLevel: CoachSkillLevel;
  puzzle: BrilliantPuzzle;
  solved: boolean;
  classification: MoveClassification;
  playedSan: string;
  funnyEnabled: boolean;
  motivationEnabled: boolean;
}): CoachMessage {
  const { coachId, language, skillLevel, puzzle, solved, playedSan, funnyEnabled, motivationEnabled } = params;
  const isEn = language === 'en';
  const seed = seedFromText(puzzle.id + coachId + playedSan);

  if (solved) {
    const winLines: Record<CoachId, Record<Language, { h: string; b: string }>> = {
      levy: {
        en: {
          h: `YOU FOUND ${puzzle.solutionSan}!!`,
          b: `Put it on a highlight reel! That’s exactly how you punish an opponent with ${puzzle.theme} tactics.`,
        },
        ro: {
          h: `AI GĂSIT ${puzzle.solutionSan}!!`,
          b: `De pus în rama de aur! Exact așa pedepsești adversarul prin ${puzzle.theme}.`,
        },
      },
      magnus: {
        en: {
          h: `Impressive clarity: ${puzzle.solutionSan} (!!)`,
          b: `Calm calculation, exact finish. Mastering these ${puzzle.theme} motifs elevates every endgame too.`,
        },
        ro: {
          h: `Claritate impresionantă: ${puzzle.solutionSan} (!!)`,
          b: `Calcul calm, execuție exactă. Stăpânirea acestor motive îmbunătățește orice partidă.`,
        },
      },
      hikaru: {
        en: {
          h: `Sniped it! ${puzzle.solutionSan} (!!)`,
          b: `Instant pattern recognition on this ${puzzle.theme}. Now try to spot it just as fast in blitz!`,
        },
        ro: {
          h: `Ai lovit la fix! ${puzzle.solutionSan} (!!)`,
          b: `Recunoaștere rapidă a motivului. Acum prinde-l la fel de repede și în blitz!`,
        },
      },
      alireza: {
        en: {
          h: `Genius strike: ${puzzle.solutionSan} (!!)`,
          b: `Pure attacking courage — you trusted the dynamic idea over raw material count.`,
        },
        ro: {
          h: `Lovitură de geniu: ${puzzle.solutionSan} (!!)`,
          b: `Curaj pur de atac — ai avut încredere în idee dincolo de material.`,
        },
      },
      nexo: {
        en: {
          h: `Awesome! You spotted ${puzzle.solutionSan} (!!)`,
          b:
            skillLevel === 'beginner'
              ? `Great job! Remember this pattern next time your opponent’s King or Queen looks exposed.`
              : `Nicely solved! Study the Accepted vs Declined lines below to lock this ${puzzle.theme} idea into memory.`,
        },
        ro: {
          h: `Superb! Ai descoperit ${puzzle.solutionSan} (!!)`,
          b:
            skillLevel === 'beginner'
              ? `Bravo! Ține minte tiparul data viitoare când regele sau dama adversă sunt expuse.`
              : `Rezolvat curat! Urmărește variantele „Dacă acceptă” și „Dacă refuză” pentru a fixa ideea.`,
        },
      },
    };
    return {
      headline: winLines[coachId][language].h,
      body: winLines[coachId][language].b,
      funny: funnyEnabled ? pick(FUNNY_POOL[coachId][language], seed) : undefined,
      motivation: motivationEnabled ? pick(MOTIVATION_POOL[coachId][language], seed + 2) : undefined,
    };
  }

  // Miss / Retry coaching
  const missBody: Record<CoachId, Record<Language, string>> = {
    levy: {
      en: `${playedSan} didn’t break through — look louder! Sacrifices, checks, and wild forcing shots first.`,
      ro: `${playedSan} nu a spart poziția — caută mai spectaculos! Sacrificii, șahuri și mutări forțate întâi.`,
    },
    magnus: {
      en: `${playedSan} misses the sharpest coordination. Pause, visualize the opponent’s reply, and re-check the forcing move.`,
      ro: `${playedSan} ratează coordonarea maximă. Oprește-te o clipă și verifică răspunsul adversarului.`,
    },
    hikaru: {
      en: `Not ${playedSan} — scan checks and captures one tempo deeper before pulling the trigger!`,
      ro: `Nu ${playedSan} — scanează șahurile și capturile cu un tempo mai adânc înainte să muți!`,
    },
    alireza: {
      en: `${playedSan} plays it too ordinary here. Dare to look at the most shocking legal candidate!`,
      ro: `${playedSan} este prea obișnuită aici. Îndrăznește să cauți cea mai șocantă mutare legală!`,
    },
    nexo: {
      en: `${playedSan} wasn’t quite it — totally fine! Try the Hint button to zoom in on the key tactical motif.`,
      ro: `${playedSan} nu a fost chiar cea căutată — niciun stres! Apasă pe Indiciu pentru a vedea motivul tactic.`,
    },
  };

  return {
    headline: isEn ? 'Close — hunt a sharper idea!' : 'Aproape — caută o idee mai ascuțită!',
    body: missBody[coachId][language],
    funny: funnyEnabled ? pick(FUNNY_POOL[coachId][language], seed) : undefined,
    motivation: motivationEnabled ? pick(MOTIVATION_POOL[coachId][language], seed + 5) : undefined,
  };
}
