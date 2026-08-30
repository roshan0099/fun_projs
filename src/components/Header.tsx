import React from 'react';
import { 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  HelpCircle, 
  Compass, 
  Clock, 
  Flame,
  Award
} from 'lucide-react';
import { CategoryInfo, DifficultyLevel } from '../types';
import { formatTime } from '../utils/generator';

interface HeaderProps {
  category: CategoryInfo;
  timerSeconds: number;
  hintsLeft: number;
  streak: number;
  soundEnabled: boolean;
  difficulty: DifficultyLevel;
  onOpenCategoryModal: () => void;
  onOpenHowToPlay: () => void;
  onToggleSound: () => void;
  onUseHint: () => void;
  onRestartGame: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  category,
  timerSeconds,
  hintsLeft,
  streak,
  soundEnabled,
  difficulty,
  onOpenCategoryModal,
  onOpenHowToPlay,
  onToggleSound,
  onUseHint,
  onRestartGame,
}) => {
  return (
    <header className="w-full max-w-4xl mx-auto px-3 sm:px-4 pt-3 pb-2 select-none">
      {/* Top App Bar */}
      <div className="flex items-center justify-between gap-2 mb-2">
        {/* Brand / Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 flex items-center justify-center shadow-lg shadow-amber-500/20 border border-amber-300/30">
            <span className="text-xl sm:text-2xl drop-shadow-sm">🔍</span>
          </div>
          <div>
            <h1 className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-white flex items-center gap-1.5">
              Word Search
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 font-semibold uppercase tracking-wider hidden sm:inline-block">
                Quest
              </span>
            </h1>
            <p className="text-[11px] text-zinc-400 font-medium hidden sm:block">
              Find 10 hidden words in the grid
            </p>
          </div>
        </div>

        {/* Quick Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Sound Toggle Button */}
          <button
            id="sound-toggle-btn"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className={`p-2 rounded-xl border transition-all duration-200 ${
              soundEnabled
                ? 'bg-zinc-900/90 border-zinc-800 text-amber-300 hover:bg-zinc-800 hover:border-zinc-700'
                : 'bg-zinc-900/50 border-zinc-800/60 text-zinc-600 hover:bg-zinc-900'
            }`}
            title={soundEnabled ? 'Sound ON' : 'Sound OFF'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* How to play Button */}
          <button
            id="how-to-play-btn"
            onClick={onOpenHowToPlay}
            aria-label="How to play"
            className="p-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white hover:border-zinc-700 transition-all duration-200"
            title="How to play"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* New Game / Reset Button */}
          <button
            id="restart-game-btn"
            onClick={onRestartGame}
            aria-label="New puzzle"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-white font-medium text-xs transition-all duration-200 shadow-sm"
            title="Generate new puzzle"
          >
            <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">New Game</span>
          </button>
        </div>
      </div>

      {/* Dynamic Status / Controls Ribbon */}
      <div className="grid grid-cols-3 sm:grid-cols-4 items-center gap-2 p-2 rounded-2xl bg-zinc-900/80 backdrop-blur-md border border-zinc-800/80 shadow-xl">
        {/* Category Picker trigger */}
        <button
          id="category-selector-btn"
          onClick={onOpenCategoryModal}
          className="col-span-1 sm:col-span-1 flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-950/70 hover:bg-zinc-950 border border-zinc-800 hover:border-amber-500/40 text-left transition-all group"
          title="Change topic theme"
        >
          <span className="text-lg flex-shrink-0 group-hover:scale-110 transition-transform">
            {category.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider leading-none truncate">
              Theme • {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
            </div>
            <div className="text-xs font-bold text-zinc-100 truncate group-hover:text-amber-300 transition-colors">
              {category.name}
            </div>
          </div>
          <Compass className="w-3.5 h-3.5 text-zinc-500 group-hover:text-amber-400 flex-shrink-0" />
        </button>

        {/* Timer */}
        <div className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-950/70 border border-zinc-800 text-zinc-200">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-mono font-bold text-xs sm:text-sm tracking-wider text-zinc-200">
            {formatTime(timerSeconds)}
          </span>
        </div>

        {/* Hint button */}
        <button
          id="hint-action-btn"
          onClick={onUseHint}
          disabled={hintsLeft <= 0}
          className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl font-semibold text-xs transition-all shadow-sm ${
            hintsLeft > 0
              ? 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 hover:from-amber-500/30 hover:to-yellow-500/30 border border-amber-500/50 text-amber-300 hover:shadow-[0_0_14px_rgba(245,158,11,0.35)] active:scale-95'
              : 'bg-zinc-950/40 border border-zinc-900 text-zinc-600 cursor-not-allowed'
          }`}
          title={hintsLeft > 0 ? `Reveal a word start (${hintsLeft} left)` : 'No hints left'}
        >
          <Sparkles className={`w-3.5 h-3.5 ${hintsLeft > 0 ? 'text-amber-400' : 'text-zinc-600'}`} />
          <span>Hint</span>
          <span className="px-1.5 py-0.2 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold">
            {hintsLeft}
          </span>
        </button>

        {/* Streak / Stats (hidden on tiny screens, shown on sm+) */}
        <div className="hidden sm:flex items-center justify-center gap-2 px-2.5 py-1.5 rounded-xl bg-zinc-950/70 border border-zinc-800 text-zinc-300">
          <Flame className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-xs font-semibold">
            Streak: <span className="text-amber-400 font-bold">{streak}</span>
          </span>
        </div>
      </div>
    </header>
  );
};
