import React, { useEffect, useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { getDesertSandPbr } from '../materials/proceduralTextures';
import { CharacterRig } from '../characters/CharacterRig';
import { InteractZone } from '../interactions/InteractableProp';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';

export const RealmSilentLands: React.FC = () => {
  const chapterFlags = useGameStore((s) => s.chapterFlags);
  const sandPbr = useMemo(() => getDesertSandPbr(12), []);

  const basinOpened = Boolean(chapterFlags['basin_opened']);

  useEffect(() => {
    const store = useGameStore.getState();
    store.setHydrationHud(true);
    store.setHydration(100);
    store.setObjective(
      'Endure the Silent Lands and search the gray dunes ahead',
      'Watch your hydration as you cross the Desert of Shades'
    );
    return () => {
      useGameStore.getState().setHydrationHud(false);
    };
  }, []);

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0) return;
    if (onCompleteId === 'ch7_mercy_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      const store = useGameStore.getState();
      store.grantRelic('silverPebble');
      store.addMemory('Shared water with a dying child in the Silent Lands; the Basin of Mercy opened and left a Silver Pebble.');
      store.setObjective('Drink from the Basin of Mercy and continue toward the Forest of Whispers');
    }
  }, [dialogueQueueLen, onCompleteId]);

  const dunes = useMemo(
    () => [
      [-14, -0.8, -6, 10, 2.6, 10],
      [14, -0.8, -10, 12, 3.0, 12],
      [-12, -0.8, -28, 11, 2.4, 11],
      [13, -0.8, -30, 11, 2.8, 11],
    ],
    []
  );

  return (
    <group>
      <color attach="background" args={[basinOpened ? '#3d4652' : '#585b62']} />
      <fog attach="fog" args={[basinOpened ? '#3d4652' : '#585b62', 16, 62]} />

      <hemisphereLight args={['#cfd6e3', '#36383d', 0.75]} />
      <directionalLight castShadow position={[16, 26, 12]} intensity={1.55} color="#e6ebf2" />

      <AtmosphericParticles mode="sand" count={basinOpened ? 90 : 250} spread={28} height={6} />

      {/* Ash-Gray Desert Sea & Perimeter */}
      <RigidBody type="fixed" friction={0.92}>
        <mesh receiveShadow position={[0, -0.5, -16]}>
          <boxGeometry args={[90, 1, 110]} />
          <meshStandardMaterial
            map={sandPbr.map}
            normalMap={sandPbr.normalMap}
            roughnessMap={sandPbr.roughnessMap}
            roughness={0.92}
          />
        </mesh>
        <CuboidCollider args={[0.6, 4, 55]} position={[-24, 3, -16]} />
        <CuboidCollider args={[0.6, 4, 55]} position={[24, 3, -16]} />
        <CuboidCollider args={[25, 4, 0.6]} position={[0, 3, 20]} />
        <CuboidCollider args={[25, 4, 0.6]} position={[0, 3, -52]} />
      </RigidBody>

      {/* Rolling Ash Dunes */}
      {dunes.map(([x, y, z, sx, sy, sz], idx) => (
        <mesh key={idx} position={[x, y, z]} scale={[sx, sy, sz]} receiveShadow>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial
            map={sandPbr.map}
            normalMap={sandPbr.normalMap}
            roughnessMap={sandPbr.roughnessMap}
            roughness={0.92}
          />
        </mesh>
      ))}

      {/* Ancient Ruined Obelisks */}
      {[
        [-7, -14],
        [7, -14],
        [-7, -34],
        [7, -34],
      ].map(([x, z], idx) => (
        <RigidBody key={idx} type="fixed" colliders="cuboid" position={[x, 0, z]}>
          <mesh castShadow receiveShadow position={[0, 2.4, 0]}>
            <boxGeometry args={[1.1, 4.8, 1.1]} />
            <meshStandardMaterial color="#363940" roughness={0.85} />
          </mesh>
        </RigidBody>
      ))}

      {/* Raj Aryan guiding */}
      <group position={[-3, 0, 4]} rotation={[0, 0.4, 0]}>
        <CharacterRig characterId="raj_aryan" weapon="staff" />
      </group>

      {/* Half-Buried Mysterious Child */}
      {!basinOpened && (
        <InteractZone
          id="ch7_child"
          position={[0, 0, -20]}
          radius={3.0}
          label="Kneel beside the Mysterious Child"
          markerColor="#cde4ff"
          onInteract={() => {
            useGameStore.getState().openPuzzle({
              type: 'desert_mercy',
              title: 'A Choice in the Silent Lands',
            });
          }}
        >
          <group position={[0, -0.25, 0]} rotation={[0.45, 0.2, 0]}>
            <CharacterRig characterId="child" animState="kneel" emotion="sorrow" />
          </group>
        </InteractZone>
      )}

      {/* Basin of Mercy (Appears after Compassion) */}
      {basinOpened && (
        <>
          <group position={[0, 0, -26]}>
            <RigidBody type="fixed" colliders="hull">
              <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
                <cylinderGeometry args={[1.6, 2.0, 1.0, 16]} />
                <meshStandardMaterial color="#3c434f" roughness={0.5} />
              </mesh>
            </RigidBody>
            <mesh position={[0, 1.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1.35, 24]} />
              <meshStandardMaterial color="#b5e0ff" emissive="#6cb8f5" emissiveIntensity={1.2} metalness={0.8} roughness={0.05} />
            </mesh>
            <pointLight color="#9ed7ff" intensity={5} distance={14} position={[0, 2, 0]} />
          </group>

          {/* Safe Passage Gate to Forest of Whispers */}
          <InteractZone
            id="ch7_exit"
            position={[0, 0, -40]}
            radius={3.4}
            label="Follow the Safe Passage to the Forest of Whispers"
            markerColor="#a8e0ff"
            onInteract={() => {
              useGameStore.getState().triggerTransition(() => {
                useGameStore.getState().loadChapter(8, 'forest');
              });
            }}
          >
            <mesh position={[0, 2.2, 0]}>
              <torusGeometry args={[2.2, 0.14, 10, 28, Math.PI]} />
              <meshStandardMaterial color="#9fc7eb" emissive="#4d82b5" emissiveIntensity={0.6} />
            </mesh>
          </InteractZone>
        </>
      )}
    </group>
  );
};
