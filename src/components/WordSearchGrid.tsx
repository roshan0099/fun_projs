import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CellCoord, FoundWordData, GridSelection, PlacedWord } from '../types';
import { WORD_COLORS } from '../utils/colors';
import { areCellsEqual, getLineCells } from '../utils/generator';

interface WordSearchGridProps {
  grid: string[][];
  gridSize: number;
  placedWords: PlacedWord[];
  foundWords: FoundWordData[];
  hintCell: CellCoord | null;
  onWordSelected: (selectedCells: CellCoord[], formedWord: string) => boolean;
  onCellHoverSound?: (index: number) => void;
}

export const WordSearchGrid: React.FC<WordSearchGridProps> = ({
  grid,
  gridSize,
  placedWords,
  foundWords,
  hintCell,
  onWordSelected,
  onCellHoverSound,
}) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [isPointerDown, setIsPointerDown] = useState<boolean>(false);
  const [selection, setSelection] = useState<GridSelection>({
    start: null,
    current: null,
    cells: [],
  });
  const [tapStartCell, setTapStartCell] = useState<CellCoord | null>(null);
  const [justFoundWord, setJustFoundWord] = useState<string | null>(null);

  // Map of cells already part of found words for quick color lookup
  const cellFoundMap = React.useMemo(() => {
    const map = new Map<string, number[]>(); // key "r-c" -> array of colorIndices
    foundWords.forEach((fw) => {
      fw.cells.forEach((c) => {
        const key = `${c.row}-${c.col}`;
        const existing = map.get(key) || [];
        if (!existing.includes(fw.colorIndex)) {
          existing.push(fw.colorIndex);
        }
        map.set(key, existing);
      });
    });
    return map;
  }, [foundWords]);

  // Convert pointer coordinates to grid row and column
  const getCellFromPointer = useCallback(
    (clientX: number, clientY: number): CellCoord | null => {
      if (!gridRef.current) return null;
      const rect = gridRef.current.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const cellWidth = rect.width / gridSize;
      const cellHeight = rect.height / gridSize;
      const col = Math.floor((clientX - rect.left) / cellWidth);
      const row = Math.floor((clientY - rect.top) / cellHeight);

      if (row >= 0 && row < gridSize && col >= 0 && col < gridSize) {
        return { row, col };
      }
      return null;
    },
    [gridSize]
  );

  // Get word string formed by active selection
  const currentFormedWord = React.useMemo(() => {
    if (selection.cells.length === 0) return '';
    return selection.cells.map((c) => grid[c.row]?.[c.col] || '').join('');
  }, [selection.cells, grid]);

  // Start selection (pointer down)
  const handlePointerDown = (e: React.PointerEvent) => {
    // Capture pointer to track dragging seamlessly across cells and beyond edges
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    const cell = getCellFromPointer(e.clientX, e.clientY);
    if (!cell) return;

    setIsPointerDown(true);
    const initialCells = [cell];
    setSelection({
      start: cell,
      current: cell,
      cells: initialCells,
    });
    onCellHoverSound?.(1);
  };

  // Drag selection (pointer move)
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDown || !selection.start) return;
    const cell = getCellFromPointer(e.clientX, e.clientY);
    if (!cell) return;

    if (!selection.current || !areCellsEqual(cell, selection.current)) {
      const lineCells = getLineCells(selection.start, cell);
      if (lineCells.length !== selection.cells.length) {
        onCellHoverSound?.(lineCells.length);
      }
      setSelection((prev) => ({
        ...prev,
        current: cell,
        cells: lineCells,
      }));
    }
  };

  // End selection (pointer up)
  const handlePointerUp = (e: React.PointerEvent) => {
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore
    }
    setIsPointerDown(false);

    if (selection.cells.length > 1) {
      const formedWord = selection.cells.map((c) => grid[c.row]?.[c.col] || '').join('');
      const success = onWordSelected(selection.cells, formedWord);
      if (success) {
        setJustFoundWord(formedWord);
        setTimeout(() => setJustFoundWord(null), 1200);
      }
      setSelection({ start: null, current: null, cells: [] });
      setTapStartCell(null);
    } else if (selection.cells.length === 1) {
      // Tap-to-select support (first tap or second tap)
      const singleCell = selection.cells[0];
      if (!tapStartCell) {
        setTapStartCell(singleCell);
        setSelection({
          start: singleCell,
          current: singleCell,
          cells: [singleCell],
        });
      } else {
        if (areCellsEqual(tapStartCell, singleCell)) {
          // Deselect
          setTapStartCell(null);
          setSelection({ start: null, current: null, cells: [] });
        } else {
          // Second tap creates a line
          const lineCells = getLineCells(tapStartCell, singleCell);
          const formed = lineCells.map((c) => grid[c.row]?.[c.col] || '').join('');
          const success = onWordSelected(lineCells, formed);
          if (success) {
            setJustFoundWord(formed);
            setTimeout(() => setJustFoundWord(null), 1200);
          }
          setTapStartCell(null);
          setSelection({ start: null, current: null, cells: [] });
        }
      }
    } else {
      setSelection({ start: null, current: null, cells: [] });
    }
  };

  const handlePointerCancel = () => {
    setIsPointerDown(false);
    setSelection({ start: null, current: null, cells: [] });
    setTapStartCell(null);
  };

  // Clear tap selection when clicking outside
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent | TouchEvent) => {
      if (gridRef.current && !gridRef.current.contains(e.target as Node)) {
        setTapStartCell(null);
        if (!isPointerDown) {
          setSelection({ start: null, current: null, cells: [] });
        }
      }
    };
    window.addEventListener('mousedown', handleGlobalClick);
    window.addEventListener('touchstart', handleGlobalClick);
    return () => {
      window.removeEventListener('mousedown', handleGlobalClick);
      window.removeEventListener('touchstart', handleGlobalClick);
    };
  }, [isPointerDown]);

  return (
    <div className="w-full flex flex-col items-center justify-center relative px-2 sm:px-4 py-1">
      {/* Floating Word Preview when dragging/selecting */}
      <div className="h-9 mb-1 flex items-center justify-center">
        <AnimatePresence>
          {currentFormedWord.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              className="px-4 py-1 rounded-full bg-amber-500 text-zinc-950 font-mono font-bold text-sm tracking-widest shadow-lg shadow-amber-500/30 border border-amber-300 flex items-center gap-1.5 backdrop-blur-sm"
            >
              <span>{currentFormedWord}</span>
              <span className="text-[11px] text-zinc-800 font-sans font-semibold">
                ({currentFormedWord.length})
              </span>
            </motion.div>
          )}
          {justFoundWord && currentFormedWord.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7, y: 4 }}
              animate={{ opacity: 1, scale: 1.1, y: -2 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="px-4 py-1 rounded-full bg-emerald-400 text-zinc-950 font-bold text-sm tracking-wider shadow-lg shadow-emerald-400/40 flex items-center gap-1"
            >
              <span>✨ FOUND {justFoundWord}! ✨</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid Container with Responsive Max Width */}
      <div
        id="word-search-grid-wrapper"
        className="relative w-full max-w-[440px] sm:max-w-[480px] md:max-w-[520px] aspect-square rounded-2xl p-2 sm:p-3 bg-zinc-950/90 backdrop-blur-xl border border-zinc-800/90 shadow-2xl shadow-black/80 prevent-touch-scroll"
      >
        {/* SVG Overlay for drawing permanent capsules around found words */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-10 p-2 sm:p-3"
          viewBox={`0 0 ${gridSize * 100} ${gridSize * 100}`}
          preserveAspectRatio="none"
        >
          {foundWords.map((fw) => {
            const color = WORD_COLORS[fw.colorIndex % WORD_COLORS.length];
            const startX = fw.startCol * 100 + 50;
            const startY = fw.startRow * 100 + 50;
            const endX = fw.endCol * 100 + 50;
            const endY = fw.endRow * 100 + 50;

            return (
              <g key={fw.id}>
                {/* Outer soft glow capsule */}
                <line
                  x1={startX}
                  y1={startY}
                  x2={endX}
                  y2={endY}
                  stroke={color.svgFill}
                  strokeWidth="78"
                  strokeLinecap="round"
                  opacity="0.9"
                />
                {/* Border capsule */}
                <line
                  x1={startX}
                  y1={startY}
                  x2={endX}
                  y2={endY}
                  stroke={color.svgStroke}
                  strokeWidth="74"
                  strokeLinecap="round"
                  opacity="0.35"
                />
              </g>
            );
          })}

          {/* Active Selection SVG Capsule */}
          {selection.cells.length > 0 && selection.start && selection.current && (
            <line
              x1={selection.start.col * 100 + 50}
              y1={selection.start.row * 100 + 50}
              x2={selection.current.col * 100 + 50}
              y2={selection.current.row * 100 + 50}
              stroke="rgba(245, 158, 11, 0.55)"
              strokeWidth="78"
              strokeLinecap="round"
              strokeDasharray={selection.cells.length === 1 ? '0' : 'none'}
            />
          )}
        </svg>

        {/* The Interactive Grid of Letter Cells */}
        <div
          ref={gridRef}
          id="word-grid-board"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
          }}
          className="relative w-full h-full gap-1 sm:gap-1.5 cursor-pointer touch-none z-20"
        >
          {grid.map((row, rIdx) =>
            row.map((letter, cIdx) => {
              const isSelected = selection.cells.some(
                (c) => c.row === rIdx && c.col === cIdx
              );
              const foundColorIndices = cellFoundMap.get(`${rIdx}-${cIdx}`);
              const isFound = Boolean(foundColorIndices && foundColorIndices.length > 0);
              const isHinted =
                hintCell !== null && hintCell.row === rIdx && hintCell.col === cIdx;
              const isTapAnchor =
                tapStartCell !== null &&
                tapStartCell.row === rIdx &&
                tapStartCell.col === cIdx;

              // Primary found color styling
              const primaryFoundColor = isFound
                ? WORD_COLORS[foundColorIndices![0] % WORD_COLORS.length]
                : null;

              return (
                <div
                  key={`cell-${rIdx}-${cIdx}`}
                  id={`cell-${rIdx}-${cIdx}`}
                  data-row={rIdx}
                  data-col={cIdx}
                  className={`relative flex items-center justify-center rounded-lg sm:rounded-xl font-bold transition-all duration-150 select-none ${
                    isHinted ? 'animate-hint-pulse z-30 ring-2 ring-amber-400 bg-amber-500/30' : ''
                  } ${
                    isTapAnchor ? 'ring-2 ring-amber-400 bg-amber-500/30 z-30 scale-105' : ''
                  }`}
                >
                  {/* Background Cell Tile */}
                  <div
                    className={`absolute inset-0 rounded-lg sm:rounded-xl transition-all duration-150 ${
                      isSelected
                        ? 'bg-amber-500/40 scale-95 shadow-[0_0_12px_rgba(245,158,11,0.55)] border border-amber-400/50'
                        : isFound
                        ? 'bg-zinc-950/40'
                        : 'bg-zinc-900/80 hover:bg-zinc-800/80 border border-zinc-800/70 hover:border-zinc-700'
                    }`}
                  />

                  {/* Letter Typography with dynamic scaling based on grid size */}
                  <span
                    className={`relative z-20 font-display font-black tracking-wider pointer-events-none transition-transform ${
                      gridSize <= 10
                        ? 'text-base sm:text-xl md:text-2xl'
                        : gridSize <= 12
                        ? 'text-sm sm:text-lg md:text-xl'
                        : 'text-xs sm:text-base md:text-lg'
                    } ${
                      isSelected
                        ? 'text-white scale-110'
                        : isFound
                        ? primaryFoundColor?.text || 'text-amber-300 font-extrabold'
                        : 'text-zinc-200'
                    }`}
                  >
                    {letter}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Touch/Mouse helper hint on mobile */}
      <div className="mt-2 text-center text-[11px] text-zinc-500 font-medium">
        <span className="inline-block sm:hidden">
          👉 Drag across letters, or tap first & last letter to select
        </span>
        <span className="hidden sm:inline-block">
          💡 Click and drag across letters or click start & end letters to find words
        </span>
      </div>
    </div>
  );
};
