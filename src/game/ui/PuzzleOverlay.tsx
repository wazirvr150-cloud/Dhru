import React, { useState } from 'react';
import { X, Sparkles, Droplets, Scale, Eye } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';
import { audioEngine } from '../audio/AudioEngine';

export const PuzzleOverlay: React.FC = () => {
  const activePuzzle = useGameStore((s) => s.activePuzzle);
  const closePuzzle = useGameStore((s) => s.closePuzzle);

  const [cipherStep, setCipherStep] = useState<number[]>([0, 2, 1]);
  const [errorMsg, setErrorMsg] = useState('');

  if (!activePuzzle) return null;

  const symbols = ['Lotus of Ash', 'Full Moon', 'Serpent', 'Crown', 'Raven'];

  const handleSolveLibrary = () => {
    // Correct alignment: Lotus of Ash (0), Full Moon (1), Raven (4)
    if (cipherStep[0] === 0 && cipherStep[1] === 1 && cipherStep[2] === 4) {
      audioEngine.playInteractChime();
      const store = useGameStore.getState();
      store.setFlag('library_scroll_found', true);
      store.addClue("Ananta Fragment I: \"When full moon's silver kiss graces the Lotus of Ash, the path will open.\"");
      store.showToast('Crimson-tied scroll recovered! Now inspect the Raven Statue.');
      store.setObjective('Touch the dust-covered Raven Statue in the corner');
      closePuzzle();
    } else {
      setErrorMsg('The wax seal holds fast. Align: Lotus of Ash · Full Moon · Raven.');
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-[#0d1018] border border-[#d9b25f]/40 rounded-lg max-w-lg w-full p-6 relative">
        <button
          onClick={closePuzzle}
          className="absolute top-4 right-4 text-[#9e988c] hover:text-white cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {activePuzzle.type === 'library_cipher' && (
          <div>
            <div className="flex items-center gap-2 text-xs text-[#d9b25f] uppercase tracking-widest mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Archive Lock</span>
            </div>
            <h3 className="font-display text-xl text-[#f6f1e6] mb-2">{activePuzzle.title}</h3>
            <p className="text-xs text-[#b5afa3] mb-5 leading-relaxed">
              The crimson-tied scroll carries archaic notation: <em>“When full moon’s silver kiss graces the Lotus of Ash, watched by the messenger between worlds…”</em> Align the three dials to unseal the cabinet.
            </p>

            <div className="grid grid-cols-3 gap-3 mb-4">
              {[0, 1, 2].map((dialIdx) => (
                <button
                  key={dialIdx}
                  onClick={() => {
                    setErrorMsg('');
                    const next = [...cipherStep];
                    next[dialIdx] = (next[dialIdx] + 1) % symbols.length;
                    setCipherStep(next);
                  }}
                  className="p-3 rounded border border-[#d9b25f]/30 bg-[#141824] hover:border-[#d9b25f] text-center cursor-pointer transition-colors"
                >
                  <div className="text-[10px] text-[#8f897e] uppercase mb-1">
                    Seal {dialIdx + 1}
                  </div>
                  <div className="text-xs font-medium text-[#f3efe6]">
                    {symbols[cipherStep[dialIdx]]}
                  </div>
                </button>
              ))}
            </div>

            {errorMsg && <p className="text-xs text-[#eb735b] mb-3">{errorMsg}</p>}

            <button
              onClick={handleSolveLibrary}
              className="w-full py-2.5 text-sm font-semibold bg-[#d9b25f] text-[#090b10] rounded hover:bg-[#e7c578] transition-colors cursor-pointer"
            >
              Unlock Cabinet
            </button>
          </div>
        )}

        {activePuzzle.type === 'mirror_identity' && (
          <div>
            <div className="flex items-center gap-2 text-xs text-[#9dc2ff] uppercase tracking-widest mb-1">
              <Eye className="w-3.5 h-3.5" />
              <span>The Talking Mirror</span>
            </div>
            <h3 className="font-display text-xl text-[#f6f1e6] mb-2">{activePuzzle.title}</h3>
            <p className="text-xs text-[#b5afa3] mb-5 leading-relaxed">
              Sixteen reflections shimmer in the silver pool. A whisper drifts through the chamber: <em>“Choose the truth beyond titles and masks.”</em>
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => setErrorMsg('That crown was left behind in Aranyapura.')}
                className="text-left p-3.5 rounded border border-white/10 bg-[#141824] hover:border-[#d9b25f]/40 text-xs text-[#d9d3c7] cursor-pointer"
              >
                “I am the Royal Prince, born to command Aranyapura.”
              </button>
              <button
                onClick={() => setErrorMsg('Steel and war belong to Veerath, not your soul.')}
                className="text-left p-3.5 rounded border border-white/10 bg-[#141824] hover:border-[#d9b25f]/40 text-xs text-[#d9d3c7] cursor-pointer"
              >
                “I am a wandering warrior seeking conquest.”
              </button>
              <button
                onClick={() => {
                  audioEngine.playInteractChime();
                  const store = useGameStore.getState();
                  store.setFlag('star_mirror_solved', true);
                  closePuzzle();
                  store.startDialogue(
                    STORY_DIALOGUES.ch6_mirror_complete,
                    'ch6_complete_done',
                    true,
                    { position: [2.8, 2.0, -9.8], lookAt: [0, 1.5, -13.5], fov: 42 }
                  );
                }}
                className="text-left p-3.5 rounded border border-[#9dc2ff]/40 bg-[#162036] hover:border-[#9dc2ff] text-xs text-[#f4f7ff] font-medium cursor-pointer"
              >
                “I am neither prince nor warrior alone. I am the seeker—free of titles and ties.”
              </button>
            </div>
            {errorMsg && <p className="text-xs text-[#eb735b] mt-3">{errorMsg}</p>}
          </div>
        )}

        {activePuzzle.type === 'desert_mercy' && (
          <div>
            <div className="flex items-center gap-2 text-xs text-[#9ed7ff] uppercase tracking-widest mb-1">
              <Droplets className="w-3.5 h-3.5" />
              <span>Silent Lands</span>
            </div>
            <h3 className="font-display text-xl text-[#f6f1e6] mb-2">{activePuzzle.title}</h3>
            <p className="text-xs text-[#b5afa3] mb-5 leading-relaxed">
              Half-buried in the cold gray ash lies a frail child with cracked lips, whispering for water. Your leather flask holds only a single sip left.
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => {
                  audioEngine.playInteractChime();
                  const store = useGameStore.getState();
                  store.setFlag('basin_opened', true);
                  store.setHydration(100);
                  closePuzzle();
                  store.startDialogue(
                    STORY_DIALOGUES.ch7_desert_child,
                    'ch7_mercy_done',
                    true,
                    { position: [2.5, 1.8, -17], lookAt: [0, 0.8, -20], fov: 40 }
                  );
                }}
                className="p-3.5 rounded border border-[#9ed7ff]/50 bg-[#152536] hover:border-[#9ed7ff] text-sm font-medium text-[#e8f5ff] cursor-pointer"
              >
                Kneel and share your remaining water
              </button>
              <button
                onClick={() =>
                  setErrorMsg('You hesitate—yet Raj Aryan watches silently. Compassion is the only passage through the Silent Lands.')
                }
                className="p-3 rounded border border-white/10 bg-[#141824] text-xs text-[#9c968b] cursor-pointer"
              >
                Hold back the flask to preserve your own strength
              </button>
            </div>
            {errorMsg && <p className="text-xs text-[#eb9e5b] mt-3">{errorMsg}</p>}
          </div>
        )}

        {activePuzzle.type === 'monk_surrender' && (
          <div>
            <div className="flex items-center gap-2 text-xs text-[#d9b25f] uppercase tracking-widest mb-1">
              <Scale className="w-3.5 h-3.5" />
              <span>Forest of Whispers</span>
            </div>
            <h3 className="font-display text-xl text-[#f6f1e6] mb-2">{activePuzzle.title}</h3>
            <p className="text-xs text-[#b5afa3] mb-5 leading-relaxed">
              The Monk regards your Ember Blade with calm intensity: <em>“To claim the Key of Silence, you must lay down your sword. Prove your path is not of weapons, but of wisdom.”</em>
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => {
                  audioEngine.playInteractChime();
                  const store = useGameStore.getState();
                  store.setFlag('sword_surrendered', true);
                  store.setFlag('monk_kneeling', true);
                  store.setFlag('monk_completed', true);
                  closePuzzle();
                  store.startDialogue(
                    STORY_DIALOGUES.ch8_monk,
                    'ch8_monk_done',
                    true,
                    { position: [3.2, 2.0, -7], lookAt: [0, 1.2, -10.5], fov: 42 }
                  );
                }}
                className="p-3.5 rounded border border-[#d9b25f]/60 bg-[#221c12] hover:border-[#d9b25f] text-sm font-medium text-[#f7ecd2] cursor-pointer"
              >
                Sheathe and lay down the Ember Blade at the Monk’s feet
              </button>
              <button
                onClick={() =>
                  setErrorMsg('Clinging to steel only echoes your pride. Humility opens gates that force cannot.')
                }
                className="p-3 rounded border border-white/10 bg-[#141824] text-xs text-[#9c968b] cursor-pointer"
              >
                Keep your hand upon the hilt
              </button>
            </div>
            {errorMsg && <p className="text-xs text-[#eb9e5b] mt-3">{errorMsg}</p>}
          </div>
        )}
      </div>
    </div>
  );
};
