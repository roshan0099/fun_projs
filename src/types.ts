export type CategoryId = 
  | 'fruits' 
  | 'cities' 
  | 'countries' 
  | 'animals' 
  | 'space' 
  | 'ocean' 
  | 'food' 
  | 'nature';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  emoji: string;
  iconName: string;
  description: string;
  gradient: string;
  words: string[];
}

export interface PlacedWord {
  id: string;
  word: string;
  cleanWord: string; // uppercase without spaces/symbols
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
  dx: number;
  dy: number;
  directionName: string;
  arrow: string;
  colorIndex: number;
  isFound: boolean;
  cells: Array<{ row: number; col: number }>;
}

export interface FoundWordData {
  id: string;
  word: string;
  cleanWord: string;
  colorIndex: number;
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
  dx: number;
  dy: number;
  directionName: string;
  arrow: string;
  cells: Array<{ row: number; col: number }>;
  foundTime: number; // in seconds
}

export interface CellCoord {
  row: number;
  col: number;
}

export interface GridSelection {
  start: CellCoord | null;
  current: CellCoord | null;
  cells: CellCoord[];
}

export interface WordColor {
  name: string;
  bg: string;
  border: string;
  text: string;
  glow: string;
  svgFill: string;
  svgStroke: string;
  chipBg: string;
  chipBorder: string;
  chipText: string;
}

export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  bestTime: number | null; // seconds
  totalWordsFound: number;
}
