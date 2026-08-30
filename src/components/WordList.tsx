import React from 'react';
import { motion } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';
import { PlacedWord } from '../types';
import { WORD_COLORS } from '../utils/colors';

interface WordListProps {
  words: PlacedWord[];
  foundWordsCount: number;
  onWordClick?: (word: PlacedWord) => void;
}

export const WordList: React.FC<WordListProps> = ({
  words,
  foundWordsCount,
  onWordClick,
}) => {
  const progressPercent = Math.round((foundWordsCount / Math.max(words.length, 1)) * 100);

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-2 select-none">
      {/* Header & Progress Bar */}
      <div className="bg-zinc-900/80 backdrop-blur-md rounded-2xl p-3 sm:p-4 border border-zinc-800/80 shadow-xl">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-zinc-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Words to Find
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-950/70 border border-zinc-800 text-zinc-400 font-semibold">
              {foundWordsCount} / {words.length}
            </span>
          </div>

          <div className="text-xs font-bold text-amber-400">
            {progressPercent}% Complete
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full h-2 rounded-full bg-zinc-950 overflow-hidden mb-3.5 border border-zinc-800/60">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>

        {/* 10 Words Responsive Badges Grid */}
        <div 
          id="words-grid-list" 
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-1.5 sm:gap-2"
        >
          {words.map((item, idx) => {
            const color = WORD_COLORS[item.colorIndex % WORD_COLORS.length];
            const isFound = item.isFound;

            return (
              <motion.button
                key={item.id}
                id={`word-item-${idx}`}
                onClick={() => onWordClick?.(item)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ 
                  opacity: 1, 
                  y: 0,
                  scale: isFound ? [1, 1.05, 1] : 1,
                }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                className={`relative flex items-center justify-between px-2.5 py-2 rounded-xl text-left border transition-all duration-200 ${
                  isFound
                    ? `${color.chipBg} ${color.chipBorder} ${color.chipText} shadow-sm font-extrabold`
                    : 'bg-zinc-900/60 hover:bg-zinc-800/80 border-zinc-800/80 hover:border-zinc-700 text-zinc-300 hover:text-white font-semibold'
                }`}
              >
                {/* Word Label */}
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`text-xs sm:text-sm tracking-wider font-mono uppercase truncate ${
                      isFound ? 'line-through opacity-80 decoration-2' : ''
                    }`}
                  >
                    {item.word}
                  </span>
                </div>

                {/* Status Indicator: Direction arrow + Checkmark when found or letter count when pending */}
                <div className="flex-shrink-0 ml-1 flex items-center gap-1">
                  {isFound ? (
                    <>
                      {item.arrow && (
                        <span
                          title={item.directionName}
                          className="text-[11px] font-bold opacity-90 px-1 py-0.2 rounded bg-black/40 border border-white/10"
                        >
                          {item.arrow}
                        </span>
                      )}
                      <div className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    </>
                  ) : (
                    <span className="text-[10px] text-zinc-500 font-mono">
                      {item.cleanWord.length}
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
