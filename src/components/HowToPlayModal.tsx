import React from 'react';
import { motion } from 'motion/react';
import { X, Hand, MousePointer, Sparkles, CheckCircle2 } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md bg-zinc-900 rounded-3xl p-5 sm:p-6 border border-zinc-800 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎮</span>
            <h2 className="text-lg font-bold font-display text-white">How to Play</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps */}
        <div className="space-y-3 mb-6 text-xs text-zinc-300">
          <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800/80">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <Hand className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white mb-0.5">Multidirectional Word Search</div>
              <p className="text-zinc-400 leading-relaxed">
                Words can run in all directions: <span className="text-amber-300 font-semibold">forwards, backwards, sideways (up & down), and diagonally</span>. You can select them starting from either end!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800/80">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <MousePointer className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white mb-0.5">Tap Start & End (One-Handed Mobile)</div>
              <p className="text-zinc-400 leading-relaxed">
                On mobile devices, simply tap the first letter of a word, and then tap the last letter to select!
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800/80">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white mb-0.5">Need a Hint?</div>
              <p className="text-zinc-400 leading-relaxed">
                Tap the <span className="text-amber-300 font-semibold">Hint</span> button to highlight the starting letter of a hidden word on the grid.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800/80">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white mb-0.5">Find All 10 Words</div>
              <p className="text-zinc-400 leading-relaxed">
                Each round generates 10 theme-specific words. Find all 10 to win stars and progress!
              </p>
            </div>
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-zinc-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all active:scale-98"
        >
          Got It, Let's Play!
        </button>
      </motion.div>
    </div>
  );
};
