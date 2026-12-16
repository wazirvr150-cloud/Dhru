import React, { useState } from 'react';
import { X, Compass, Users, ScrollText, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { ANANTA_PETALS, CHARACTER_BIOS, CHAPTERS } from '../../story/storyData';

export const JournalModal: React.FC = () => {
  const journalOpen = useGameStore((s) => s.journalOpen);
  const setJournalOpen = useGameStore((s) => s.setJournalOpen);
  const anantaPetals = useGameStore((s) => s.anantaPetals);
  const clues = useGameStore((s) => s.clues);
  const memories = useGameStore((s) => s.memories);
  const currentChapter = useGameStore((s) => s.currentChapter);

  const hasWoodenSword = useGameStore((s) => s.hasWoodenSword);
  const hasEmberBlade = useGameStore((s) => s.hasEmberBlade);
  const hasFlutePendant = useGameStore((s) => s.hasFlutePendant);
  const hasSilverPebble = useGameStore((s) => s.hasSilverPebble);
  const hasKeyOfSilence = useGameStore((s) => s.hasKeyOfSilence);
  const hasChalice = useGameStore((s) => s.hasChalice);

  const [tab, setTab] = useState<'map' | 'relics' | 'characters' | 'memories'>('map');

  if (!journalOpen) return null;

  const chapterMeta = CHAPTERS.find((c) => c.id === currentChapter);

  const relics = [
    { name: 'Practice Sword', owned: hasWoodenSword, desc: 'Wooden training blade carried into the yard against Veerath.' },
    { name: 'The Ember Blade', owned: hasEmberBlade, desc: 'Forged in the Cavern of Cinders; burns away illusions and doubt.' },
    { name: 'Silver Flute Pendant', owned: hasFlutePendant, desc: 'Agnika’s pearl-inlaid keepsake hung close to Dhruvendra’s heart.' },
    { name: 'Token of Mercy (Silver Pebble)', owned: hasSilverPebble, desc: 'Left behind by the mysterious child in the Silent Lands.' },
    { name: 'The Key of Silence', owned: hasKeyOfSilence, desc: 'Moon-white lotus-bud key bestowed by the Forest Monk.' },
    { name: 'The Golden Chalice', owned: hasChalice, desc: 'Weightless vessel of stillness from the Heart of the Sanctuary.' },
  ];

  return (
    <div className="fixed inset-0 z-40 bg-black/82 flex items-center justify-center p-4">
      <div className="bg-[#0c0f17] border border-[#d9b25f]/35 rounded-lg max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <div className="text-[11px] tracking-[0.22em] text-[#d9b25f] uppercase">
              Seeker’s Journal · {chapterMeta?.code}
            </div>
            <h2 className="font-display text-xl text-[#f6f1e6]">{chapterMeta?.title}</h2>
          </div>
          <button
            onClick={() => setJournalOpen(false)}
            className="p-1.5 text-[#a8a296] hover:text-white cursor-pointer"
            aria-label="Close Journal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 px-6 py-3 border-b border-white/10 bg-[#090b12]">
          {[
            { id: 'map', label: 'Ananta Map', icon: Compass },
            { id: 'relics', label: 'Relics & Clues', icon: Sparkles },
            { id: 'characters', label: 'Dramatis Personae', icon: Users },
            { id: 'memories', label: 'Journey Memories', icon: ScrollText },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#d9b25f] text-[#090b10]'
                    : 'text-[#bfb9ad] hover:text-white bg-[#131722]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {tab === 'map' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Interactive SVG 5-Petal Ananta Map */}
              <div className="flex flex-col items-center justify-center p-6 rounded bg-[#080a10] border border-white/10">
                <svg viewBox="0 0 240 240" className="w-56 h-56">
                  <circle cx="120" cy="120" r="102" fill="none" stroke="rgba(217,178,95,0.28)" strokeWidth="1.5" />
                  <circle cx="120" cy="120" r="78" fill="none" stroke="rgba(217,178,95,0.2)" strokeWidth="1" />
                  {ANANTA_PETALS.map((petal, idx) => {
                    const deg = (idx / 5) * 360;
                    const unlocked = idx < anantaPetals;
                    return (
                      <g key={petal.index} transform={`rotate(${deg} 120 120)`}>
                        <path
                          d="M120 88 Q144 52 120 24 Q96 52 120 88 Z"
                          fill={unlocked ? 'rgba(217, 178, 95, 0.38)' : 'rgba(255,255,255,0.04)'}
                          stroke={unlocked ? '#f0ca72' : 'rgba(255,255,255,0.18)'}
                          strokeWidth="1.8"
                        />
                      </g>
                    );
                  })}
                  <circle
                    cx="120"
                    cy="120"
                    r="20"
                    fill={anantaPetals >= 5 ? 'rgba(255,235,175,0.25)' : 'none'}
                    stroke="#f6f1e6"
                    strokeWidth="1.5"
                  />
                </svg>
                <div className="text-xs text-[#d9b25f] mt-3 font-mono-nums">
                  {anantaPetals} / 5 Petals Illuminated
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {ANANTA_PETALS.map((p, idx) => {
                  const unlocked = idx < anantaPetals;
                  return (
                    <div
                      key={p.index}
                      className={`p-3 rounded border ${
                        unlocked
                          ? 'border-[#d9b25f]/40 bg-[#151822]'
                          : 'border-white/5 bg-[#0e1119] opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-display text-[#f3efe6]">
                          0{p.index}. {p.name}
                        </span>
                        <span className="text-[#d9b25f]">{unlocked ? p.trial : 'Unrevealed'}</span>
                      </div>
                      <p className="text-xs text-[#aba599] mt-1">
                        {unlocked ? p.meaning : p.location}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'relics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs uppercase tracking-widest text-[#d9b25f] mb-3">
                  Sacred Relics
                </h3>
                <div className="flex flex-col gap-2.5">
                  {relics.map((r) => (
                    <div
                      key={r.name}
                      className={`p-3 rounded border ${
                        r.owned
                          ? 'border-[#d9b25f]/35 bg-[#151822]'
                          : 'border-white/5 bg-[#0e1017] opacity-45'
                      }`}
                    >
                      <div className="text-sm font-medium text-[#f3efe6]">{r.name}</div>
                      <div className="text-xs text-[#a59f93] mt-0.5">
                        {r.owned ? r.desc : 'Not yet discovered'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest text-[#d9b25f] mb-3">
                  Collected Inscriptions & Clues
                </h3>
                {clues.length === 0 ? (
                  <p className="text-xs text-[#8f897e]">No inscriptions recorded yet.</p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {clues.map((c, idx) => (
                      <div key={idx} className="p-3 rounded border border-white/10 bg-[#131722] text-xs text-[#ddd7cb] leading-relaxed">
                        {c}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'characters' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {CHARACTER_BIOS.map((char) => (
                <div key={char.id} className="p-4 rounded border border-white/10 bg-[#131722]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base text-[#f6f1e6]">{char.name}</h3>
                    <span className="text-[11px] text-[#d9b25f]">{char.role}</span>
                  </div>
                  <div className="text-xs text-[#b7b1a5] italic mt-0.5">{char.essence}</div>
                  <p className="text-xs text-[#9e988d] mt-2 leading-relaxed">{char.description}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'memories' && (
            <div className="flex flex-col gap-3">
              {memories.map((m, idx) => (
                <div key={idx} className="p-3.5 rounded border border-white/10 bg-[#131722] text-sm text-[#e3ddd1]">
                  {m}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
