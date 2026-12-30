import type {
  BrilliantDifficulty,
  BrilliantTheme,
  Language,
  MoveClassification,
  OpeningCategory,
} from '../types/chess';

export interface Translations {
  appName: string;
  nav: {
    board: string;
    brilliant: string;
    openings: string;
    library: string;
    pgn: string;
    settings: string;
  };
  game: {
    setupTitle: string;
    modeLabel: string;
    vsComputer: string;
    localTwoPlayer: string;
    playAsLabel: string;
    whiteSide: string;
    randomSide: string;
    blackSide: string;
    difficultyLabel: string;
    startGameBtn: string;
    restartBtn: string;
    youLabel: string;
    opponentLabel: string;
    computerLabel: string;
    thinkingLabel: string;
    playerOne: string;
    playerTwo: string;
    arrowsOn: string;
    arrowsOff: string;
    recalculating: string;
  };
  actions: {
    newGame: string;
    saveGame: string;
    analyzeGame: string;
    analyzingGame: string;
    cancelAnalysis: string;
    flipBoard: string;
    undo: string;
    copyFen: string;
    copyPgn: string;
    exportPgn: string;
    importPgn: string;
    loadBoard: string;
    loadVariation: string;
    playLine: string;
    delete: string;
    rename: string;
    duplicate: string;
    close: string;
    save: string;
    cancel: string;
    reset: string;
    download: string;
    uploadFile: string;
    startAnalysis: string;
    stopAnalysis: string;
    clearAll: string;
  };
  board: {
    whiteToMove: string;
    blackToMove: string;
    check: string;
    checkmate: string;
    stalemate: string;
    drawInsufficient: string;
    drawRepetition: string;
    drawFiftyMoves: string;
    draw: string;
    whiteWins: string;
    blackWins: string;
    promoteTitle: string;
    arrowLegend: string;
    bestArrow: string;
    secondArrow: string;
    thirdArrow: string;
    startingPosition: string;
    openingDetected: string;
    noMovesYet: string;
    moveHistory: string;
    engineLines: string;
    gameReview: string;
    reviewProgress: string;
    accuracy: string;
    white: string;
    black: string;
    depth: string;
    nodes: string;
    engineReady: string;
    engineLoading: string;
    engineStopped: string;
    enginePaused: string;
    engineError: string;
    bookMove: string;
    centipawnLoss: string;
    suggestedInstead: string;
    evaluationCurve: string;
    jumpToMoveHint: string;
    gameSummary: string;
    annotationsLegend: string;
  };
  classifications: Record<MoveClassification, { label: string; desc: string }>;
  openings: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    categories: Record<OpeningCategory, string>;
    difficulty: {
      beginner: string;
      intermediate: string;
      advanced: string;
    };
    keyIdeas: string;
    commonTrap: string;
    variations: string;
    mainLine: string;
    noResults: string;
    loadMainLine: string;
    selectPrompt: string;
    movesLabel: string;
    stepBack: string;
    stepForward: string;
  };
  library: {
    title: string;
    subtitle: string;
    savedTab: string;
    classicTab: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    saveCurrentTitle: string;
    gameTitleLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    movesSuffix: string;
    analyzedLabel: string;
    exportAll: string;
    savedToast: string;
    deletedToast: string;
    loadedToast: string;
    classicNote: string;
    confirmDelete: string;
    sortNewest: string;
    sortOldest: string;
    sortMoves: string;
  };
  pgn: {
    title: string;
    subtitle: string;
    importSection: string;
    exportSection: string;
    fenSection: string;
    pastePlaceholder: string;
    loadPgnBtn: string;
    loadFenBtn: string;
    includeComments: string;
    headersTitle: string;
    eventLabel: string;
    siteLabel: string;
    dateLabel: string;
    whiteLabel: string;
    blackLabel: string;
    resultLabel: string;
    importSuccess: string;
    importError: string;
    fenError: string;
    fenLoaded: string;
    copiedToast: string;
    downloadedToast: string;
    currentPgnHint: string;
    fenPlaceholder: string;
  };
  settings: {
    title: string;
    subtitle: string;
    engineSection: string;
    displaySection: string;
    languageSection: string;
    boardThemeSection: string;
    platformSection: string;
    depthLabel: string;
    depthHint: string;
    multiPvLabel: string;
    multiPvHint: string;
    autoAnalyzeLabel: string;
    autoAnalyzeDesc: string;
    showArrowsLabel: string;
    showArrowsDesc: string;
    showArrowNumbersLabel: string;
    showArrowNumbersDesc: string;
    showCoordsLabel: string;
    showCoordsDesc: string;
    showClassificationsLabel: string;
    showClassificationsDesc: string;
    soundLabel: string;
    soundDesc: string;
    themeLabel: string;
    themeDark: string;
    themeLight: string;
    languageLabel: string;
    english: string;
    romanian: string;
    platformNoticeTitle: string;
    platformNoticeBody: string;
    androidStepsTitle: string;
    androidSteps: string[];
    engineVersionLabel: string;
    rulesEngineLabel: string;
    storageLabel: string;
    storageValue: string;
    resetDefaults: string;
  };
  brilliant: {
    title: string;
    subtitle: string;
    disclaimer: string;
    rainbowTitle: string;
    trainTab: string;
    progressTab: string;
    dailyChallenge: string;
    dailyDone: string;
    practiceMode: string;
    replayFailed: string;
    noFailedPuzzles: string;
    allDifficulties: string;
    allThemes: string;
    difficulties: Record<BrilliantDifficulty, string>;
    themes: Record<BrilliantTheme, string>;
    score: string;
    streak: string;
    bestStreak: string;
    found: string;
    solved: string;
    hintBtn: string;
    revealBtn: string;
    retryBtn: string;
    nextBtn: string;
    openInBoard: string;
    analyzingMove: string;
    youFoundIt: string;
    notQuite: string;
    engineEval: string;
    yourMove: string;
    bestMove: string;
    evalLoss: string;
    whySpecial: string;
    tacticalIdea: string;
    tabAccepted: string;
    tabDeclined: string;
    tabEngine: string;
    tabAlternative: string;
    stepPrev: string;
    stepNext: string;
    stepReset: string;
    weaknessCoach: string;
    weaknessHint: string;
    recommendedForYou: string;
    noWeaknessesYet: string;
    categoryMastery: string;
    completedLibrary: string;
    noCompletedYet: string;
    resetProgress: string;
    trendTitle: string;
    attemptsLabel: string;
    accuracyLabel: string;
    whiteToPlay: string;
    blackToPlay: string;
    hintSquarePrefix: string;
    showHintSquare: string;
  };
  trainer: {
    modeTrainer: string;
    modeEncyclopedia: string;
    hubTitle: string;
    hubSubtitle: string;
    featuredBadge: string;
    trainBtn: string;
    trainWithDeviations: string;
    backToHub: string;
    playAsWhite: string;
    playAsBlack: string;
    opponentMode: string;
    oppBook: string;
    oppMixed: string;
    oppSurprise: string;
    oppManual: string;
    forceDeviation: string;
    statusBook: string;
    statusAdapted: string;
    statusEscape: string;
    statusComplete: string;
    yourTurnPrompt: string;
    opponentTurnPrompt: string;
    tryFirstHint: string;
    hintBtn: string;
    revealArrowBtn: string;
    hideArrowBtn: string;
    playRecBtn: string;
    restartBtn: string;
    undoBtn: string;
    objectiveBest: string;
    practicalRec: string;
    sameAsBest: string;
    tacticalEscapeTitle: string;
    safeAlternatives: string;
    deviationAlertTitle: string;
    whyNoLongerApplies: string;
    adaptivePlan: string;
    positionRadar: string;
    development: string;
    kingSafety: string;
    centerControl: string;
    material: string;
    endgameTag: string;
    safeTag: string;
    exposedTag: string;
    hangingAlert: string;
    pinAlert: string;
    forkAlert: string;
    discoveredAlert: string;
    noTacticalDanger: string;
    gambitLabTitle: string;
    keySacrifice: string;
    specialMove: string;
    whyItWorks: string;
    ifAccepted: string;
    ifDeclined: string;
    commonTraps: string;
    honestEval: string;
    moveFeedbackCorrect: string;
    moveFeedbackAlt: string;
    moveFeedbackMistake: string;
    lessonCompleteTitle: string;
    lessonCompleteDesc: string;
    keepPlayingEngine: string;
    tryDeviationBranch: string;
    allLessons: string;
    openingsCat: string;
    defensesCat: string;
    gambitsCat: string;
    intents: {
      center: string;
      develop: string;
      capture: string;
      defend: string;
      attack: string;
      sacrifice: string;
      castle: string;
      exchange: string;
      escape: string;
    };
    engineHonestyNote: string;
    manualOppBanner: string;
    branchCaroKannTitle: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'NexoHelper',
    nav: {
      board: 'Board',
      brilliant: 'Brilliant',
      openings: 'Openings',
      library: 'Library',
      pgn: 'PGN',
      settings: 'Settings',
    },
    game: {
      setupTitle: 'Start New Game',
      modeLabel: 'Game Mode',
      vsComputer: 'vs Stockfish',
      localTwoPlayer: 'Local 2 Players',
      playAsLabel: 'Play As',
      whiteSide: 'White',
      randomSide: 'Random',
      blackSide: 'Black',
      difficultyLabel: 'Computer Strength',
      startGameBtn: 'Play',
      restartBtn: 'Restart',
      youLabel: 'You',
      opponentLabel: 'Opponent',
      computerLabel: 'Stockfish',
      thinkingLabel: 'Thinking…',
      playerOne: 'White',
      playerTwo: 'Black',
      arrowsOn: 'Arrows On',
      arrowsOff: 'Arrows Off',
      recalculating: 'Recalculating…',
    },
    actions: {
      newGame: 'New Game',
      saveGame: 'Save',
      analyzeGame: 'Review Game',
      analyzingGame: 'Analyzing…',
      cancelAnalysis: 'Stop',
      flipBoard: 'Flip',
      undo: 'Undo',
      copyFen: 'Copy FEN',
      copyPgn: 'Copy PGN',
      exportPgn: 'Export PGN',
      importPgn: 'Import PGN',
      loadBoard: 'Load on Board',
      loadVariation: 'Analyze Variation',
      playLine: 'Play Move',
      delete: 'Delete',
      rename: 'Rename',
      duplicate: 'Duplicate',
      close: 'Close',
      save: 'Save',
      cancel: 'Cancel',
      reset: 'Reset',
      download: 'Download .pgn',
      uploadFile: 'Upload .pgn',
      startAnalysis: 'Analyze',
      stopAnalysis: 'Pause',
      clearAll: 'Clear',
    },
    board: {
      whiteToMove: 'White to move',
      blackToMove: 'Black to move',
      check: 'Check',
      checkmate: 'Checkmate',
      stalemate: 'Stalemate',
      drawInsufficient: 'Draw — insufficient material',
      drawRepetition: 'Draw — threefold repetition',
      drawFiftyMoves: 'Draw — 50-move rule',
      draw: 'Draw',
      whiteWins: 'White wins',
      blackWins: 'Black wins',
      promoteTitle: 'Choose promotion piece',
      arrowLegend: 'Move Arrows',
      bestArrow: 'Best',
      secondArrow: '2nd',
      thirdArrow: '3rd',
      startingPosition: 'Starting Position',
      openingDetected: 'Opening',
      noMovesYet: 'Make a move on the board or load an opening / PGN to begin analysis.',
      moveHistory: 'Moves',
      engineLines: 'Stockfish Lines',
      gameReview: 'Game Review',
      reviewProgress: 'Analyzing move',
      accuracy: 'Accuracy',
      white: 'White',
      black: 'Black',
      depth: 'Depth',
      nodes: 'NPS',
      engineReady: 'Stockfish 19 ready',
      engineLoading: 'Loading Stockfish 19…',
      engineStopped: 'Complete',
      enginePaused: 'Paused',
      engineError: 'Engine error',
      bookMove: 'Theory',
      centipawnLoss: 'Loss',
      suggestedInstead: 'Better',
      evaluationCurve: 'Evaluation Curve',
      jumpToMoveHint: 'Click any point to inspect that position',
      gameSummary: 'Move Breakdown',
      annotationsLegend: 'Move Symbols',
    },
    classifications: {
      brilliant: {
        label: 'Brilliant',
        desc: 'A strong piece sacrifice that preserves or improves the position.',
      },
      great: {
        label: 'Great',
        desc: 'A critical, uniquely strong move where alternatives lose significant value.',
      },
      tricky: {
        label: 'Tricky',
        desc: 'A sharp, double-edged move that sets practical problems for the opponent.',
      },
      best: {
        label: 'Best',
        desc: 'Matches Stockfish’s top recommendation for this position.',
      },
      excellent: {
        label: 'Excellent',
        desc: 'Nearly identical to the engine’s top choice.',
      },
      good: {
        label: 'Good',
        desc: 'A solid move that keeps the position well balanced.',
      },
      inaccuracy: {
        label: 'Inaccuracy',
        desc: 'Slightly weakens your position compared to the strongest continuation.',
      },
      mistake: {
        label: 'Mistake',
        desc: 'A serious error that gives the opponent a clear advantage.',
      },
      blunder: {
        label: 'Blunder',
        desc: 'A decisive error losing substantial material or missing/allowing mate.',
      },
    },
    openings: {
      title: 'Opening & Gambit Encyclopedia',
      subtitle: 'Browse classical openings, sharp gambits, strategic ideas, traps, and legal variations to study directly with Stockfish.',
      searchPlaceholder: 'Search by name, gambit, or ECO code…',
      allCategories: 'All',
      categories: {
        open: 'Open Games',
        semiOpen: 'Semi-Open',
        closed: 'Closed Games',
        indian: 'Indian Defenses',
        gambit: 'Gambits',
        flank: 'Flank Openings',
      },
      difficulty: {
        beginner: 'Beginner',
        intermediate: 'Intermediate',
        advanced: 'Advanced',
      },
      keyIdeas: 'Key Strategic Plans',
      commonTrap: 'Tactical Trap to Watch',
      variations: 'Variations',
      mainLine: 'Main Line',
      noResults: 'No openings match your search filter.',
      loadMainLine: 'Load Main Line on Board',
      selectPrompt: 'Select an opening or gambit to inspect its plan and variations.',
      movesLabel: 'Moves',
      stepBack: 'Prev',
      stepForward: 'Next',
    },
    library: {
      title: 'Saved Games & History',
      subtitle: 'Review your analyzed training games stored on this device or study iconic historical games.',
      savedTab: 'Saved Games',
      classicTab: 'Classic Studies',
      searchPlaceholder: 'Filter by player, title, or opening…',
      emptyTitle: 'No saved games yet',
      emptyDesc: 'Play moves, import a PGN, or review a classic game, then click Save to store it here.',
      saveCurrentTitle: 'Save Current Game',
      gameTitleLabel: 'Title',
      notesLabel: 'Study Notes',
      notesPlaceholder: 'Key takeaways, tactical motifs, or opening reminders…',
      movesSuffix: 'moves',
      analyzedLabel: 'Reviewed',
      exportAll: 'Export All PGN',
      savedToast: 'Game saved to library.',
      deletedToast: 'Game removed from library.',
      loadedToast: 'Loaded onto board.',
      classicNote: 'Verified historical master games ready for one-click Stockfish review.',
      confirmDelete: 'Delete this saved game?',
      sortNewest: 'Newest',
      sortOldest: 'Oldest',
      sortMoves: 'Most moves',
    },
    pgn: {
      title: 'PGN & FEN Studio',
      subtitle: 'Import games from PGN text or files, load custom FEN positions, edit metadata headers, and export annotated games.',
      importSection: 'Import PGN',
      exportSection: 'Export Current Game',
      fenSection: 'Load Position (FEN)',
      pastePlaceholder: 'Paste PGN moves or full game text here…',
      loadPgnBtn: 'Import to Board',
      loadFenBtn: 'Load FEN',
      includeComments: 'Include Stockfish classifications & evals',
      headersTitle: 'Game Metadata',
      eventLabel: 'Event',
      siteLabel: 'Site',
      dateLabel: 'Date',
      whiteLabel: 'White',
      blackLabel: 'Black',
      resultLabel: 'Result',
      importSuccess: 'PGN imported successfully.',
      importError: 'Could not parse PGN.',
      fenError: 'Invalid FEN position string.',
      fenLoaded: 'FEN position loaded onto board.',
      copiedToast: 'Copied to clipboard.',
      downloadedToast: 'PGN file downloaded.',
      currentPgnHint: 'Live PGN reflects every move and header from the current board.',
      fenPlaceholder: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    },
    settings: {
      title: 'Engine & App Settings',
      subtitle: 'Configure Stockfish search depth, multi-PV arrow display, board style, theme, and language.',
      engineSection: 'Stockfish Engine',
      displaySection: 'Board & Visuals',
      languageSection: 'Language & Appearance',
      boardThemeSection: 'Board Palette',
      platformSection: 'Build & Android Note',
      depthLabel: 'Search Depth',
      depthHint: 'Higher depth gives deeper tactical accuracy. Depth 12–15 responds fast on mobile devices.',
      multiPvLabel: 'Top Candidate Lines (MultiPV)',
      multiPvHint: 'Shows up to 3 lines: Blue (Best), Green (2nd), Yellow (3rd).',
      autoAnalyzeLabel: 'Auto-analyze after every move',
      autoAnalyzeDesc: 'Automatically recalculates Stockfish lines whenever the board changes.',
      showArrowsLabel: 'Show best-move arrows',
      showArrowsDesc: 'Draws Blue, Green, and Yellow arrows directly over the chessboard.',
      showArrowNumbersLabel: 'Label arrow ranks (#1, #2, #3)',
      showArrowNumbersDesc: 'Adds small rank markers near the end of each arrow.',
      showCoordsLabel: 'Show board coordinates',
      showCoordsDesc: 'Displays rank numbers (1–8) and file letters (a–h).',
      showClassificationsLabel: 'Show move classification badges',
      showClassificationsDesc: 'Displays Brilliant-to-Blunder symbols on the destination square.',
      soundLabel: 'Move sound effects',
      soundDesc: 'Subtle synthesized sounds for moves, captures, castling, and checks.',
      themeLabel: 'Interface Theme',
      themeDark: 'Dark',
      themeLight: 'Light',
      languageLabel: 'Language',
      english: 'English',
      romanian: 'Română',
      platformNoticeTitle: 'About This Build vs Native Android APK',
      platformNoticeBody:
        'This environment runs a web/Node.js stack without the Android SDK, Gradle, or Kotlin compiler, so a native Android .apk binary cannot be compiled here. NexoHelper is delivered as a fully working, real-engine mobile-first chess studio using Stockfish 19 WASM and complete FIDE chess rules.',
      androidStepsTitle: 'Packaging as an Android App',
      androidSteps: [
        'Run npm run build to output the static bundle in dist/.',
        'Load the bundle inside a Kotlin + Jetpack Compose Android WebView (or Capacitor wrapper) with local assets served from file/https origin.',
        'For pure native performance, replace the WASM worker bridge with a native Stockfish C++ NDK binary speaking UCI over stdin/stdout.',
      ],
      engineVersionLabel: 'Engine',
      rulesEngineLabel: 'Chess Rules',
      storageLabel: 'Local Storage',
      storageValue: 'Device browser (offline capable)',
      resetDefaults: 'Reset to Defaults',
    },
    brilliant: {
      title: 'Brilliant Hunter',
      subtitle: 'Find, verify, and understand sacrifices, combinations, deflections, discovered attacks, zwischenzug, quiet winners, and mating nets.',
      disclaimer: 'NexoHelper Estimated Classification — powered locally by Stockfish 19 MultiPV and tactical sacrifice criteria; distinct from official Chess.com classifications.',
      rainbowTitle: 'Rainbow of Brilliance',
      trainTab: 'Train',
      progressTab: 'Progress & Coach',
      dailyChallenge: 'Daily Brilliant',
      dailyDone: 'Solved Today',
      practiceMode: 'Unlimited Practice',
      replayFailed: 'Replay Failed',
      noFailedPuzzles: 'No failed puzzles right now. Keep hunting!',
      allDifficulties: 'All Levels',
      allThemes: 'All Themes',
      difficulties: {
        beginner: 'Beginner',
        intermediate: 'Intermediate',
        advanced: 'Advanced',
        master: 'Master',
        grandmaster: 'Grandmaster',
      },
      themes: {
        sacrifice: 'Sacrifice',
        combination: 'Combination',
        deflection: 'Deflection',
        discovered: 'Discovered Attack',
        zwischenzug: 'Zwischenzug',
        quiet: 'Quiet Move',
        mate: 'Mating Net',
      },
      score: 'Score',
      streak: 'Streak',
      bestStreak: 'Best',
      found: 'Found',
      solved: 'Solved',
      hintBtn: 'Hint',
      revealBtn: 'Show Answer',
      retryBtn: 'Try Again',
      nextBtn: 'Next Puzzle',
      openInBoard: 'Analyze on Board',
      analyzingMove: 'Verifying with Stockfish…',
      youFoundIt: 'Brilliant Move Found!',
      notQuite: 'Not the strongest tactical shot',
      engineEval: 'Stockfish Eval',
      yourMove: 'Your Move',
      bestMove: 'Brilliant Move',
      evalLoss: 'Eval Loss',
      whySpecial: 'Why It Is Special',
      tacticalIdea: 'Tactical Idea',
      tabAccepted: 'If Accepted',
      tabDeclined: 'If Declined',
      tabEngine: 'Engine Line',
      tabAlternative: 'Ordinary Alt.',
      stepPrev: 'Prev',
      stepNext: 'Next',
      stepReset: 'Start',
      weaknessCoach: 'Recurring Weaknesses',
      weaknessHint: 'Recommended puzzles tailored to the themes you miss most often.',
      recommendedForYou: 'Recommended Practice',
      noWeaknessesYet: 'Solve a few puzzles to unlock personalized weakness tracking.',
      categoryMastery: 'Theme Accuracy',
      completedLibrary: 'Completed Brilliants',
      noCompletedYet: 'Your solved Brilliant puzzles will appear here for instant replay.',
      resetProgress: 'Reset Training Stats',
      trendTitle: 'Recent Solve Trend',
      attemptsLabel: 'Attempts',
      accuracyLabel: 'Accuracy',
      whiteToPlay: 'White to move',
      blackToPlay: 'Black to move',
      hintSquarePrefix: 'Look closely at the piece on',
      showHintSquare: 'Piece Hint',
    },
    trainer: {
      modeTrainer: 'Adaptive Trainer AI',
      modeEncyclopedia: 'Opening Encyclopedia',
      hubTitle: 'Adaptive Opening Master AI',
      hubSubtitle:
        'Interactive move-by-move trainer powered by Stockfish. When an opponent deviates or blocks a planned square, NexoHelper drops the fixed script and adapts to the real board.',
      featuredBadge: 'Featured Lesson',
      trainBtn: 'Start Lesson',
      trainWithDeviations: 'Train Adaptively',
      backToHub: 'All Lessons',
      playAsWhite: 'White',
      playAsBlack: 'Black',
      opponentMode: 'Opponent',
      oppBook: 'Book',
      oppMixed: 'Adaptive',
      oppSurprise: 'Deviate',
      oppManual: 'You Move Opp.',
      forceDeviation: 'Trigger Deviation',
      statusBook: 'On Book',
      statusAdapted: 'Adapted · Stockfish Live',
      statusEscape: 'Tactical Escape',
      statusComplete: 'Variation Complete',
      yourTurnPrompt: 'Your turn — try playing the best move on the board',
      opponentTurnPrompt: 'Opponent is thinking...',
      tryFirstHint: 'Try moving before revealing the arrow, or tap Hint / Show Move.',
      hintBtn: 'Hint',
      revealArrowBtn: 'Show Arrow',
      hideArrowBtn: 'Hide Arrow',
      playRecBtn: 'Play Recommended',
      restartBtn: 'Restart',
      undoBtn: 'Undo',
      objectiveBest: 'Objective Best (Stockfish #1)',
      practicalRec: 'Practical Training Move',
      sameAsBest: 'Matches objective best',
      tacticalEscapeTitle: 'Tactical Escape Alert',
      safeAlternatives: 'Safe Legal Alternatives',
      deviationAlertTitle: 'Opponent Deviated from Theory',
      whyNoLongerApplies: 'Why the previous line no longer applies',
      adaptivePlan: 'New Adaptive Plan',
      positionRadar: 'Positional & Tactical Adaptation',
      development: 'Development',
      kingSafety: 'King Safety',
      centerControl: 'Center Control',
      material: 'Material',
      endgameTag: 'Endgame Transition',
      safeTag: 'Safe',
      exposedTag: 'Exposed',
      hangingAlert: 'Hanging piece(s)',
      pinAlert: 'Pin detected',
      forkAlert: 'Fork threat',
      discoveredAlert: 'Discovered attack idea',
      noTacticalDanger: 'No immediate hangs, pins, or forks detected.',
      gambitLabTitle: 'Gambit Lab (Accepted vs Declined)',
      keySacrifice: 'Key Sacrifice',
      specialMove: 'Special Tactical Move',
      whyItWorks: 'Why the Sacrifice Works',
      ifAccepted: 'If Accepted',
      ifDeclined: 'If Declined',
      commonTraps: 'Common Traps & Mistakes',
      honestEval: 'Honest Engine Assessment',
      moveFeedbackCorrect: 'Strong move — matches the recommended plan!',
      moveFeedbackAlt: 'Playable alternative — position stays sound.',
      moveFeedbackMistake: 'Inaccurate here — check Stockfish’s threat and recommendation.',
      lessonCompleteTitle: 'Opening Sequence Complete',
      lessonCompleteDesc:
        'You reached the end of this line. Keep playing move-by-move with live Stockfish guidance or test yourself against an opponent deviation.',
      keepPlayingEngine: 'Continue Free Play (Adaptive)',
      tryDeviationBranch: 'Practice a Deviation',
      allLessons: 'All',
      openingsCat: 'Openings',
      defensesCat: 'Defenses',
      gambitsCat: 'Gambits',
      intents: {
        center: 'Center',
        develop: 'Develop',
        capture: 'Capture',
        defend: 'Defend',
        attack: 'Attack',
        sacrifice: 'Sacrifice',
        castle: 'Castle',
        exchange: 'Exchange',
        escape: 'Escape',
      },
      engineHonestyNote:
        'Powered by local Stockfish 19 WASM calculations — never promises guaranteed wins.',
      manualOppBanner: 'Manual Opponent Mode: make any legal opponent move to test live adaptation!',
      branchCaroKannTitle: 'Try Caro-Kann Deviations',
    },
  },
  ro: {
    appName: 'NexoHelper',
    nav: {
      board: 'Tablă',
      brilliant: 'Genial',
      openings: 'Deschideri',
      library: 'Bibliotecă',
      pgn: 'PGN',
      settings: 'Setări',
    },
    game: {
      setupTitle: 'Partidă nouă',
      modeLabel: 'Mod de joc',
      vsComputer: 'vs Stockfish',
      localTwoPlayer: '2 jucători local',
      playAsLabel: 'Joacă cu',
      whiteSide: 'Alb',
      randomSide: 'Aleatoriu',
      blackSide: 'Negru',
      difficultyLabel: 'Nivel calculator',
      startGameBtn: 'Începe partida',
      restartBtn: 'Reîncepe',
      youLabel: 'Tu',
      opponentLabel: 'Adversar',
      computerLabel: 'Stockfish',
      thinkingLabel: 'Calculează…',
      playerOne: 'Alb',
      playerTwo: 'Negru',
      arrowsOn: 'Săgeți ON',
      arrowsOff: 'Săgeți OFF',
      recalculating: 'Recalculează…',
    },
    actions: {
      newGame: 'Partidă nouă',
      saveGame: 'Salvează',
      analyzeGame: 'Analizează partida',
      analyzingGame: 'Se analizează…',
      cancelAnalysis: 'Oprește',
      flipBoard: 'Rotește',
      undo: 'Înapoi',
      copyFen: 'Copiază FEN',
      copyPgn: 'Copiază PGN',
      exportPgn: 'Exportă PGN',
      importPgn: 'Importă PGN',
      loadBoard: 'Încarcă pe tablă',
      loadVariation: 'Analizează varianta',
      playLine: 'Joacă mutarea',
      delete: 'Șterge',
      rename: 'Redenumește',
      duplicate: 'Duplică',
      close: 'Închide',
      save: 'Salvează',
      cancel: 'Anulează',
      reset: 'Resetează',
      download: 'Descarcă .pgn',
      uploadFile: 'Încarcă .pgn',
      startAnalysis: 'Analizează',
      stopAnalysis: 'Pauză',
      clearAll: 'Golește',
    },
    board: {
      whiteToMove: 'Mută Albul',
      blackToMove: 'Mută Negrul',
      check: 'Șah',
      checkmate: 'Șah mat',
      stalemate: 'Pat',
      drawInsufficient: 'Remiză — material insuficient',
      drawRepetition: 'Remiză — repetiție triplă',
      drawFiftyMoves: 'Remiză — regula celor 50 de mutări',
      draw: 'Remiză',
      whiteWins: 'Albul câștigă',
      blackWins: 'Negrul câștigă',
      promoteTitle: 'Alege piesa pentru promovare',
      arrowLegend: 'Săgeți mutări',
      bestArrow: 'Top 1',
      secondArrow: 'Top 2',
      thirdArrow: 'Top 3',
      startingPosition: 'Poziția de start',
      openingDetected: 'Deschidere',
      noMovesYet: 'Fă o mutare pe tablă sau încarcă o deschidere / un PGN pentru analiză.',
      moveHistory: 'Mutări',
      engineLines: 'Linii Stockfish',
      gameReview: 'Evaluare partidă',
      reviewProgress: 'Se analizează mutarea',
      accuracy: 'Acuratețe',
      white: 'Alb',
      black: 'Negru',
      depth: 'Adâncime',
      nodes: 'NPS',
      engineReady: 'Stockfish 19 pregătit',
      engineLoading: 'Se încarcă Stockfish 19…',
      engineStopped: 'Finalizat',
      enginePaused: 'În pauză',
      engineError: 'Eroare motor',
      bookMove: 'Teorie',
      centipawnLoss: 'Pierdere',
      suggestedInstead: 'Mai bine',
      evaluationCurve: 'Grafic evaluare',
      jumpToMoveHint: 'Apasă pe orice punct pentru a inspecta poziția',
      gameSummary: 'Distribuție mutări',
      annotationsLegend: 'Simboluri mutări',
    },
    classifications: {
      brilliant: {
        label: 'Genială',
        desc: 'Un sacrificiu tactic de piesă care păstrează sau îmbunătățește poziția.',
      },
      great: {
        label: 'Excelentă (critică)',
        desc: 'Singura mutare cu adevărat puternică; alternativele pierd mult avantaj.',
      },
      tricky: {
        label: 'Capcană',
        desc: 'O mutare ascuțită, cu două tăișuri, care pune probleme tactice adversarului.',
      },
      best: {
        label: 'Cea mai bună',
        desc: 'Coincide cu prima recomandare calculată de Stockfish.',
      },
      excellent: {
        label: 'Foarte bună',
        desc: 'Aproape identică cu alegerea optimă a motorului.',
      },
      good: {
        label: 'Bună',
        desc: 'O mutare solidă care menține echilibrul pozițional.',
      },
      inaccuracy: {
        label: 'Imprecizie',
        desc: 'Slăbește ușor poziția față de continuarea cea mai precisă.',
      },
      mistake: {
        label: 'Greșeală',
        desc: 'O eroare serioasă care oferă adversarului un avantaj clar.',
      },
      blunder: {
        label: 'Gafă',
        desc: 'O eroare decisivă ce pierde material major sau permite mat.',
      },
    },
    openings: {
      title: 'Enciclopedia deschiderilor și gambiturilor',
      subtitle: 'Explorează deschideri clasice, gambituri agresive, planuri strategice, capcane și variante legale direct cu Stockfish.',
      searchPlaceholder: 'Caută după nume, gambit sau cod ECO…',
      allCategories: 'Toate',
      categories: {
        open: 'Deschideri deschise',
        semiOpen: 'Semi-deschise',
        closed: 'Deschideri închise',
        indian: 'Apărări indiene',
        gambit: 'Gambituri',
        flank: 'Deschideri de flanc',
      },
      difficulty: {
        beginner: 'Începător',
        intermediate: 'Intermediar',
        advanced: 'Avansat',
      },
      keyIdeas: 'Planuri strategice cheie',
      commonTrap: 'Capcană tactică frecventă',
      variations: 'Variante',
      mainLine: 'Linia principală',
      noResults: 'Nicio deschidere nu corespunde filtrului.',
      loadMainLine: 'Încarcă linia principală',
      selectPrompt: 'Alege o deschidere sau un gambit pentru a studia planul și variantele.',
      movesLabel: 'Mutări',
      stepBack: 'Înapoi',
      stepForward: 'Înainte',
    },
    library: {
      title: 'Partide salvate și istoric',
      subtitle: 'Revizuiește partidele salvate pe dispozitiv sau studiază partide celebre analizabile cu Stockfish.',
      savedTab: 'Salvate',
      classicTab: 'Partide clasice',
      searchPlaceholder: 'Filtrează după jucător, titlu sau deschidere…',
      emptyTitle: 'Nu există partide salvate',
      emptyDesc: 'Joacă mutări, importă un PGN sau analizează o partidă clasică, apoi apasă Salvează.',
      saveCurrentTitle: 'Salvează partida curentă',
      gameTitleLabel: 'Titlu',
      notesLabel: 'Notițe de studiu',
      notesPlaceholder: 'Concluzii, idei tactice sau observații din deschidere…',
      movesSuffix: 'mutări',
      analyzedLabel: 'Analizată',
      exportAll: 'Exportă tot (.pgn)',
      savedToast: 'Partida a fost salvată.',
      deletedToast: 'Partida a fost ștearsă.',
      loadedToast: 'Încărcată pe tablă.',
      classicNote: 'Partide istorice reale, pregătite pentru analiză completă Stockfish.',
      confirmDelete: 'Ștergi această partidă salvată?',
      sortNewest: 'Cele mai noi',
      sortOldest: 'Cele mai vechi',
      sortMoves: 'Cele mai lungi',
    },
    pgn: {
      title: 'Studio PGN și FEN',
      subtitle: 'Importă partide din text sau fișiere PGN, încarcă poziții FEN personalizate, editează metadatele și exportă partide adnotate.',
      importSection: 'Importă PGN',
      exportSection: 'Exportă partida curentă',
      fenSection: 'Încarcă poziție (FEN)',
      pastePlaceholder: 'Lipește mutările PGN sau textul complet al partidei…',
      loadPgnBtn: 'Importă pe tablă',
      loadFenBtn: 'Încarcă FEN',
      includeComments: 'Include clasificările și evaluările Stockfish',
      headersTitle: 'Metadate partidă',
      eventLabel: 'Eveniment',
      siteLabel: 'Loc',
      dateLabel: 'Dată',
      whiteLabel: 'Alb',
      blackLabel: 'Negru',
      resultLabel: 'Rezultat',
      importSuccess: 'PGN importat cu succes.',
      importError: 'Nu s-a putut interpreta PGN-ul.',
      fenError: 'Șir FEN invalid.',
      fenLoaded: 'Poziția FEN a fost încărcată.',
      copiedToast: 'Copiat în clipboard.',
      downloadedToast: 'Fișierul PGN a fost descărcat.',
      currentPgnHint: 'PGN-ul reflectă automat toate mutările și metadatele curente.',
      fenPlaceholder: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    },
    settings: {
      title: 'Setări motor și aplicație',
      subtitle: 'Configurează adâncimea Stockfish, săgețile multi-PV, tema tablei, aspectul și limba.',
      engineSection: 'Motor Stockfish',
      displaySection: 'Tablă și vizualizare',
      languageSection: 'Limbă și temă',
      boardThemeSection: 'Culori tablă',
      platformSection: 'Informații build și Android',
      depthLabel: 'Adâncime de calcul',
      depthHint: 'O adâncime mai mare crește precizia tactică. Adâncimea 12–15 rulează rapid pe telefon.',
      multiPvLabel: 'Linii candidate (MultiPV)',
      multiPvHint: 'Afișează până la 3 linii: Albastru (Top 1), Verde (Top 2), Galben (Top 3).',
      autoAnalyzeLabel: 'Recalculare automată după fiecare mutare',
      autoAnalyzeDesc: 'Actualizează liniile Stockfish imediat ce poziția de pe tablă se schimbă.',
      showArrowsLabel: 'Afișează săgețile cu cele mai bune mutări',
      showArrowsDesc: 'Desenează săgeți albastre, verzi și galbene direct pe tablă.',
      showArrowNumbersLabel: 'Etichetează rangul săgeților (#1, #2, #3)',
      showArrowNumbersDesc: 'Afișează numărul mutării lângă vârful fiecărei săgeți.',
      showCoordsLabel: 'Afișează coordonatele tablei',
      showCoordsDesc: 'Arată rândurile (1–8) și coloanele (a–h).',
      showClassificationsLabel: 'Afișează simbolurile de clasificare',
      showClassificationsDesc: 'Indică mutările de la Genială la Gafă pe pătratul țintă.',
      soundLabel: 'Efecte sonore',
      soundDesc: 'Sunete discrete pentru mutări, capturi, rocade și șah.',
      themeLabel: 'Temă interfață',
      themeDark: 'Întunecată',
      themeLight: 'Luminoasă',
      languageLabel: 'Limbă',
      english: 'English',
      romanian: 'Română',
      platformNoticeTitle: 'Despre acest build față de APK nativ Android',
      platformNoticeBody:
        'Acest mediu rulează o platformă web/Node.js fără Android SDK, Gradle sau compilator Kotlin, deci un fișier .apk nativ nu poate fi compilat aici. NexoHelper este livrat ca o aplicație mobilă web complet funcțională, cu motorul real Stockfish 19 WASM și reguli FIDE complete.',
      androidStepsTitle: 'Empachetare ca aplicație Android',
      androidSteps: [
        'Rulează npm run build pentru a genera fișierele statice în dist/.',
        'Încarcă pachetul într-un WebView Kotlin + Jetpack Compose (sau wrapper Capacitor) servind fișierele local.',
        'Pentru performanță nativă maximă, înlocuiește worker-ul WASM cu un binar Stockfish C++ compilat cu Android NDK prin protocolul UCI.',
      ],
      engineVersionLabel: 'Motor',
      rulesEngineLabel: 'Reguli șah',
      storageLabel: 'Stocare locală',
      storageValue: 'Browser dispozitiv (funcționează offline)',
      resetDefaults: 'Resetează la valorile implicite',
    },
    brilliant: {
      title: 'Vânătorul de Geniale',
      subtitle: 'Descoperă, verifică și înțelege sacrificii, combinații, devieri, atacuri prin descoperire, mutări intermediare, mutări liniștite și rețele de mat.',
      disclaimer: 'Clasificare Estimată NexoHelper — calculată local cu Stockfish 19 MultiPV și criterii tactice de sacrificiu; independentă de clasificările oficiale Chess.com.',
      rainbowTitle: 'Curcubeul Genialității',
      trainTab: 'Antrenament',
      progressTab: 'Progres & Antrenor',
      dailyChallenge: 'Geniala Zilei',
      dailyDone: 'Rezolvată azi',
      practiceMode: 'Practică Nelimitată',
      replayFailed: 'Reia Greșitele',
      noFailedPuzzles: 'Nu ai puzzle-uri greșite momentan. Continuă tot așa!',
      allDifficulties: 'Toate nivelurile',
      allThemes: 'Toate temele',
      difficulties: {
        beginner: 'Începător',
        intermediate: 'Intermediar',
        advanced: 'Avansat',
        master: 'Maestru',
        grandmaster: 'Mare Maestru',
      },
      themes: {
        sacrifice: 'Sacrificiu',
        combination: 'Combinație',
        deflection: 'Deviere',
        discovered: 'Atac descoperit',
        zwischenzug: 'Mutare intermediară',
        quiet: 'Mutare liniștită',
        mate: 'Rețea de mat',
      },
      score: 'Scor',
      streak: 'Serie',
      bestStreak: 'Record',
      found: 'Găsite',
      solved: 'Rezolvate',
      hintBtn: 'Indiciu',
      revealBtn: 'Arată răspunsul',
      retryBtn: 'Încearcă din nou',
      nextBtn: 'Următorul puzzle',
      openInBoard: 'Analizează pe tablă',
      analyzingMove: 'Se verifică cu Stockfish…',
      youFoundIt: 'Mutare Genială găsită!',
      notQuite: 'Nu este lovitura tactică optimă',
      engineEval: 'Evaluare Stockfish',
      yourMove: 'Mutarea ta',
      bestMove: 'Mutarea Genială',
      evalLoss: 'Pierdere',
      whySpecial: 'Ce o face specială',
      tacticalIdea: 'Ideea tactică',
      tabAccepted: 'Dacă acceptă',
      tabDeclined: 'Dacă refuză',
      tabEngine: 'Linia motorului',
      tabAlternative: 'Alternativă obișnuită',
      stepPrev: 'Înapoi',
      stepNext: 'Înainte',
      stepReset: 'Start',
      weaknessCoach: 'Greșeli recurente',
      weaknessHint: 'Puzzle-uri recomandate adaptate temelor unde greșești cel mai des.',
      recommendedForYou: 'Recomandate pentru tine',
      noWeaknessesYet: 'Rezolvă câteva puzzle-uri pentru a debloca analiza personalizată.',
      categoryMastery: 'Precizie pe teme',
      completedLibrary: 'Geniale rezolvate',
      noCompletedYet: 'Puzzle-urile rezolvate vor apărea aici pentru reluare rapidă.',
      resetProgress: 'Resetează statisticile',
      trendTitle: 'Evoluția recentă',
      attemptsLabel: 'Încercări',
      accuracyLabel: 'Precizie',
      whiteToPlay: 'Albul la mutare',
      blackToPlay: 'Negrul la mutare',
      hintSquarePrefix: 'Privește atent piesa de pe',
      showHintSquare: 'Indiciu piesă',
    },
    trainer: {
      modeTrainer: 'Antrenor Adaptiv AI',
      modeEncyclopedia: 'Enciclopedie Deschideri',
      hubTitle: 'Antrenor Adaptiv Deschideri AI',
      hubSubtitle:
        'Antrenament interactiv mutare cu mutare cu Stockfish. Când adversarul deviază sau blochează un câmp planificat, NexoHelper renunță la scenariul fix și se adaptează la tabla reală.',
      featuredBadge: 'Lecție Recomandată',
      trainBtn: 'Începe lecția',
      trainWithDeviations: 'Antrenează adaptiv',
      backToHub: 'Toate lecțiile',
      playAsWhite: 'Alb',
      playAsBlack: 'Negru',
      opponentMode: 'Adversar',
      oppBook: 'Carte',
      oppMixed: 'Adaptiv',
      oppSurprise: 'Deviază',
      oppManual: 'Muți Adversarul',
      forceDeviation: 'Forțează devierea',
      statusBook: 'Pe carte',
      statusAdapted: 'Adaptat · Stockfish Live',
      statusEscape: 'Evadare tactică',
      statusComplete: 'Variantă completă',
      yourTurnPrompt: 'Rândul tău — încearcă cea mai bună mutare pe tablă',
      opponentTurnPrompt: 'Adversarul se gândește...',
      tryFirstHint: 'Încearcă să muți înainte de a arăta săgeata, sau apasă Indiciu / Arată săgeata.',
      hintBtn: 'Indiciu',
      revealArrowBtn: 'Arată săgeata',
      hideArrowBtn: 'Ascunde săgeata',
      playRecBtn: 'Joacă recomandarea',
      restartBtn: 'Reîncepe',
      undoBtn: 'Înapoi',
      objectiveBest: 'Optim Obiectiv (Stockfish #1)',
      practicalRec: 'Recomandare Practică',
      sameAsBest: 'Coincide cu optimul obiectiv',
      tacticalEscapeTitle: 'Alertă Evadare Tactică',
      safeAlternatives: 'Alternative Legale Sigure',
      deviationAlertTitle: 'Adversarul a deviat de la teorie',
      whyNoLongerApplies: 'De ce linia anterioară nu se mai aplică',
      adaptivePlan: 'Noul Plan Adaptiv',
      positionRadar: 'Adaptare Pozițională și Tactică',
      development: 'Dezvoltare',
      kingSafety: 'Siguranța Regelui',
      centerControl: 'Control Centru',
      material: 'Material',
      endgameTag: 'Tranziție spre final',
      safeTag: 'Sigur',
      exposedTag: 'Expus',
      hangingAlert: 'Piesă/piese fără apărare',
      pinAlert: 'Legare detectată',
      forkAlert: 'Amenințare de furculiță',
      discoveredAlert: 'Idee de atac prin descoperire',
      noTacticalDanger: 'Nicio piesă neapărată, legare sau furculiță imediată.',
      gambitLabTitle: 'Laborator Gambit (Acceptat vs Refuzat)',
      keySacrifice: 'Sacrificiul Cheie',
      specialMove: 'Mutare Tactică Specială',
      whyItWorks: 'De ce funcționează sacrificiul',
      ifAccepted: 'Dacă acceptă',
      ifDeclined: 'Dacă refuză',
      commonTraps: 'Capcane și greșeli frecvente',
      honestEval: 'Evaluare Onestă a Motorului',
      moveFeedbackCorrect: 'Mutare excelentă — respectă planul recomandat!',
      moveFeedbackAlt: 'Alternativă jucabilă — poziția rămâne solidă.',
      moveFeedbackMistake: 'Imprecis aici — verifică amenințarea și recomandarea Stockfish.',
      lessonCompleteTitle: 'Variantă de deschidere finalizată',
      lessonCompleteDesc:
        'Ai ajuns la finalul liniei. Continuă jocul mutare cu mutare ghidat live de Stockfish sau încearcă o deviere a adversarului.',
      keepPlayingEngine: 'Continuă liber (Adaptiv)',
      tryDeviationBranch: 'Exersează o deviere',
      allLessons: 'Toate',
      openingsCat: 'Deschideri',
      defensesCat: 'Apărări',
      gambitsCat: 'Gambituri',
      intents: {
        center: 'Centru',
        develop: 'Dezvoltă',
        capture: 'Capturează',
        defend: 'Apără',
        attack: 'Atacă',
        sacrifice: 'Sacrificiu',
        castle: 'Rocadă',
        exchange: 'Schimb',
        escape: 'Evadare',
      },
      engineHonestyNote:
        'Bazat pe calcule locale Stockfish 19 WASM — nu promite victorii garantate.',
      manualOppBanner: 'Mod adversar manual: joacă orice mutare adversă pentru a testa adaptarea!',
      branchCaroKannTitle: 'Încearcă devieri din Caro-Kann',
    },
  },
};
