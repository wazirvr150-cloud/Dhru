import React, { useState } from 'react';
import { RotateCcw, BookOpen } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { AUTHOR_CREDITS } from '../../story/storyData';

export const EndingScreen: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const [showAuthor, setShowAuthor] = useState(false);

  if (phase !== 'ending') return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#06080f]/88 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-xl">
        <div className="text-xs tracking-[0.35em] text-[#d9b25f] uppercase mb-4">
          The Journey Complete
        </div>
        <h1 className="font-display text-3xl md:text-5xl text-[#f7f2e8] tracking-wide">
          DHRUVENDRA – THE TREASURE SEEKER
        </h1>
        <p className="mt-4 text-sm md:text-base tracking-[0.2em] text-[#d9b25f] uppercase">
          THE GREATEST TREASURE WAS WITHIN.
        </p>

        <div className="mt-8 p-5 rounded-lg bg-[#0d1018]/90 border border-[#d9b25f]/25 text-xs md:text-sm text-[#cfc9bd] leading-relaxed">
          “Courage burns away doubt; sorrow kindles compassion; reflection reveals self; silence grants clarity; humility crowns wisdom.”
        </div>

        {showAuthor && (
          <div className="mt-5 p-5 rounded-lg bg-[#0d1018]/95 border border-white/15 text-left">
            <h3 className="font-display text-lg text-[#f6f1e6] mb-2">
              About the Author — {AUTHOR_CREDITS.author}
            </h3>
            <p className="text-xs text-[#c7c1b6] leading-relaxed mb-2">{AUTHOR_CREDITS.bio}</p>
            <p className="text-xs text-[#9c968b] italic">{AUTHOR_CREDITS.dedication}</p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => startNewGame()}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#d9b25f] text-[#090b10] rounded hover:bg-[#e7c578] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay Journey</span>
          </button>

          <button
            onClick={() => setShowAuthor((v) => !v)}
            className="flex items-center gap-2 px-5 py-2.5 text-sm bg-[#141824] border border-white/15 text-[#f3efe6] rounded hover:border-[#d9b25f] cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#d9b25f]" />
            <span>{showAuthor ? 'Hide Author Bio' : 'About Varun WR'}</span>
          </button>

          <button
            onClick={() => setPhase('menu')}
            className="px-5 py-2.5 text-sm bg-[#141824] border border-white/15 text-[#ccc6ba] rounded hover:text-white cursor-pointer"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
