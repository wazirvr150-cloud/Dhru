import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getAnantaMapTexture, getMarblePbr } from '../materials/proceduralTextures';
import { InteractZone } from '../interactions/InteractableProp';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';
import { audioEngine } from '../audio/AudioEngine';

export const RealmInnerSanctuary: React.FC = () => {
  const chapterFlags = useGameStore((s) => s.chapterFlags);
  const ivoryMarble = useMemo(() => getMarblePbr('ivory', 6), []);
  const anantaTex = useMemo(() => getAnantaMapTexture(), []);
  const chaliceRef = useRef<THREE.Group>(null);

  const communed = Boolean(chapterFlags['chalice_communed']);

  useEffect(() => {
    audioEngine.setTheme('sanctuary');
    useGameStore.getState().setObjective('Approach the Golden Chalice beneath the beam of sunlight');
  }, []);

  useFrame((state) => {
    if (chaliceRef.current) {
      chaliceRef.current.position.y = 1.45 + Math.sin(state.clock.elapsedTime * 1.8) * 0.08;
      chaliceRef.current.rotation.y += 0.01;
    }
  });

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0) return;
    if (onCompleteId === 'ch9_chalice_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      const store = useGameStore.getState();
      store.grantRelic('chalice');
      store.addMemory(
        'At the Heart of Stillness, the weightless Golden Chalice reflected the entire journey—revealing that the greatest treasure was within.'
      );
      store.triggerTransition(() => {
        store.setStage('palace');
      });
    }
  }, [dialogueQueueLen, onCompleteId]);

  return (
    <group>
      <color attach="background" args={['#121318']} />
      <fog attach="fog" args={['#121318', 16, 48]} />

      <hemisphereLight args={['#ffe8bd', '#1a1c24', 0.62]} />
      <spotLight
        castShadow
        position={[0, 18, -8]}
        angle={0.32}
        penumbra={0.65}
        intensity={18}
        color="#fff0c9"
        target-position={[0, 0, -8]}
      />

      <AtmosphericParticles mode="fireflies" count={150} spread={16} height={9} />

      {/* Circular Sanctuary Floor & Lotus-Carved Perimeter */}
      <RigidBody type="fixed" friction={0.85}>
        <mesh receiveShadow position={[0, -0.5, -4]}>
          <cylinderGeometry args={[15, 15, 1, 36]} />
          <meshStandardMaterial
            map={ivoryMarble.map}
            normalMap={ivoryMarble.normalMap}
            roughnessMap={ivoryMarble.roughnessMap}
            roughness={0.22}
          />
        </mesh>
        <CuboidCollider args={[15, 4, 0.6]} position={[0, 3, -19]} />
        <CuboidCollider args={[15, 4, 0.6]} position={[0, 3, 11]} />
        <CuboidCollider args={[0.6, 4, 15]} position={[-14.5, 3, -4]} />
        <CuboidCollider args={[0.6, 4, 15]} position={[14.5, 3, -4]} />
      </RigidBody>

      <mesh position={[0, 0.02, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.8, 32]} />
        <meshStandardMaterial map={anantaTex} roughness={0.35} metalness={0.35} />
      </mesh>

      {/* Circular Sanctuary Wall Pillars */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        if (Math.abs(Math.sin(angle)) < 0.25 && Math.cos(angle) > 0) return null;
        return (
          <mesh key={i} position={[Math.sin(angle) * 13, 4, -4 + Math.cos(angle) * 13]} castShadow>
            <cylinderGeometry args={[0.55, 0.65, 8, 14]} />
            <meshStandardMaterial
              map={ivoryMarble.map}
              normalMap={ivoryMarble.normalMap}
              color="#d8ccb4"
              roughness={0.35}
            />
          </mesh>
        );
      })}

      {/* Oculus Sunlight Shaft */}
      <mesh position={[0, 6.5, -8]}>
        <cylinderGeometry args={[1.6, 3.4, 14, 24, 1, true]} />
        <meshBasicMaterial color="#ffe9b0" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* White Marble Pedestal & Hovering Golden Chalice */}
      <InteractZone
        id="ch9_chalice"
        position={[0, 0, -8]}
        radius={3.0}
        label="Lift the Golden Chalice"
        enabled={!communed}
        markerColor="#ffe085"
        onInteract={() => {
          const store = useGameStore.getState();
          store.setFlag('chalice_communed', true);
          audioEngine.playFluteCall();
          store.startDialogue(
            STORY_DIALOGUES.ch9_chalice,
            'ch9_chalice_done',
            true,
            { position: [3.2, 2.1, -4.4], lookAt: [0, 1.5, -8], fov: 40 }
          );
        }}
      >
        <RigidBody type="fixed" colliders="hull">
          <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.7, 0.9, 1.1, 16]} />
            <meshStandardMaterial color="#f2ece1" roughness={0.18} />
          </mesh>
        </RigidBody>

        <group ref={chaliceRef} position={[0, 1.45, 0]}>
          {/* Chalice Cup */}
          <mesh castShadow position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.2, 0.08, 0.24, 18]} />
            <meshStandardMaterial color="#ffd463" metalness={0.96} roughness={0.1} emissive="#9c6c11" emissiveIntensity={0.35} />
          </mesh>
          {/* Chalice Stem & Base */}
          <mesh castShadow position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.035, 0.045, 0.16, 12]} />
            <meshStandardMaterial color="#ffd463" metalness={0.96} roughness={0.1} />
          </mesh>
          <mesh castShadow position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.13, 0.16, 0.05, 16]} />
            <meshStandardMaterial color="#ffd463" metalness={0.96} roughness={0.1} />
          </mesh>
          <pointLight color="#ffe28a" intensity={4.5} distance={10} />
        </group>
      </InteractZone>
    </group>
  );
};
