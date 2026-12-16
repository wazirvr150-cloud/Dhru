import React, { useEffect, useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getAnantaMapTexture, getMarblePbr } from '../materials/proceduralTextures';
import { CharacterRig } from '../characters/CharacterRig';
import { InteractZone } from '../interactions/InteractableProp';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { AnimatedWaterSurface } from '../effects/WaterShader';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';

const MirrorFrame: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  glowColor?: string;
  isStarMirror?: boolean;
}> = ({ position, rotationY = 0, glowColor = '#9cc0ff', isStarMirror = false }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RigidBody type="fixed" colliders="cuboid">
      <mesh castShadow position={[0, 1.7, 0]}>
        <boxGeometry args={[2.1, 3.4, 0.25]} />
        <meshStandardMaterial color={isStarMirror ? '#c4d4f2' : '#4a5060'} metalness={0.82} roughness={0.22} />
      </mesh>
    </RigidBody>
    <mesh position={[0, 1.7, 0.14]}>
      <planeGeometry args={[1.65, 2.9]} />
      <meshStandardMaterial
        color={isStarMirror ? '#091024' : '#7ea2cf'}
        metalness={0.95}
        roughness={0.05}
        emissive={glowColor}
        emissiveIntensity={isStarMirror ? 0.8 : 0.3}
      />
    </mesh>
  </group>
);

export const RealmMirrorTemple: React.FC = () => {
  const chapterFlags = useGameStore((s) => s.chapterFlags);
  const marble = useMemo(() => getMarblePbr('obsidian', 6), []);
  const anantaTex = useMemo(() => getAnantaMapTexture(), []);

  const inspectedCount =
    (chapterFlags['shard_prince'] ? 1 : 0) +
    (chapterFlags['shard_warrior'] ? 1 : 0) +
    (chapterFlags['shard_seeker'] ? 1 : 0);

  const starUnlocked = Boolean(chapterFlags['star_mirror_solved']);

  useEffect(() => {
    useGameStore
      .getState()
      .setObjective(
        'Speak with Meera and inspect the Three Reflection Shards',
        'Uncover the identity behind every mask'
      );
  }, []);

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0) return;
    const store = useGameStore.getState();
    if (onCompleteId === 'ch6_meera_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.setFlag('spoke_meera', true);
      store.setObjective('Inspect the three Mirror Shards around the Silver Pool');
    } else if (onCompleteId === 'ch6_complete_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.unlockPetal(5);
      store.addClue('Ananta Map Complete: All five interlocking petals bloom under the full moon.');
      store.addMemory('Meera revealed the Crystalline Star Mirror; Dhruvendra united all five petals of the Ananta Map.');
      store.triggerTransition(() => {
        store.loadChapter(7, 'desert');
      });
    }
  }, [dialogueQueueLen, onCompleteId]);

  return (
    <group>
      <color attach="background" args={['#0c101b']} />
      <fog attach="fog" args={['#0c101b', 18, 60]} />

      <hemisphereLight args={['#a4c2ff', '#161b26', 0.68]} />
      <directionalLight castShadow position={[8, 22, 10]} intensity={1.35} color="#cce0ff" />

      <AtmosphericParticles mode="lotus_mist" count={170} spread={22} height={8} />

      {/* Half-Submerged Animated Lagoon & Temple Obsidian Marble Floor */}
      <AnimatedWaterSurface mode="lagoon" position={[0, -0.22, 0]} size={[120, 120]} />

      <RigidBody type="fixed" friction={0.85}>
        <mesh receiveShadow position={[0, -0.4, 0]}>
          <cylinderGeometry args={[16, 17, 0.8, 28]} />
          <meshStandardMaterial
            map={marble.map}
            normalMap={marble.normalMap}
            roughnessMap={marble.roughnessMap}
            roughness={0.22}
            metalness={0.18}
          />
        </mesh>
        <CuboidCollider args={[17, 4, 0.6]} position={[0, 3, -17]} />
        <CuboidCollider args={[17, 4, 0.6]} position={[0, 3, 17]} />
      </RigidBody>

      {/* Center Circular Silver Pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[3.4, 32]} />
        <meshStandardMaterial color="#bcd4f5" metalness={0.96} roughness={0.04} />
      </mesh>

      {/* Broken Marble Columns */}
      {[
        [-8, -6, 4.2],
        [8, -6, 3.1],
        [-9, 6, 4.8],
        [9, 6, 2.7],
      ].map(([x, z, h], idx) => (
        <RigidBody key={idx} type="fixed" colliders="hull" position={[x, 0, z]}>
          <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
            <cylinderGeometry args={[0.45, 0.5, h, 12]} />
            <meshStandardMaterial color="#585f6e" roughness={0.6} />
          </mesh>
        </RigidBody>
      ))}

      {/* Meera - The Silent Oracle */}
      <InteractZone
        id="ch6_meera"
        position={[0, 0, -4.2]}
        radius={2.8}
        label="Read Meera's Indigo Scroll"
        enabled={!chapterFlags['spoke_meera']}
        markerColor="#95b8ff"
        onInteract={() => {
          useGameStore.getState().startDialogue(
            STORY_DIALOGUES.ch6_meera_intro,
            'ch6_meera_done',
            true,
            { position: [2.8, 1.8, -1.5], lookAt: [0, 1.3, -4.2], fov: 40 }
          );
        }}
      >
        <CharacterRig characterId="meera" animState="kneel" emotion="mystic" />
      </InteractZone>

      {/* Three Reflection Shards */}
      <InteractZone
        id="ch6_shard_prince"
        position={[-7, 0, -1]}
        radius={2.6}
        label="Gaze into Shard I: The Royal Prince"
        markerColor="#e6c367"
        onInteract={() => {
          useGameStore.getState().setFlag('shard_prince', true);
          useGameStore.getState().showToast('Reflection I: Gold robes and a crown you chose to leave behind.');
        }}
      >
        <MirrorFrame position={[0, 0, 0]} rotationY={1.3} glowColor="#e6c367" />
      </InteractZone>

      <InteractZone
        id="ch6_shard_warrior"
        position={[7, 0, -1]}
        radius={2.6}
        label="Gaze into Shard II: The Torn Warrior"
        markerColor="#ff8a5c"
        onInteract={() => {
          useGameStore.getState().setFlag('shard_warrior', true);
          useGameStore.getState().showToast('Reflection II: A tattered cloak forged through fire and loss.');
        }}
      >
        <MirrorFrame position={[0, 0, 0]} rotationY={-1.3} glowColor="#ff8a5c" />
      </InteractZone>

      <InteractZone
        id="ch6_shard_seeker"
        position={[-5, 0, -10]}
        radius={2.6}
        label="Gaze into Shard III: The Hooded Seeker"
        markerColor="#9dc2ff"
        onInteract={() => {
          useGameStore.getState().setFlag('shard_seeker', true);
          useGameStore.getState().showToast('Reflection III: Unseen by the world, guided only by inner truth.');
        }}
      >
        <MirrorFrame position={[0, 0, 0]} rotationY={0.45} glowColor="#9dc2ff" />
      </InteractZone>

      {/* Crystalline Star Mirror (Final Identity Puzzle) */}
      <InteractZone
        id="ch6_star_mirror"
        position={[0, 0, -13.5]}
        radius={3.0}
        label={
          inspectedCount >= 1
            ? 'Approach the Crystalline Star Mirror'
            : 'Inspect the Mirror Shards first'
        }
        enabled={!starUnlocked && inspectedCount >= 1}
        markerColor="#d6e6ff"
        onInteract={() => {
          useGameStore.getState().openPuzzle({
            type: 'mirror_identity',
            title: 'The Mirror of the Self',
          });
        }}
      >
        <MirrorFrame position={[0, 0, 0]} rotationY={0} glowColor="#d6e6ff" isStarMirror />
        <mesh position={[0, 1.7, 0.2]} rotation={[0, 0, 0]}>
          <planeGeometry args={[1.3, 1.3]} />
          <meshBasicMaterial map={anantaTex} transparent opacity={starUnlocked ? 0.95 : 0.25} />
        </mesh>
        <pointLight color="#a9c9ff" intensity={4} distance={12} position={[0, 2, 1]} />
      </InteractZone>
    </group>
  );
};
