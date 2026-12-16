import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getForestFloorPbr, getWoodPbr } from '../materials/proceduralTextures';
import { CharacterRig } from '../characters/CharacterRig';
import { InteractZone } from '../interactions/InteractableProp';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { AnimatedWaterSurface } from '../effects/WaterShader';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';
import { audioEngine } from '../audio/AudioEngine';

const LotusBlossom: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.4 + position[0]) * 0.04;
      ref.current.rotation.y += 0.003;
    }
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.45, 16]} />
        <meshStandardMaterial color="#1f4d36" roughness={0.65} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          position={[Math.cos((i / 8) * Math.PI * 2) * 0.14, 0.1, Math.sin((i / 8) * Math.PI * 2) * 0.14]}
          rotation={[0.48, (i / 8) * Math.PI * 2, 0]}
        >
          <coneGeometry args={[0.085, 0.24, 6]} />
          <meshStandardMaterial color="#f5eef8" emissive="#9fc5ff" emissiveIntensity={0.6} roughness={0.32} />
        </mesh>
      ))}
    </group>
  );
};

export const RealmMoonlitLake: React.FC = () => {
  const chapterFlags = useGameStore((s) => s.chapterFlags);
  const wood = useMemo(() => getWoodPbr('warm', 4), []);
  const shore = useMemo(() => getForestFloorPbr(6), []);

  const spokeAgnika = Boolean(chapterFlags['spoke_agnika']);
  const pluckedLotus = Boolean(chapterFlags['plucked_lotus']);

  useEffect(() => {
    useGameStore
      .getState()
      .setObjective('Cross the wooden bridge to the Moonlit Pavilion and speak with Agnika');
  }, []);

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0) return;
    const store = useGameStore.getState();
    if (onCompleteId === 'ch5_agnika_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.setFlag('spoke_agnika', true);
      store.grantRelic('flutePendant');
      audioEngine.playFluteCall();
      store.setObjective('Kneel by the western shore to pluck the Moonlit Lotus Petal');
      store.showToast('Received Agnika’s Silver Flute Pendant');
    } else if (onCompleteId === 'ch5_lotus_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.unlockPetal(2);
      store.addClue('Moonlit Lotus: "Where love and sacrifice meet under moon and stillness, the path is whole."');
      store.addMemory('Agnika played one final reed-flute song beneath the willow lanterns before parting.');
      store.triggerTransition(() => {
        store.loadChapter(6, 'mirror');
      });
    }
  }, [dialogueQueueLen, onCompleteId]);

  const lotuses: [number, number, number][] = [
    [-4, -0.1, 2],
    [5, -0.1, -2],
    [-6, -0.1, -9],
    [7, -0.1, -12],
    [-3.5, -0.1, 11],
    [4.5, -0.1, 10],
  ];

  return (
    <group>
      <color attach="background" args={['#091020']} />
      <fog attach="fog" args={['#091020', 22, 84]} />

      {/* Full Moon Sphere & Halo */}
      <mesh position={[0, 26, -56]}>
        <sphereGeometry args={[4.5, 24, 24]} />
        <meshBasicMaterial color="#eff6ff" />
      </mesh>

      <hemisphereLight args={['#8fb8eb', '#121c2b', 0.72]} />
      <directionalLight
        castShadow
        position={[0, 24, -40]}
        intensity={1.4}
        color="#c4ddff"
        shadow-mapSize={[2048, 2048]}
      />

      <AtmosphericParticles mode="lotus_mist" count={190} spread={26} height={6} />

      {/* Animated Custom GLSL Water Shader */}
      <AnimatedWaterSurface mode="lake" position={[0, -0.15, 0]} size={[160, 160]} />

      {/* Western Shore, Wooden Bridge with Railings, & Pavilion Platform */}
      <RigidBody type="fixed" friction={0.85}>
        <mesh receiveShadow position={[0, -0.45, 13]}>
          <boxGeometry args={[24, 1, 10]} />
          <meshStandardMaterial
            map={shore.map}
            normalMap={shore.normalMap}
            roughnessMap={shore.roughnessMap}
            color="#4a5e56"
            roughness={0.9}
          />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.05, 2]}>
          <boxGeometry args={[2.8, 0.25, 14]} />
          <meshStandardMaterial
            map={wood.map}
            normalMap={wood.normalMap}
            roughnessMap={wood.roughnessMap}
            roughness={0.7}
          />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.1, -9]}>
          <cylinderGeometry args={[6.2, 6.4, 0.3, 8]} />
          <meshStandardMaterial
            map={wood.map}
            normalMap={wood.normalMap}
            roughnessMap={wood.roughnessMap}
            roughness={0.65}
          />
        </mesh>
        <CuboidCollider args={[12, 3, 0.5]} position={[0, 2, 18.5]} />
      </RigidBody>

      {/* Bridge Side Posts & Railings */}
      {[-1.32, 1.32].map((rx, sideIdx) => (
        <group key={`rail-${sideIdx}`}>
          <mesh castShadow position={[rx, 0.55, 2]}>
            <boxGeometry args={[0.08, 0.08, 13.4]} />
            <meshStandardMaterial map={wood.map} roughness={0.72} />
          </mesh>
          {[-4, 0, 4, 8].map((rz, pIdx) => (
            <mesh key={pIdx} castShadow position={[rx, 0.35, rz]}>
              <cylinderGeometry args={[0.06, 0.07, 0.72, 8]} />
              <meshStandardMaterial map={wood.map} roughness={0.72} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Shore Willow Trees framing the lake */}
      {[-9.5, 9.5].map((wx, idx) => (
        <group key={`willow-${idx}`} position={[wx, 0, 14]}>
          <mesh castShadow position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.28, 0.45, 4.4, 8]} />
            <meshStandardMaterial color="#2c241d" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[0, 4.8, 0]}>
            <sphereGeometry args={[2.4, 10, 10]} />
            <meshStandardMaterial color="#182e2a" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Pavilion Corner Pillars, Double-Tiered Roof & Hanging Lanterns */}
      {[
        [-4.2, -13.2],
        [4.2, -13.2],
        [-4.2, -4.8],
        [4.2, -4.8],
      ].map(([px, pz], idx) => (
        <group key={idx} position={[px, 0.25, pz]}>
          <mesh castShadow position={[0, 1.9, 0]}>
            <cylinderGeometry args={[0.15, 0.18, 3.8, 10]} />
            <meshStandardMaterial map={wood.map} normalMap={wood.normalMap} roughness={0.68} />
          </mesh>
          <mesh position={[0, 2.7, 0]}>
            <sphereGeometry args={[0.18, 10, 10]} />
            <meshStandardMaterial color="#ffe09e" emissive="#ff9f38" emissiveIntensity={3.0} />
          </mesh>
          <pointLight color="#ffb057" intensity={3.4} distance={11} position={[0, 2.6, 0]} />
        </group>
      ))}
      <mesh castShadow position={[0, 4.4, -9]} rotation={[0, Math.PI / 8, 0]}>
        <coneGeometry args={[7.4, 1.9, 8]} />
        <meshStandardMaterial color="#1f2c3d" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, 5.5, -9]} rotation={[0, Math.PI / 8, 0]}>
        <coneGeometry args={[4.4, 1.4, 8]} />
        <meshStandardMaterial color="#27394f" roughness={0.72} />
      </mesh>

      {/* Floating Lotus Blossoms */}
      {lotuses.map((pos, idx) => (
        <LotusBlossom key={idx} position={pos} scale={idx % 2 === 0 ? 1.15 : 0.9} />
      ))}

      {/* Agnika at the Pavilion */}
      <InteractZone
        id="ch5_agnika"
        position={[0, 0.25, -10.5]}
        radius={3.0}
        label="Speak with Agnika"
        enabled={!spokeAgnika}
        markerColor="#a8d1ff"
        onInteract={() => {
          useGameStore.getState().startDialogue(
            STORY_DIALOGUES.ch5_agnika,
            'ch5_agnika_done',
            true,
            { position: [2.6, 1.85, -7.2], lookAt: [0, 1.45, -10.5], fov: 36 }
          );
        }}
      >
        <group rotation={[0, 0, 0]}>
          <CharacterRig
            characterId="agnika"
            animState={spokeAgnika ? 'playFlute' : 'idle'}
            weapon={spokeAgnika ? 'flute' : 'none'}
            emotion="tender"
          />
        </group>
      </InteractZone>

      {/* Moonlit Lotus Petal Clue on the Western Shore */}
      {spokeAgnika && !pluckedLotus && (
        <InteractZone
          id="ch5_lotus_clue"
          position={[-3.5, 0.05, 8.8]}
          radius={2.8}
          label="Pluck the Moonlit Lotus Petal"
          markerColor="#e8f3ff"
          onInteract={() => {
            useGameStore.getState().setFlag('plucked_lotus', true);
            useGameStore.getState().startDialogue(
              STORY_DIALOGUES.ch5_lotus_petal,
              'ch5_lotus_done',
              true,
              { position: [-1.2, 1.5, 11.2], lookAt: [-3.5, 0.3, 8.8], fov: 40 }
            );
          }}
        >
          <LotusBlossom position={[0, -0.1, 0]} scale={1.35} />
          <pointLight color="#cfe7ff" intensity={3.8} distance={8} position={[0, 0.5, 0]} />
        </InteractZone>
      )}
    </group>
  );
};
