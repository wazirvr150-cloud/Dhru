import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { isSoftwareWebGL } from '../materials/proceduralTextures';
import { StudioEnvironmentRig } from '../effects/AtmosphereEffects';
import { ThirdPersonCamera } from '../camera/ThirdPersonCamera';
import { PlayerController } from '../player/PlayerController';
import { RealmAranyapura } from '../scenes/RealmAranyapura';
import { RealmDreamForest } from '../scenes/RealmDreamForest';
import { RealmGrandLibrary } from '../scenes/RealmGrandLibrary';
import { RealmTrialOfFire } from '../scenes/RealmTrialOfFire';
import { RealmMoonlitLake } from '../scenes/RealmMoonlitLake';
import { RealmMirrorTemple } from '../scenes/RealmMirrorTemple';
import { RealmSilentLands } from '../scenes/RealmSilentLands';
import { RealmForestAndCliffs } from '../scenes/RealmForestAndCliffs';
import { RealmInnerSanctuary } from '../scenes/RealmInnerSanctuary';
import { CharacterRig } from '../characters/CharacterRig';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';

// Animated 3D backdrop when on Main Menu
const MenuBackdropScene: React.FC = () => {
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.16;
    state.camera.position.set(Math.sin(t) * 6.5, 2.2, Math.cos(t) * 6.5);
    state.camera.lookAt(0, 1.3, 0);
  });

/**
 * Lightweight renderer telemetry exposed on the canvas for browser QA.
 * This reports completed-frame draw statistics; it does not change rendering.
 */
const RendererHealthProbe: React.FC = () => {
  const { gl } = useThree();
  const lastUpdateRef = useRef(0);

  useFrame((state) => {
    if (state.clock.elapsedTime - lastUpdateRef.current < 0.5) return;

    const canvas = gl.domElement;
    canvas.dataset.rendererHeartbeat = String(Math.round(state.clock.elapsedTime * 1000));
    canvas.dataset.renderDrawCalls = String(gl.info.render.calls);
    canvas.dataset.renderTriangles = String(gl.info.render.triangles);
    canvas.dataset.webglContextLost = String(gl.getContext().isContextLost());
    lastUpdateRef.current = state.clock.elapsedTime;
  });

  return null;
};


  return (
    <group>
      <color attach="background" args={['#06080f']} />
      <fog attach="fog" args={['#06080f', 10, 35]} />
      <hemisphereLight args={['#8eb3eb', '#181410', 0.65]} />
      <directionalLight position={[6, 12, 8]} intensity={1.8} color="#ffd796" castShadow />
      <pointLight position={[-3, 3, -3]} intensity={3} color="#6ea5eb" />

      <AtmosphericParticles mode="fireflies" count={120} spread={12} height={6} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[12, 32]} />
        <meshStandardMaterial color="#181c26" roughness={0.28} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.4, 2.6, 36]} />
        <meshStandardMaterial color="#d9ac50" metalness={0.88} roughness={0.2} />
      </mesh>

      <group position={[0, 0, 0]}>
        <CharacterRig characterId="dhruvendra" outfit="prince" animState="idle" />
      </group>
    </group>
  );
};

interface SpawnConfig {
  pos: [number, number, number];
  yaw: number;
  surface: 'marble' | 'stone' | 'sand' | 'wood' | 'forest';
  combat: boolean;
  hidePlayer: boolean;
}

function getSpawnConfig(chapter: number, stage: string): SpawnConfig {
  if (chapter === 0) {
    return { pos: [0, 0.2, 10], yaw: Math.PI, surface: 'marble', combat: false, hidePlayer: true };
  }
  if (chapter === 1 && stage === 'chamber') {
    return { pos: [0, 0.2, 10], yaw: Math.PI, surface: 'marble', combat: false, hidePlayer: false };
  }
  if (chapter === 1 && stage === 'dream') {
    return { pos: [0, 0.2, 14], yaw: Math.PI, surface: 'forest', combat: false, hidePlayer: false };
  }
  if (chapter === 2) {
    return { pos: [0, 0.2, 15], yaw: Math.PI, surface: 'marble', combat: false, hidePlayer: false };
  }
  if (chapter === 3) {
    return { pos: [0, 0.2, 10], yaw: Math.PI, surface: 'stone', combat: false, hidePlayer: false };
  }
  if (chapter === 4 && stage === 'yard') {
    return { pos: [0, 0.2, 10], yaw: Math.PI, surface: 'stone', combat: true, hidePlayer: false };
  }
  if (chapter === 4 && stage === 'cavern') {
    return { pos: [0, 0.2, 7], yaw: Math.PI, surface: 'stone', combat: true, hidePlayer: false };
  }
  if (chapter === 5) {
    return { pos: [0, 0.2, 14], yaw: Math.PI, surface: 'wood', combat: false, hidePlayer: false };
  }
  if (chapter === 6) {
    return { pos: [0, 0.2, 12], yaw: Math.PI, surface: 'marble', combat: false, hidePlayer: false };
  }
  if (chapter === 7) {
    return { pos: [0, 0.2, 12], yaw: Math.PI, surface: 'sand', combat: false, hidePlayer: false };
  }
  if (chapter === 8 && stage === 'forest') {
    return { pos: [0, 0.2, 14], yaw: Math.PI, surface: 'forest', combat: false, hidePlayer: false };
  }
  if (chapter === 8 && stage === 'cliffs') {
    return { pos: [0, 0.2, 6], yaw: Math.PI, surface: 'stone', combat: false, hidePlayer: false };
  }
  if (chapter === 9 && stage === 'sanctuary') {
    return { pos: [0, 0.2, 6], yaw: Math.PI, surface: 'marble', combat: false, hidePlayer: false };
  }
  return { pos: [0, 0.2, 10], yaw: Math.PI, surface: 'marble', combat: false, hidePlayer: false };
}

export const GameWorld: React.FC<{ onCanvasElement?: (el: HTMLCanvasElement) => void }> = ({
  onCanvasElement,
}) => {
  const phase = useGameStore((s) => s.phase);
  const currentChapter = useGameStore((s) => s.currentChapter);
  const currentStage = useGameStore((s) => s.currentStage);
  const settings = useGameStore((s) => s.settings);
  const playerRigidBodyRef = useRef<RapierRigidBody | null>(null);

  const softwareGl = useMemo(() => isSoftwareWebGL(), []);
  const dpr = useMemo(() => {
    if (softwareGl) return 1;
    const base = Math.min(window.devicePixelRatio || 1, 2);
    return Math.max(0.65, base * settings.resolutionScale);
  }, [softwareGl, settings.resolutionScale]);

  const shadowsEnabled = !softwareGl && settings.shadowQuality !== 'off';
  // EffectComposer / UnrealBloomPass has produced an intermittent renderer recovery
  // on the deployed browser test matrix. Keep gameplay on the stable direct-render
  // path until the isolated post-processing diagnostic passes consistently.
  const spawn = getSpawnConfig(currentChapter, currentStage);

  // WebGL context loss safety listener
  useEffect(() => {
    const onLost = (e: Event) => {
      e.preventDefault();
    };
    window.addEventListener('webglcontextlost', onLost);
    return () => window.removeEventListener('webglcontextlost', onLost);
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full bg-[#06080f]">
      <Canvas
        shadows={shadowsEnabled}
        dpr={dpr}
        camera={{ fov: 50, near: 0.15, far: 160, position: [0, 4, 14] }}
        gl={{
          antialias: !softwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.domElement.id = 'game-render-canvas';
          gl.domElement.dataset.testid = 'game-render-canvas';
          onCanvasElement?.(gl.domElement);
        }}
      >
        <RendererHealthProbe />
        <StudioEnvironmentRig />
        <Suspense fallback={null}>
          {phase === 'menu' || phase === 'ending' ? (
            <MenuBackdropScene />
          ) : (
            <Physics gravity={[0, -22, 0]} key={`${currentChapter}-${currentStage}`}>
              <ThirdPersonCamera playerRigidBodyRef={playerRigidBodyRef} />
              <PlayerController
                playerRigidBodyRef={playerRigidBodyRef}
                spawnPosition={spawn.pos}
                spawnYaw={spawn.yaw}
                surfaceType={spawn.surface}
                allowCombat={spawn.combat}
                hidePlayer={spawn.hidePlayer}
              />

              {(currentChapter === 0 ||
                (currentChapter === 1 && currentStage === 'chamber') ||
                currentChapter === 3 ||
                (currentChapter === 9 && currentStage === 'palace')) && <RealmAranyapura />}

              {currentChapter === 1 && currentStage === 'dream' && <RealmDreamForest />}
              {currentChapter === 2 && <RealmGrandLibrary />}
              {currentChapter === 4 && <RealmTrialOfFire />}
              {currentChapter === 5 && <RealmMoonlitLake />}
              {currentChapter === 6 && <RealmMirrorTemple />}
              {currentChapter === 7 && <RealmSilentLands />}
              {currentChapter === 8 && <RealmForestAndCliffs />}
              {currentChapter === 9 && currentStage === 'sanctuary' && <RealmInnerSanctuary />}
            </Physics>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};
