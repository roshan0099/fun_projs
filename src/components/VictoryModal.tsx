import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { Trophy, Star, RotateCcw, ArrowRight, Compass, Clock, Sparkles } from 'lucide-react';
import { CategoryInfo, DifficultyLevel } from '../types';
import { formatTime } from '../utils/generator';

interface VictoryModalProps {
  isOpen: boolean;
  timeSeconds: number;
  hintsUsed: number;
  category: CategoryInfo;
  difficulty: DifficultyLevel;
  onPlayAgain: () => void;
  onNextCategory: () => void;
  onChangeCategory: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  timeSeconds,
  hintsUsed,
  category,
  difficulty,
  onPlayAgain,
  onNextCategory,
  onChangeCategory,
}) => {
  useEffect(() => {
    if (isOpen) {
      // Fire multi-stage celebratory confetti
      const end = Date.now() + 2.5 * 1000;
      const colors = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b'];

      (function frame() {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Star calculation
  let stars = 3;
  if (timeSeconds > 180 || hintsUsed >= 2) stars = 2;
  if (timeSeconds > 300 || hintsUsed >= 3) stars = 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-md bg-gradient-to-b from-zinc-900 via-zinc-900 to-zinc-950 rounded-3xl p-6 border border-amber-500/30 shadow-2xl shadow-black/80 text-center relative overflow-hidden"
      >
        {/* Background glow circle */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Victory Trophy Icon */}
        <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 text-zinc-950 shadow-xl shadow-amber-500/30 mb-4 animate-bounce border border-amber-200/50">
          <Trophy className="w-10 h-10 stroke-[2.2]" />
        </div>

        {/* Title */}
        <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white mb-1">
          Puzzle Solved!
        </h2>
        <p className="text-zinc-400 text-xs sm:text-sm mb-4">
          You discovered all 10 words in <span className="text-amber-300 font-semibold">{category.name} ({difficulty.charAt(0).toUpperCase() + difficulty.slice(1)})</span>
        </p>

        {/* Stars Rating */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {[1, 2, 3].map((starIndex) => (
            <motion.div
              key={starIndex}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.15 + starIndex * 0.1, type: 'spring' }}
            >
              <Star
                className={`w-8 h-8 ${
                  starIndex <= stars
                    ? 'text-amber-400 fill-amber-400 filter drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]'
                    : 'text-zinc-800 fill-zinc-800/60'
                }`}
              />
            </motion.div>
          ))}
        </div>

        {/* Performance Stats Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-zinc-950/70 rounded-2xl p-3 border border-zinc-800/80">
            <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-xs mb-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Time Taken</span>
            </div>
            <div className="text-lg font-bold font-mono text-white">
              {formatTime(timeSeconds)}
            </div>
          </div>

          <div className="bg-zinc-950/70 rounded-2xl p-3 border border-zinc-800/80">
            <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-xs mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Hints Used</span>
            </div>
            <div className="text-lg font-bold font-mono text-white">
              {hintsUsed}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            id="victory-next-theme-btn"
            onClick={onNextCategory}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-zinc-950 font-bold text-sm shadow-lg shadow-amber-500/25 transition-all transform active:scale-98"
          >
            <span>Next Theme</span>
            <ArrowRight className="w-4 h-4 text-zinc-950 stroke-[2.5]" />
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              id="victory-play-again-btn"
              onClick={onPlayAgain}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-zinc-800/90 hover:bg-zinc-750 border border-zinc-700/80 text-zinc-200 font-semibold text-xs transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
              <span>Replay Theme</span>
            </button>

            <button
              id="victory-choose-theme-btn"
              onClick={onChangeCategory}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-zinc-800/90 hover:bg-zinc-750 border border-zinc-700/80 text-zinc-200 font-semibold text-xs transition-all"
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span>All Themes</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
