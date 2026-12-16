import { useEffect, useRef } from 'react';
import { GameWorld } from './game/world/GameWorld';
import { MainMenu } from './game/ui/MainMenu';
import { GameHUD } from './game/ui/GameHUD';
import { DialogueOverlay } from './game/ui/DialogueOverlay';
import { PuzzleOverlay } from './game/ui/PuzzleOverlay';
import { JournalModal } from './game/ui/JournalModal';
import { PauseAndSettingsModal } from './game/ui/PauseAndSettingsModal';
import { EndingScreen } from './game/ui/EndingScreen';
import { useGameStore } from './store/gameStore';
import { inputState, resetInputState } from './game/input/inputState';
import { GameErrorBoundary } from './game/ui/GameErrorBoundary';
import { CharacterReviewPage } from './game/characters/CharacterReviewPage';
import { RendererDiagnosticPage } from './game/ui/RendererDiagnosticPage';
import { CHAPTERS } from './story/storyData';
import { audioEngine } from './game/audio/AudioEngine';

export default function App() {
  const isRendererDiagnosticMode =
    new URLSearchParams(window.location.search).get('rendererDiagnostic') === '1';
  const isCharacterReviewMode =
    new URLSearchParams(window.location.search).get('characterReview') === '1';
  const phase = useGameStore((s) => s.phase);
  const currentChapter = useGameStore((s) => s.currentChapter);
  const transitionFade = useGameStore((s) => s.transitionFade);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (isCharacterReviewMode) return;
    if (phase === 'menu') {
      audioEngine.setTheme('title');
      return;
    }
    if (phase === 'ending') {
      audioEngine.setTheme('ending');
      return;
    }
    const meta = CHAPTERS.find((c) => c.id === currentChapter);
    if (meta) {
      audioEngine.setTheme(meta.musicTheme);
    }
  }, [isCharacterReviewMode, phase, currentChapter]);

  useEffect(() => {
    if (isCharacterReviewMode) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing = Boolean(
        target?.closest('input, textarea, select, button, [contenteditable="true"]')
      );
      if (isEditing && e.code !== 'Escape') return;
      const store = useGameStore.getState();

      if (e.code === 'Escape') {
        if (store.journalOpen) { store.setJournalOpen(false); return; }
        if (store.activePuzzle) { store.closePuzzle(); return; }
        if (store.phase === 'playing') {
          document.exitPointerLock?.();
          store.setPhase('paused');
        } else if (store.phase === 'paused') {
          store.setPhase('playing');
        }
        return;
      }
      if (e.code === 'KeyJ') {
        if (store.phase === 'playing' && !store.activePuzzle) {
          if (!store.journalOpen) document.exitPointerLock?.();
          store.setJournalOpen(!store.journalOpen);
        }
        return;
      }
      if (e.code === 'KeyW' || e.code === 'ArrowUp') inputState.forward = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') inputState.backward = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') inputState.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') inputState.right = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') inputState.sprint = true;
      if (e.code === 'Space' && !e.repeat) inputState.jumpPressed = true;
      if (e.code === 'KeyE' && !e.repeat) inputState.interactPressed = true;
      if (e.code === 'KeyQ' && !e.repeat) inputState.specialPressed = true;
      if (e.code === 'KeyR' && !e.repeat) inputState.heavyAttackPressed = true;
      if (e.code === 'Tab' && !e.repeat) {
        if (store.phase === 'playing' && !store.journalOpen && !store.activePuzzle) {
          e.preventDefault();
          inputState.lockOnPressed = true;
        }
      }
      if (e.code === 'KeyF' && !e.repeat) inputState.interactPressed = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') inputState.forward = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') inputState.backward = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') inputState.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') inputState.right = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') inputState.sprint = false;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === canvasElRef.current || inputState.draggingCamera) {
        inputState.yawDelta += e.movementX;
        inputState.pitchDelta += e.movementY;
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      const store = useGameStore.getState();
      if (store.phase !== 'playing' || store.journalOpen || store.activePuzzle) return;
      const target = e.target as HTMLElement;
      if (target.tagName !== 'CANVAS') return;
      audioEngine.unlock();
      if (e.button === 0) {
        if (e.shiftKey || inputState.sprint) inputState.heavyAttackPressed = true;
        else inputState.attackPressed = true;
        inputState.draggingCamera = true;
        try {
          if (document.pointerLockElement !== canvasElRef.current) {
            canvasElRef.current?.requestPointerLock?.();
          }
        } catch {
          // fallback drag camera still works smoothly
        }
      } else if (e.button === 1) {
        e.preventDefault();
        inputState.lockOnPressed = true;
      } else if (e.button === 2) {
        if (!inputState.blockHeld) inputState.blockJustPressed = true;
        inputState.blockHeld = true;
      }
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) inputState.draggingCamera = false;
      if (e.button === 2) inputState.blockHeld = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (useGameStore.getState().phase === 'playing') inputState.zoomDelta += e.deltaY;
    };
    const clearHeldControls = () => {
      resetInputState();
      document.exitPointerLock?.();
    };
    const onWindowBlur = () => {
      clearHeldControls();
      audioEngine.suspendForBackground();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') {
        clearHeldControls();
        audioEngine.suspendForBackground();
      }
    };
    const onPointerLockChange = () => {
      inputState.pointerLocked = document.pointerLockElement === canvasElRef.current;
      if (!inputState.pointerLocked) inputState.draggingCamera = false;
    };
    const onContextMenu = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'CANVAS') e.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      resetInputState();
    };
  }, [isCharacterReviewMode]);

  if (isRendererDiagnosticMode) {
    return <GameErrorBoundary><RendererDiagnosticPage /></GameErrorBoundary>;
  }

  if (isCharacterReviewMode) {
    return <GameErrorBoundary><CharacterReviewPage /></GameErrorBoundary>;
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#06080f]">
      <GameErrorBoundary>
        <GameWorld onCanvasElement={(el) => { canvasElRef.current = el; }} />
      </GameErrorBoundary>
      <MainMenu />
      <GameHUD />
      <DialogueOverlay />
      <PuzzleOverlay />
      <JournalModal />
      <PauseAndSettingsModal />
      <EndingScreen />
      <div className={`fixed inset-0 z-50 bg-black pointer-events-none transition-opacity duration-400 ${transitionFade ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
}
