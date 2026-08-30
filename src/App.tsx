import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CategoryId, CategoryInfo, DifficultyLevel, FoundWordData, CellCoord, PlacedWord } from './types';
import { CATEGORIES, getRandomWordsForCategory } from './utils/wordLists';
import { generateWordSearchPuzzle, getGridSizeForDifficulty } from './utils/generator';
import { sounds } from './utils/sound';
import { Header } from './components/Header';
import { WordSearchGrid } from './components/WordSearchGrid';
import { WordList } from './components/WordList';
import { VictoryModal } from './components/VictoryModal';
import { CategoryModal } from './components/CategoryModal';
import { HowToPlayModal } from './components/HowToPlayModal';

export default function App() {
  // Game Configuration State
  const [categoryId, setCategoryId] = useState<CategoryId>('fruits');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Active Game State
  const [placedWords, setPlacedWords] = useState<PlacedWord[]>([]);
  const [grid, setGrid] = useState<string[][]>([]);
  const [gridSize, setGridSize] = useState<number>(10);
  const [foundWords, setFoundWords] = useState<FoundWordData[]>([]);
  
  // Timer & Statistics
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isGameActive, setIsGameActive] = useState<boolean>(true);
  const [hintsLeft, setHintsLeft] = useState<number>(3);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [hintCell, setHintCell] = useState<CellCoord | null>(null);
  const [streak, setStreak] = useState<number>(0);

  // Modals
  const [isVictoryOpen, setIsVictoryOpen] = useState<boolean>(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState<boolean>(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState<boolean>(false);

  // Current Category Info
  const currentCategory = useMemo<CategoryInfo>(() => {
    return CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];
  }, [categoryId]);

  // Start / Reset a New Puzzle Round
  const startNewPuzzle = useCallback(
    (newCatId: CategoryId, newDiff: DifficultyLevel) => {
      // Get 10 words for selected category fitting the grid size for this difficulty
      const size = getGridSizeForDifficulty(newDiff);
      const words10 = getRandomWordsForCategory(newCatId, size, 10);
      const puzzle = generateWordSearchPuzzle(words10, newDiff);

      setCategoryId(newCatId);
      setDifficulty(newDiff);
      setGrid(puzzle.grid);
      setGridSize(puzzle.gridSize);
      setPlacedWords(puzzle.placedWords);
      setFoundWords([]);
      setTimerSeconds(0);
      setIsGameActive(true);
      setHintsLeft(3);
      setHintsUsed(0);
      setHintCell(null);
      setIsVictoryOpen(false);
    },
    []
  );

  // Initialize first game on mount
  useEffect(() => {
    startNewPuzzle('fruits', 'easy');
  }, [startNewPuzzle]);

  // Timer Tick Interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isGameActive && !isVictoryOpen) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isGameActive, isVictoryOpen]);

  // Sound Toggle Handler
  const handleToggleSound = () => {
    const newState = sounds.toggleSound();
    setSoundEnabled(newState);
  };

  // Cell hover audio trigger
  const handleCellHoverSound = (index: number) => {
    sounds.playCellSelect(1 + index * 0.05);
  };

  // Word selection validation
  const handleWordSelected = (selectedCells: CellCoord[], formedWord: string): boolean => {
    if (!isGameActive || selectedCells.length === 0) return false;

    const normal = formedWord.toUpperCase();
    const reversed = normal.split('').reverse().join('');
    const startSelected = selectedCells[0];
    const endSelected = selectedCells[selectedCells.length - 1];

    // Check if the selected word corresponds to any unfound placed word in any direction
    const matchedWord = placedWords.find((pw) => {
      if (pw.isFound) return false;
      if (pw.cleanWord !== normal && pw.cleanWord !== reversed) return false;

      const matchesForward =
        startSelected.row === pw.startRow &&
        startSelected.col === pw.startCol &&
        endSelected.row === pw.endRow &&
        endSelected.col === pw.endCol;

      const matchesReverse =
        startSelected.row === pw.endRow &&
        startSelected.col === pw.endCol &&
        endSelected.row === pw.startRow &&
        endSelected.col === pw.startCol;

      if (matchesForward || matchesReverse) return true;

      // Coordinate cell-by-cell matching fallback
      if (selectedCells.length === pw.cells.length) {
        const matchesCellsForward = selectedCells.every(
          (sc, idx) => sc.row === pw.cells[idx].row && sc.col === pw.cells[idx].col
        );
        const matchesCellsReverse = selectedCells.every(
          (sc, idx) =>
            sc.row === pw.cells[pw.cells.length - 1 - idx].row &&
            sc.col === pw.cells[pw.cells.length - 1 - idx].col
        );
        return matchesCellsForward || matchesCellsReverse;
      }

      return false;
    });

    if (matchedWord) {
      // Mark word as found
      const updatedPlacedWords = placedWords.map((pw) =>
        pw.id === matchedWord.id ? { ...pw, isFound: true } : pw
      );
      setPlacedWords(updatedPlacedWords);

      const newFoundWord: FoundWordData = {
        id: matchedWord.id,
        word: matchedWord.word,
        cleanWord: matchedWord.cleanWord,
        colorIndex: matchedWord.colorIndex,
        startRow: matchedWord.startRow,
        startCol: matchedWord.startCol,
        endRow: matchedWord.endRow,
        endCol: matchedWord.endCol,
        dx: matchedWord.dx,
        dy: matchedWord.dy,
        directionName: matchedWord.directionName,
        arrow: matchedWord.arrow,
        cells: matchedWord.cells,
        foundTime: timerSeconds,
      };

      const updatedFoundWords = [...foundWords, newFoundWord];
      setFoundWords(updatedFoundWords);

      // Clear hint if hinted cell was part of this word
      if (
        hintCell &&
        matchedWord.cells.some((c) => c.row === hintCell.row && c.col === hintCell.col)
      ) {
        setHintCell(null);
      }

      // Check Victory Condition (all 10 words found)
      if (updatedFoundWords.length === placedWords.length) {
        setIsGameActive(false);
        setStreak((prev) => prev + 1);
        sounds.playVictory();
        setTimeout(() => {
          setIsVictoryOpen(true);
        }, 600);
      } else {
        sounds.playWordFound();
      }

      return true;
    }

    // Invalid attempt
    sounds.playInvalidWord();
    return false;
  };

  // Hint button handler
  const handleUseHint = () => {
    if (hintsLeft <= 0 || !isGameActive) return;

    // Find the first unfound word
    const unfound = placedWords.find((pw) => !pw.isFound);
    if (!unfound) return;

    // Reveal the starting letter of that word
    const firstCell = unfound.cells[0];
    setHintCell(firstCell);
    setHintsLeft((prev) => prev - 1);
    setHintsUsed((prev) => prev + 1);
    sounds.playHint();

    // Auto clear hint highlight after 6 seconds
    setTimeout(() => {
      setHintCell((curr) => {
        if (curr && curr.row === firstCell.row && curr.col === firstCell.col) {
          return null;
        }
        return curr;
      });
    }, 6000);
  };

  // Handle next category on victory
  const handleNextCategory = () => {
    const currentIndex = CATEGORIES.findIndex((c) => c.id === categoryId);
    const nextCategory = CATEGORIES[(currentIndex + 1) % CATEGORIES.length];
    startNewPuzzle(nextCategory.id, difficulty);
  };

  // Click on word in list for quick hint/focus
  const handleWordClick = (word: PlacedWord) => {
    if (word.isFound || hintsLeft <= 0) return;
    setHintCell(word.cells[0]);
    setHintsLeft((prev) => prev - 1);
    setHintsUsed((prev) => prev + 1);
    sounds.playHint();
  };

  return (
    <div className="min-h-screen w-full bg-[#09090b] text-zinc-100 flex flex-col justify-between selection:bg-amber-500/30 selection:text-amber-200">
      {/* Background Ambient Glow Accents */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-zinc-700/10 rounded-full blur-3xl" />
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-5xl mx-auto flex-1 pb-4">
        {/* Game Header Bar */}
        <Header
          category={currentCategory}
          timerSeconds={timerSeconds}
          hintsLeft={hintsLeft}
          streak={streak}
          soundEnabled={soundEnabled}
          difficulty={difficulty}
          onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
          onOpenHowToPlay={() => setIsHowToPlayOpen(true)}
          onToggleSound={handleToggleSound}
          onUseHint={handleUseHint}
          onRestartGame={() => startNewPuzzle(categoryId, difficulty)}
        />

        {/* Word Search Grid */}
        <main className="w-full flex flex-col items-center flex-1 justify-center my-1">
          <WordSearchGrid
            grid={grid}
            gridSize={gridSize}
            placedWords={placedWords}
            foundWords={foundWords}
            hintCell={hintCell}
            onWordSelected={handleWordSelected}
            onCellHoverSound={handleCellHoverSound}
          />
        </main>

        {/* 10 Words Target List */}
        <WordList
          words={placedWords}
          foundWordsCount={foundWords.length}
          onWordClick={handleWordClick}
        />
      </div>

      {/* Victory Modal */}
      <VictoryModal
        isOpen={isVictoryOpen}
        timeSeconds={timerSeconds}
        hintsUsed={hintsUsed}
        category={currentCategory}
        difficulty={difficulty}
        onPlayAgain={() => startNewPuzzle(categoryId, difficulty)}
        onNextCategory={handleNextCategory}
        onChangeCategory={() => {
          setIsVictoryOpen(false);
          setIsCategoryModalOpen(true);
        }}
      />

      {/* Category & Difficulty Selection Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        currentCategoryId={categoryId}
        currentDifficulty={difficulty}
        onSelectCategory={(newCat, newDiff) => startNewPuzzle(newCat, newDiff)}
        onClose={() => setIsCategoryModalOpen(false)}
      />

      {/* How to Play Modal */}
      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
      />
    </div>
  );
}
