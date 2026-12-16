import React, { useEffect, useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getMarblePbr, getWoodPbr } from '../materials/proceduralTextures';
import { InteractZone } from '../interactions/InteractableProp';
import { CombatEnemy } from '../combat/CombatEnemy';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';
import { audioEngine } from '../audio/AudioEngine';

const Bookshelf: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0,
}) => {
  const wood = useMemo(() => getWoodPbr('dark', 2), []);
  return (
    <RigidBody type="fixed" position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow receiveShadow position={[0, 2.2, 0]}>
        <boxGeometry args={[4.2, 4.4, 0.9]} />
        <meshStandardMaterial
          map={wood.map}
          normalMap={wood.normalMap}
          roughnessMap={wood.roughnessMap}
          roughness={0.7}
        />
      </mesh>
      {[0.9, 1.8, 2.7, 3.6].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0.46]}>
          <boxGeometry args={[3.8, 0.45, 0.06]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#5c2822' : '#3a4a5e'} roughness={0.78} />
        </mesh>
      ))}
    </RigidBody>
  );
};

export const RealmGrandLibrary: React.FC = () => {
  const chapterFlags = useGameStore((s) => s.chapterFlags);
  const marble = useMemo(() => getMarblePbr('ivory', 8), []);
  const wood = useMemo(() => getWoodPbr('warm', 2), []);

  const hasScroll = Boolean(chapterFlags['library_scroll_found']);
  const spokeRaven = Boolean(chapterFlags['raven_whispered']);

  useEffect(() => {
    const store = useGameStore.getState();
    store.setObjective(
      'Avoid the patrolling Sentinel and unlock the Crimson Archive Cabinet',
      'Hide behind bookshelves when the guard turns'
    );
  }, []);

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0) return;
    if (onCompleteId === 'ch2_raven_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      const store = useGameStore.getState();
      store.addMemory('Discovered the 1st petal fragment of the Ananta Map and heard the Raven Statue whisper.');
      store.triggerTransition(() => {
        store.loadChapter(3, 'ramparts');
      });
    }
  }, [dialogueQueueLen, onCompleteId]);

  const handleGuardDetected = () => {
    const store = useGameStore.getState();
    if (store.phase !== 'playing') return;
    store.showToast('Spotted by the Palace Guard! Slipping back to the entrance shadows...');
    store.startDialogue(STORY_DIALOGUES.ch2_guard_mutter, undefined, false);
    store.loadChapter(2, 'library');
  };

  return (
    <group>
      <color attach="background" args={['#11131b']} />
      <fog attach="fog" args={['#11131b', 18, 52]} />

      <hemisphereLight args={['#8aa4cf', '#221c16', 0.55]} />
      <directionalLight
        castShadow
        position={[14, 24, 8]}
        intensity={1.6}
        color="#ffdcb0"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
      />

      <AtmosphericParticles mode="dust" count={150} spread={20} height={7} />

      {/* Stained-Glass Sunbeams */}
      {[-8, 0, 8].map((z, i) => (
        <mesh key={i} position={[9, 4.5, z]} rotation={[0, 0, 0.55]}>
          <cylinderGeometry args={[0.9, 2.4, 11, 12, 1, true]} />
          <meshBasicMaterial
            color={i === 1 ? '#ffd782' : '#7ea8e6'}
            transparent
            opacity={0.09}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Floor & Walls */}
      <RigidBody type="fixed" friction={0.8}>
        <mesh receiveShadow position={[0, -0.5, 0]}>
          <boxGeometry args={[32, 1, 42]} />
          <meshStandardMaterial
            map={marble.map}
            normalMap={marble.normalMap}
            roughnessMap={marble.roughnessMap}
            roughness={0.32}
          />
        </mesh>
        <CuboidCollider args={[0.6, 5, 21]} position={[-15, 4, 0]} />
        <CuboidCollider args={[0.6, 5, 21]} position={[15, 4, 0]} />
        <CuboidCollider args={[15, 5, 0.6]} position={[0, 4, -20]} />
        <CuboidCollider args={[15, 5, 0.6]} position={[0, 4, 20]} />
      </RigidBody>

      {/* Towering Bookshelf Maze for Stealth */}
      <Bookshelf position={[-6.5, 0, 6]} />
      <Bookshelf position={[6.5, 0, 6]} />
      <Bookshelf position={[-6.5, 0, -2]} />
      <Bookshelf position={[6.5, 0, -2]} />
      <Bookshelf position={[0, 0, -9]} />
      <Bookshelf position={[-8, 0, -13]} rotationY={Math.PI / 2} />
      <Bookshelf position={[8, 0, -13]} rotationY={Math.PI / 2} />

      {/* Patrolling Palace Guard */}
      <CombatEnemy
        id="guard"
        name="Palace Sentinel"
        title="Night Watch"
        startPos={[0, 0.1, 2]}
        maxHp={100}
        patrolPoints={[
          [0, 0.1, 10],
          [0, 0.1, -4],
          [5, 0.1, -4],
          [5, 0.1, 10],
        ]}
        onDetectedPlayer={handleGuardDetected}
      />

      {/* Cold Bronze Brazier & Archive Cabinet */}
      <InteractZone
        id="ch2_cabinet"
        position={[0, 0, -15.5]}
        radius={2.6}
        label="Pick Lock & Decode Crimson Scroll"
        enabled={!hasScroll}
        onInteract={() => {
          useGameStore.getState().openPuzzle({
            type: 'library_cipher',
            title: 'The Five-Petal Ananta Cipher',
          });
        }}
      >
        <RigidBody type="fixed" colliders="cuboid">
          <mesh castShadow receiveShadow position={[0, 1.1, -0.6]}>
            <boxGeometry args={[1.8, 2.2, 0.9]} />
            <meshStandardMaterial
              map={wood.map}
              normalMap={wood.normalMap}
              roughnessMap={wood.roughnessMap}
              roughness={0.65}
            />
          </mesh>
        </RigidBody>
        {/* Bronze Brazier beside it */}
        <mesh castShadow position={[1.4, 0.45, 0]}>
          <cylinderGeometry args={[0.4, 0.25, 0.9, 12]} />
          <meshStandardMaterial color="#7d5d32" metalness={0.82} roughness={0.35} />
        </mesh>
      </InteractZone>

      {/* Dust-covered Raven Statue */}
      <InteractZone
        id="ch2_raven"
        position={[-10.5, 0, -15.5]}
        radius={2.8}
        label={hasScroll ? 'Touch the Raven Statue' : 'Raven Statue (Find the Scroll first)'}
        enabled={hasScroll && !spokeRaven}
        markerColor="#8cb4ff"
        onInteract={() => {
          const store = useGameStore.getState();
          store.setFlag('raven_whispered', true);
          store.startDialogue(
            STORY_DIALOGUES.ch2_raven_whisper,
            'ch2_raven_done',
            true,
            { position: [-7.5, 2.1, -12], lookAt: [-10.5, 1.5, -15.5], fov: 42 }
          );
        }}
      >
        <RigidBody type="fixed" colliders="hull">
          <mesh castShadow position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.48, 0.6, 1.5, 10]} />
            <meshStandardMaterial color="#3c404a" roughness={0.75} />
          </mesh>
        </RigidBody>
        {/* Sculpted Raven Silhouette */}
        <group position={[0, 1.65, 0]} rotation={[0, 0.5, 0]}>
          <mesh castShadow position={[0, 0.2, 0]} rotation={[0.4, 0, 0]}>
            <coneGeometry args={[0.2, 0.55, 8]} />
            <meshStandardMaterial color="#16181f" roughness={0.45} metalness={0.25} />
          </mesh>
          <mesh castShadow position={[0, 0.48, 0.12]}>
            <sphereGeometry args={[0.13, 10, 10]} />
            <meshStandardMaterial color="#16181f" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.46, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.04, 0.18, 6]} />
            <meshStandardMaterial color="#4e525e" metalness={0.6} />
          </mesh>
        </group>
      </InteractZone>
    </group>
  );
};
