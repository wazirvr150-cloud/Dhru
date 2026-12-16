import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getBasaltLavaPbr, getForestFloorPbr } from '../materials/proceduralTextures';
import { InteractZone } from '../interactions/InteractableProp';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';
import { audioEngine } from '../audio/AudioEngine';

export const RealmDreamForest: React.FC = () => {
  const chapterFlags = useGameStore((s) => s.chapterFlags);
  const floorPbr = useMemo(() => getForestFloorPbr(10), []);
  const basaltPbr = useMemo(() => getBasaltLavaPbr(false, 2), []);

  const orbRef = useRef<THREE.Mesh>(null);
  const orbTouched = Boolean(chapterFlags['orb_touched']);

  useEffect(() => {
    const store = useGameStore.getState();
    store.setObjective('Follow the distant flute melody to the Black Stone Pedestal');
    audioEngine.playFluteCall();
  }, []);

  useFrame((state) => {
    if (orbRef.current && !orbTouched) {
      orbRef.current.position.y = 1.65 + Math.sin(state.clock.elapsedTime * 2.4) * 0.12;
      orbRef.current.rotation.y += 0.015;
    }
  });

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0) return;
    if (onCompleteId === 'ch1_dream_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      const store = useGameStore.getState();
      store.addMemory('In the dream-forest, the glowing orb crumbled into ash: "To find the treasure, you must lose all that holds you."');
      store.triggerTransition(() => {
        store.loadChapter(2, 'library');
      });
    }
  }, [dialogueQueueLen, onCompleteId]);

  const trees = useMemo(() => {
    const arr: { x: number; z: number; h: number; tilt: number }[] = [];
    for (let i = 0; i < 32; i++) {
      const angle = (i / 32) * Math.PI * 2;
      const dist = 10 + (i % 4) * 5.5;
      if (Math.abs(Math.sin(angle)) < 0.22 && dist < 22) continue;
      arr.push({
        x: Math.cos(angle) * dist,
        z: Math.sin(angle) * dist - 6,
        h: 5.4 + (i % 3) * 2.2,
        tilt: ((i % 5) - 2) * 0.08,
      });
    }
    return arr;
  }, []);

  return (
    <group>
      <color attach="background" args={['#06070c']} />
      <fog attach="fog" args={['#06070c', 12, 42]} />

      <hemisphereLight args={['#3f517a', '#0c0d12', 0.48]} />
      <directionalLight castShadow position={[-12, 22, -16]} intensity={0.9} color="#8ba8de" />

      <AtmosphericParticles mode={orbTouched ? 'ash' : 'fireflies'} count={190} spread={22} height={8} />

      {/* Ground */}
      <RigidBody type="fixed" friction={0.9}>
        <mesh receiveShadow position={[0, -0.5, 0]}>
          <boxGeometry args={[80, 1, 80]} />
          <meshStandardMaterial
            map={floorPbr.map}
            normalMap={floorPbr.normalMap}
            roughnessMap={floorPbr.roughnessMap}
            color="#4a4e59"
            roughness={0.92}
          />
        </mesh>
      </RigidBody>

      {/* Twisted Dying Trees */}
      {trees.map((t, idx) => (
        <RigidBody key={idx} type="fixed" colliders="hull" position={[t.x, 0, t.z]}>
          <group rotation={[t.tilt, idx, t.tilt * 0.6]}>
            <mesh castShadow position={[0, t.h / 2, 0]}>
              <cylinderGeometry args={[0.18, 0.55, t.h, 8]} />
              <meshStandardMaterial color="#1d1a1f" roughness={0.92} />
            </mesh>
            <mesh castShadow position={[0.7, t.h * 0.72, 0]} rotation={[0, 0, -0.8]}>
              <cylinderGeometry args={[0.06, 0.16, 2.3, 6]} />
              <meshStandardMaterial color="#1a171c" roughness={0.92} />
            </mesh>
            <mesh castShadow position={[-0.6, t.h * 0.6, 0.3]} rotation={[0.4, 0, 0.75]}>
              <cylinderGeometry args={[0.06, 0.14, 2.0, 6]} />
              <meshStandardMaterial color="#1a171c" roughness={0.92} />
            </mesh>
          </group>
        </RigidBody>
      ))}

      {/* Black Stone Pedestal & Glowing Heart Orb */}
      <InteractZone
        id="ch1_dream_orb"
        position={[0, 0, -14]}
        radius={2.8}
        label="Touch the Pulsing Orb of Light"
        enabled={!orbTouched}
        markerColor="#ffd885"
        onInteract={() => {
          const store = useGameStore.getState();
          store.setFlag('orb_touched', true);
          audioEngine.playInteractChime();
          store.startDialogue(
            STORY_DIALOGUES.ch1_dream_orb,
            'ch1_dream_done',
            true,
            { position: [2.8, 2.1, -10.5], lookAt: [0, 1.4, -14], fov: 42 }
          );
        }}
      >
        <RigidBody type="fixed" colliders="hull">
          <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.62, 0.85, 1.1, 10]} />
            <meshStandardMaterial
              map={basaltPbr.map}
              normalMap={basaltPbr.normalMap}
              roughnessMap={basaltPbr.roughnessMap}
              roughness={0.68}
            />
          </mesh>
        </RigidBody>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.6, 1.8, 32]} />
          <meshStandardMaterial color="#d8ab4c" metalness={0.85} roughness={0.25} />
        </mesh>

        {!orbTouched ? (
          <>
            <mesh ref={orbRef} position={[0, 1.65, 0]}>
              <sphereGeometry args={[0.32, 20, 20]} />
              <meshStandardMaterial
                color="#fff3cc"
                emissive="#ffbb4d"
                emissiveIntensity={2.8}
                roughness={0.1}
              />
            </mesh>
            <pointLight color="#ffbe55" intensity={5.5} distance={14} position={[0, 1.7, 0]} />
          </>
        ) : (
          <mesh position={[0, 1.15, 0]}>
            <coneGeometry args={[0.35, 0.18, 12]} />
            <meshStandardMaterial color="#383a42" roughness={0.95} />
          </mesh>
        )}
      </InteractZone>
    </group>
  );
};
