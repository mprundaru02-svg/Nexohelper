import { Chess } from 'chess.js';
import type { EngineLine, EngineScore } from '../types/chess';

const ENGINE_URL = '/stockfish/stockfish-19-lite-single.js';

export interface ParsedInfo {
  multipv: number;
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

function pvUciToSan(fen: string, pvUci: string[], maxPlies = 10): string[] {
  const sanMoves: string[] = [];
  try {
    const board = new Chess(fen);
    for (let i = 0; i < Math.min(pvUci.length, maxPlies); i++) {
      const uci = pvUci[i];
      if (!uci || uci.length < 4) break;
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length >= 5 ? uci[4] : undefined;
      const move = board.move({ from, to, promotion });
      if (!move) break;
      sanMoves.push(move.san);
    }
  } catch {
    // Return partial valid SAN sequence
  }
  return sanMoves;
}

function isMoveLegalForFen(fen: string, uci: string): boolean {
  if (!uci || uci.length < 4) return false;
  try {
    const board = new Chess(fen);
    const move = board.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length >= 5 ? uci[4] : undefined,
    });
    return Boolean(move);
  } catch {
    return false;
  }
}

function parseInfoLine(raw: string, fen: string): ParsedInfo | null {
  if (!raw.startsWith('info ')) return null;
  if (raw.includes(' lowerbound ') || raw.includes(' upperbound ')) return null;
  const pvIdx = raw.indexOf(' pv ');
  if (pvIdx === -1) return null;

  const head = raw.slice(0, pvIdx);
  const pvPart = raw.slice(pvIdx + 4).trim();
  if (!pvPart) return null;

  const pvUci = pvPart.split(/\s+/).filter((t) => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(t));
  if (pvUci.length === 0) return null;

  // Reject any stale line whose first move is not legal in this exact FEN
  if (!isMoveLegalForFen(fen, pvUci[0])) return null;

  const depthMatch = head.match(/\bdepth (\d+)/);
  const seldepthMatch = head.match(/\bseldepth (\d+)/);
  const multipvMatch = head.match(/\bmultipv (\d+)/);
  const nodesMatch = head.match(/\bnodes (\d+)/);
  const npsMatch = head.match(/\bnps (\d+)/);
  const timeMatch = head.match(/\btime (\d+)/);
  const scoreMatch = head.match(/\bscore (cp|mate) (-?\d+)/);

  if (!depthMatch || !scoreMatch) return null;

  const sideToMove = fen.split(' ')[1] === 'b' ? 'b' : 'w';
  const sign = sideToMove === 'w' ? 1 : -1;
  const scoreType = scoreMatch[1] as 'cp' | 'mate';
  const rawValue = parseInt(scoreMatch[2], 10);

  const score: EngineScore = {
    type: scoreType,
    value: rawValue * sign,
  };

  const pvSan = pvUciToSan(fen, pvUci, 10);
  return {
    multipv: multipvMatch ? parseInt(multipvMatch[1], 10) : 1,
    depth: parseInt(depthMatch[1], 10),
    seldepth: seldepthMatch ? parseInt(seldepthMatch[1], 10) : parseInt(depthMatch[1], 10),
    nodes: nodesMatch ? parseInt(nodesMatch[1], 10) : 0,
    nps: npsMatch ? parseInt(npsMatch[1], 10) : 0,
    timeMs: timeMatch ? parseInt(timeMatch[1], 10) : 0,
    score,
    pvUci,
    pvSan,
    bestMoveUci: pvUci[0],
    bestMoveSan: pvSan[0] || pvUci[0],
  };
}

export interface SearchUpdate {
  fen: string;
  depth: number;
  lines: EngineLine[];
  nodes: number;
  nps: number;
  done: boolean;
}

type SearchListener = (update: SearchUpdate) => void;

class StockfishEngine {
  private worker: Worker | null = null;
  private isReady = false;
  private initPromise: Promise<void> | null = null;
  private currentMultiPv = 3;
  private currentSkillLevel = 20;
  private currentJobId = 0;

  // Explicit single-flight search state machine (prevents stop-on-idle deadlocks!)
  private isSearching = false;
  private stoppingForNext = false;
  private pendingStart: (() => void) | null = null;

  private activeFen = '';
  private activeJobId = 0;
  private activeLines: Map<number, EngineLine> = new Map();
  private activeMaxDepth = 0;
  private activeNodes = 0;
  private activeNps = 0;
  private activeListener: SearchListener | null = null;
  private activeResolve: ((lines: EngineLine[]) => void) | null = null;
  private activeBestmoveResolve: ((bestMoveUci: string) => void) | null = null;

  private lastEmitTime = 0;
  private emitTimer: number | null = null;
  private initError: string | null = null;

  public getError(): string | null {
    return this.initError;
  }

  public init(): Promise<void> {
    if (this.isReady && this.worker) return Promise.resolve();
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise<void>((resolve, reject) => {
      try {
        const worker = new Worker(ENGINE_URL);
        this.worker = worker;
        let uciOk = false;

        const timeoutId = window.setTimeout(() => {
          if (!this.isReady) {
            this.initError = 'Stockfish engine initialization timed out.';
            reject(new Error(this.initError));
          }
        }, 15000);

        worker.onmessage = (event: MessageEvent) => {
          const text = typeof event.data === 'string' ? event.data : String(event.data ?? '');
          const lines = text.split('\n');
          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) continue;

            if (line === 'uciok' && !uciOk) {
              uciOk = true;
              worker.postMessage(`setoption name MultiPV value ${this.currentMultiPv}`);
              worker.postMessage('setoption name Skill Level value 20');
              worker.postMessage('setoption name Hash value 32');
              worker.postMessage('isready');
              continue;
            }

            if (line === 'readyok') {
              if (!this.isReady) {
                this.isReady = true;
                this.initError = null;
                window.clearTimeout(timeoutId);
                resolve();
              }
              continue;
            }

            this.handleEngineOutput(line);
          }
        };

        worker.onerror = (err) => {
          this.initError = err.message || 'Failed to load Stockfish WebAssembly worker.';
          if (!this.isReady) {
            window.clearTimeout(timeoutId);
            reject(new Error(this.initError));
          }
        };

        worker.postMessage('uci');
      } catch (err) {
        this.initError = err instanceof Error ? err.message : 'Unable to initialize Stockfish worker.';
        reject(new Error(this.initError));
      }
    });

    return this.initPromise;
  }

  private handleEngineOutput(line: string) {
    if (line.startsWith('info ')) {
      if (!this.isSearching || this.stoppingForNext || !this.activeFen) return;
      if (this.activeJobId !== this.currentJobId) return;
      if (!this.activeListener && !this.activeResolve) return;

      const parsed = parseInfoLine(line, this.activeFen);
      if (!parsed) return;
      if (parsed.multipv > this.currentMultiPv) return;

      const existing = this.activeLines.get(parsed.multipv);
      // Only overwrite with equal or greater depth so lines don't flicker backward
      if (!existing || parsed.depth >= existing.depth) {
        this.activeLines.set(parsed.multipv, parsed);
      }
      if (parsed.depth >= this.activeMaxDepth) {
        this.activeMaxDepth = parsed.depth;
      }
      if (parsed.nodes > this.activeNodes) {
        this.activeNodes = parsed.nodes;
      }
      if (parsed.nps > 0) {
        this.activeNps = parsed.nps;
      }

      this.scheduleEmit(false);
      return;
    }

    if (line.startsWith('bestmove ')) {
      const bestMatch = line.match(/^bestmove\s+(\S+)/);
      const bestMoveUci = bestMatch && bestMatch[1] !== '(none)' ? bestMatch[1] : '';

      // Mark engine idle BEFORE dispatching next queued command or resolving
      this.isSearching = false;

      if (this.stoppingForNext) {
        this.stoppingForNext = false;
        this.activeFen = '';
        this.activeListener = null;
        this.activeResolve = null;
        this.activeBestmoveResolve = null;
        const next = this.pendingStart;
        this.pendingStart = null;
        if (next) next();
        return;
      }

      // Natural completion of the current job
      const bmResolve = this.activeBestmoveResolve;
      this.activeBestmoveResolve = null;

      const resolveFn = this.activeResolve;
      this.activeResolve = null;

      const sorted = this.sortedLines();
      this.flushEmit(true);
      this.activeFen = '';
      this.activeListener = null;

      if (bmResolve) bmResolve(bestMoveUci);
      if (resolveFn) resolveFn(sorted);

      const next = this.pendingStart;
      this.pendingStart = null;
      if (next) next();
    }
  }

  private sortedLines(): EngineLine[] {
    return Array.from(this.activeLines.values())
      .sort((a, b) => a.multipv - b.multipv)
      .slice(0, this.currentMultiPv);
  }

  private scheduleEmit(done: boolean) {
    if (done) {
      this.flushEmit(true);
      return;
    }
    const now = performance.now();
    if (now - this.lastEmitTime >= 85) {
      this.flushEmit(false);
      return;
    }
    if (this.emitTimer === null) {
      this.emitTimer = window.setTimeout(() => {
        this.emitTimer = null;
        this.flushEmit(false);
      }, 90);
    }
  }

  private flushEmit(done: boolean) {
    if (this.emitTimer !== null) {
      window.clearTimeout(this.emitTimer);
      this.emitTimer = null;
    }
    this.lastEmitTime = performance.now();
    if (!this.activeListener || !this.activeFen) return;
    if (this.activeJobId !== this.currentJobId) return;
    this.activeListener({
      fen: this.activeFen,
      depth: this.activeMaxDepth,
      lines: this.sortedLines(),
      nodes: this.activeNodes,
      nps: this.activeNps,
      done,
    });
  }

  private cancelInFlight() {
    this.currentJobId++;
    this.pendingStart = null;
    this.activeListener = null;
    if (this.emitTimer !== null) {
      window.clearTimeout(this.emitTimer);
      this.emitTimer = null;
    }
    if (this.activeResolve) {
      const r = this.activeResolve;
      this.activeResolve = null;
      r([]);
    }
    if (this.activeBestmoveResolve) {
      const bm = this.activeBestmoveResolve;
      this.activeBestmoveResolve = null;
      bm('');
    }
  }

  public stop(): void {
    this.cancelInFlight();
    if (this.worker && this.isReady && this.isSearching && !this.stoppingForNext) {
      this.stoppingForNext = true;
      this.worker.postMessage('stop');
    }
  }

  private enqueue(jobId: number, startSearch: () => void) {
    if (!this.worker) return;
    if (this.isSearching) {
      this.pendingStart = () => {
        if (jobId === this.currentJobId) startSearch();
      };
      if (!this.stoppingForNext) {
        this.stoppingForNext = true;
        this.worker.postMessage('stop');
      }
    } else {
      startSearch();
    }
  }

  public async analyze(
    fen: string,
    depth: number,
    multiPv: number,
    onUpdate: SearchListener
  ): Promise<EngineLine[]> {
    await this.init();
    if (!this.worker) return [];

    // Guard terminal positions
    try {
      const test = new Chess(fen);
      if (test.isGameOver()) {
        const score: EngineScore = test.isCheckmate()
          ? { type: 'mate', value: test.turn() === 'w' ? -0 : 0 }
          : { type: 'cp', value: 0 };
        onUpdate({
          fen,
          depth: 0,
          lines: [],
          nodes: 0,
          nps: 0,
          done: true,
        });
        return [
          {
            multipv: 1,
            depth: 0,
            seldepth: 0,
            nodes: 0,
            nps: 0,
            timeMs: 0,
            score,
            pvUci: [],
            pvSan: [],
            bestMoveUci: '',
            bestMoveSan: '',
          },
        ];
      }
    } catch {
      return [];
    }

    this.cancelInFlight();
    const jobId = this.currentJobId;

    return new Promise<EngineLine[]>((resolve) => {
      const startSearch = () => {
        if (jobId !== this.currentJobId || !this.worker) {
          resolve([]);
          return;
        }
        const safeMultiPv = Math.max(1, Math.min(3, multiPv));
        if (this.currentMultiPv !== safeMultiPv) {
          this.currentMultiPv = safeMultiPv;
          this.worker.postMessage(`setoption name MultiPV value ${safeMultiPv}`);
        }
        // Always ensure full strength for analysis arrows!
        if (this.currentSkillLevel !== 20) {
          this.currentSkillLevel = 20;
          this.worker.postMessage('setoption name Skill Level value 20');
        }

        this.isSearching = true;
        this.stoppingForNext = false;
        this.activeFen = fen;
        this.activeJobId = jobId;
        this.activeLines = new Map();
        this.activeMaxDepth = 0;
        this.activeNodes = 0;
        this.activeNps = 0;
        this.activeListener = onUpdate;
        this.activeResolve = resolve;
        this.activeBestmoveResolve = null;
        this.lastEmitTime = 0;

        this.worker.postMessage(`position fen ${fen}`);
        this.worker.postMessage(`go depth ${Math.max(4, Math.min(22, depth))}`);
      };

      this.enqueue(jobId, startSearch);
    });
  }

  /**
   * Compute a single best move for the optional computer opponent at chosen skill level & depth.
   * Restores Skill Level=20 automatically on the next analysis call.
   */
  public async getBotMove(fen: string, depth: number, skillLevel: number): Promise<string> {
    await this.init();
    if (!this.worker) return '';

    try {
      if (new Chess(fen).isGameOver()) return '';
    } catch {
      return '';
    }

    this.cancelInFlight();
    const jobId = this.currentJobId;

    return new Promise<string>((resolve) => {
      const startSearch = () => {
        if (jobId !== this.currentJobId || !this.worker) {
          resolve('');
          return;
        }
        if (this.currentMultiPv !== 1) {
          this.currentMultiPv = 1;
          this.worker.postMessage('setoption name MultiPV value 1');
        }
        const safeSkill = Math.max(0, Math.min(20, Math.round(skillLevel)));
        if (this.currentSkillLevel !== safeSkill) {
          this.currentSkillLevel = safeSkill;
          this.worker.postMessage(`setoption name Skill Level value ${safeSkill}`);
        }

        this.isSearching = true;
        this.stoppingForNext = false;
        this.activeFen = fen;
        this.activeJobId = jobId;
        this.activeLines = new Map();
        this.activeMaxDepth = 0;
        this.activeNodes = 0;
        this.activeNps = 0;
        this.activeListener = null;
        this.activeResolve = null;
        this.activeBestmoveResolve = resolve;

        this.worker.postMessage(`position fen ${fen}`);
        this.worker.postMessage(`go depth ${Math.max(1, Math.min(18, depth))}`);
      };

      this.enqueue(jobId, startSearch);
    });
  }

  public terminate(): void {
    this.stop();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.isReady = false;
    this.isSearching = false;
    this.stoppingForNext = false;
    this.initPromise = null;
  }
}

export const stockfishEngine = new StockfishEngine();
