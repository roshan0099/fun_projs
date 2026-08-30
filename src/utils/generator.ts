import { DifficultyLevel, PlacedWord, CellCoord } from '../types';

export interface GridDirection {
  dx: number;
  dy: number;
  name: string;
  arrow: string;
  type: 'diagonal' | 'reverse-horizontal' | 'reverse-vertical' | 'vertical' | 'forward-horizontal';
}

export interface GeneratedPuzzle {
  grid: string[][];
  placedWords: PlacedWord[];
  gridSize: number;
}

export const ALL_8_DIRECTIONS: GridDirection[] = [
  // 4 Diagonals
  { dx: 1, dy: 1, name: 'Diagonal Down-Right', arrow: '↘', type: 'diagonal' },
  { dx: 1, dy: -1, name: 'Diagonal Down-Left', arrow: '↙', type: 'diagonal' },
  { dx: -1, dy: 1, name: 'Diagonal Up-Right', arrow: '↗', type: 'diagonal' },
  { dx: -1, dy: -1, name: 'Diagonal Up-Left', arrow: '↖', type: 'diagonal' },
  // Backwards / Upwards
  { dx: 0, dy: -1, name: 'Backwards Horizontal', arrow: '⬅', type: 'reverse-horizontal' },
  { dx: -1, dy: 0, name: 'Upwards Vertical', arrow: '⬆', type: 'reverse-vertical' },
  // Downwards Vertical
  { dx: 1, dy: 0, name: 'Downwards Vertical', arrow: '⬇', type: 'vertical' },
  // Forwards Horizontal
  { dx: 0, dy: 1, name: 'Forwards Horizontal', arrow: '➡', type: 'forward-horizontal' },
];

export function getGridSizeForDifficulty(difficulty: DifficultyLevel): number {
  switch (difficulty) {
    case 'easy':
      return 10;
    case 'medium':
      return 12;
    case 'hard':
      return 13;
    default:
      return 12;
  }
}

/**
 * Builds a prioritized array of directions ensuring strong variety of unexpected angles:
 * diagonals (all 4 directions), backwards horizontal, and upwards vertical.
 * Restricts standard left-to-right horizontal words to at most 1 per game.
 */
function createChallengingDirectionPlan(wordCount: number): GridDirection[] {
  const diagonals = ALL_8_DIRECTIONS.filter((d) => d.type === 'diagonal');
  const reverseH = ALL_8_DIRECTIONS.find((d) => d.type === 'reverse-horizontal')!;
  const reverseV = ALL_8_DIRECTIONS.find((d) => d.type === 'reverse-vertical')!;
  const vertical = ALL_8_DIRECTIONS.find((d) => d.type === 'vertical')!;
  const forwardH = ALL_8_DIRECTIONS.find((d) => d.type === 'forward-horizontal')!;

  const plan: GridDirection[] = [
    // Guarantee each of the 4 diagonals
    diagonals[0], // ↘
    diagonals[1], // ↙
    diagonals[2], // ↗
    diagonals[3], // ↖
    // Guarantee backwards and upwards
    reverseH, // ⬅
    reverseV, // ⬆
    reverseH, // ⬅
    reverseV, // ⬆
    vertical, // ⬇
    forwardH, // ➡ (at most 1 standard)
  ];

  // If wordCount differs, adjust
  while (plan.length < wordCount) {
    const extraDiag = diagonals[Math.floor(Math.random() * diagonals.length)];
    plan.push(extraDiag);
  }

  // Shuffle the planned targets so words get randomized non-straight orientations
  return plan.slice(0, wordCount).sort(() => Math.random() - 0.5);
}

export function generateWordSearchPuzzle(
  rawWords: string[],
  difficulty: DifficultyLevel = 'easy'
): GeneratedPuzzle {
  const gridSize = getGridSizeForDifficulty(difficulty);

  // Clean words and sort longest first for easier placement
  const cleanedWordList = rawWords
    .map((w) => ({ original: w, clean: w.toUpperCase().replace(/[^A-Z]/g, '') }))
    .filter((item) => item.clean.length >= 3 && item.clean.length <= gridSize)
    .slice(0, 10);

  // We try placing until all words succeed with rich multidirectional distribution
  for (let attempt = 0; attempt < 120; attempt++) {
    const grid: string[][] = Array.from({ length: gridSize }, () => Array(gridSize).fill(''));
    const placedWords: PlacedWord[] = [];
    let success = true;

    // Generate a fresh plan for unexpected angles
    const directionPlan = createChallengingDirectionPlan(cleanedWordList.length);

    // Sort words longest first to pack large words first
    const sortedWords = [...cleanedWordList].sort((a, b) => b.clean.length - a.clean.length);

    for (let wordIdx = 0; wordIdx < sortedWords.length; wordIdx++) {
      const item = sortedWords[wordIdx];
      const word = item.clean;
      const len = word.length;
      let wordPlaced = false;

      // Primary planned direction
      const primaryDir = directionPlan[wordIdx % directionPlan.length];

      // Secondary candidates: other diagonals, backwards, and verticals FIRST; forward horizontal LAST
      const otherDirections = ALL_8_DIRECTIONS.filter((d) => d !== primaryDir).sort((a, b) => {
        // De-prioritize forward horizontal
        if (a.type === 'forward-horizontal') return 1;
        if (b.type === 'forward-horizontal') return -1;
        return Math.random() - 0.5;
      });

      const candidateDirections = [primaryDir, ...otherDirections];

      for (const dir of candidateDirections) {
        if (wordPlaced) break;

        // Calculate valid row & col bounds for this direction
        let minR = 0;
        let maxR = gridSize - 1;
        let minC = 0;
        let maxC = gridSize - 1;

        if (dir.dx > 0) maxR = gridSize - len;
        if (dir.dx < 0) minR = len - 1;
        if (dir.dy > 0) maxC = gridSize - len;
        if (dir.dy < 0) minC = len - 1;

        if (minR > maxR || minC > maxC) continue;

        // Generate all valid starting coordinate pairs and shuffle them
        const validCoords: Array<{ r: number; c: number }> = [];
        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            validCoords.push({ r, c });
          }
        }
        validCoords.sort(() => Math.random() - 0.5);

        // Try candidate positions
        for (const coord of validCoords) {
          const startR = coord.r;
          const startC = coord.c;

          // Check if word fits without conflicting letters
          let canPlace = true;
          for (let i = 0; i < len; i++) {
            const r = startR + i * dir.dx;
            const c = startC + i * dir.dy;
            const currentCell = grid[r][c];
            if (currentCell !== '' && currentCell !== word[i]) {
              canPlace = false;
              break;
            }
          }

          if (canPlace) {
            const cells: CellCoord[] = [];
            for (let i = 0; i < len; i++) {
              const r = startR + i * dir.dx;
              const c = startC + i * dir.dy;
              grid[r][c] = word[i];
              cells.push({ row: r, col: c });
            }

            const endR = startR + (len - 1) * dir.dx;
            const endC = startC + (len - 1) * dir.dy;

            placedWords.push({
              id: `word-${wordIdx}-${item.original}`,
              word: item.original,
              cleanWord: word,
              startRow: startR,
              startCol: startC,
              endRow: endR,
              endCol: endC,
              dx: dir.dx,
              dy: dir.dy,
              directionName: dir.name,
              arrow: dir.arrow,
              colorIndex: wordIdx % 10,
              isFound: false,
              cells,
            });

            wordPlaced = true;
            break;
          }
        }
      }

      if (!wordPlaced) {
        success = false;
        break;
      }
    }

    if (success && placedWords.length === cleanedWordList.length) {
      // Build decoy letter distribution based on the target words' actual letters + frequent vowels/consonants
      const wordLetters = cleanedWordList.map((cw) => cw.clean).join('');
      const DECOY_COMMON = 'ETAOINSHRDLU';
      const combinedLetterPool = wordLetters + wordLetters + DECOY_COMMON;

      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
          if (grid[r][c] === '') {
            const char = combinedLetterPool[Math.floor(Math.random() * combinedLetterPool.length)];
            grid[r][c] = char;
          }
        }
      }

      // Sort placed words back to cleanWordList original order for clean UI presentation
      const orderedWords: PlacedWord[] = [];
      cleanedWordList.forEach((cw, idx) => {
        const found = placedWords.find((pw) => pw.cleanWord === cw.clean);
        if (found) {
          orderedWords.push({
            ...found,
            colorIndex: idx % 10,
          });
        }
      });

      return {
        grid,
        placedWords: orderedWords,
        gridSize,
      };
    }
  }

  // Fallback with mixed diagonals and reverse
  const fallbackSize = Math.max(gridSize, 12);
  const fallbackGrid: string[][] = Array.from({ length: fallbackSize }, () =>
    Array(fallbackSize).fill('')
  );
  const fallbackPlaced: PlacedWord[] = [];

  cleanedWordList.forEach((item, idx) => {
    const word = item.clean;
    const r = idx % fallbackSize;
    const isBackwards = idx % 2 === 1;
    const cells: CellCoord[] = [];

    if (!isBackwards) {
      for (let c = 0; c < word.length && c < fallbackSize; c++) {
        fallbackGrid[r][c] = word[c];
        cells.push({ row: r, col: c });
      }
      fallbackPlaced.push({
        id: `word-${idx}-${item.original}`,
        word: item.original,
        cleanWord: word,
        startRow: r,
        startCol: 0,
        endRow: r,
        endCol: word.length - 1,
        dx: 0,
        dy: 1,
        directionName: 'Forwards Horizontal',
        arrow: '➡',
        colorIndex: idx % 10,
        isFound: false,
        cells,
      });
    } else {
      const startC = Math.min(fallbackSize - 1, word.length - 1);
      for (let c = startC, i = 0; i < word.length && c >= 0; c--, i++) {
        fallbackGrid[r][c] = word[i];
        cells.push({ row: r, col: c });
      }
      fallbackPlaced.push({
        id: `word-${idx}-${item.original}`,
        word: item.original,
        cleanWord: word,
        startRow: r,
        startCol: startC,
        endRow: r,
        endCol: startC - word.length + 1,
        dx: 0,
        dy: -1,
        directionName: 'Backwards Horizontal',
        arrow: '⬅',
        colorIndex: idx % 10,
        isFound: false,
        cells,
      });
    }
  });

  const wordLetters = cleanedWordList.map((cw) => cw.clean).join('') || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < fallbackSize; r++) {
    for (let c = 0; c < fallbackSize; c++) {
      if (fallbackGrid[r][c] === '') {
        fallbackGrid[r][c] = wordLetters[Math.floor(Math.random() * wordLetters.length)];
      }
    }
  }

  return {
    grid: fallbackGrid,
    placedWords: fallbackPlaced,
    gridSize: fallbackSize,
  };
}

/**
 * Calculates a straight grid line of cells between start and current pointer coordinates.
 * Constrains selection to 8 cardinal directions (horizontal, vertical, diagonal).
 */
export function getLineCells(start: CellCoord, end: CellCoord): CellCoord[] {
  const dr = end.row - start.row;
  const dc = end.col - start.col;

  if (dr === 0 && dc === 0) {
    return [start];
  }

  const absR = Math.abs(dr);
  const absC = Math.abs(dc);

  let stepR = 0;
  let stepC = 0;
  let length = 0;

  if (dr === 0) {
    // Horizontal (forward or backwards)
    stepC = dc > 0 ? 1 : -1;
    length = absC;
  } else if (dc === 0) {
    // Vertical (downward or upward/sideways)
    stepR = dr > 0 ? 1 : -1;
    length = absR;
  } else if (absR === absC) {
    // Exact 45-degree diagonal
    stepR = dr > 0 ? 1 : -1;
    stepC = dc > 0 ? 1 : -1;
    length = absR;
  } else {
    // Project to closest valid direction
    if (absR > 2 * absC) {
      // Pure vertical
      stepR = dr > 0 ? 1 : -1;
      stepC = 0;
      length = absR;
    } else if (absC > 2 * absR) {
      // Pure horizontal
      stepR = 0;
      stepC = dc > 0 ? 1 : -1;
      length = absC;
    } else {
      // Diagonal projection
      stepR = dr > 0 ? 1 : -1;
      stepC = dc > 0 ? 1 : -1;
      length = Math.min(absR, absC);
    }
  }

  const cells: CellCoord[] = [];
  for (let i = 0; i <= length; i++) {
    cells.push({
      row: start.row + i * stepR,
      col: start.col + i * stepC,
    });
  }

  return cells;
}

export function areCellsEqual(a: CellCoord, b: CellCoord): boolean {
  return a.row === b.row && a.col === b.col;
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

