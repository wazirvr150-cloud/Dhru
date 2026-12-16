import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PlayerAnimState, playerRuntime } from '../input/inputState';
import { useGameStore } from '../../store/gameStore';
import { GltfModelSlot } from './GltfModelSlot';

export type CharacterId =
  | 'dhruvendra'
  | 'raj_aryan'
  | 'agnika'
  | 'veerath'
  | 'meera'
  | 'malini'
  | 'flame_warden'
  | 'monk'
  | 'child'
  | 'guard';

export type AnimState = PlayerAnimState;

interface CharacterRigProps {
  characterId: CharacterId;
  outfit?: 'prince' | 'traveler' | 'awakened';
  animState?: AnimState;
  weapon?: 'none' | 'wooden_sword' | 'ember_blade' | 'spear' | 'staff' | 'flute';
  hasFlutePendant?: boolean;
  emotion?: 'calm' | 'sorrow' | 'resolve' | 'stern' | 'tender' | 'mystic';
  lookAtTarget?: [number, number, number];
  autoLookAtPlayer?: boolean;
  scale?: number;
}

interface Palette {
  skin: string;
  skinShadow: string;
  primaryCloth: string;
  secondaryCloth: string;
  accentMetal: string;
  leather: string;
  hair: string;
  iris: string;
  cloak: string;
  roughness: number;
  metalness: number;
}

const SPEAKER_NAME_MAP: Record<CharacterId, string[]> = {
  dhruvendra: ['dhruvendra'],
  raj_aryan: ['raj aryan'],
  agnika: ['agnika'],
  veerath: ['veerath'],
  meera: ['meera'],
  malini: ['malini'],
  flame_warden: ['flame warden', 'the flame warden'],
  monk: ['the monk', 'monk'],
  child: ['child', 'desert child'],
  guard: ['guard'],
};

function getPalette(id: CharacterId, outfit: 'prince' | 'traveler' | 'awakened'): Palette {
  switch (id) {
    case 'dhruvendra':
      if (outfit === 'prince') {
        return {
          skin: '#c98e67',
          skinShadow: '#a66d4a',
          primaryCloth: '#efe4cd',
          secondaryCloth: '#8e2127',
          accentMetal: '#e0b44c',
          leather: '#4d311f',
          hair: '#17151b',
          iris: '#3b2416',
          cloak: '#6b1820',
          roughness: 0.42,
          metalness: 0.12,
        };
      }
      if (outfit === 'traveler') {
        return {
          skin: '#c48962',
          skinShadow: '#9e6744',
          primaryCloth: '#26344a',
          secondaryCloth: '#5a422d',
          accentMetal: '#c8a656',
          leather: '#3c2819',
          hair: '#17151b',
          iris: '#3b2416',
          cloak: '#1b2230',
          roughness: 0.72,
          metalness: 0.08,
        };
      }
      return {
        skin: '#c68c65',
        skinShadow: '#a36a46',
        primaryCloth: '#e6d8be',
        secondaryCloth: '#d47c2a',
        accentMetal: '#f3d078',
        leather: '#5c3c24',
        hair: '#17151b',
        iris: '#462b19',
        cloak: '#c67123',
        roughness: 0.55,
        metalness: 0.14,
      };
    case 'raj_aryan':
      return {
        skin: '#b8825e',
        skinShadow: '#915f40',
        primaryCloth: '#7b5839',
        secondaryCloth: '#594230',
        accentMetal: '#48a898',
        leather: '#47301e',
        hair: '#e6e4de',
        iris: '#4b5563',
        cloak: '#62472f',
        roughness: 0.85,
        metalness: 0.05,
      };
    case 'agnika':
      return {
        skin: '#d49e7c',
        skinShadow: '#b07a5a',
        primaryCloth: '#8ab7db',
        secondaryCloth: '#d8e9f7',
        accentMetal: '#d9e4f0',
        leather: '#5d473d',
        hair: '#1b1822',
        iris: '#2c4c70',
        cloak: '#6f9ec7',
        roughness: 0.34,
        metalness: 0.14,
      };
    case 'veerath':
      return {
        skin: '#b97e5a',
        skinShadow: '#8f5939',
        primaryCloth: '#1e2028',
        secondaryCloth: '#751c22',
        accentMetal: '#768496',
        leather: '#281e1b',
        hair: '#141418',
        iris: '#471a14',
        cloak: '#15171e',
        roughness: 0.28,
        metalness: 0.78,
      };
    case 'meera':
      return {
        skin: '#cf9b79',
        skinShadow: '#a87454',
        primaryCloth: '#2b3058',
        secondaryCloth: '#c5d2f2',
        accentMetal: '#b5c8ff',
        leather: '#312b45',
        hair: '#181820',
        iris: '#3d589c',
        cloak: '#23284d',
        roughness: 0.45,
        metalness: 0.18,
      };
    case 'malini':
      return {
        skin: '#c88e68',
        skinShadow: '#a36b48',
        primaryCloth: '#d6a456',
        secondaryCloth: '#efe2c8',
        accentMetal: '#d6ae55',
        leather: '#5c412c',
        hair: '#1a171c',
        iris: '#3a2216',
        cloak: '#b38137',
        roughness: 0.64,
        metalness: 0.08,
      };
    case 'flame_warden':
      return {
        skin: '#3d1c14',
        skinShadow: '#1e0b08',
        primaryCloth: '#241a1c',
        secondaryCloth: '#ff5d1a',
        accentMetal: '#ff8e2b',
        leather: '#241512',
        hair: '#ff4500',
        iris: '#ffae33',
        cloak: '#2e110c',
        roughness: 0.34,
        metalness: 0.72,
      };
    case 'monk':
      return {
        skin: '#be8966',
        skinShadow: '#986747',
        primaryCloth: '#6c7078',
        secondaryCloth: '#4f535b',
        accentMetal: '#d4dbe6',
        leather: '#4c3a2b',
        hair: '#be8966',
        iris: '#2f2924',
        cloak: '#5b5f68',
        roughness: 0.85,
        metalness: 0.05,
      };
    case 'child':
      return {
        skin: '#c48d68',
        skinShadow: '#9c6846',
        primaryCloth: '#9c9388',
        secondaryCloth: '#7a7268',
        accentMetal: '#b8b0a4',
        leather: '#5c4836',
        hair: '#221c18',
        iris: '#2a1c14',
        cloak: '#857d73',
        roughness: 0.9,
        metalness: 0.02,
      };
    case 'guard':
      return {
        skin: '#b77f5b',
        skinShadow: '#8e5a3b',
        primaryCloth: '#6b2226',
        secondaryCloth: '#9c783c',
        accentMetal: '#c8a24b',
        leather: '#3b2416',
        hair: '#18161a',
        iris: '#2b1d14',
        cloak: '#4e191c',
        roughness: 0.35,
        metalness: 0.68,
      };
  }
}

interface CharacterGeos {
  torsoStandard: THREE.LatheGeometry;
  torsoMuscular: THREE.LatheGeometry;
  upperArm: THREE.LatheGeometry;
  forearm: THREE.LatheGeometry;
  thigh: THREE.LatheGeometry;
  shin: THREE.LatheGeometry;
  robeSkirt: THREE.LatheGeometry;
  tunicSkirt: THREE.LatheGeometry;
  capeCenter: THREE.BufferGeometry;
  capeSide: THREE.BufferGeometry;
  boot: THREE.BufferGeometry;
}

let cachedGeos: CharacterGeos | null = null;

/**
 * Adds low-amplitude radial folds to shared lathed cloth meshes.
 * Geometry is deformed once during cache creation, never per frame.
 */
function addRadialClothPleats(
  geometry: THREE.LatheGeometry,
  foldCount: number,
  amplitude: number,
  topY: number,
  hemY: number
): void {
  const positions = geometry.attributes.position as THREE.BufferAttribute;
  const verticalRange = Math.max(0.001, topY - hemY);

  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const z = positions.getZ(index);
    const radius = Math.hypot(x, z);
    if (radius < 0.0001) continue;

    const angle = Math.atan2(z, x);
    const depth = THREE.MathUtils.clamp((topY - y) / verticalRange, 0, 1);
    const foldEnvelope = THREE.MathUtils.smoothstep(depth, 0.06, 0.48);
    const fold = Math.cos(angle * foldCount);
    const adjustedRadius = radius * (1 + fold * amplitude * foldEnvelope);
    const scale = adjustedRadius / radius;

    positions.setXYZ(index, x * scale, y, z * scale);
  }

  positions.needsUpdate = true;
  geometry.computeVertexNormals();
}

function getCharacterGeos(): CharacterGeos {
  if (cachedGeos) return cachedGeos;

  // Sculpted athletic torso (waist to broad chest to collar)
  const torsoStandard = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.15, 0.0),
      new THREE.Vector2(0.16, 0.08),
      new THREE.Vector2(0.19, 0.22),
      new THREE.Vector2(0.225, 0.36),
      new THREE.Vector2(0.21, 0.44),
      new THREE.Vector2(0.09, 0.49),
    ],
    32
  );

  // Muscular hero/warrior torso (Veerath / Flame Warden)
  const torsoMuscular = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.16, 0.0),
      new THREE.Vector2(0.175, 0.1),
      new THREE.Vector2(0.22, 0.24),
      new THREE.Vector2(0.265, 0.38),
      new THREE.Vector2(0.245, 0.45),
      new THREE.Vector2(0.105, 0.50),
    ],
    32
  );

  const upperArm = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.046, -0.27),
      new THREE.Vector2(0.052, -0.15),
      new THREE.Vector2(0.064, -0.05),
      new THREE.Vector2(0.055, 0.02),
    ],
    20
  );

  const forearm = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.032, -0.24),
      new THREE.Vector2(0.042, -0.12),
      new THREE.Vector2(0.048, -0.02),
      new THREE.Vector2(0.042, 0.01),
    ],
    20
  );

  const thigh = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.056, -0.40),
      new THREE.Vector2(0.072, -0.22),
      new THREE.Vector2(0.084, -0.06),
      new THREE.Vector2(0.072, 0.02),
    ],
    20
  );

  const shin = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.038, -0.40),
      new THREE.Vector2(0.048, -0.24),
      new THREE.Vector2(0.058, -0.10),
      new THREE.Vector2(0.052, 0.01),
    ],
    20
  );

  // Pleated full-length robe / saree skirt
  const robeSkirt = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.32, -0.86),
      new THREE.Vector2(0.29, -0.62),
      new THREE.Vector2(0.25, -0.35),
      new THREE.Vector2(0.21, -0.12),
      new THREE.Vector2(0.18, 0.02),
    ],
    64
  );
  addRadialClothPleats(robeSkirt, 16, 0.032, 0.02, -0.86);

  // Shorter royal/warrior dhoti/achkan skirt flare
  const tunicSkirt = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.24, -0.34),
      new THREE.Vector2(0.22, -0.18),
      new THREE.Vector2(0.19, 0.02),
    ],
    64
  );
  addRadialClothPleats(tunicSkirt, 12, 0.038, 0.02, -0.34);

  // Tapered flowing cape panels (wider at hem)
  const capeCenter = new THREE.PlaneGeometry(0.42, 0.92, 4, 8);
  const posAttr = capeCenter.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const t = (0.46 - y) / 0.92; // 0 top, 1 hem
    posAttr.setX(i, x * (0.65 + t * 0.55));
    posAttr.setZ(i, -Math.sin(t * Math.PI) * 0.05 - Math.abs(x) * 0.14);
  }
  capeCenter.translate(0, -0.46, 0);
  capeCenter.computeVertexNormals();

  const capeSide = new THREE.PlaneGeometry(0.18, 0.84, 2, 6);
  const sideAttr = capeSide.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sideAttr.count; i++) {
    const x = sideAttr.getX(i);
    const y = sideAttr.getY(i);
    const t = (0.42 - y) / 0.84;
    sideAttr.setX(i, x * (0.7 + t * 0.6));
  }
  capeSide.translate(0, -0.42, 0);
  capeSide.computeVertexNormals();

  const boot = new THREE.BoxGeometry(0.095, 0.075, 0.21);
  boot.translate(0, -0.02, 0.045);

  cachedGeos = {
    torsoStandard,
    torsoMuscular,
    upperArm,
    forearm,
    thigh,
    shin,
    robeSkirt,
    tunicSkirt,
    capeCenter,
    capeSide,
    boot,
  };
  return cachedGeos;
}

const HandSculpt: React.FC<{ skin: string; gripping?: boolean; armored?: boolean; armorColor?: string }> = ({
  skin,
  gripping = false,
  armored = false,
  armorColor = '#666',
}) => {
  const fingerCurl = gripping ? 1.15 : 0.28;
  const matColor = armored ? armorColor : skin;
  const matRough = armored ? 0.3 : 0.58;
  const matMetal = armored ? 0.78 : 0.02;

  return (
    <group position={[0, -0.245, 0]}>
      {/* Palm */}
      <mesh castShadow position={[0, -0.028, 0.004]}>
        <boxGeometry args={[0.042, 0.056, 0.028]} />
        <meshStandardMaterial color={matColor} roughness={matRough} metalness={matMetal} />
      </mesh>
      {/* Thumb */}
      <mesh
        castShadow
        position={[0.022, -0.022, 0.02]}
        rotation={[fingerCurl * 0.55, 0, -0.35]}
      >
        <capsuleGeometry args={[0.008, 0.026, 4, 6]} />
        <meshStandardMaterial color={matColor} roughness={matRough} metalness={matMetal} />
      </mesh>
      {/* Articulated 4-finger cluster */}
      {[-0.014, -0.005, 0.005, 0.014].map((xOff, i) => (
        <mesh
          key={i}
          castShadow
          position={[xOff, -0.062, gripping ? 0.018 : 0.004]}
          rotation={[fingerCurl, 0, 0]}
        >
          <capsuleGeometry args={[0.0068, i === 3 ? 0.024 : 0.032, 4, 6]} />
          <meshStandardMaterial color={matColor} roughness={matRough} metalness={matMetal} />
        </mesh>
      ))}
    </group>
  );
};

export const CharacterRig: React.FC<CharacterRigProps> = ({
  characterId,
  outfit = 'prince',
  animState = 'idle',
  weapon = 'none',
  hasFlutePendant = false,
  emotion = 'calm',
  lookAtTarget,
  autoLookAtPlayer = true,
  scale = 1,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const leftFootRef = useRef<THREE.Group>(null);
  const rightFootRef = useRef<THREE.Group>(null);
  const cloakCenterRef = useRef<THREE.Mesh>(null);
  const cloakLeftRef = useRef<THREE.Mesh>(null);
  const cloakRightRef = useRef<THREE.Mesh>(null);
  const leftBrowRef = useRef<THREE.Mesh>(null);
  const rightBrowRef = useRef<THREE.Mesh>(null);
  const leftLidRef = useRef<THREE.Mesh>(null);
  const rightLidRef = useRef<THREE.Mesh>(null);
  const jawRef = useRef<THREE.Group>(null);
  const trailRef = useRef<THREE.Mesh>(null);

  const blinkTimerRef = useRef(2 + Math.random() * 3);
  const blinkDurationRef = useRef(0);
  const worldPosVec = useMemo(() => new THREE.Vector3(), []);
  const worldQuat = useMemo(() => new THREE.Quaternion(), []);
  const localLookVec = useMemo(() => new THREE.Vector3(), []);

  const palette = useMemo(() => getPalette(characterId, outfit), [characterId, outfit]);
  const geos = useMemo(() => getCharacterGeos(), []);

  const isArmored = characterId === 'veerath' || characterId === 'flame_warden' || characterId === 'guard';
  const isMuscular = characterId === 'veerath' || characterId === 'flame_warden';
  const isFemale = characterId === 'agnika' || characterId === 'meera' || characterId === 'malini';
  const isRobe = characterId === 'raj_aryan' || characterId === 'agnika' || characterId === 'meera' || characterId === 'monk';
  const isChild = characterId === 'child';
  const isFlameWarden = characterId === 'flame_warden';
  const isElder = characterId === 'raj_aryan';

  const finalScale = scale * (isChild ? 0.62 : isFlameWarden ? 1.25 : 1.0);
  const slotKey = characterId === 'dhruvendra' ? `dhruvendra_${outfit}` : characterId;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (
      !pelvisRef.current ||
      !torsoRef.current ||
      !headRef.current ||
      !leftArmRef.current ||
      !rightArmRef.current ||
      !leftForearmRef.current ||
      !rightForearmRef.current ||
      !leftLegRef.current ||
      !rightLegRef.current
    ) {
      return;
    }

    // Read active dialogue speaker once per frame without subscribing to React renders
    const storeState = useGameStore.getState();
    const activeLine = storeState.dialogueQueue[storeState.dialogueIndex];
    const isSpeakingNow = Boolean(
      activeLine &&
        SPEAKER_NAME_MAP[characterId]?.some((n) => activeLine.speaker.toLowerCase().includes(n))
    );
    const activeEmotion = isSpeakingNow && activeLine?.emotion ? activeLine.emotion : emotion;

    // Target joint poses
    let pelvisY = 0.92;
    let pelvisRoll = 0;
    let torsoPitch = isElder ? 0.08 : 0;
    let torsoYaw = 0;
    let torsoRoll = 0;
    let headPitch = 0;
    let headYaw = 0;
    let lArmX = 0.06;
    let lArmZ = isFemale ? 0.11 : 0.15;
    let rArmX = 0.06;
    let rArmZ = isFemale ? -0.11 : -0.15;
    let lForeX = -0.22;
    let rForeX = -0.22;
    let lLegX = 0;
    let rLegX = 0;
    let lKneeX = 0.05;
    let rKneeX = 0.05;
    let lFootX = 0;
    let rFootX = 0;
    let cloakPitch = 0.1;
    let cloakFlap = 0;

    switch (animState) {
      case 'idle': {
        const breath = Math.sin(t * 2.1);
        const shift = Math.sin(t * 0.75) * 0.04;
        pelvisY = 0.92 + breath * 0.008;
        pelvisRoll = shift * 0.5;
        torsoPitch = (isElder ? 0.09 : 0.02) + breath * 0.016;
        torsoRoll = -shift * 0.4;
        headPitch = Math.sin(t * 1.1) * 0.03;
        headYaw = Math.sin(t * 0.55) * 0.09;
        lArmX = 0.07 + breath * 0.025;
        rArmX = 0.07 - breath * 0.025;
        lForeX = isFemale ? -0.32 : -0.24;
        rForeX = weapon !== 'none' ? -0.38 : isFemale ? -0.32 : -0.24;
        lKneeX = Math.max(0.03, shift * 1.2);
        rKneeX = Math.max(0.03, -shift * 1.2);
        cloakPitch = 0.08 + Math.sin(t * 1.7) * 0.04;
        cloakFlap = Math.sin(t * 2.2) * 0.06;
        break;
      }
      case 'walk':
      case 'run':
      case 'sprint': {
        const speed = animState === 'sprint' ? 12.2 : animState === 'run' ? 8.6 : 5.4;
        const amp = animState === 'sprint' ? 0.88 : animState === 'run' ? 0.66 : 0.42;
        const cycle = Math.sin(t * speed);
        const oppCycle = Math.sin(t * speed + Math.PI);
        pelvisY = 0.89 + Math.abs(Math.cos(t * speed)) * (animState === 'sprint' ? 0.065 : 0.045);
        pelvisRoll = cycle * 0.05;
        torsoPitch = animState === 'sprint' ? 0.28 : animState === 'run' ? 0.16 : 0.06;
        torsoYaw = cycle * 0.12;
        lLegX = cycle * amp;
        rLegX = oppCycle * amp;
        // Realistic trailing knee flexion during stride recovery
        lKneeX = Math.max(0.08, -cycle * 0.95 + 0.35);
        rKneeX = Math.max(0.08, -oppCycle * 0.95 + 0.35);
        lFootX = cycle * 0.22;
        rFootX = oppCycle * 0.22;
        lArmX = -cycle * amp * 0.85;
        rArmX = weapon !== 'none' && animState === 'sprint' ? -0.3 : cycle * amp * 0.85;
        lForeX = animState === 'sprint' ? -1.15 : -0.68;
        rForeX = animState === 'sprint' ? -0.95 : -0.68;
        cloakPitch = (animState === 'sprint' ? 0.62 : 0.36) + Math.sin(t * speed * 1.1) * 0.12;
        cloakFlap = Math.cos(t * speed) * 0.15;
        break;
      }
      case 'jump':
      case 'fall': {
        const falling = animState === 'fall';
        pelvisY = falling ? 0.94 : 0.98;
        torsoPitch = falling ? 0.18 : 0.08;
        lArmX = falling ? -0.85 : -0.55;
        rArmX = falling ? -0.85 : -0.55;
        lArmZ = 0.42;
        rArmZ = -0.42;
        lForeX = -0.45;
        rForeX = -0.45;
        lLegX = falling ? 0.25 : 0.52;
        rLegX = falling ? -0.15 : -0.32;
        lKneeX = 0.72;
        rKneeX = 0.42;
        cloakPitch = 0.72;
        cloakFlap = Math.sin(t * 14) * 0.18;
        break;
      }
      case 'land': {
        pelvisY = 0.74;
        torsoPitch = 0.28;
        lArmX = 0.25;
        rArmX = 0.25;
        lArmZ = 0.32;
        rArmZ = -0.32;
        lLegX = -0.42;
        rLegX = -0.32;
        lKneeX = 0.85;
        rKneeX = 0.75;
        cloakPitch = 0.38;
        break;
      }
      case 'attack1': {
        pelvisY = 0.87;
        torsoPitch = 0.24;
        torsoYaw = -0.62;
        rArmX = -1.48;
        rArmZ = -0.42;
        rForeX = -0.32;
        lArmX = 0.38;
        lForeX = -0.65;
        lLegX = -0.32;
        rLegX = 0.34;
        lKneeX = 0.36;
        rKneeX = 0.18;
        cloakPitch = 0.45;
        cloakFlap = 0.22;
        break;
      }
      case 'attack2': {
        pelvisY = 0.86;
        torsoPitch = 0.22;
        torsoYaw = 0.65;
        rArmX = -1.12;
        rArmZ = 0.58;
        rForeX = -0.22;
        lArmX = -0.35;
        lForeX = -0.55;
        lLegX = 0.34;
        rLegX = -0.28;
        lKneeX = 0.22;
        rKneeX = 0.38;
        cloakPitch = 0.48;
        cloakFlap = -0.24;
        break;
      }
      case 'attackHeavy': {
        pelvisY = 0.82;
        torsoPitch = 0.42;
        torsoYaw = 0.12;
        rArmX = -1.75;
        rArmZ = -0.15;
        rForeX = -0.15;
        lArmX = -1.1;
        lArmZ = 0.28;
        lForeX = -0.7;
        lLegX = -0.45;
        rLegX = 0.48;
        lKneeX = 0.55;
        rKneeX = 0.25;
        cloakPitch = 0.62;
        break;
      }
      case 'block': {
        pelvisY = 0.85;
        torsoPitch = 0.14;
        torsoYaw = -0.24;
        rArmX = -0.98;
        rArmZ = 0.38;
        rForeX = -1.12;
        lArmX = -0.78;
        lForeX = -0.85;
        lLegX = -0.24;
        rLegX = 0.24;
        lKneeX = 0.28;
        rKneeX = 0.24;
        break;
      }
      case 'parry': {
        pelvisY = 0.88;
        torsoPitch = -0.06;
        torsoYaw = 0.48;
        rArmX = -1.35;
        rArmZ = -0.58;
        rForeX = -0.45;
        lArmX = 0.25;
        lArmZ = 0.48;
        lLegX = -0.28;
        rLegX = 0.32;
        lKneeX = 0.25;
        rKneeX = 0.2;
        cloakPitch = 0.38;
        break;
      }
      case 'dodge': {
        pelvisY = 0.68;
        torsoPitch = 0.58;
        lArmX = 0.52;
        rArmX = 0.52;
        lLegX = -0.48;
        rLegX = 0.48;
        lKneeX = 0.72;
        rKneeX = 0.62;
        cloakPitch = 0.75;
        break;
      }
      case 'hit': {
        torsoPitch = -0.34;
        headPitch = -0.28;
        lArmX = -0.45;
        rArmX = -0.45;
        lKneeX = 0.25;
        rKneeX = 0.25;
        break;
      }
      case 'stagger': {
        pelvisY = 0.78;
        torsoPitch = 0.35 + Math.sin(t * 14) * 0.05;
        torsoRoll = Math.sin(t * 8) * 0.08;
        headPitch = 0.3;
        lArmX = 0.2;
        rArmX = 0.2;
        lArmZ = 0.48;
        rArmZ = -0.48;
        lKneeX = 0.45;
        rKneeX = 0.45;
        break;
      }
      case 'kneel':
      case 'surrender': {
        pelvisY = 0.54;
        torsoPitch = 0.26;
        headPitch = 0.24;
        lArmX = -0.35;
        rArmX = -0.35;
        lForeX = -0.92;
        rForeX = -0.92;
        lLegX = -1.12;
        rLegX = 0.72;
        lKneeX = 1.45;
        rKneeX = 1.35;
        break;
      }
      case 'playFlute': {
        pelvisY = 0.92;
        headPitch = 0.08 + Math.sin(t * 1.4) * 0.03;
        headYaw = -0.14 + Math.sin(t * 0.9) * 0.05;
        rArmX = -1.12;
        rArmZ = -0.24;
        rForeX = -1.26;
        lArmX = -1.06;
        lArmZ = 0.2;
        lForeX = -1.22;
        break;
      }
    }

    // Optional Look-At Tracking (explicit target OR close-proximity NPC gaze toward player)
    if (rootRef.current && (lookAtTarget || (autoLookAtPlayer && characterId !== 'dhruvendra'))) {
      rootRef.current.getWorldPosition(worldPosVec);
      const targetX = lookAtTarget ? lookAtTarget[0] : playerRuntime.position.x;
      const targetY = lookAtTarget ? lookAtTarget[1] : playerRuntime.position.y + 1.45;
      const targetZ = lookAtTarget ? lookAtTarget[2] : playerRuntime.position.z;

      const distToLook = Math.hypot(targetX - worldPosVec.x, targetZ - worldPosVec.z);
      if (lookAtTarget || distToLook < 6.8) {
        localLookVec.set(targetX, targetY, targetZ);
        rootRef.current.getWorldQuaternion(worldQuat);
        localLookVec.sub(worldPosVec).applyQuaternion(worldQuat.invert());
        const desiredYaw = Math.atan2(localLookVec.x, localLookVec.z);
        const desiredPitch = -Math.atan2(localLookVec.y - 1.45, Math.hypot(localLookVec.x, localLookVec.z));
        headYaw = THREE.MathUtils.clamp(desiredYaw, -0.68, 0.68);
        headPitch = THREE.MathUtils.clamp(desiredPitch, -0.32, 0.34);
      }
    }

    const k = 14;
    pelvisRef.current.position.y = THREE.MathUtils.damp(pelvisRef.current.position.y, pelvisY, k, dt);
    pelvisRef.current.rotation.z = THREE.MathUtils.damp(pelvisRef.current.rotation.z, pelvisRoll, 10, dt);
    torsoRef.current.rotation.x = THREE.MathUtils.damp(torsoRef.current.rotation.x, torsoPitch, k, dt);
    torsoRef.current.rotation.y = THREE.MathUtils.damp(torsoRef.current.rotation.y, torsoYaw, k, dt);
    torsoRef.current.rotation.z = THREE.MathUtils.damp(torsoRef.current.rotation.z, torsoRoll, 10, dt);
    headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, headPitch, 10, dt);
    headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, headYaw, 10, dt);
    leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, lArmX, k, dt);
    leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, lArmZ, k, dt);
    rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, rArmX, k, dt);
    rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, rArmZ, k, dt);
    leftForearmRef.current.rotation.x = THREE.MathUtils.damp(leftForearmRef.current.rotation.x, lForeX, k, dt);
    rightForearmRef.current.rotation.x = THREE.MathUtils.damp(rightForearmRef.current.rotation.x, rForeX, k, dt);
    leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, lLegX, k, dt);
    rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, rLegX, k, dt);

    if (leftKneeRef.current && rightKneeRef.current) {
      leftKneeRef.current.rotation.x = THREE.MathUtils.damp(leftKneeRef.current.rotation.x, lKneeX, k, dt);
      rightKneeRef.current.rotation.x = THREE.MathUtils.damp(rightKneeRef.current.rotation.x, rKneeX, k, dt);
    }
    if (leftFootRef.current && rightFootRef.current) {
      leftFootRef.current.rotation.x = THREE.MathUtils.damp(leftFootRef.current.rotation.x, lFootX, k, dt);
      rightFootRef.current.rotation.x = THREE.MathUtils.damp(rightFootRef.current.rotation.x, rFootX, k, dt);
    }

    if (cloakCenterRef.current) {
      cloakCenterRef.current.rotation.x = THREE.MathUtils.damp(cloakCenterRef.current.rotation.x, cloakPitch, 8, dt);
    }
    if (cloakLeftRef.current && cloakRightRef.current) {
      cloakLeftRef.current.rotation.x = THREE.MathUtils.damp(
        cloakLeftRef.current.rotation.x,
        cloakPitch + cloakFlap,
        7,
        dt
      );
      cloakRightRef.current.rotation.x = THREE.MathUtils.damp(
        cloakRightRef.current.rotation.x,
        cloakPitch - cloakFlap,
        7,
        dt
      );
    }

    // Eyebrow & Eyelid Blink / Emotion Animation
    if (leftBrowRef.current && rightBrowRef.current) {
      const browTilt =
        activeEmotion === 'stern'
          ? -0.26
          : activeEmotion === 'sorrow' || activeEmotion === 'tender'
            ? 0.2
            : activeEmotion === 'resolve'
              ? -0.14
              : 0;
      const browY = activeEmotion === 'mystic' ? 0.219 : 0.214;
      leftBrowRef.current.rotation.z = THREE.MathUtils.damp(leftBrowRef.current.rotation.z, browTilt, 10, dt);
      rightBrowRef.current.rotation.z = THREE.MathUtils.damp(rightBrowRef.current.rotation.z, -browTilt, 10, dt);
      leftBrowRef.current.position.y = THREE.MathUtils.damp(leftBrowRef.current.position.y, browY, 10, dt);
      rightBrowRef.current.position.y = THREE.MathUtils.damp(rightBrowRef.current.position.y, browY, 10, dt);
    }

    // Natural randomized eye blinking + mystic/tender half-lids
    blinkTimerRef.current -= dt;
    if (blinkTimerRef.current <= 0) {
      blinkDurationRef.current = 0.14;
      blinkTimerRef.current = 3.2 + Math.random() * 2.8;
    }
    if (blinkDurationRef.current > 0) {
      blinkDurationRef.current -= dt;
    }
    if (leftLidRef.current && rightLidRef.current) {
      const baseLidScale =
        blinkDurationRef.current > 0
          ? 1.1
          : activeEmotion === 'mystic' || characterId === 'monk'
            ? 0.55
            : activeEmotion === 'stern'
              ? 0.42
              : 0.22;
      leftLidRef.current.scale.y = THREE.MathUtils.damp(leftLidRef.current.scale.y, baseLidScale, 24, dt);
      rightLidRef.current.scale.y = THREE.MathUtils.damp(rightLidRef.current.scale.y, baseLidScale, 24, dt);
    }

    // Dialogue jaw/lip cadence
    if (jawRef.current) {
      const mouthOpen = isSpeakingNow ? 0.04 + Math.abs(Math.sin(t * 14.5)) * 0.16 : 0;
      jawRef.current.rotation.x = THREE.MathUtils.damp(jawRef.current.rotation.x, mouthOpen, 18, dt);
    }

    // Weapon swing trail flare
    if (trailRef.current) {
      const swinging = animState === 'attack1' || animState === 'attack2' || animState === 'attackHeavy';
      const mat = trailRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = swinging ? (animState === 'attackHeavy' ? 0.82 : 0.62) : 0;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 18, dt);
      trailRef.current.visible = mat.opacity > 0.02;
    }
  });

  const isSwinging = animState === 'attack1' || animState === 'attack2' || animState === 'attackHeavy';

  return (
    <group ref={rootRef} scale={[finalScale, finalScale, finalScale]}>
      <GltfModelSlot slotKey={slotKey} animState={animState}>
        {/* Grounded Pelvis / Hip Pivot */}
        <group ref={pelvisRef} position={[0, 0.92, 0]}>
          {/* Stitched Waist Belt & Metal Buckle */}
          <mesh castShadow receiveShadow position={[0, 0, 0]}>
            <cylinderGeometry args={[0.175, 0.19, 0.13, 32]} />
            <meshStandardMaterial color={palette.secondaryCloth} roughness={0.62} metalness={0.18} />
          </mesh>
          {characterId === 'dhruvendra' && outfit === 'prince' && (
            <>
              <mesh position={[0, 0.044, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.181, 0.0045, 8, 40]} />
                <meshStandardMaterial color="#e9c66d" roughness={0.3} metalness={0.88} />
              </mesh>
              <mesh position={[0, -0.044, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.184, 0.004, 8, 40]} />
                <meshStandardMaterial color="#b98b3e" roughness={0.34} metalness={0.86} />
              </mesh>
            </>
          )}
          <mesh castShadow position={[0, 0.005, 0.185]}>
            <boxGeometry args={[0.085, 0.075, 0.025]} />
            <meshStandardMaterial color={palette.accentMetal} roughness={0.24} metalness={0.86} />
          </mesh>
          {characterId === 'dhruvendra' && outfit === 'prince' && (
            <mesh castShadow position={[0, 0.006, 0.204]}>
              <octahedronGeometry args={[0.014, 1]} />
              <meshStandardMaterial color="#a92a38" metalness={0.28} roughness={0.16} emissive="#4c0c17" emissiveIntensity={0.35} />
            </mesh>
          )}

          {/* Lower Tunic / Dhoti Flare when not wearing full robe */}
          {!isRobe && (
            <>
              <mesh castShadow receiveShadow geometry={geos.tunicSkirt} position={[0, 0.02, 0]}>
                <meshStandardMaterial
                  color={characterId === 'dhruvendra' && outfit === 'prince' ? palette.primaryCloth : palette.cloak}
                  roughness={palette.roughness + 0.08}
                  metalness={0.05}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {characterId === 'dhruvendra' && outfit === 'prince' && (
                <mesh castShadow position={[0, -0.326, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.239, 0.0045, 6, 64]} />
                  <meshStandardMaterial color="#d9b45e" metalness={0.78} roughness={0.3} />
                </mesh>
              )}
            </>
          )}

          {/* Torso & Sculpted Chest */}
          <group ref={torsoRef} position={[0, 0.06, 0]}>
            <mesh
              castShadow
              receiveShadow
              geometry={isMuscular ? geos.torsoMuscular : geos.torsoStandard}
              position={[0, 0, 0]}
            >
              <meshStandardMaterial
                color={palette.primaryCloth}
                roughness={palette.roughness}
                metalness={palette.metalness}
              />
            </mesh>

            {/* Ornamental Chest Plate / Royal Zari Panel */}
            <mesh castShadow position={[0, 0.29, 0.165]}>
              <boxGeometry args={[isMuscular ? 0.28 : 0.21, 0.25, 0.08]} />
              <meshStandardMaterial
                color={isArmored ? palette.accentMetal : palette.secondaryCloth}
                roughness={isArmored ? 0.26 : 0.56}
                metalness={isArmored ? 0.84 : 0.18}
                emissive={isFlameWarden ? '#ff4a0a' : '#000000'}
                emissiveIntensity={isFlameWarden ? 1.5 : 0}
              />
            </mesh>

            {characterId === 'dhruvendra' && outfit === 'prince' && (
              <group position={[0, 0.29, 0.218]}>
                <mesh>
                  <torusGeometry args={[0.061, 0.0055, 8, 40]} />
                  <meshStandardMaterial color="#e8bf5d" metalness={0.9} roughness={0.22} />
                </mesh>
                {Array.from({ length: 5 }, (_, index) => {
                  const angle = (index / 5) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <mesh
                      key={index}
                      position={[Math.cos(angle) * 0.034, Math.sin(angle) * 0.034, 0.004]}
                      rotation={[0, 0, angle]}
                      scale={[0.72, 1.15, 0.42]}
                    >
                      <sphereGeometry args={[0.021, 16, 12]} />
                      <meshStandardMaterial color="#e2b65a" metalness={0.72} roughness={0.3} />
                    </mesh>
                  );
                })}
                <mesh position={[0, 0, 0.012]}>
                  <octahedronGeometry args={[0.018, 1]} />
                  <meshStandardMaterial color="#a92435" metalness={0.3} roughness={0.14} emissive="#4e0b18" emissiveIntensity={0.35} />
                </mesh>
              </group>
            )}

            {/* Dhruvendra Traveler Cross-Chest Leather Baldric */}
            {characterId === 'dhruvendra' && outfit === 'traveler' && (
              <mesh castShadow position={[0, 0.25, 0.02]} rotation={[0, 0, 0.62]}>
                <boxGeometry args={[0.055, 0.54, 0.37]} />
                <meshStandardMaterial color={palette.leather} roughness={0.78} metalness={0.08} />
              </mesh>
            )}

            {/* Awakened / Prince Golden Lotus Crest & Angavastram Sash */}
            {characterId === 'dhruvendra' && outfit === 'awakened' && (
              <mesh castShadow position={[-0.08, 0.28, 0.02]} rotation={[0, 0, -0.58]}>
                <boxGeometry args={[0.11, 0.52, 0.37]} />
                <meshStandardMaterial color="#d47c2a" roughness={0.65} />
              </mesh>
            )}

            {/* Shoulder Pauldrons / Royal Mantle Pads */}
            {(isArmored || (characterId === 'dhruvendra' && outfit === 'prince')) && (
              <>
                <mesh castShadow position={[-0.275, 0.42, 0]} rotation={[0, 0, 0.35]}>
                  <sphereGeometry args={[isFlameWarden ? 0.13 : 0.105, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
                  <meshStandardMaterial
                    color={palette.accentMetal}
                    roughness={0.26}
                    metalness={0.86}
                    emissive={isFlameWarden ? '#ff5514' : '#000000'}
                    emissiveIntensity={isFlameWarden ? 0.9 : 0}
                  />
                </mesh>
                <mesh castShadow position={[0.275, 0.42, 0]} rotation={[0, 0, -0.35]}>
                  <sphereGeometry args={[isFlameWarden ? 0.13 : 0.105, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
                  <meshStandardMaterial
                    color={palette.accentMetal}
                    roughness={0.26}
                    metalness={0.86}
                    emissive={isFlameWarden ? '#ff5514' : '#000000'}
                    emissiveIntensity={isFlameWarden ? 0.9 : 0}
                  />
                </mesh>
                {characterId === 'dhruvendra' && outfit === 'prince' && (
                  <>
                    <mesh position={[-0.275, 0.43, 0.086]}>
                      <sphereGeometry args={[0.014, 14, 12]} />
                      <meshStandardMaterial color="#a92a38" metalness={0.28} roughness={0.16} />
                    </mesh>
                    <mesh position={[0.275, 0.43, 0.086]}>
                      <sphereGeometry args={[0.014, 14, 12]} />
                      <meshStandardMaterial color="#a92a38" metalness={0.28} roughness={0.16} />
                    </mesh>
                  </>
                )}
              </>
            )}

            {/* Elder / Monk Prayer Bead Necklace */}
            {(characterId === 'raj_aryan' || characterId === 'monk') && (
              <mesh position={[0, 0.44, 0.02]} rotation={[Math.PI / 2.2, 0, 0]}>
                <torusGeometry args={[0.125, 0.014, 6, 18]} />
                <meshStandardMaterial color="#4a311e" roughness={0.78} />
              </mesh>
            )}

            {/* Raj Aryan's Peacock Feather Pin */}
            {characterId === 'raj_aryan' && (
              <group position={[0.19, 0.43, 0.12]} rotation={[0.2, 0, -0.45]}>
                <mesh>
                  <cylinderGeometry args={[0.008, 0.008, 0.24, 6]} />
                  <meshStandardMaterial color="#3c9978" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.13, 0]}>
                  <sphereGeometry args={[0.042, 8, 8]} />
                  <meshStandardMaterial color="#1d74a8" emissive="#124e73" emissiveIntensity={0.45} roughness={0.28} />
                </mesh>
              </group>
            )}

            {/* Agnika's Silver Flute Pendant & Saree Pallu */}
            {(hasFlutePendant || characterId === 'agnika') && (
              <mesh position={[0, 0.34, 0.21]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.013, 0.013, 0.15, 8]} />
                <meshStandardMaterial
                  color="#d8e6f5"
                  metalness={0.92}
                  roughness={0.16}
                  emissive="#6ca6d9"
                  emissiveIntensity={0.45}
                />
              </mesh>
            )}
            {characterId === 'agnika' && (
              <mesh castShadow position={[0.06, 0.26, 0.01]} rotation={[0, 0, -0.68]}>
                <boxGeometry args={[0.09, 0.5, 0.35]} />
                <meshStandardMaterial color={palette.secondaryCloth} roughness={0.35} />
              </mesh>
            )}

            {characterId === 'dhruvendra' && outfit === 'prince' && (
              <mesh position={[0, 0.455, 0.018]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.087, 0.006, 8, 36]} />
                <meshStandardMaterial color="#d9b45e" metalness={0.82} roughness={0.28} />
              </mesh>
            )}

            {/* Multi-Panel Flowing Cloak / Shawl */}
            <group position={[0, 0.44, -0.18]}>
              <mesh ref={cloakCenterRef} castShadow geometry={geos.capeCenter}>
                <meshStandardMaterial color={palette.cloak} roughness={0.76} side={THREE.DoubleSide} />
              </mesh>
              <mesh ref={cloakLeftRef} castShadow geometry={geos.capeSide} position={[-0.17, -0.02, 0.02]} rotation={[0, 0.15, 0.08]}>
                <meshStandardMaterial color={palette.cloak} roughness={0.78} side={THREE.DoubleSide} />
              </mesh>
              <mesh ref={cloakRightRef} castShadow geometry={geos.capeSide} position={[0.17, -0.02, 0.02]} rotation={[0, -0.15, -0.08]}>
                <meshStandardMaterial color={palette.cloak} roughness={0.78} side={THREE.DoubleSide} />
              </mesh>
              {characterId === 'dhruvendra' && outfit === 'prince' && (
                <>
                  <mesh>
                    <tubeGeometry
                      args={[
                        new THREE.CatmullRomCurve3([
                          new THREE.Vector3(-0.14, 0.4, -0.036),
                          new THREE.Vector3(-0.16, 0.12, -0.068),
                          new THREE.Vector3(-0.2, -0.16, -0.08),
                          new THREE.Vector3(-0.26, -0.43, -0.06),
                        ]),
                        32,
                        0.005,
                        6,
                        false,
                      ]}
                    />
                    <meshStandardMaterial color="#d9b45e" metalness={0.72} roughness={0.32} />
                  </mesh>
                  <mesh>
                    <tubeGeometry
                      args={[
                        new THREE.CatmullRomCurve3([
                          new THREE.Vector3(0.14, 0.4, -0.036),
                          new THREE.Vector3(0.16, 0.12, -0.068),
                          new THREE.Vector3(0.2, -0.16, -0.08),
                          new THREE.Vector3(0.26, -0.43, -0.06),
                        ]),
                        32,
                        0.005,
                        6,
                        false,
                      ]}
                    />
                    <meshStandardMaterial color="#d9b45e" metalness={0.72} roughness={0.32} />
                  </mesh>
                  <mesh position={[0, -0.425, -0.058]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.18, 0.0045, 6, 36]} />
                    <meshStandardMaterial color="#b98b3e" metalness={0.75} roughness={0.35} />
                  </mesh>
                </>
              )}
            </group>

            {/* Neck & Articulated Expressive Head */}
            <group ref={headRef} position={[0, 0.49, 0]}>
              <mesh castShadow position={[0, 0.045, 0]}>
                <cylinderGeometry args={[0.062, 0.076, 0.11, 12]} />
                <meshStandardMaterial color={palette.skinShadow} roughness={0.62} />
              </mesh>

              {/* Sculpted Cranium */}
              <mesh castShadow position={[0, 0.17, 0]} scale={[isFemale ? 0.94 : 1.0, 1.08, 1.02]}>
                <sphereGeometry args={[0.138, 32, 28]} />
                <meshStandardMaterial color={palette.skin} roughness={0.56} />
              </mesh>

              {/* Nose Bridge */}
              <mesh castShadow position={[0, 0.165, 0.136]} rotation={[-0.18, 0, 0]}>
                <boxGeometry args={[0.022, 0.052, 0.026]} />
                <meshStandardMaterial color={palette.skin} roughness={0.58} />
              </mesh>

              {/* Ears */}
              <mesh position={[-0.134, 0.165, 0]} rotation={[0, -0.2, 0]}>
                <sphereGeometry args={[0.024, 14, 12]} />
                <meshStandardMaterial color={palette.skinShadow} roughness={0.62} />
              </mesh>
              <mesh position={[0.134, 0.165, 0]} rotation={[0, 0.2, 0]}>
                <sphereGeometry args={[0.024, 8, 8]} />
                <meshStandardMaterial color={palette.skinShadow} roughness={0.62} />
              </mesh>

              {/* Detailed Eyes: Sclera + Colored Iris + Dark Pupil + Animated Eyelid */}
              {[-1, 1].map((side) => {
                const x = side * 0.048;
                const lidRef = side === -1 ? leftLidRef : rightLidRef;
                return (
                  <group key={side} position={[x, 0.182, 0.118]}>
                    {/* Sclera */}
                    <mesh>
                      <sphereGeometry args={[0.019, 16, 14]} />
                      <meshStandardMaterial
                        color={isFlameWarden ? '#ffae33' : '#f4f1ea'}
                        emissive={isFlameWarden ? '#ff6a00' : '#000000'}
                        emissiveIntensity={isFlameWarden ? 2.6 : 0}
                        roughness={0.22}
                      />
                    </mesh>
                    {/* Iris */}
                    {!isFlameWarden && (
                      <mesh position={[0, 0, 0.014]}>
                        <sphereGeometry args={[0.011, 14, 12]} />
                        <meshStandardMaterial color={palette.iris} roughness={0.18} />
                      </mesh>
                    )}
                    {/* Pupil */}
                    {!isFlameWarden && (
                      <mesh position={[0, 0, 0.017]}>
                        <sphereGeometry args={[0.006, 12, 10]} />
                        <meshBasicMaterial color="#09090c" />
                      </mesh>
                    )}
                    {!isFlameWarden && (
                      <mesh position={[-0.004, 0.006, 0.022]}>
                        <sphereGeometry args={[0.0032, 8, 8]} />
                        <meshBasicMaterial color="#fffaf0" />
                      </mesh>
                    )}
                    {/* Upper Eyelid */}
                    <mesh ref={lidRef} position={[0, 0.012, 0.008]} scale={[1, 0.25, 1]}>
                      <boxGeometry args={[0.04, 0.032, 0.028]} />
                      <meshStandardMaterial color={palette.skinShadow} roughness={0.62} />
                    </mesh>
                  </group>
                );
              })}

              {/* Articulated Eyebrows */}
              <mesh ref={leftBrowRef} position={[-0.048, 0.214, 0.132]}>
                <boxGeometry args={[0.044, 0.009, 0.012]} />
                <meshStandardMaterial color={palette.hair} roughness={0.8} />
              </mesh>
              <mesh ref={rightBrowRef} position={[0.048, 0.214, 0.132]}>
                <boxGeometry args={[0.044, 0.009, 0.012]} />
                <meshStandardMaterial color={palette.hair} roughness={0.8} />
              </mesh>

              {/* Articulated Jaw / Mouth for Dialogue Lip-Sync */}
              <group ref={jawRef} position={[0, 0.112, 0.04]}>
                <mesh position={[0, 0, 0.088]}>
                  <boxGeometry args={[0.044, 0.012, 0.02]} />
                  <meshStandardMaterial color={isFlameWarden ? '#ff5500' : '#8c4b42'} roughness={0.5} />
                </mesh>
              </group>

              {characterId === 'dhruvendra' && outfit !== 'traveler' && (
                <group position={[0, 0.222, 0.139]}>
                  <mesh>
                    <capsuleGeometry args={[0.0045, 0.024, 5, 8]} />
                    <meshStandardMaterial color="#a72d36" roughness={0.48} />
                  </mesh>
                  <mesh position={[0, 0.019, 0.002]}>
                    <sphereGeometry args={[0.006, 10, 8]} />
                    <meshStandardMaterial color="#e8c46b" metalness={0.5} roughness={0.28} />
                  </mesh>
                </group>
              )}

              {/* Hair / Sage Beard / Royal Crown / Traveler Hood / Helm */}
              {characterId !== 'monk' && !isFlameWarden && (
                <group>
                  <mesh castShadow position={[0, 0.215, -0.015]}>
                    <sphereGeometry args={[0.146, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                    <meshStandardMaterial color={palette.hair} roughness={0.72} />
                  </mesh>
                  {/* Back hair fall for Agnika / Meera / Malini */}
                  {isFemale && (
                    <mesh castShadow position={[0, 0.11, -0.105]} rotation={[0.18, 0, 0]}>
                      <cylinderGeometry args={[0.09, 0.055, 0.26, 10]} />
                      <meshStandardMaterial color={palette.hair} roughness={0.68} />
                    </mesh>
                  )}
                </group>
              )}

              {/* Dhruvendra's Prince Royal Circlet with Ruby Gem */}
              {characterId === 'dhruvendra' && outfit === 'prince' && (
                <group position={[0, 0.245, 0]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.142, 0.015, 8, 32]} />
                    <meshStandardMaterial color="#e8be53" metalness={0.92} roughness={0.16} />
                  </mesh>
                  <mesh position={[0, 0.01, 0.145]}>
                    <octahedronGeometry args={[0.022, 1]} />
                    <meshStandardMaterial color="#c92b33" emissive="#660d12" emissiveIntensity={0.6} roughness={0.12} metalness={0.3} />
                  </mesh>
                  <mesh position={[0, -0.02, 0.0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.142, 0.0045, 8, 40]} />
                    <meshStandardMaterial color="#b88c42" metalness={0.9} roughness={0.26} />
                  </mesh>
                  {[-1, 1].map((side) => (
                    <mesh key={side} position={[side * 0.104, 0.012, 0.102]} rotation={[0, 0, side * 0.3]}>
                      <octahedronGeometry args={[0.011, 1]} />
                      <meshStandardMaterial color="#2c796d" metalness={0.55} roughness={0.22} />
                    </mesh>
                  ))}
                </group>
              )}

              {characterId === 'dhruvendra' && outfit === 'prince' && (
                <group position={[0.012, 0.255, -0.024]} rotation={[0, 0, -0.12]}>
                  <mesh position={[0, 0.1, -0.012]} rotation={[0, 0, -0.08]} scale={[0.052, 0.17, 0.016]}>
                    <sphereGeometry args={[1, 24, 20]} />
                    <meshStandardMaterial color="#165f58" roughness={0.48} metalness={0.14} side={THREE.DoubleSide} />
                  </mesh>
                  <mesh position={[0, 0.19, 0.002]} scale={[0.038, 0.048, 0.012]}>
                    <sphereGeometry args={[1, 20, 16]} />
                    <meshStandardMaterial color="#216e98" roughness={0.3} metalness={0.24} />
                  </mesh>
                  <mesh position={[0, 0.193, 0.013]} scale={[0.019, 0.028, 0.008]}>
                    <sphereGeometry args={[1, 16, 12]} />
                    <meshStandardMaterial color="#d6b45e" metalness={0.82} roughness={0.22} />
                  </mesh>
                  <mesh position={[0, -0.005, 0]}>
                    <cylinderGeometry args={[0.005, 0.007, 0.18, 10]} />
                    <meshStandardMaterial color="#b88c42" metalness={0.84} roughness={0.3} />
                  </mesh>
                </group>
              )}

              {/* Dhruvendra's Traveler Draped Hood */}
              {characterId === 'dhruvendra' && outfit === 'traveler' && (
                <mesh castShadow position={[0, 0.2, -0.028]}>
                  <sphereGeometry args={[0.168, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
                  <meshStandardMaterial color={palette.cloak} roughness={0.82} side={THREE.DoubleSide} />
                </mesh>
              )}

              {/* Raj Aryan's Tilak & Flowing Sage Beard */}
              {characterId === 'raj_aryan' && (
                <>
                  <mesh position={[0, 0.222, 0.136]}>
                    <boxGeometry args={[0.01, 0.028, 0.008]} />
                    <meshStandardMaterial color="#d44b2a" roughness={0.6} />
                  </mesh>
                  <mesh position={[0, 0.07, 0.098]}>
                    <coneGeometry args={[0.072, 0.17, 10]} />
                    <meshStandardMaterial color="#e6e4de" roughness={0.82} />
                  </mesh>
                </>
              )}

              {/* Meera's Veiled Cowl & Forehead Crescent Jewel */}
              {characterId === 'meera' && (
                <>
                  <mesh position={[0, 0.222, 0.136]}>
                    <octahedronGeometry args={[0.015, 0]} />
                    <meshStandardMaterial color="#b5d0ff" emissive="#6c9dff" emissiveIntensity={1.6} />
                  </mesh>
                  <mesh castShadow position={[0, 0.195, -0.025]}>
                    <sphereGeometry args={[0.165, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
                    <meshStandardMaterial color={palette.cloak} roughness={0.5} side={THREE.DoubleSide} />
                  </mesh>
                </>
              )}

              {/* Veerath's Serpent Warrior Crest */}
              {characterId === 'veerath' && (
                <mesh castShadow position={[0, 0.285, -0.05]}>
                  <sphereGeometry args={[0.048, 8, 8]} />
                  <meshStandardMaterial color={palette.hair} roughness={0.7} />
                </mesh>
              )}

              {/* Flame Warden Horned Basalt Crown */}
              {isFlameWarden && (
                <group>
                  <mesh castShadow position={[0, 0.22, 0]}>
                    <cylinderGeometry args={[0.155, 0.168, 0.18, 12]} />
                    <meshStandardMaterial color="#1d1416" metalness={0.84} roughness={0.28} />
                  </mesh>
                  <mesh position={[-0.14, 0.34, 0]} rotation={[0, 0, 0.45]}>
                    <coneGeometry args={[0.042, 0.26, 8]} />
                    <meshStandardMaterial color="#ff621a" emissive="#ff3b00" emissiveIntensity={1.8} />
                  </mesh>
                  <mesh position={[0.14, 0.34, 0]} rotation={[0, 0, -0.45]}>
                    <coneGeometry args={[0.042, 0.26, 8]} />
                    <meshStandardMaterial color="#ff621a" emissive="#ff3b00" emissiveIntensity={1.8} />
                  </mesh>
                </group>
              )}

              {/* Guard Conical Bronze Helm */}
              {characterId === 'guard' && (
                <mesh castShadow position={[0, 0.24, 0]}>
                  <coneGeometry args={[0.162, 0.22, 12]} />
                  <meshStandardMaterial color="#c8a24b" metalness={0.85} roughness={0.25} />
                </mesh>
              )}
            </group>

            {/* Left Arm + Forearm + Articulated Hand */}
            <group ref={leftArmRef} position={[-(isMuscular ? 0.285 : 0.25), 0.4, 0]}>
              <mesh castShadow geometry={geos.upperArm}>
                <meshStandardMaterial color={palette.primaryCloth} roughness={palette.roughness} />
              </mesh>
              <group ref={leftForearmRef} position={[0, -0.26, 0]}>
                <mesh castShadow geometry={geos.forearm}>
                  <meshStandardMaterial color={palette.skin} roughness={0.6} />
                </mesh>
                {/* Bracer / Cuff */}
                <mesh castShadow position={[0, -0.17, 0]}>
                  <cylinderGeometry args={[0.04, 0.036, 0.1, 20]} />
                  <meshStandardMaterial
                    color={isArmored ? palette.accentMetal : palette.leather}
                    roughness={isArmored ? 0.28 : 0.72}
                    metalness={isArmored ? 0.8 : 0.1}
                  />
                </mesh>
                {characterId === 'dhruvendra' && outfit === 'prince' && (
                  <>
                    <mesh position={[0, -0.208, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <torusGeometry args={[0.037, 0.0045, 8, 28]} />
                      <meshStandardMaterial color="#e8c56b" metalness={0.88} roughness={0.24} />
                    </mesh>
                    <mesh position={[0, -0.132, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <torusGeometry args={[0.039, 0.0035, 8, 28]} />
                      <meshStandardMaterial color="#b88c42" metalness={0.86} roughness={0.28} />
                    </mesh>
                    <mesh position={[0, -0.17, 0.04]}>
                      <sphereGeometry args={[0.007, 10, 8]} />
                      <meshStandardMaterial color="#a72d36" roughness={0.2} metalness={0.28} />
                    </mesh>
                  </>
                )}
                <HandSculpt
                  skin={palette.skin}
                  gripping={animState === 'playFlute'}
                  armored={isArmored}
                  armorColor={palette.accentMetal}
                />
                {/* Meera's luminous oracle orb */}
                {characterId === 'meera' && (
                  <mesh position={[0, -0.28, 0.06]}>
                    <octahedronGeometry args={[0.062, 0]} />
                    <meshStandardMaterial color="#a9c6ff" emissive="#6d98ff" emissiveIntensity={2.0} />
                  </mesh>
                )}
              </group>
            </group>

            {/* Right Arm + Forearm + Articulated Hand + Held Weapons/Relics + Trail */}
            <group ref={rightArmRef} position={[isMuscular ? 0.285 : 0.25, 0.4, 0]}>
              <mesh castShadow geometry={geos.upperArm}>
                <meshStandardMaterial color={palette.primaryCloth} roughness={palette.roughness} />
              </mesh>
              <group ref={rightForearmRef} position={[0, -0.26, 0]}>
                <mesh castShadow geometry={geos.forearm}>
                  <meshStandardMaterial color={palette.skin} roughness={0.6} />
                </mesh>
                <mesh castShadow position={[0, -0.17, 0]}>
                  <cylinderGeometry args={[0.04, 0.036, 0.1, 20]} />
                  <meshStandardMaterial
                    color={isArmored ? palette.accentMetal : palette.leather}
                    roughness={isArmored ? 0.28 : 0.72}
                    metalness={isArmored ? 0.8 : 0.1}
                  />
                </mesh>
                {characterId === 'dhruvendra' && outfit === 'prince' && (
                  <>
                    <mesh position={[0, -0.208, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <torusGeometry args={[0.037, 0.0045, 8, 28]} />
                      <meshStandardMaterial color="#e8c56b" metalness={0.88} roughness={0.24} />
                    </mesh>
                    <mesh position={[0, -0.132, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <torusGeometry args={[0.039, 0.0035, 8, 28]} />
                      <meshStandardMaterial color="#b88c42" metalness={0.86} roughness={0.28} />
                    </mesh>
                    <mesh position={[0, -0.17, 0.04]}>
                      <sphereGeometry args={[0.007, 10, 8]} />
                      <meshStandardMaterial color="#a72d36" roughness={0.2} metalness={0.28} />
                    </mesh>
                  </>
                )}
                <HandSculpt
                  skin={palette.skin}
                  gripping={weapon !== 'none'}
                  armored={isArmored}
                  armorColor={palette.accentMetal}
                />

                {/* Held Weapon / Prop */}
                {weapon === 'wooden_sword' && (
                  <group position={[0, -0.27, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                    <mesh castShadow position={[0, 0.44, 0]}>
                      <boxGeometry args={[0.046, 0.88, 0.022]} />
                      <meshStandardMaterial color="#875930" roughness={0.74} />
                    </mesh>
                    <mesh position={[0, 0.04, 0]}>
                      <boxGeometry args={[0.19, 0.036, 0.042]} />
                      <meshStandardMaterial color="#4a3119" roughness={0.68} />
                    </mesh>
                    {/* Subtle swing trail ribbon */}
                    <mesh ref={trailRef} visible={isSwinging} position={[0, 0.48, -0.12]}>
                      <planeGeometry args={[0.16, 0.84]} />
                      <meshBasicMaterial
                        color="#e6cfa0"
                        transparent
                        opacity={0}
                        side={THREE.DoubleSide}
                        depthWrite={false}
                      />
                    </mesh>
                  </group>
                )}

                {weapon === 'ember_blade' && (
                  <group position={[0, -0.27, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                    <mesh castShadow position={[0, 0.5, 0]}>
                      <boxGeometry args={[0.056, 0.98, 0.02]} />
                      <meshStandardMaterial
                        color="#ff9436"
                        emissive="#ff5214"
                        emissiveIntensity={2.3}
                        metalness={0.82}
                        roughness={0.18}
                      />
                    </mesh>
                    <mesh position={[0, 0.04, 0]}>
                      <boxGeometry args={[0.23, 0.042, 0.05]} />
                      <meshStandardMaterial color="#2a2224" metalness={0.9} roughness={0.24} />
                    </mesh>
                    <mesh ref={trailRef} visible={isSwinging} position={[0, 0.52, -0.14]}>
                      <planeGeometry args={[0.22, 0.95]} />
                      <meshBasicMaterial
                        color="#ff8c2e"
                        transparent
                        opacity={0}
                        side={THREE.DoubleSide}
                        depthWrite={false}
                        blending={THREE.AdditiveBlending}
                      />
                    </mesh>
                  </group>
                )}

                {weapon === 'spear' && (
                  <group position={[0, -0.27, 0.05]} rotation={[Math.PI / 2.2, 0, 0]}>
                    <mesh castShadow position={[0, 0.4, 0]}>
                      <cylinderGeometry args={[0.022, 0.022, 1.78, 10]} />
                      <meshStandardMaterial color={isFlameWarden ? '#2e1612' : '#4e3521'} roughness={0.58} />
                    </mesh>
                    <mesh position={[0, 1.34, 0]}>
                      <coneGeometry args={[0.058, 0.25, 6]} />
                      <meshStandardMaterial
                        color={isFlameWarden ? '#ff771c' : '#cbd4e1'}
                        emissive={isFlameWarden ? '#ff4500' : '#000000'}
                        emissiveIntensity={isFlameWarden ? 2.5 : 0}
                        metalness={0.9}
                        roughness={0.2}
                      />
                    </mesh>
                  </group>
                )}

                {weapon === 'staff' && (
                  <group position={[0, -0.24, 0.08]} rotation={[0.15, 0, 0]}>
                    <mesh castShadow position={[0, 0.2, 0]}>
                      <cylinderGeometry args={[0.024, 0.018, 1.58, 10]} />
                      <meshStandardMaterial color="#593a22" roughness={0.8} />
                    </mesh>
                    <mesh position={[0, 1.0, 0]}>
                      <torusGeometry args={[0.055, 0.01, 6, 16]} />
                      <meshStandardMaterial color="#c89e4b" metalness={0.85} roughness={0.25} />
                    </mesh>
                  </group>
                )}

                {weapon === 'flute' && (
                  <group position={[-0.08, -0.24, 0.14]} rotation={[0, 0, Math.PI / 2]}>
                    <mesh>
                      <cylinderGeometry args={[0.014, 0.014, 0.44, 10]} />
                      <meshStandardMaterial color="#cfa056" roughness={0.42} />
                    </mesh>
                  </group>
                )}
              </group>
            </group>
          </group>

          {/* Pleated Robe Skirt OR Sculpted Articulated Legs + Knees + Footwear */}
          {isRobe ? (
            <group>
              <mesh castShadow receiveShadow geometry={geos.robeSkirt} position={[0, 0, 0]}>
                <meshStandardMaterial
                  color={palette.primaryCloth}
                  roughness={palette.roughness}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <group ref={leftLegRef}>
                <group ref={leftKneeRef}>
                  <group ref={leftFootRef} />
                </group>
              </group>
              <group ref={rightLegRef}>
                <group ref={rightKneeRef}>
                  <group ref={rightFootRef} />
                </group>
              </group>
            </group>
          ) : (
            <>
              {[-1, 1].map((side) => {
                const isLeft = side === -1;
                const legRef = isLeft ? leftLegRef : rightLegRef;
                const kneeRef = isLeft ? leftKneeRef : rightKneeRef;
                const footRef = isLeft ? leftFootRef : rightFootRef;

                return (
                  <group key={side} ref={legRef} position={[side * 0.1, -0.05, 0]}>
                    <mesh castShadow geometry={geos.thigh}>
                      <meshStandardMaterial color={palette.primaryCloth} roughness={0.72} />
                    </mesh>
                    <group ref={kneeRef} position={[0, -0.4, 0]}>
                      <mesh castShadow geometry={geos.shin}>
                        <meshStandardMaterial
                          color={isArmored ? palette.accentMetal : palette.secondaryCloth}
                          roughness={isArmored ? 0.32 : 0.56}
                          metalness={isArmored ? 0.8 : 0.08}
                        />
                      </mesh>
                      <group ref={footRef} position={[0, -0.4, 0]}>
                        <mesh castShadow receiveShadow geometry={geos.boot}>
                          <meshStandardMaterial
                            color={isArmored ? palette.accentMetal : palette.leather}
                            roughness={isArmored ? 0.32 : 0.72}
                            metalness={isArmored ? 0.8 : 0.1}
                          />
                        </mesh>
                      </group>
                    </group>
                  </group>
                );
              })}
            </>
          )}
        </group>
      </GltfModelSlot>
    </group>
  );
};
