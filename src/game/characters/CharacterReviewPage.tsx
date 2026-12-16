import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { CharacterRig } from './CharacterRig';
import type { AnimState } from './CharacterRig';
import type { PlayerAnimState } from '../input/inputState';
import { StudioEnvironmentRig } from '../effects/AtmosphereEffects';

type Outfit = 'prince' | 'traveler' | 'awakened';
type CameraView = 'front' | 'threeQuarter' | 'profile' | 'rear';

const CAMERA_PRESETS: Record<CameraView, [number, number, number]> = {
  front: [0, 1.42, 4.55],
  threeQuarter: [3.25, 1.62, 3.25],
  profile: [4.55, 1.42, 0],
  rear: [0, 1.42, -4.55],
};

const ANIMATION_OPTIONS: { value: PlayerAnimState; label: string }[] = [
  { value: 'idle', label: 'Idle' },
  { value: 'walk', label: 'Walk' },
  { value: 'run', label: 'Run' },
  { value: 'sprint', label: 'Sprint' },
  { value: 'jump', label: 'Jump' },
  { value: 'fall', label: 'Fall' },
  { value: 'attack1', label: 'Light attack' },
  { value: 'attackHeavy', label: 'Heavy attack' },
  { value: 'block', label: 'Block' },
  { value: 'parry', label: 'Parry' },
  { value: 'dodge', label: 'Dodge' },
  { value: 'kneel', label: 'Kneel' },
  { value: 'playFlute', label: 'Play flute' },
];

interface ReviewSceneProps {
  outfit: Outfit;
  animation: AnimState;
  cameraView: CameraView;
  autoRotate: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

const ReviewScene: React.FC<ReviewSceneProps> = ({
  outfit,
  animation,
  cameraView,
  autoRotate,
  controlsRef,
}) => {
  const characterRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useEffect(() => {
    const [x, y, z] = CAMERA_PRESETS[cameraView];
    camera.position.set(x, y, z);
    controlsRef.current?.target.set(0, 1.0, 0);
    controlsRef.current?.update();
  }, [camera, cameraView, controlsRef]);

  useFrame((_, delta) => {
    if (autoRotate && characterRef.current) {
      characterRef.current.rotation.y += Math.min(delta, 0.05) * 0.28;
    }
  });

  return (
    <>
      <color attach="background" args={['#090c13']} />
      <fog attach="fog" args={['#090c13', 12, 24]} />
      <StudioEnvironmentRig />
      <hemisphereLight args={['#c8d9f2', '#28202a', 1.05]} />
      <ambientLight intensity={0.28} />
      <directionalLight
        castShadow
        position={[4.5, 8, 5.5]}
        intensity={2.2}
        color="#ffe2b0"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={5}
        shadow-camera-bottom={-2}
      />
      <directionalLight position={[-4, 4, 2]} intensity={0.9} color="#8aa9df" />
      <spotLight position={[0, 6, -4]} intensity={2.1} angle={0.72} penumbra={0.8} color="#e2c5ff" />

      <group ref={characterRef}>
        <CharacterRig
          characterId="dhruvendra"
          outfit={outfit}
          animState={animation}
          weapon={outfit === 'prince' ? 'none' : outfit === 'traveler' ? 'wooden_sword' : 'ember_blade'}
          hasFlutePendant={outfit !== 'prince'}
          autoLookAtPlayer={false}
          scale={1}
        />
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.035, 0]} receiveShadow>
        <circleGeometry args={[8, 96]} />
        <meshStandardMaterial color="#121923" roughness={0.78} metalness={0.08} />
      </mesh>
      <gridHelper args={[12, 24, '#39485a', '#202b3a']} position={[0, -0.025, 0]} />
      <ContactShadows
        position={[0, -0.028, 0]}
        opacity={0.42}
        scale={4.5}
        blur={2.8}
        far={3}
        resolution={512}
        color="#05070c"
      />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, 1, 0]}
        minDistance={2.5}
        maxDistance={8}
        minPolarAngle={0.12}
        maxPolarAngle={Math.PI - 0.12}
        enablePan={false}
        enableDamping
        dampingFactor={0.09}
      />
    </>
  );
};

const OutfitButton: React.FC<{
  value: Outfit;
  current: Outfit;
  label: string;
  onSelect: (value: Outfit) => void;
}> = ({ value, current, label, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(value)}
    aria-pressed={current === value}
    className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
      current === value
        ? 'border-[#d8b76b] bg-[#d8b76b]/15 text-[#f4d891]'
        : 'border-white/10 bg-white/[0.025] text-[#b8c0cd] hover:border-white/25 hover:text-white'
    }`}
  >
    {label}
  </button>
);

export const CharacterReviewPage: React.FC = () => {
  const [outfit, setOutfit] = useState<Outfit>('prince');
  const [animation, setAnimation] = useState<PlayerAnimState>('idle');
  const [cameraView, setCameraView] = useState<CameraView>('front');
  const [autoRotate, setAutoRotate] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const activeAnimationLabel = useMemo(
    () => ANIMATION_OPTIONS.find((option) => option.value === animation)?.label ?? 'Idle',
    [animation]
  );

  const returnToGame = () => {
    window.location.assign(window.location.pathname);
  };

  return (
    <main className="fixed inset-0 z-[120] flex min-h-0 flex-col overflow-hidden bg-[#090c13] text-[#f2eee5]">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0e131d] px-4 py-3 md:px-6">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#c9a65b]">
            Dhruvendra · Character production
          </p>
          <h1 className="mt-1 truncate font-display text-lg tracking-wide md:text-xl">
            Character Review Studio
          </h1>
        </div>
        <button
          type="button"
          onClick={returnToGame}
          className="shrink-0 rounded-lg border border-white/15 px-3 py-2 text-xs text-[#d8dce5] transition-colors hover:border-[#d8b76b]/70 hover:text-white md:px-4 md:text-sm"
        >
          Return to game
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section className="relative min-h-[48vh] flex-1 bg-[#090c13] lg:min-h-0">
          <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/10 bg-[#0b1019]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#bec7d6] backdrop-blur">
              Studio lighting
            </span>
            <span className="rounded-full border border-[#d8b76b]/25 bg-[#0b1019]/85 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-[#e2c47f] backdrop-blur">
              {outfit} outfit
            </span>
          </div>

          <Canvas
            shadows
            dpr={[1, 1.75]}
            camera={{ fov: 36, near: 0.1, far: 60, position: CAMERA_PRESETS.front }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <ReviewScene
              outfit={outfit}
              animation={animation}
              cameraView={cameraView}
              autoRotate={autoRotate}
              controlsRef={controlsRef}
            />
          </Canvas>

          <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-[#0b1019]/80 px-4 py-2 text-center text-[10px] tracking-wide text-[#aeb7c5] backdrop-blur">
            Drag to orbit · Scroll to zoom · Select a view preset to inspect
          </div>
        </section>

        <aside className="flex w-full shrink-0 flex-col gap-5 overflow-y-auto border-t border-white/10 bg-[#0e131d] p-4 lg:w-[340px] lg:border-l lg:border-t-0 lg:p-5">
          <section>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8d9aae]">
              01 / Costume
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <OutfitButton value="prince" current={outfit} label="Prince" onSelect={setOutfit} />
              <OutfitButton value="traveler" current={outfit} label="Traveler" onSelect={setOutfit} />
              <OutfitButton value="awakened" current={outfit} label="Awakened" onSelect={setOutfit} />
            </div>
          </section>

          <section>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8d9aae]">
              02 / Camera review
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {([
                ['front', 'Front'],
                ['threeQuarter', '3 / 4'],
                ['profile', 'Profile'],
                ['rear', 'Back'],
              ] as [CameraView, string][]).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setCameraView(value)}
                  aria-pressed={cameraView === value}
                  className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                    cameraView === value
                      ? 'border-[#d8b76b] bg-[#d8b76b]/15 text-[#f4d891]'
                      : 'border-white/10 bg-white/[0.025] text-[#b8c0cd] hover:border-white/25 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setAutoRotate((value) => !value)}
              aria-pressed={autoRotate}
              className="mt-2 w-full rounded-lg border border-white/10 px-3 py-2 text-xs text-[#c1c9d6] hover:border-white/25"
            >
              {autoRotate ? 'Stop turntable rotation' : 'Start turntable rotation'}
            </button>
          </section>

          <section>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8d9aae]">
              03 / Animation preview
            </p>
            <label htmlFor="character-animation" className="sr-only">
              Character animation
            </label>
            <select
              id="character-animation"
              value={animation}
              onChange={(event) => setAnimation(event.target.value as PlayerAnimState)}
              className="mt-3 w-full rounded-lg border border-white/10 bg-[#151c29] px-3 py-2.5 text-sm text-[#e9e5dc] outline-none focus:border-[#d8b76b]"
            >
              {ANIMATION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-[#8592a5]">
              Previewing: <span className="text-[#d7c28e]">{activeAnimationLabel}</span>
            </p>
          </section>

          <section className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8d9aae]">
              04 / Asset diagnostics
            </p>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8e9aae]">Character</dt>
                <dd className="text-[#d8dce5]">Dhruvendra</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8e9aae]">Asset mode</dt>
                <dd className="text-[#e0c27b]">Procedural rig</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8e9aae]">Outfit</dt>
                <dd className="capitalize text-[#d8dce5]">{outfit}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[#8e9aae]">Animation state</dt>
                <dd className="text-[#d8dce5]">{activeAnimationLabel}</dd>
              </div>
            </dl>
          </section>

          <section className="mt-auto border-t border-white/10 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8d9aae]">
              Review checklist
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#aab4c3]">
              Check head and shoulder proportions, costume silhouette, accessory placement, cloak
              clearance, hand poses and foot contact in all three outfits.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
};
