import React, { useState } from 'react';
import { useGameStore, GraphicsQuality } from '../../store/gameStore';
import { CHAPTERS } from '../../story/storyData';
import { audioEngine } from '../audio/AudioEngine';

export const SettingsContent: React.FC = () => {
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const handleVolumeChange = (
    key: 'masterVolume' | 'musicVolume' | 'sfxVolume' | 'dialogueVolume',
    val: number
  ) => {
    updateSettings({ [key]: val });
    const s = useGameStore.getState().settings;
    audioEngine.setVolumes(
      key === 'masterVolume' ? val : s.masterVolume,
      key === 'musicVolume' ? val : s.musicVolume,
      key === 'sfxVolume' ? val : s.sfxVolume,
      key === 'dialogueVolume' ? val : s.dialogueVolume
    );
  };

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[#bfb9ad] mb-1.5">Graphics Preset</label>
          <div className="flex gap-1.5">
            {(['low', 'medium', 'high', 'ultra'] as GraphicsQuality[]).map((q) => (
              <button
                key={q}
                onClick={() =>
                  updateSettings({
                    graphicsQuality: q,
                    shadowQuality: q === 'low' ? 'off' : q,
                    resolutionScale: q === 'low' ? 0.75 : q === 'medium' ? 0.9 : 1.0,
                  })
                }
                className={`flex-1 py-2 rounded capitalize cursor-pointer ${
                  settings.graphicsQuality === q
                    ? 'bg-[#d9b25f] text-[#090b10] font-semibold'
                    : 'bg-[#171b28] text-[#ccc6ba] border border-white/10'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[#bfb9ad] mb-1.5">Touch / Mobile Controls</label>
          <div className="flex gap-1.5">
            {(['auto', 'on', 'off'] as const).map((m) => (
              <button
                key={m}
                onClick={() => updateSettings({ showMobileControls: m })}
                className={`flex-1 py-2 rounded capitalize cursor-pointer ${
                  settings.showMobileControls === m
                    ? 'bg-[#d9b25f] text-[#090b10] font-semibold'
                    : 'bg-[#171b28] text-[#ccc6ba] border border-white/10'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Audio Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
        {[
          { key: 'masterVolume', label: 'Master Volume' },
          { key: 'musicVolume', label: 'Music Volume' },
          { key: 'sfxVolume', label: 'Sound Effects Volume' },
          { key: 'dialogueVolume', label: 'Dialogue Cue Volume' },
        ].map((item) => {
          const val = settings[item.key as keyof typeof settings] as number;
          return (
            <div key={item.key}>
              <div className="flex justify-between text-[#ccc6ba] mb-1">
                <span>{item.label}</span>
                <span className="font-mono-nums">{Math.round(val * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={val}
                onChange={(e) =>
                  handleVolumeChange(
                    item.key as 'masterVolume' | 'musicVolume' | 'sfxVolume' | 'dialogueVolume',
                    parseFloat(e.target.value)
                  )
                }
                className="w-full accent-[#d9b25f]"
              />
            </div>
          );
        })}
      </div>

      {/* Camera & Subtitles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
        <div>
          <div className="flex justify-between text-[#ccc6ba] mb-1">
            <span>Camera Sensitivity</span>
            <span className="font-mono-nums">{settings.cameraSensitivity.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={2.2}
            step={0.1}
            value={settings.cameraSensitivity}
            onChange={(e) => updateSettings({ cameraSensitivity: parseFloat(e.target.value) })}
            className="w-full accent-[#d9b25f]"
          />
        </div>

        <div className="flex items-center justify-between bg-[#141824] px-3 py-2 rounded border border-white/10">
          <span className="text-[#ccc6ba]">Subtitles</span>
          <button
            onClick={() => updateSettings({ subtitlesEnabled: !settings.subtitlesEnabled })}
            className={`px-3 py-1 rounded text-xs font-medium cursor-pointer ${
              settings.subtitlesEnabled
                ? 'bg-[#d9b25f] text-[#090b10]'
                : 'bg-[#252a3a] text-[#a59f94]'
            }`}
          >
            {settings.subtitlesEnabled ? 'Enabled' : 'Hidden'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const PauseAndSettingsModal: React.FC = () => {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const saveToStorage = useGameStore((s) => s.saveToStorage);
  const showToast = useGameStore((s) => s.showToast);
  const loadChapter = useGameStore((s) => s.loadChapter);

  const [tab, setTab] = useState<'menu' | 'settings' | 'chapters'>('menu');

  if (phase !== 'paused') return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4">
      <div className="bg-[#0c0f17] border border-[#d9b25f]/35 rounded-lg max-w-lg w-full p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl text-[#f6f1e6]">
            {tab === 'menu' ? 'Game Paused' : tab === 'settings' ? 'Settings' : 'Chapter Select'}
          </h2>
          {tab !== 'menu' && (
            <button
              onClick={() => setTab('menu')}
              className="text-xs text-[#d9b25f] hover:underline cursor-pointer"
            >
              Back
            </button>
          )}
        </div>

        {tab === 'menu' && (
          <div className="flex flex-col gap-2.5">
            <button
              onClick={() => setPhase('playing')}
              className="py-3 px-4 bg-[#d9b25f] text-[#090b10] font-semibold text-sm rounded hover:bg-[#e7c578] cursor-pointer"
            >
              Resume Journey
            </button>
            <button
              onClick={() => {
                saveToStorage();
                showToast('Journey progress saved.');
                setPhase('playing');
              }}
              className="py-2.5 px-4 bg-[#141824] border border-white/10 text-[#f3efe6] text-sm rounded hover:border-[#d9b25f]/50 cursor-pointer"
            >
              Save Progress
            </button>
            <button
              onClick={() => setTab('chapters')}
              className="py-2.5 px-4 bg-[#141824] border border-white/10 text-[#f3efe6] text-sm rounded hover:border-[#d9b25f]/50 cursor-pointer"
            >
              Jump to Chapter
            </button>
            <button
              onClick={() => setTab('settings')}
              className="py-2.5 px-4 bg-[#141824] border border-white/10 text-[#f3efe6] text-sm rounded hover:border-[#d9b25f]/50 cursor-pointer"
            >
              Settings
            </button>
            <button
              onClick={() => {
                setTab('menu');
                setPhase('menu');
              }}
              className="py-2.5 px-4 bg-[#1a1316] border border-[#9e4338]/40 text-[#f0b4aa] text-sm rounded hover:border-[#c95b4b] cursor-pointer mt-2"
            >
              Return to Main Menu
            </button>
          </div>
        )}

        {tab === 'settings' && <SettingsContent />}

        {tab === 'chapters' && (
          <div className="grid grid-cols-1 gap-2 max-h-[55vh] overflow-y-auto pr-1">
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                onClick={() => {
                  setTab('menu');
                  loadChapter(ch.id);
                }}
                className="text-left p-3 rounded border border-white/10 bg-[#141824] hover:border-[#d9b25f]/60 cursor-pointer"
              >
                <div className="text-[11px] text-[#d9b25f]">{ch.code}</div>
                <div className="font-display text-sm text-[#f3efe6]">{ch.title}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
