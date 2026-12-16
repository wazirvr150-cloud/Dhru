export interface DialogueLine {
  speaker: string;
  text: string;
  emotion?: 'calm' | 'sorrow' | 'resolve' | 'stern' | 'tender' | 'mystic';
  duration?: number;
}

export interface ChapterMeta {
  id: number; // 0 = Intro, 1..9 = Chapters 1..9
  code: string;
  title: string;
  subtitle: string;
  location: string;
  synopsis: string;
  musicTheme:
    | 'title'
    | 'flute'
    | 'palace'
    | 'library'
    | 'duel'
    | 'cavern'
    | 'lake'
    | 'mirror'
    | 'desert'
    | 'forest'
    | 'cliffs'
    | 'sanctuary'
    | 'ending';
  defaultStage: string;
  outfit: 'prince' | 'traveler' | 'awakened';
}

export interface CharacterBio {
  id: string;
  name: string;
  title: string;
  role: string;
  essence: string;
  description: string;
}

export interface AnantaPetal {
  index: number; // 1..5
  name: string;
  trial: string;
  location: string;
  inscription: string;
  meaning: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 0,
    code: 'Prologue',
    title: 'The Kingdom of Aranyapura',
    subtitle: 'Beyond Power and Crown',
    location: 'Aranyapura Palace & Citadel',
    synopsis:
      'To seek the treasure is to renounce the world—not to escape it, but to transcend it. Before coronation, Prince Dhruvendra hears a deeper music.',
    musicTheme: 'title',
    defaultStage: 'intro_aerial',
    outfit: 'prince',
  },
  {
    id: 1,
    code: 'Chapter 01',
    title: 'The Dream of the Flute',
    subtitle: 'A Summons Beyond the Stars',
    location: 'Royal Chamber & Dream Forest',
    synopsis:
      'Haunted for three nights by an unearthly bansuri melody, Dhruvendra speaks with Malini and enters a dream-forest of black stone and ash.',
    musicTheme: 'flute',
    defaultStage: 'chamber',
    outfit: 'prince',
  },
  {
    id: 2,
    code: 'Chapter 02',
    title: 'Echoes in the Palace Walls',
    subtitle: 'The First Petal of the Ananta Map',
    location: 'Grand Royal Library',
    synopsis:
      'At dawn, Dhruvendra slips past patrolling sentinels into the Grand Library, decodes the crimson-cord scroll, and hears the Raven Statue whisper.',
    musicTheme: 'library',
    defaultStage: 'library',
    outfit: 'prince',
  },
  {
    id: 3,
    code: 'Chapter 03',
    title: 'Farewell to Friendship',
    subtitle: 'Counsel on the Eastern Ramparts',
    location: 'Palace Archways & Eastern Ramparts',
    synopsis:
      'Beneath the eastern ramparts, sage Raj Aryan reveals the four hidden sanctuaries and warns that Veerath will stop at nothing to claim the prize.',
    musicTheme: 'palace',
    defaultStage: 'ramparts',
    outfit: 'prince',
  },
  {
    id: 4,
    code: 'Chapter 04',
    title: 'The Trial of Fire',
    subtitle: 'Shattered Steel & Molten Doubt',
    location: 'Training Yard & Cavern of Cinders',
    synopsis:
      'Veerath breaks both Dhruvendra’s wooden sword and their lifelong bond. Descending into volcanic caverns, Dhruvendra faces the Flame Warden to claim the Ember Blade.',
    musicTheme: 'duel',
    defaultStage: 'yard',
    outfit: 'traveler',
  },
  {
    id: 5,
    code: 'Chapter 05',
    title: "The Lover's Last Look",
    subtitle: 'Moonlight Over Still Waters',
    location: 'Moonlit Lake Pavilion',
    synopsis:
      'At the lotus-strewn lake pavilion, poet Agnika bestows her silver flute pendant and plays a final farewell melody beneath the glowing lanterns.',
    musicTheme: 'lake',
    defaultStage: 'lake',
    outfit: 'traveler',
  },
  {
    id: 6,
    code: 'Chapter 06',
    title: 'The Talking Mirror',
    subtitle: 'The Self Beyond All Masks',
    location: 'Ruined Temple of Mirrors',
    synopsis:
      'Guided by silent oracle Meera in the flooded sanctuary, Dhruvendra looks past royal titles and warrior masks to unite all five petals of the Ananta Map.',
    musicTheme: 'mirror',
    defaultStage: 'mirror',
    outfit: 'traveler',
  },
  {
    id: 7,
    code: 'Chapter 07',
    title: 'Hunger in the Silent Lands',
    subtitle: 'The Basin of Mercy',
    location: 'Desert of Shades',
    synopsis:
      'Exhausted and parched in the ash-gray dunes, Dhruvendra gives his remaining water to a dying child, unlocking the Basin of Mercy and receiving the Silver Pebble.',
    musicTheme: 'desert',
    defaultStage: 'desert',
    outfit: 'traveler',
  },
  {
    id: 8,
    code: 'Chapter 08',
    title: 'The Monk and the Sword',
    subtitle: 'Humility & The Skyfall Causeway',
    location: 'Forest of Whispers & Skyfall Cliffs',
    synopsis:
      'Among ancient banyans, the Monk asks Dhruvendra to lay down his Ember Blade. Armed only with the Key of Silence, he crosses the wind-lashed invisible bridge.',
    musicTheme: 'forest',
    defaultStage: 'forest',
    outfit: 'awakened',
  },
  {
    id: 9,
    code: 'Chapter 09',
    title: 'The Edge of the Map',
    subtitle: 'The Treasure Without Name',
    location: 'Inner Sanctuary & Aranyapura Throne Hall',
    synopsis:
      'Before the weightless Golden Chalice, Dhruvendra beholds his entire journey and returns to transform Aranyapura before stepping freely into the dawn.',
    musicTheme: 'sanctuary',
    defaultStage: 'sanctuary',
    outfit: 'awakened',
  },
];

export const ANANTA_PETALS: AnantaPetal[] = [
  {
    index: 1,
    name: 'Lotus of Ash',
    trial: 'Trial of Fire',
    location: 'Grand Royal Library & Cavern of Cinders',
    inscription: "When full moon's silver kiss graces the Lotus of Ash, the path will open.",
    meaning: 'Courage burns away doubt.',
  },
  {
    index: 2,
    name: 'Moonlit Lotus',
    trial: 'Trial of Sorrow',
    location: 'Moonlit Lake Pavilion',
    inscription: 'Where love and sacrifice meet under moon and stillness, the path is whole.',
    meaning: 'Sorrow kindles compassion.',
  },
  {
    index: 3,
    name: 'Star Mirror',
    trial: 'Trial of Reflection',
    location: 'Ruined Temple of Mirrors',
    inscription: 'Only when the self is whole will the final petal bloom.',
    meaning: 'Reflection reveals the self.',
  },
  {
    index: 4,
    name: 'Basin of Mercy',
    trial: 'Trial of Silence',
    location: 'Desert of Shades',
    inscription: 'A token of mercy guides the seeker through the darkest silence.',
    meaning: 'Silence grants clarity.',
  },
  {
    index: 5,
    name: 'Lotus Bud Key',
    trial: 'Trial of Humility',
    location: 'Forest of Whispers & Skyfall Cliffs',
    inscription: 'Silence is not absence of sound, but presence of clarity.',
    meaning: 'Humility crowns wisdom.',
  },
];

export const CHARACTER_BIOS: CharacterBio[] = [
  {
    id: 'dhruvendra',
    name: 'Dhruvendra',
    title: 'The Treasure Seeker',
    role: 'Protagonist',
    essence: 'From prince to pilgrim. A soul awakened by sacrifice and trial.',
    description:
      'Once heir to the golden throne of Aranyapura, Dhruvendra walks away from power to seek a truth hidden in dream and flame. His strength lies not in his sword, but in his growing clarity of heart.',
  },
  {
    id: 'raj_aryan',
    name: 'Raj Aryan',
    title: 'The Guide',
    role: 'Mentor / Spiritual Teacher',
    essence: 'Wisdom cloaked in humility.',
    description:
      'A former royal philosopher turned wanderer wearing patched robes and a peacock feather. Raj Aryan leads Dhruvendra through five spiritual trials—not by instructing, but by provoking self-realization.',
  },
  {
    id: 'agnika',
    name: 'Agnika',
    title: 'The Flame of the Heart',
    role: 'Beloved / Emotional Anchor',
    essence: 'Love without possession.',
    description:
      'A gifted poet and Dhruvendra’s beloved. Though her heart aches for him at the Moonlit Lake, she empowers his quest, offering memory, a reed flute’s melody, and unconditional grace.',
  },
  {
    id: 'veerath',
    name: 'Veerath',
    title: 'The Rival',
    role: 'Antagonist / Shadow Self',
    essence: 'Power without purpose.',
    description:
      'Dhruvendra’s childhood friend turned adversary, clad in black serpent-etched armor. He represents what Dhruvendra might have become—ambitious, logical, and driven by conquest.',
  },
  {
    id: 'meera',
    name: 'Meera',
    title: 'The Silent Oracle',
    role: 'Seer / Inner Voice',
    essence: 'Innocent truth.',
    description:
      'Mute but mystical, Meera communicates through indigo scrolls, gestures, and luminous circles drawn in air. Her presence helps Dhruvendra face his ego and deepest fears.',
  },
  {
    id: 'flame_warden',
    name: 'The Flame Warden',
    title: 'Guardian of the Ember Blade',
    role: 'Trial Guardian',
    essence: 'The mirror of inner doubt.',
    description:
      'Manifested from molten basalt and horned smoldering armor in the Cavern of Cinders, the Flame Warden tests whether a seeker is consumed by fear or purified by surrender.',
  },
  {
    id: 'monk',
    name: 'The Forest Monk',
    title: 'Keeper of the Key of Silence',
    role: 'Master of Humility',
    essence: 'Wisdom over steel.',
    description:
      'Kneeling beneath ancient banyans in the Forest of Whispers, the Monk demands that the seeker relinquish the Ember Blade before receiving the Key of Silence.',
  },
  {
    id: 'shadow_voice',
    name: 'The Shadow Voice',
    title: 'Whisper of Ego',
    role: 'Illusory Temptation',
    essence: 'To defeat it is to face the self.',
    description:
      'A non-physical presence taking familiar echoes at Dhruvendra’s weakest moments, challenging whether his renunciation is genuine.',
  },
];

export const STORY_DIALOGUES: Record<string, DialogueLine[]> = {
  intro_narration: [
    {
      speaker: 'Narrator',
      text: '“To seek the treasure is to renounce the world—not to escape it, but to transcend it.”',
      emotion: 'mystic',
      duration: 5.2,
    },
    {
      speaker: 'Narrator',
      text: 'In an age of kingdoms and crowns, where valor is measured by conquest and legacy is weighed in gold, one prince dares to ask: What lies beyond power?',
      emotion: 'calm',
      duration: 5.5,
    },
    {
      speaker: 'Narrator',
      text: 'This is the story of Dhruvendra, heir to the golden throne of Aranyapura, who chooses the flute’s haunting call over the fanfare of coronation.',
      emotion: 'resolve',
      duration: 5.5,
    },
  ],
  ch1_malini: [
    {
      speaker: 'Malini',
      text: 'Your Highness… I thought I heard you call.',
      emotion: 'calm',
    },
    {
      speaker: 'Dhruvendra',
      text: 'No. Just… a dream.',
      emotion: 'sorrow',
    },
    {
      speaker: 'Malini',
      text: 'The coronation is tomorrow. The people await their king.',
      emotion: 'calm',
    },
    {
      speaker: 'Dhruvendra',
      text: 'Tell me something, Malini. Do you ever feel… as if everything you were taught to want is not what your soul wants?',
      emotion: 'sorrow',
    },
    {
      speaker: 'Malini',
      text: 'I… I am just a servant, my lord.',
      emotion: 'calm',
    },
    {
      speaker: 'Dhruvendra',
      text: 'Then you’re free. Freer than I am. Tell the council I will see them at sunrise. But not before.',
      emotion: 'resolve',
    },
  ],
  ch1_dream_orb: [
    {
      speaker: 'Shadow Voice',
      text: '“To find the treasure, you must lose all that holds you.”',
      emotion: 'mystic',
    },
    {
      speaker: 'Dhruvendra',
      text: 'Gold. Jewels. Power. It suddenly feels… empty. Maybe the dream is not a warning. Maybe it’s a summons.',
      emotion: 'resolve',
    },
    {
      speaker: 'Dhruvendra',
      text: 'If it is a path, I will walk it. Even if I walk it alone.',
      emotion: 'resolve',
    },
  ],
  ch2_guard_mutter: [
    {
      speaker: 'Palace Guard',
      text: '“All clear. Must be some rat dragged in old scrolls. Nothing for a prince to trouble himself with.”',
      emotion: 'calm',
    },
  ],
  ch2_raven_whisper: [
    {
      speaker: 'Raven Statue',
      text: '“Truth does not hide in silence, but in the echoes of choice.”',
      emotion: 'mystic',
    },
    {
      speaker: 'Dhruvendra',
      text: '“When full moon’s silver kiss graces the Lotus of Ash, the path will open.” My abdication note is sealed. It is no longer enough to glimpse the map—I must follow it.',
      emotion: 'resolve',
    },
  ],
  ch3_raj_aryan: [
    {
      speaker: 'Dhruvendra',
      text: 'Raj Aryan! You—how did you—?',
      emotion: 'calm',
    },
    {
      speaker: 'Raj Aryan',
      text: 'Did you think secrets of this palace never reached my ears? The flute’s call is loud for those who listen. Come.',
      emotion: 'mystic',
    },
    {
      speaker: 'Dhruvendra',
      text: 'I found a fragment—an ink-worn petal circle, and words about the Lotus of Ash. Veerath will not rest.',
      emotion: 'resolve',
    },
    {
      speaker: 'Raj Aryan',
      text: 'Then you must move faster. Seek the other pieces: in the Cavern of Cinders, the Moonlit Lake, the ruined temple, and the silent lands.',
      emotion: 'mystic',
    },
    {
      speaker: 'Raj Aryan',
      text: 'Only when all five align under the full moon will the path reveal itself. Tomorrow night, at the Cavern of Cinders—when the embers glow, so will the next clue.',
      emotion: 'calm',
    },
    {
      speaker: 'Raj Aryan',
      text: 'Go now. And remember: every echo you chase in these walls must guide you back to yourself.',
      emotion: 'mystic',
    },
  ],
  ch4_veerath_intro: [
    {
      speaker: 'Veerath',
      text: 'Dhruvendra! To what do I owe the honor? Come to watch me humiliate these recruits?',
      emotion: 'stern',
    },
    {
      speaker: 'Dhruvendra',
      text: 'I needed fresh air—and a moment away from the council chambers. You train as if preparing for war…',
      emotion: 'calm',
    },
    {
      speaker: 'Veerath',
      text: 'And isn’t that what we do? The world is not kind to the soft-hearted. Come. Let us spar, as always.',
      emotion: 'stern',
    },
  ],
  ch4_veerath_break: [
    {
      speaker: 'Veerath',
      text: 'Word is—your heart is elsewhere now. You chase dreams instead of duty. You renounce your bloodline. What are you then?',
      emotion: 'stern',
    },
    {
      speaker: 'Dhruvendra',
      text: 'Better a dream than a crown I do not want. I am myself.',
      emotion: 'resolve',
    },
    {
      speaker: 'Veerath',
      text: 'So be it. If you turn your back on duty, you are no friend of mine. Don’t stand between me and my destiny.',
      emotion: 'stern',
    },
    {
      speaker: 'Raj Aryan',
      text: 'Every path demands a sacrifice. Better to walk alone than stumble together into darkness.',
      emotion: 'sorrow',
    },
    {
      speaker: 'Dhruvendra',
      text: 'May your path be true, Veerath.',
      emotion: 'sorrow',
    },
  ],
  ch4_flame_warden_intro: [
    {
      speaker: 'Raj Aryan',
      text: 'There it is—the Ember Blade. It burns away illusions. But first, you must prove your resolve.',
      emotion: 'mystic',
    },
    {
      speaker: 'Flame Warden',
      text: 'Who dares seek the Ember Blade? You come to a furnace and speak of truth? Prove you are not consumed by your own fire!',
      emotion: 'stern',
    },
  ],
  ch4_flame_warden_victory: [
    {
      speaker: 'Dhruvendra',
      text: 'I will not be burned by my own doubt. I face my fear.',
      emotion: 'resolve',
    },
    {
      speaker: 'Flame Warden',
      text: '…Then prove it.',
      emotion: 'calm',
    },
    {
      speaker: 'Raj Aryan',
      text: 'You have passed the trial of fire. Doubt melted away, leaving only purpose. The next fragment awaits at the Moonlit Lake.',
      emotion: 'mystic',
    },
  ],
  ch5_agnika: [
    {
      speaker: 'Agnika',
      text: 'You came.',
      emotion: 'tender',
    },
    {
      speaker: 'Dhruvendra',
      text: 'I carry a part of the Ananta Map, and tonight I must press onward. This fragment guides me, but it tears my heart to leave you.',
      emotion: 'sorrow',
    },
    {
      speaker: 'Agnika',
      text: 'The Moonlit Lotus blooms only under the full moon’s kiss. You have already faced fire—now you must face sorrow.',
      emotion: 'tender',
    },
    {
      speaker: 'Agnika',
      text: 'Promise me one thing—when this quest ends, if you still find a heart within you, return to me.',
      emotion: 'tender',
    },
    {
      speaker: 'Dhruvendra',
      text: 'I promise—if I return with what I seek, I will return to you.',
      emotion: 'resolve',
    },
    {
      speaker: 'Agnika',
      text: 'This flute pendant was mine. Now it is yours. Let its song guide you when my voice cannot. Go now, before daylight finds us here.',
      emotion: 'tender',
    },
    {
      speaker: 'Dhruvendra',
      text: 'Farewell, my Flame of the heart.',
      emotion: 'sorrow',
    },
    {
      speaker: 'Agnika',
      text: 'Farewell, my seeker of truth.',
      emotion: 'tender',
    },
  ],
  ch5_lotus_petal: [
    {
      speaker: 'Dhruvendra',
      text: '“Where love and sacrifice meet under moon and stillness, the path is whole.” Your melody will guide me.',
      emotion: 'tender',
    },
  ],
  ch6_meera_intro: [
    {
      speaker: 'Raj Aryan',
      text: 'Within these halls, truth is spoken by the mirror—but only to those who look without pretension.',
      emotion: 'mystic',
    },
    {
      speaker: 'Dhruvendra',
      text: 'And if I see what I fear?',
      emotion: 'sorrow',
    },
    {
      speaker: 'Raj Aryan',
      text: 'Then you face it—and become more than what you were. Look at Meera’s scroll: “When you face the self that hides behind masks, the path will reveal its mirror.”',
      emotion: 'mystic',
    },
  ],
  ch6_mirror_complete: [
    {
      speaker: 'Dhruvendra',
      text: 'I am neither prince nor warrior alone. I am the seeker—free of titles and ties.',
      emotion: 'resolve',
    },
    {
      speaker: 'Raj Aryan',
      text: 'You carry the whole Ananta Map now. When the full moon crowns the Lotus of Ash, the path will open. Not the treasure you expect—but the one you need.',
      emotion: 'mystic',
    },
  ],
  ch7_desert_child: [
    {
      speaker: 'Raj Aryan',
      text: 'Here, the desert tests not your strength, but your compassion and will. Endurance is a gift of the mind, not the body.',
      emotion: 'mystic',
    },
    {
      speaker: 'Child',
      text: 'Water… please…',
      emotion: 'sorrow',
    },
    {
      speaker: 'Dhruvendra',
      text: 'Drink, child. May you find your own path beyond these sands.',
      emotion: 'tender',
    },
    {
      speaker: 'Raj Aryan',
      text: 'Compassion bears its reward. The Basin of Mercy opens. A token of mercy—this silver pebble—will guide you through the darkest silence.',
      emotion: 'mystic',
    },
  ],
  ch8_monk: [
    {
      speaker: 'Raj Aryan',
      text: 'Here you will meet the monk who guards the Key of Silence. He tests not your strength or kindness, but your heart’s humility.',
      emotion: 'mystic',
    },
    {
      speaker: 'Monk',
      text: 'Seeker, you bear the map of five petals and the Ember Blade’s flame. To claim the Key of Silence, you must lay down your sword.',
      emotion: 'calm',
    },
    {
      speaker: 'Dhruvendra',
      text: 'I trust that true power lies not in steel, but in the choices we make.',
      emotion: 'resolve',
    },
    {
      speaker: 'Monk',
      text: 'You understand. Receive the Key of Silence. Silence is not absence of sound, but presence of clarity. Your blade returns, tempered by humility.',
      emotion: 'mystic',
    },
  ],
  ch8_cliffs: [
    {
      speaker: 'Dhruvendra',
      text: '“In silence, find strength. In stillness, find clarity.” I am not merely flesh. I am purpose made manifest.',
      emotion: 'resolve',
    },
    {
      speaker: 'Raj Aryan',
      text: 'Beyond this five-petal door lies the heart of stillness. There you will meet the truth you seek.',
      emotion: 'mystic',
    },
  ],
  ch9_chalice: [
    {
      speaker: 'Flute Echo',
      text: '“The treasure without a name is the self set free.”',
      emotion: 'mystic',
    },
    {
      speaker: 'Dhruvendra',
      text: 'I sought a prize beyond imagining… only to find that the journey itself was the gift.',
      emotion: 'resolve',
    },
    {
      speaker: 'Raj Aryan',
      text: 'You have found the treasure of stillness: the soul freed from its chains. Return now—you no longer serve the crown. You serve wisdom.',
      emotion: 'mystic',
    },
  ],
  ch9_throne_hall: [
    {
      speaker: 'Chief Minister',
      text: 'My lord, we feared you lost. Why return without claim to the throne?',
      emotion: 'stern',
    },
    {
      speaker: 'Dhruvendra',
      text: 'I have walked five paths—through flame, sorrow, reflection, silence, and humility—and found no gem more precious than the stillness of the soul.',
      emotion: 'resolve',
    },
    {
      speaker: 'Dhruvendra',
      text: 'Let these five petals remind us: Courage burns away doubt; sorrow kindles compassion; reflection reveals self; silence grants clarity; humility crowns wisdom.',
      emotion: 'resolve',
    },
    {
      speaker: 'Dhruvendra',
      text: 'Rule not with iron or gold, but with the stillness that hears the voiceless, feels the broken, and guides the lost. For those who seek.',
      emotion: 'calm',
    },
  ],
};

export const AUTHOR_CREDITS = {
  author: 'Varun WR',
  bio: 'Varun WR is a storyteller and seeker who blends myth, mysticism, and meaning into fiction. With a deep reverence for ancient wisdom and a passion for narrative, he crafts tales that inspire reflection, transformation, and inner awakening. When he’s not writing, Varun explores the intersections of art, AI, and inner truth—always guided by silence, sincerity, and the sound of a distant flute.',
  dedication:
    'To the ancient texts and timeless traditions of the east that inspired this story’s soul. To readers, mentors, and every seeker who’s ever walked away from comfort to answer a deeper call.',
};
