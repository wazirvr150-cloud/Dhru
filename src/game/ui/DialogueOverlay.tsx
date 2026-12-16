import React, { useEffect } from 'react';
import { ChevronRight, FastForward } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../audio/AudioEngine';

export const DialogueOverlay: React.FC = () => {
  const dialogueQueue = useGameStore((s) => s.dialogueQueue);
  const dialogueIndex = useGameStore((s) => s.dialogueIndex);
  const cutsceneLetterbox = useGameStore((s) => s.cutsceneLetterbox);
  const subtitlesEnabled = useGameStore((s) => s.settings.subtitlesEnabled);
  const advanceDialogue = useGameStore((s) => s.advanceDialogue);
  const skipDialogue = useGameStore((s) => s.skipDialogue);

  const currentLine = dialogueQueue[dialogueIndex];

  useEffect(() => {
    if (!currentLine) return;
    audioEngine.playDialogueCue(currentLine.emotion);
  }, [dialogueIndex, currentLine]);

  useEffect(() => {
    if (!currentLine) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        advanceDialogue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentLine, advanceDialogue]);

  if (!currentLine) return null;

  return (
    <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between">
      {/* Top Letterbox Bar */}
      <div
        className={`w-full bg-black transition-all duration-300 flex items-center justify-end px-6 ${
          cutsceneLetterbox ? 'h-14 md:h-16' : 'h-0 overflow-hidden'
        }`}
      >
        {cutsceneLetterbox && (
          <button
            onClick={skipDialogue}
            className="pointer-events-auto flex items-center gap-1.5 text-xs text-[#c5bfb3] hover:text-[#d9b25f] transition-colors cursor-pointer"
          >
            <span>Skip Scene</span>
            <FastForward className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Bottom Subtitle & Speaker Bar */}
      <div
        className={`w-full bg-gradient-to-t from-black via-black/92 to-transparent px-6 pt-8 pb-6 flex flex-col items-center ${
          cutsceneLetterbox ? 'min-h-[140px]' : ''
        }`}
      >
        {subtitlesEnabled && (
          <div className="max-w-2xl w-full text-center pointer-events-auto">
            <div className="text-xs tracking-[0.24em] text-[#d9b25f] uppercase mb-2">
              {currentLine.speaker}
            </div>
            <p className="text-base md:text-lg text-[#f7f2e8] leading-relaxed font-normal">
              {currentLine.text}
            </p>
            <div className="mt-4 flex items-center justify-center gap-4">
              <button
                onClick={advanceDialogue}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-[#0b0d13] bg-[#d9b25f] hover:bg-[#e7c578] rounded transition-colors cursor-pointer"
              >
                <span>
                  {dialogueIndex + 1 < dialogueQueue.length ? 'Continue' : 'Finish'}
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] text-[#8f8a80] font-mono-nums">
                {dialogueIndex + 1} / {dialogueQueue.length}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
