import React, { useState } from 'react';
import { BookOpen, Play, RotateCcw, Settings, Sparkles, Compass } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { AUTHOR_CREDITS, CHAPTERS } from '../../story/storyData';
import { audioEngine } from '../audio/AudioEngine';
import { SettingsContent } from './PauseAndSettingsModal';

export const MainMenu: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const hasSaveData = useGameStore((s) => s.hasSaveData);
  const unlockedChapters = useGameStore((s) => s.unlockedChapters);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueGame = useGameStore((s) => s.continueGame);
  const loadChapter = useGameStore((s) => s.loadChapter);

  const [subScreen, setSubScreen] = useState<'home' | 'chapters' | 'settings' | 'credits'>('home');

  if (phase !== 'menu') return null;

  const handleStart = () => {
    audioEngine.unlock();
    audioEngine.setTheme('title');
    startNewGame();
  };

  const handleContinue = () => {
    audioEngine.unlock();
    continueGame();
  };

  return (
    <div id="main-menu" data-testid="main-menu" className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12 bg-gradient-to-r from-[#06080f]/92 via-[#06080f]/60 to-transparent">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="text-xs tracking-[0.25em] text-[#d9b25f] uppercase">
          An Interactive Mythic Odyssey
        </div>
        {subScreen !== 'home' && (
          <button
            id="menu-back-to-title"
            data-testid="menu-back-to-title"
            aria-label="Back to Title"
            onClick={() => setSubScreen('home')}
            className="px-4 py-2 text-xs font-medium text-[#f3efe6] bg-[#141722] border border-[#d9b25f]/30 rounded hover:border-[#d9b25f] transition-colors whitespace-nowrap cursor-pointer"
          >
            Back to Title
          </button>
        )}
      </div>

      {/* Main Content */}
      <div className="my-auto max-w-2xl">
        {subScreen === 'home' && (
          <div>
            <p className="text-xs tracking-[0.28em] text-[#d9b25f] mb-3 uppercase">
              The Treasure Seeker
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-wide text-[#f6f1e6] leading-tight">
              Dhruvendra
            </h1>
            <p className="mt-4 text-sm md:text-base text-[#c5bfb3] max-w-lg leading-relaxed">
              Renounce the golden crown of Aranyapura, follow the haunting call of a distant flute, and walk the five spiritual trials from flame to inner stillness.
            </p>

            <div className="mt-8 flex flex-col gap-3 max-w-xs">
              {hasSaveData && (
                <button
                  id="menu-continue-journey"
                  data-testid="menu-continue-journey"
                  aria-label="Continue Journey"
                  onClick={handleContinue}
                  className="flex items-center justify-between px-5 py-3.5 text-sm font-semibold text-[#0b0d13] bg-[#d9b25f] hover:bg-[#e7c578] rounded transition-colors cursor-pointer"
                >
                  <span>Continue Journey</span>
                  <Play className="w-4 h-4" />
                </button>
              )}

              <button
                id="menu-start-new-game"
                data-testid="menu-start-new-game"
                aria-label="Start New Game"
                onClick={handleStart}
                className={`flex items-center justify-between px-5 py-3.5 text-sm font-semibold rounded transition-colors cursor-pointer ${
                  hasSaveData
                    ? 'text-[#f3efe6] bg-[#131722] border border-[#d9b25f]/40 hover:border-[#d9b25f]'
                    : 'text-[#0b0d13] bg-[#d9b25f] hover:bg-[#e7c578]'
                }`}
              >
                <span>Start New Game</span>
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                id="menu-chapter-select"
                data-testid="menu-chapter-select"
                aria-label="Chapter Select"
                onClick={() => {
                  audioEngine.unlock();
                  setSubScreen('chapters');
                }}
                className="flex items-center justify-between px-5 py-3 text-sm text-[#e6dfd1] bg-[#11141e]/95 border border-white/10 hover:border-[#d9b25f]/50 rounded transition-colors cursor-pointer"
              >
                <span>Chapter Select</span>
                <Compass className="w-4 h-4 text-[#d9b25f]" />
              </button>

              <button
                id="menu-settings"
                data-testid="menu-settings"
                aria-label="Settings"
                onClick={() => {
                  audioEngine.unlock();
                  setSubScreen('settings');
                }}
                className="flex items-center justify-between px-5 py-3 text-sm text-[#e6dfd1] bg-[#11141e]/95 border border-white/10 hover:border-[#d9b25f]/50 rounded transition-colors cursor-pointer"
              >
                <span>Settings</span>
                <Settings className="w-4 h-4 text-[#d9b25f]" />
              </button>

              <button
                id="menu-about-credits"
                data-testid="menu-about-credits"
                aria-label="About and Credits"
                onClick={() => setSubScreen('credits')}
                className="flex items-center justify-between px-5 py-3 text-sm text-[#e6dfd1] bg-[#11141e]/95 border border-white/10 hover:border-[#d9b25f]/50 rounded transition-colors cursor-pointer"
              >
                <span>About & Credits</span>
                <BookOpen className="w-4 h-4 text-[#d9b25f]" />
              </button>
            </div>
          </div>
        )}

        {subScreen === 'chapters' && (
          <div className="bg-[#0d1018]/95 border border-[#d9b25f]/25 rounded-lg p-6 max-h-[74vh] overflow-y-auto">
            <h2 className="font-display text-2xl text-[#f6f1e6] mb-1">Chapter Select</h2>
            <p className="text-xs text-[#a9a397] mb-5">
              Enter any realm of Dhruvendra’s pilgrimage.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CHAPTERS.map((ch) => {
                const isUnlocked = unlockedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    id={`chapter-select-${ch.id}`}
                    data-testid={`chapter-select-${ch.id}`}
                    aria-label={`Open ${ch.code}: ${ch.title}`}
                    onClick={() => {
                      audioEngine.unlock();
                      loadChapter(ch.id);
                    }}
                    className="text-left p-3.5 rounded border border-white/10 bg-[#141824] hover:border-[#d9b25f]/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-[#d9b25f]">
                      <span>{ch.code}</span>
                      <span className="text-[#9e988c]">{isUnlocked ? 'Unlocked' : 'Explore'}</span>
                    </div>
                    <div className="font-display text-sm text-[#f3efe6] mt-1">{ch.title}</div>
                    <div className="text-xs text-[#9c968b] mt-1 line-clamp-2">{ch.location}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {subScreen === 'settings' && (
          <div className="bg-[#0d1018]/95 border border-[#d9b25f]/25 rounded-lg p-6 max-h-[74vh] overflow-y-auto">
            <h2 className="font-display text-2xl text-[#f6f1e6] mb-4">Settings</h2>
            <SettingsContent />
          </div>
        )}

        {subScreen === 'credits' && (
          <div className="bg-[#0d1018]/95 border border-[#d9b25f]/25 rounded-lg p-6 max-w-xl">
            <div className="flex items-center gap-2 text-xs text-[#d9b25f] uppercase tracking-widest mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Original Story & Inspiration</span>
            </div>
            <h2 className="font-display text-2xl text-[#f6f1e6] mb-3">
              Story by {AUTHOR_CREDITS.author}
            </h2>
            <p className="text-sm text-[#d4cec2] leading-relaxed mb-4">{AUTHOR_CREDITS.bio}</p>
            <div className="pt-4 border-t border-white/10 text-xs text-[#a59f94] leading-relaxed">
              {AUTHOR_CREDITS.dedication}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls Hint */}
      <div className="text-xs text-[#9e988c] flex flex-wrap gap-4">
        <span>WASD Move</span>
        <span>·</span>
        <span>Click / Drag Look</span>
        <span>·</span>
        <span>Space Jump</span>
        <span>·</span>
        <span>Shift Sprint</span>
        <span>·</span>
        <span>E Interact</span>
        <span>·</span>
        <span>J Journal</span>
      </div>
    </div>
  );
};
