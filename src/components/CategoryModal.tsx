import React from 'react';
import { motion } from 'motion/react';
import { X, Shuffle, CheckCircle2 } from 'lucide-react';
import { CategoryId, CategoryInfo, DifficultyLevel } from '../types';
import { CATEGORIES } from '../utils/wordLists';

interface CategoryModalProps {
  isOpen: boolean;
  currentCategoryId: CategoryId;
  currentDifficulty: DifficultyLevel;
  onSelectCategory: (categoryId: CategoryId, difficulty: DifficultyLevel) => void;
  onClose: () => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  currentCategoryId,
  currentDifficulty,
  onSelectCategory,
  onClose,
}) => {
  const [selectedCat, setSelectedCat] = React.useState<CategoryId>(currentCategoryId);
  const [selectedDiff, setSelectedDiff] = React.useState<DifficultyLevel>(currentDifficulty);

  React.useEffect(() => {
    if (isOpen) {
      setSelectedCat(currentCategoryId);
      setSelectedDiff(currentDifficulty);
    }
  }, [isOpen, currentCategoryId, currentDifficulty]);

  if (!isOpen) return null;

  const handleApply = () => {
    onSelectCategory(selectedCat, selectedDiff);
    onClose();
  };

  const handleSurpriseMe = () => {
    const remaining = CATEGORIES.filter((c) => c.id !== currentCategoryId);
    const randomPick = remaining[Math.floor(Math.random() * remaining.length)] || CATEGORIES[0];
    onSelectCategory(randomPick.id, selectedDiff);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-lg bg-zinc-900 rounded-3xl p-4 sm:p-6 border border-zinc-800 shadow-2xl my-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800">
          <div>
            <h2 className="text-xl font-bold font-display text-white">Choose Topic & Difficulty</h2>
            <p className="text-xs text-zinc-400">Select any theme for your 10-word puzzle</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Difficulty Selector */}
        <div className="mb-4">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 block mb-2">
            Grid Difficulty
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'easy' as DifficultyLevel, label: 'Easy', size: '10x10', desc: 'Compact 8-Way' },
              { id: 'medium' as DifficultyLevel, label: 'Medium', size: '12x12', desc: 'Standard 8-Way' },
              { id: 'hard' as DifficultyLevel, label: 'Hard', size: '13x13', desc: 'Master 8-Way' },
            ].map((diff) => (
              <button
                key={diff.id}
                onClick={() => setSelectedDiff(diff.id)}
                className={`p-2.5 rounded-2xl border text-center transition-all ${
                  selectedDiff === diff.id
                    ? 'bg-amber-500/20 border-amber-500 text-amber-200 shadow-md shadow-amber-500/20'
                    : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                }`}
              >
                <div className="text-xs font-bold">{diff.label}</div>
                <div className="text-[10px] text-amber-400/80 font-mono mt-0.5">{diff.size}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Categories Grid */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Word Categories
            </label>
            <button
              onClick={handleSurpriseMe}
              className="flex items-center gap-1 text-[11px] font-semibold text-amber-400 hover:text-amber-300"
            >
              <Shuffle className="w-3 h-3" />
              <span>Surprise Me</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
            {CATEGORIES.map((cat: CategoryInfo) => {
              const isSelected = selectedCat === cat.id;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'bg-zinc-950 border-amber-500/80 shadow-md shadow-amber-500/10'
                      : 'bg-zinc-950/60 hover:bg-zinc-800/60 border-zinc-800/80 text-zinc-300'
                  }`}
                >
                  <span className="text-2xl mt-0.5 flex-shrink-0">{cat.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-white truncate">{cat.name}</span>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
                    </div>
                    <p className="text-[10px] text-zinc-400 line-clamp-2 mt-0.5 leading-tight">
                      {cat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Apply button */}
        <button
          onClick={handleApply}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-zinc-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all active:scale-98"
        >
          Start New Puzzle (10 Words)
        </button>
      </motion.div>
    </div>
  );
};
