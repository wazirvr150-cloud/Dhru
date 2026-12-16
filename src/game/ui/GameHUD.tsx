import React, { useRef, useState } from 'react';
import { BookOpen, Crosshair, Pause, Shield, Sword, Wind, Droplets } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { CHAPTERS } from '../../story/storyData';
import { inputState } from '../input/inputState';

export const GameHUD: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const currentChapter = useGameStore((s) => s.currentChapter);
  const objectiveText = useGameStore((s) => s.objectiveText);
  const subObjectiveText = useGameStore((s) => s.subObjectiveText);
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const hp = useGameStore((s) => s.hp);
  const maxHp = useGameStore((s) => s.maxHp);
  const stamina = useGameStore((s) => s.stamina);
  const hydration = useGameStore((s) => s.hydration);
  const showCombatHud = useGameStore((s) => s.showCombatHud);
  const showHydrationHud = useGameStore((s) => s.showHydrationHud);
  const enemyHud = useGameStore((s) => s.enemyHud);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const chapterBanner = useGameStore((s) => s.chapterBanner);
  const setJournalOpen = useGameStore((s) => s.setJournalOpen);
  const setPhase = useGameStore((s) => s.setPhase);
  const showMobileControls = useGameStore((s) => s.settings.showMobileControls);

  const [joystickOffset, setJoystickOffset] = useState({ x: 0, y: 0 });
  const joyOriginRef = useRef<{ x: number; y: number } | null>(null);

  if (phase !== 'playing' && phase !== 'intro') return null;

  const chapterMeta = CHAPTERS.find((c) => c.id === currentChapter);
  const isTouchDevice =
    showMobileControls === 'on' ||
    (showMobileControls === 'auto' &&
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0));

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    joyOriginRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!joyOriginRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - joyOriginRef.current.x;
    const dy = t.clientY - joyOriginRef.current.y;
    const maxR = 40;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const nx = (Math.cos(angle) * clamped) / maxR;
    const ny = (Math.sin(angle) * clamped) / maxR;
    setJoystickOffset({ x: nx * maxR, y: ny * maxR });
    inputState.touchMoveX = nx;
    inputState.touchMoveY = ny;
  };

  const handleTouchEnd = () => {
    joyOriginRef.current = null;
    setJoystickOffset({ x: 0, y: 0 });
    inputState.touchMoveX = 0;
    inputState.touchMoveY = 0;
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 md:p-6">
      {/* Top Bar: Chapter Title & Objective + Menu Buttons */}
      <div className="flex items-start justify-between gap-4">
        <div className="bg-[#0a0c12]/88 border border-[#d9b25f]/25 rounded px-4 py-2.5 max-w-md">
          <div className="text-[11px] tracking-[0.2em] text-[#d9b25f] uppercase">
            {chapterMeta?.code} · {chapterMeta?.location}
          </div>
          <div className="text-sm font-medium text-[#f3efe6] mt-0.5">{objectiveText}</div>
          {subObjectiveText && (
            <div className="text-xs text-[#a8a296] mt-0.5">{subObjectiveText}</div>
          )}
        </div>

        {/* Functional Action Buttons */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => setJournalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#f3efe6] bg-[#0a0c12]/90 border border-[#d9b25f]/30 rounded hover:border-[#d9b25f] transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#d9b25f]" />
            <span className="hidden sm:inline">Journal [J]</span>
          </button>
          <button
            onClick={() => setPhase('paused')}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#f3efe6] bg-[#0a0c12]/90 border border-white/15 rounded hover:border-[#d9b25f] transition-colors cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pause [Esc]</span>
          </button>
        </div>
      </div>

      {/* Center Banners: Chapter Title Reveal, Boss HP, Toast */}
      <div className="flex flex-col items-center gap-3 my-auto">
        {chapterBanner && (
          <div className="bg-[#080a10]/90 border border-[#d9b25f]/40 px-8 py-5 rounded text-center max-w-lg">
            <div className="text-xs tracking-[0.3em] text-[#d9b25f] uppercase">
              {chapterBanner.code}
            </div>
            <div className="font-display text-2xl md:text-3xl text-[#f7f2e8] mt-1">
              {chapterBanner.title}
            </div>
            <div className="text-xs text-[#b8b1a4] mt-1">{chapterBanner.subtitle}</div>
          </div>
        )}

        {toastMessage && (
          <div className="bg-[#0b0d14]/92 border border-[#d9b25f]/45 px-5 py-2.5 rounded text-xs md:text-sm text-[#f4efe4] text-center max-w-md">
            {toastMessage}
          </div>
        )}
      </div>

      {/* Bottom Area: Enemy Boss Bar + Combat/Hydration Meters + Context Interact Prompt */}
      <div className="flex flex-col items-center gap-3">
        {/* Interact Prompt */}
        {interactPrompt && (
          <button
            onClick={() => {
              inputState.interactPressed = true;
            }}
            className="pointer-events-auto flex items-center gap-3 px-5 py-2.5 bg-[#0b0e16]/94 border border-[#d9b25f]/65 rounded text-sm text-[#f7f2e6] hover:bg-[#161b29] transition-colors cursor-pointer"
          >
            <span className="font-mono-nums px-2 py-0.5 text-xs font-semibold bg-[#d9b25f] text-[#090b10] rounded">
              {interactPrompt.keyHint || 'E'}
            </span>
            <span>{interactPrompt.label}</span>
          </button>
        )}

        {/* Boss / Rival Health Bar */}
        {enemyHud.active && (
          <div className="w-full max-w-md bg-[#0a0c12]/90 border border-white/15 rounded px-4 py-2.5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-display text-[#f4efe4]">{enemyHud.name}</span>
              <span className="text-[#c5bfb3]">{enemyHud.title}</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded overflow-hidden">
              <div
                className="h-full bg-[#c94734] transition-all duration-150"
                style={{ width: `${(enemyHud.hp / enemyHud.maxHp) * 100}%` }}
              />
            </div>
            {enemyHud.telegraph && (
              <div className="text-xs text-[#ffb057] mt-1.5 text-center">{enemyHud.telegraph}</div>
            )}
          </div>
        )}

        {/* Player Combat / Desert Hydration Bars (shown only when relevant) */}
        {(showCombatHud || showHydrationHud || currentChapter === 8) && (
          <div className="flex flex-wrap items-center justify-center gap-4 bg-[#0a0c12]/88 border border-white/10 rounded px-4 py-2 text-xs">
            {showCombatHud && (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-[#d9b25f]">Resolve</span>
                  <div className="w-24 h-1.5 bg-white/10 rounded overflow-hidden">
                    <div
                      className="h-full bg-[#e05d44]"
                      style={{ width: `${(hp / maxHp) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#9cc2ff]">Stamina</span>
                  <div className="w-20 h-1.5 bg-white/10 rounded overflow-hidden">
                    <div
                      className="h-full bg-[#68a7e8]"
                      style={{ width: `${stamina}%` }}
                    />
                  </div>
                </div>
              </>
            )}

            {showHydrationHud && (
              <div className="flex items-center gap-2">
                <Droplets className="w-3.5 h-3.5 text-[#7ec4ff]" />
                <span className="text-[#cfe5ff]">Hydration</span>
                <div className="w-24 h-1.5 bg-white/10 rounded overflow-hidden">
                  <div
                    className="h-full bg-[#5cb5f5]"
                    style={{ width: `${hydration}%` }}
                  />
                </div>
              </div>
            )}

            {showCombatHud && (
              <div className="hidden md:flex items-center gap-2 text-[11px] text-[#b9b2a4] border-l border-white/10 pl-3">
                <span>L-Click Light · R Heavy · R-Click Parry · Tab Lock-On · Q Dodge</span>
              </div>
            )}

            {currentChapter === 8 && (
              <div className="flex items-center gap-1.5 text-[#b7d6f5]">
                <Wind className="w-3.5 h-3.5" />
                <span>Hold Right-Click to Brace · [Q] Key of Silence</span>
              </div>
            )}
          </div>
        )}

        {/* Mobile Touch Controls */}
        {isTouchDevice && phase === 'playing' && (
          <div className="w-full flex items-end justify-between pointer-events-auto px-2 pb-1">
            <div
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="w-24 h-24 rounded-full bg-white/10 border border-white/25 relative flex items-center justify-center touch-none"
            >
              <div
                className="w-10 h-10 rounded-full bg-[#d9b25f]/80"
                style={{
                  transform: `translate(${joystickOffset.x}px, ${joystickOffset.y}px)`,
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              {showCombatHud && (
                <>
                  <button
                    onTouchStart={() => {
                      inputState.lockOnPressed = true;
                    }}
                    className="w-11 h-11 rounded-full bg-[#1a2232]/90 border border-[#d9b25f]/40 flex items-center justify-center text-[#d9b25f]"
                    aria-label="Lock-On"
                  >
                    <Crosshair className="w-4 h-4" />
                  </button>
                  <button
                    onTouchStart={() => {
                      inputState.attackPressed = true;
                    }}
                    className="w-12 h-12 rounded-full bg-[#b8402e]/90 border border-white/25 flex items-center justify-center text-white"
                    aria-label="Light Attack"
                  >
                    <Sword className="w-5 h-5" />
                  </button>
                  <button
                    onTouchStart={() => {
                      inputState.heavyAttackPressed = true;
                    }}
                    className="w-11 h-11 rounded-full bg-[#8e291d]/90 border border-[#d9b25f]/50 text-xs font-semibold text-[#f3efe6]"
                    aria-label="Heavy Attack"
                  >
                    R
                  </button>
                  <button
                    onTouchStart={() => {
                      if (!inputState.blockHeld) inputState.blockJustPressed = true;
                      inputState.blockHeld = true;
                    }}
                    onTouchEnd={() => {
                      inputState.blockHeld = false;
                    }}
                    className="w-12 h-12 rounded-full bg-[#2b4263]/90 border border-white/25 flex items-center justify-center text-white"
                    aria-label="Parry / Block"
                  >
                    <Shield className="w-5 h-5" />
                  </button>
                </>
              )}
              <button
                onTouchStart={() => {
                  inputState.specialPressed = true;
                }}
                className="w-12 h-12 rounded-full bg-[#1a2232]/90 border border-[#d9b25f]/50 text-xs font-semibold text-[#d9b25f]"
              >
                Q
              </button>
              <button
                onTouchStart={() => {
                  inputState.jumpPressed = true;
                }}
                className="w-12 h-12 rounded-full bg-[#1a2232]/90 border border-white/25 text-xs font-semibold text-white"
              >
                Jump
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
