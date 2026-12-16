import { create } from 'zustand';
import { CHAPTERS, DialogueLine } from '../story/storyData';

export type GamePhase = 'menu' | 'intro' | 'playing' | 'cutscene' | 'paused' | 'ending';
export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';

export interface GameSettings {
  graphicsQuality: GraphicsQuality;
  shadowQuality: 'off' | 'medium' | 'high' | 'ultra';
  resolutionScale: number; // 0.75 | 0.9 | 1.0
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  dialogueVolume: number;
  cameraSensitivity: number;
  subtitlesEnabled: boolean;
  showMobileControls: 'auto' | 'on' | 'off';
  shoulderOffset: number; // 0 = centered, 0.7 = right shoulder
}

export interface InteractPrompt {
  id: string;
  label: string;
  keyHint?: string;
}

export interface ActivePuzzle {
  type: 'library_cipher' | 'mirror_identity' | 'desert_mercy' | 'monk_surrender';
  title: string;
}

export interface EnemyHudState {
  active: boolean;
  name: string;
  title: string;
  hp: number;
  maxHp: number;
  telegraph?: string;
}

export interface CutsceneCameraTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}

export interface SavedProgress {
  currentChapter: number;
  currentStage: string;
  unlockedChapters: number[];
  anantaPetals: number;
  clues: string[];
  memories: string[];
  hasWoodenSword: boolean;
  hasEmberBlade: boolean;
  hasFlutePendant: boolean;
  hasSilverPebble: boolean;
  hasKeyOfSilence: boolean;
  hasChalice: boolean;
  completedStory: boolean;
  timestamp: number;
}

interface GameStoreState {
  phase: GamePhase;
  currentChapter: number;
  currentStage: string;
  unlockedChapters: number[];
  objectiveText: string;
  subObjectiveText: string;

  // Player gameplay stats
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  hydration: number; // Chapter 7 Desert of Shades
  showCombatHud: boolean;
  showHydrationHud: boolean;

  // Relics & progression
  anantaPetals: number; // 0..5
  clues: string[];
  memories: string[];
  hasWoodenSword: boolean;
  hasEmberBlade: boolean;
  hasFlutePendant: boolean;
  hasSilverPebble: boolean;
  hasKeyOfSilence: boolean;
  hasChalice: boolean;
  completedStory: boolean;

  // Chapter local puzzle flags
  chapterFlags: Record<string, boolean>;

  // Interactive UI states
  interactPrompt: InteractPrompt | null;
  dialogueQueue: DialogueLine[];
  dialogueIndex: number;
  onDialogueCompleteId: string | null;
  activePuzzle: ActivePuzzle | null;
  cutsceneCamera: CutsceneCameraTarget | null;
  cutsceneLetterbox: boolean;
  enemyHud: EnemyHudState;
  toastMessage: string | null;
  journalOpen: boolean;
  chapterBanner: { code: string; title: string; subtitle: string } | null;

  // Transition fade
  transitionFade: boolean;

  // Settings
  settings: GameSettings;
  hasSaveData: boolean;

  // Actions
  setPhase: (phase: GamePhase) => void;
  startNewGame: () => void;
  continueGame: () => void;
  loadChapter: (chapterId: number, stageOverride?: string) => void;
  setStage: (stage: string) => void;
  setObjective: (main: string, sub?: string) => void;
  setInteractPrompt: (prompt: InteractPrompt | null) => void;
  startDialogue: (lines: DialogueLine[], onCompleteId?: string, letterbox?: boolean, cam?: CutsceneCameraTarget | null) => void;
  advanceDialogue: () => void;
  skipDialogue: () => void;
  setCutsceneCamera: (cam: CutsceneCameraTarget | null) => void;
  openPuzzle: (puzzle: ActivePuzzle) => void;
  closePuzzle: () => void;
  setFlag: (key: string, val?: boolean) => void;
  clearFlags: () => void;
  addClue: (clue: string) => void;
  addMemory: (memory: string) => void;
  unlockPetal: (count: number) => void;
  grantRelic: (relic: 'woodenSword' | 'emberBlade' | 'flutePendant' | 'silverPebble' | 'keyOfSilence' | 'chalice') => void;
  damagePlayer: (amount: number) => void;
  healPlayer: (amount: number) => void;
  setStamina: (val: number) => void;
  setHydration: (val: number) => void;
  setCombatHud: (show: boolean, enemy?: Partial<EnemyHudState>) => void;
  setHydrationHud: (show: boolean) => void;
  setEnemyHud: (enemy: Partial<EnemyHudState>) => void;
  showToast: (msg: string) => void;
  setJournalOpen: (open: boolean) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  saveToStorage: () => void;
  triggerTransition: (cb: () => void) => void;
  completeGame: () => void;
}

const SAVE_KEY = 'dhruvendra_save_v1';
const SETTINGS_KEY = 'dhruvendra_settings_v1';

const defaultSettings: GameSettings = {
  graphicsQuality: 'high',
  shadowQuality: 'high',
  resolutionScale: 1.0,
  masterVolume: 0.75,
  musicVolume: 0.7,
  sfxVolume: 0.8,
  dialogueVolume: 0.85,
  cameraSensitivity: 1.0,
  subtitlesEnabled: true,
  showMobileControls: 'auto',
  shoulderOffset: 0.45,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function enumValue<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === 'string' && allowed.includes(value as T)
    ? (value as T)
    : fallback;
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim().slice(0, 240))
        .filter(Boolean)
    )
  ).slice(0, 200);
}

function loadSavedSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...defaultSettings };

    return {
      graphicsQuality: enumValue(parsed.graphicsQuality, ['low', 'medium', 'high', 'ultra'], defaultSettings.graphicsQuality),
      shadowQuality: enumValue(parsed.shadowQuality, ['off', 'medium', 'high', 'ultra'], defaultSettings.shadowQuality),
      resolutionScale: clampNumber(parsed.resolutionScale, 0.65, 1, defaultSettings.resolutionScale),
      masterVolume: clampNumber(parsed.masterVolume, 0, 1, defaultSettings.masterVolume),
      musicVolume: clampNumber(parsed.musicVolume, 0, 1, defaultSettings.musicVolume),
      sfxVolume: clampNumber(parsed.sfxVolume, 0, 1, defaultSettings.sfxVolume),
      dialogueVolume: clampNumber(parsed.dialogueVolume, 0, 1, defaultSettings.dialogueVolume),
      cameraSensitivity: clampNumber(parsed.cameraSensitivity, 0.4, 2.2, defaultSettings.cameraSensitivity),
      subtitlesEnabled: typeof parsed.subtitlesEnabled === 'boolean' ? parsed.subtitlesEnabled : defaultSettings.subtitlesEnabled,
      showMobileControls: enumValue(parsed.showMobileControls, ['auto', 'on', 'off'], defaultSettings.showMobileControls),
      shoulderOffset: clampNumber(parsed.shoulderOffset, 0, 0.7, defaultSettings.shoulderOffset),
    };
  } catch {
    // Corrupt or unavailable browser storage must never prevent the game booting.
    return { ...defaultSettings };
  }
}

function normalizeSavedProgress(value: unknown): SavedProgress | null {
  if (!isRecord(value)) return null;

  const validChapterIds = new Set(CHAPTERS.map((chapter) => chapter.id));
  const requestedChapter = Number.isInteger(value.currentChapter)
    ? (value.currentChapter as number)
    : 0;
  const currentChapter = validChapterIds.has(requestedChapter) ? requestedChapter : 0;
  const chapterMeta = CHAPTERS.find((chapter) => chapter.id === currentChapter) ?? CHAPTERS[0];

  const unlockedChapters = Array.isArray(value.unlockedChapters)
    ? value.unlockedChapters.filter(
        (chapter): chapter is number =>
          typeof chapter === 'number' &&
          Number.isInteger(chapter) &&
          validChapterIds.has(chapter)
      )
    : [];
  const normalizedUnlocked = Array.from(new Set([0, 1, ...unlockedChapters, currentChapter]))
    .sort((a, b) => a - b);

  const currentStage =
    typeof value.currentStage === 'string' && value.currentStage.trim()
      ? value.currentStage.trim().slice(0, 80)
      : chapterMeta.defaultStage;

  return {
    currentChapter,
    currentStage,
    unlockedChapters: normalizedUnlocked,
    anantaPetals: Math.round(clampNumber(value.anantaPetals, 0, 5, 0)),
    clues: stringArray(value.clues),
    memories: stringArray(value.memories),
    hasWoodenSword: value.hasWoodenSword === true,
    hasEmberBlade: value.hasEmberBlade === true,
    hasFlutePendant: value.hasFlutePendant === true,
    hasSilverPebble: value.hasSilverPebble === true,
    hasKeyOfSilence: value.hasKeyOfSilence === true,
    hasChalice: value.hasChalice === true,
    completedStory: value.completedStory === true,
    timestamp: clampNumber(value.timestamp, 0, Number.MAX_SAFE_INTEGER, Date.now()),
  };
}

function readSavedProgress(): SavedProgress | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return normalizeSavedProgress(JSON.parse(raw));
  } catch {
    // Corrupt or unavailable browser storage is treated as a fresh save.
    return null;
  }
}

export const useGameStore = create<GameStoreState>((set, get) => {
  const existingSave = readSavedProgress();

  return {
    phase: 'menu',
    currentChapter: existingSave?.currentChapter ?? 0,
    currentStage: existingSave?.currentStage ?? 'intro_aerial',
    unlockedChapters: existingSave?.unlockedChapters ?? [0, 1],
    objectiveText: 'Explore the kingdom of Aranyapura',
    subObjectiveText: '',

    hp: 100,
    maxHp: 100,
    stamina: 100,
    maxStamina: 100,
    hydration: 100,
    showCombatHud: false,
    showHydrationHud: false,

    anantaPetals: existingSave?.anantaPetals ?? 0,
    clues: existingSave?.clues ?? [],
    memories: existingSave?.memories ?? [],
    hasWoodenSword: existingSave?.hasWoodenSword ?? false,
    hasEmberBlade: existingSave?.hasEmberBlade ?? false,
    hasFlutePendant: existingSave?.hasFlutePendant ?? false,
    hasSilverPebble: existingSave?.hasSilverPebble ?? false,
    hasKeyOfSilence: existingSave?.hasKeyOfSilence ?? false,
    hasChalice: existingSave?.hasChalice ?? false,
    completedStory: existingSave?.completedStory ?? false,

    chapterFlags: {},

    interactPrompt: null,
    dialogueQueue: [],
    dialogueIndex: 0,
    onDialogueCompleteId: null,
    activePuzzle: null,
    cutsceneCamera: null,
    cutsceneLetterbox: false,
    enemyHud: {
      active: false,
      name: '',
      title: '',
      hp: 100,
      maxHp: 100,
    },
    toastMessage: null,
    journalOpen: false,
    chapterBanner: null,
    transitionFade: false,

    settings: loadSavedSettings(),
    hasSaveData: Boolean(existingSave),

    setPhase: (phase) => set({ phase }),

    startNewGame: () => {
      const fresh: SavedProgress = {
        currentChapter: 0,
        currentStage: 'intro_aerial',
        unlockedChapters: [0, 1],
        anantaPetals: 0,
        clues: [],
        memories: ['The Crown of Aranyapura awaits coronation, yet a distant flute calls.'],
        hasWoodenSword: false,
        hasEmberBlade: false,
        hasFlutePendant: false,
        hasSilverPebble: false,
        hasKeyOfSilence: false,
        hasChalice: false,
        completedStory: false,
        timestamp: Date.now(),
      };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(fresh));
      } catch {
        // ignore quota errors
      }
      set({
        phase: 'intro',
        currentChapter: 0,
        currentStage: 'intro_aerial',
        unlockedChapters: [0, 1],
        hp: 100,
        stamina: 100,
        hydration: 100,
        anantaPetals: 0,
        clues: [],
        memories: fresh.memories,
        hasWoodenSword: false,
        hasEmberBlade: false,
        hasFlutePendant: false,
        hasSilverPebble: false,
        hasKeyOfSilence: false,
        hasChalice: false,
        completedStory: false,
        chapterFlags: {},
        showCombatHud: false,
        showHydrationHud: false,
        enemyHud: { active: false, name: '', title: '', hp: 100, maxHp: 100 },
        hasSaveData: true,
        chapterBanner: {
          code: CHAPTERS[0].code,
          title: CHAPTERS[0].title,
          subtitle: CHAPTERS[0].subtitle,
        },
      });
      setTimeout(() => set({ chapterBanner: null }), 4200);
    },

    continueGame: () => {
      const saved = readSavedProgress();
      if (!saved) {
        get().startNewGame();
        return;
      }
      get().loadChapter(saved.currentChapter, saved.currentStage);
    },

    loadChapter: (chapterId, stageOverride) => {
      const meta = CHAPTERS.find((c) => c.id === chapterId) || CHAPTERS[1];
      const stage = stageOverride || meta.defaultStage;
      const unlocked = Array.from(new Set([...get().unlockedChapters, chapterId])).sort((a, b) => a - b);

      // Ensure chapter-appropriate baseline relics when jumping via Chapter Select
      const hasWoodenSword = chapterId >= 4 || get().hasWoodenSword;
      const hasEmberBlade = chapterId >= 5 || get().hasEmberBlade;
      const hasFlutePendant = chapterId >= 6 || get().hasFlutePendant;
      const hasSilverPebble = chapterId >= 8 || get().hasSilverPebble;
      const hasKeyOfSilence = chapterId >= 9 || get().hasKeyOfSilence;
      const petals = Math.max(
        get().anantaPetals,
        chapterId <= 2 ? 0 : chapterId <= 4 ? 1 : chapterId === 5 ? 1 : chapterId === 6 ? 2 : chapterId <= 8 ? 5 : 5
      );

      set({
        phase: chapterId === 0 ? 'intro' : 'playing',
        currentChapter: chapterId,
        currentStage: stage,
        unlockedChapters: unlocked,
        hp: 100,
        stamina: 100,
        hydration: 100,
        chapterFlags: {},
        interactPrompt: null,
        dialogueQueue: [],
        dialogueIndex: 0,
        onDialogueCompleteId: null,
        activePuzzle: null,
        cutsceneCamera: null,
        cutsceneLetterbox: false,
        showCombatHud: false,
        showHydrationHud: chapterId === 7,
        enemyHud: { active: false, name: '', title: '', hp: 100, maxHp: 100 },
        hasWoodenSword,
        hasEmberBlade,
        hasFlutePendant,
        hasSilverPebble,
        hasKeyOfSilence,
        anantaPetals: petals,
        chapterBanner: {
          code: meta.code,
          title: meta.title,
          subtitle: meta.subtitle,
        },
      });
      get().saveToStorage();
      setTimeout(() => set({ chapterBanner: null }), 4000);
    },

    setStage: (stage) => {
      set({ currentStage: stage, interactPrompt: null, chapterFlags: {} });
      get().saveToStorage();
    },

    setObjective: (main, sub = '') => set({ objectiveText: main, subObjectiveText: sub }),

    setInteractPrompt: (prompt) => set({ interactPrompt: prompt }),

    startDialogue: (lines, onCompleteId, letterbox = true, cam = null) => {
      if (!lines || lines.length === 0) return;
      set({
        phase: 'cutscene',
        dialogueQueue: lines,
        dialogueIndex: 0,
        onDialogueCompleteId: onCompleteId || null,
        cutsceneLetterbox: letterbox,
        cutsceneCamera: cam,
        interactPrompt: null,
      });
    },

    advanceDialogue: () => {
      const { dialogueIndex, dialogueQueue } = get();
      if (dialogueIndex + 1 < dialogueQueue.length) {
        set({ dialogueIndex: dialogueIndex + 1 });
      } else {
        set({
          dialogueQueue: [],
          dialogueIndex: 0,
          cutsceneLetterbox: false,
          cutsceneCamera: null,
          phase: get().currentChapter === 0 ? 'intro' : 'playing',
        });
      }
    },

    skipDialogue: () => {
      set({
        dialogueQueue: [],
        dialogueIndex: 0,
        cutsceneLetterbox: false,
        cutsceneCamera: null,
        phase: get().currentChapter === 0 ? 'intro' : 'playing',
      });
    },

    setCutsceneCamera: (cam) => set({ cutsceneCamera: cam }),

    openPuzzle: (puzzle) => set({ activePuzzle: puzzle, interactPrompt: null }),
    closePuzzle: () => set({ activePuzzle: null }),

    setFlag: (key, val = true) =>
      set((s) => ({ chapterFlags: { ...s.chapterFlags, [key]: val } })),

    clearFlags: () => set({ chapterFlags: {} }),

    addClue: (clue) =>
      set((s) => ({
        clues: s.clues.includes(clue) ? s.clues : [...s.clues, clue],
      })),

    addMemory: (memory) =>
      set((s) => ({
        memories: s.memories.includes(memory) ? s.memories : [...s.memories, memory],
      })),

    unlockPetal: (count) => {
      set((s) => ({ anantaPetals: Math.max(s.anantaPetals, count) }));
      get().saveToStorage();
    },

    grantRelic: (relic) => {
      const map: Record<string, Partial<GameStoreState>> = {
        woodenSword: { hasWoodenSword: true },
        emberBlade: { hasEmberBlade: true },
        flutePendant: { hasFlutePendant: true },
        silverPebble: { hasSilverPebble: true },
        keyOfSilence: { hasKeyOfSilence: true },
        chalice: { hasChalice: true },
      };
      set(map[relic] || {});
      get().saveToStorage();
    },

    damagePlayer: (amount) =>
      set((s) => ({
        hp: Math.max(0, s.hp - amount),
      })),

    healPlayer: (amount) =>
      set((s) => ({
        hp: Math.min(s.maxHp, s.hp + amount),
      })),

    setStamina: (val) => set({ stamina: Math.max(0, Math.min(100, val)) }),
    setHydration: (val) => set({ hydration: Math.max(0, Math.min(100, val)) }),

    setCombatHud: (show, enemy) =>
      set((s) => ({
        showCombatHud: show,
        enemyHud: enemy ? { ...s.enemyHud, ...enemy, active: show } : { ...s.enemyHud, active: show },
      })),

    setHydrationHud: (show) => set({ showHydrationHud: show }),

    setEnemyHud: (enemy) =>
      set((s) => ({ enemyHud: { ...s.enemyHud, ...enemy } })),

    showToast: (msg) => {
      set({ toastMessage: msg });
      setTimeout(() => {
        if (get().toastMessage === msg) {
          set({ toastMessage: null });
        }
      }, 3600);
    },

    setJournalOpen: (open) => set({ journalOpen: open }),

    updateSettings: (partial) => {
      const next = { ...get().settings, ...partial };
      set({ settings: next });
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
    },

    saveToStorage: () => {
      const s = get();
      const payload: SavedProgress = {
        currentChapter: s.currentChapter,
        currentStage: s.currentStage,
        unlockedChapters: s.unlockedChapters,
        anantaPetals: s.anantaPetals,
        clues: s.clues,
        memories: s.memories,
        hasWoodenSword: s.hasWoodenSword,
        hasEmberBlade: s.hasEmberBlade,
        hasFlutePendant: s.hasFlutePendant,
        hasSilverPebble: s.hasSilverPebble,
        hasKeyOfSilence: s.hasKeyOfSilence,
        hasChalice: s.hasChalice,
        completedStory: s.completedStory,
        timestamp: Date.now(),
      };
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
        set({ hasSaveData: true });
      } catch {
        // ignore
      }
    },

    triggerTransition: (cb) => {
      set({ transitionFade: true });
      setTimeout(() => {
        cb();
        setTimeout(() => set({ transitionFade: false }), 350);
      }, 450);
    },

    completeGame: () => {
      set({ completedStory: true, phase: 'ending', cutsceneLetterbox: false });
      get().saveToStorage();
    },
  };
});
