import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getAnantaMapTexture, getBasaltLavaPbr, getForestFloorPbr } from '../materials/proceduralTextures';
import { CharacterRig } from '../characters/CharacterRig';
import { InteractZone } from '../interactions/InteractableProp';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { AnimatedWaterSurface } from '../effects/WaterShader';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';
import { inputState, playerRuntime } from '../input/inputState';
import { audioEngine } from '../audio/AudioEngine';

const BanyanTree: React.FC<{ position: [number, number, number]; scale?: number }> = ({
  position,
  scale = 1,
}) => (
  <RigidBody type="fixed" colliders="hull" position={position}>
    <group scale={scale}>
      <mesh castShadow receiveShadow position={[0, 2.8, 0]}>
        <cylinderGeometry args={[0.65, 1.15, 5.6, 12]} />
        <meshStandardMaterial color="#33281e" roughness={0.92} />
      </mesh>
      <mesh castShadow position={[0, 6.0, 0]}>
        <sphereGeometry args={[3.4, 14, 10]} />
        <meshStandardMaterial color="#1f3b26" roughness={0.88} />
      </mesh>
      {[-1.6, 1.4].map((rx, idx) => (
        <mesh key={idx} position={[rx, 2.4, 0.6]}>
          <cylinderGeometry args={[0.08, 0.12, 4.8, 6]} />
          <meshStandardMaterial color="#3d3023" roughness={0.9} />
        </mesh>
      ))}
    </group>
  </RigidBody>
);

export const RealmForestAndCliffs: React.FC = () => {
  const currentStage = useGameStore((s) => s.currentStage);
  const chapterFlags = useGameStore((s) => s.chapterFlags);

  const forestPbr = useMemo(() => getForestFloorPbr(10), []);
  const basaltPbr = useMemo(() => getBasaltLavaPbr(false, 4), []);
  const anantaTex = useMemo(() => getAnantaMapTexture(), []);

  const isForest = currentStage === 'forest';
  const isCliffs = currentStage === 'cliffs';

  const causewayRevealed = Boolean(chapterFlags['causeway_revealed']);
  const windTimerRef = useRef(0);

  useEffect(() => {
    const store = useGameStore.getState();
    if (isForest) {
      audioEngine.setTheme('forest');
      store.setObjective('Approach the Monk at the Stone Altar in the Forest of Whispers');
    } else if (isCliffs) {
      audioEngine.setTheme('cliffs');
      store.setObjective(
        'Cross the Skyfall Cliff Ledge and press [Q] to invoke the Key of Silence',
        'Hold Right-Click to brace against storm wind gusts'
      );
    }
    return () => {
      playerRuntime.windForceX = 0;
    };
  }, [isForest, isCliffs]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    // Wind gust simulation & [Q] Key of Silence activation on Skyfall Cliffs
    if (isCliffs) {
      const store = useGameStore.getState();
      windTimerRef.current += dt;
      const gustStrength = Math.sin(windTimerRef.current * 0.9) > 0.35 ? 1.55 : 0.2;
      playerRuntime.windForceX = gustStrength;

      if (
        !store.chapterFlags['causeway_revealed'] &&
        playerRuntime.position.z < -8 &&
        inputState.specialPressed
      ) {
        inputState.specialPressed = false;
        store.setFlag('causeway_revealed', true);
        audioEngine.playInteractChime();
        store.showToast('The Key of Silence illuminates the hidden stone causeway!');
        store.setObjective('Cross the luminous Invisible Causeway to the Five-Petal Ananta Gate');
      }
    }
  });

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0) return;
    const store = useGameStore.getState();
    if (onCompleteId === 'ch8_monk_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.grantRelic('keyOfSilence');
      store.addMemory('Dhruvendra laid down the Ember Blade before the Monk and received the Key of Silence.');
      store.triggerTransition(() => {
        store.setStage('cliffs');
      });
    } else if (onCompleteId === 'ch8_gate_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.triggerTransition(() => {
        store.loadChapter(9, 'sanctuary');
      });
    }
  }, [dialogueQueueLen, onCompleteId]);

  if (isForest) {
    return (
      <group>
        <color attach="background" args={['#101a16']} />
        <fog attach="fog" args={['#101a16', 14, 48]} />

        <hemisphereLight args={['#79a88d', '#131d15', 0.65]} />
        <directionalLight castShadow position={[10, 22, 8]} intensity={1.2} color="#d6f0de" />
        <AtmosphericParticles mode="fireflies" count={150} spread={22} height={8} />

        {/* Forest Ground & Perimeter */}
        <RigidBody type="fixed" friction={0.9}>
          <mesh receiveShadow position={[0, -0.5, 0]}>
            <boxGeometry args={[70, 1, 70]} />
            <meshStandardMaterial
              map={forestPbr.map}
              normalMap={forestPbr.normalMap}
              roughnessMap={forestPbr.roughnessMap}
              roughness={0.92}
            />
          </mesh>
          <CuboidCollider args={[0.6, 5, 35]} position={[-22, 4, 0]} />
          <CuboidCollider args={[0.6, 5, 35]} position={[22, 4, 0]} />
          <CuboidCollider args={[35, 5, 0.6]} position={[0, 4, -22]} />
          <CuboidCollider args={[35, 5, 0.6]} position={[0, 4, 22]} />
        </RigidBody>

        {/* Massive Ancient Banyan Trees */}
        {[
          [-9, -6, 1.2],
          [9, -6, 1.15],
          [-12, 6, 1.0],
          [12, 6, 1.1],
          [-7, -16, 1.3],
          [7, -16, 1.25],
        ].map(([x, z, sc], idx) => (
          <BanyanTree key={idx} position={[x, 0, z]} scale={sc} />
        ))}

        {/* Raj Aryan */}
        <group position={[-3, 0, 5]} rotation={[0, 0.5, 0]}>
          <CharacterRig characterId="raj_aryan" weapon="staff" />
        </group>

        {/* Stone Altar & The Monk */}
        <InteractZone
          id="ch8_monk"
          position={[0, 0, -10]}
          radius={3.2}
          label="Kneel Before the Monk"
          enabled={!chapterFlags['monk_completed']}
          markerColor="#c7e8ff"
          onInteract={() => {
            useGameStore.getState().openPuzzle({
              type: 'monk_surrender',
              title: 'The Trial of Humility',
            });
          }}
        >
          <RigidBody type="fixed" colliders="cuboid">
            <mesh castShadow receiveShadow position={[0, 0.45, -1.2]}>
              <boxGeometry args={[2.2, 0.9, 1.1]} />
              <meshStandardMaterial color="#4f5659" roughness={0.8} />
            </mesh>
          </RigidBody>
          <CharacterRig characterId="monk" animState="kneel" emotion="calm" />
        </InteractZone>
      </group>
    );
  }

  // ================= SKYFALL CLIFFS & INVISIBLE CAUSEWAY =================
  return (
    <group>
      <color attach="background" args={['#1d2430']} />
      <fog attach="fog" args={['#1d2430', 18, 72]} />

      <hemisphereLight args={['#a8bfd9', '#19212b', 0.75]} />
      <directionalLight castShadow position={[18, 28, -14]} intensity={1.7} color="#ffe0b5" />
      <AtmosphericParticles mode="spray" count={220} spread={28} height={10} />

      {/* Churning Ocean Far Below */}
      <AnimatedWaterSurface mode="ocean" position={[0, -11, -18]} size={[180, 180]} />

      {/* Cliff Start Ledge, Narrow Winding Ledge, & Hidden Isle */}
      <RigidBody type="fixed" friction={0.88}>
        <mesh receiveShadow position={[0, -1, 4]}>
          <boxGeometry args={[8, 2, 10]} />
          <meshStandardMaterial
            map={basaltPbr.map}
            normalMap={basaltPbr.normalMap}
            roughnessMap={basaltPbr.roughnessMap}
            roughness={0.84}
          />
        </mesh>
        <mesh receiveShadow position={[0, -1, -7]}>
          <boxGeometry args={[2.6, 2, 13]} />
          <meshStandardMaterial
            map={basaltPbr.map}
            normalMap={basaltPbr.normalMap}
            roughnessMap={basaltPbr.roughnessMap}
            roughness={0.84}
          />
        </mesh>
        <mesh castShadow receiveShadow position={[-4.5, 4, -2]}>
          <boxGeometry args={[6.4, 14, 24]} />
          <meshStandardMaterial
            map={basaltPbr.map}
            normalMap={basaltPbr.normalMap}
            roughnessMap={basaltPbr.roughnessMap}
            roughness={0.9}
          />
        </mesh>

        <mesh receiveShadow position={[0, -1, -34]}>
          <cylinderGeometry args={[9, 10, 2, 18]} />
          <meshStandardMaterial
            map={basaltPbr.map}
            normalMap={basaltPbr.normalMap}
            roughnessMap={basaltPbr.roughnessMap}
            roughness={0.8}
          />
        </mesh>
      </RigidBody>

      {/* Magic Invisible Stone Causeway (Collider activates when Key of Silence is invoked) */}
      {causewayRevealed && (
        <RigidBody type="fixed" friction={0.9}>
          <mesh position={[0, -0.15, -19.5]}>
            <boxGeometry args={[2.4, 0.3, 14]} />
            <meshStandardMaterial
              color="#c8e3ff"
              emissive="#5da3e8"
              emissiveIntensity={1.1}
              transparent
              opacity={0.78}
            />
          </mesh>
        </RigidBody>
      )}

      {/* Key Invocation Shrine at Edge of Narrow Ledge */}
      {!causewayRevealed && (
        <InteractZone
          id="ch8_invoke_key"
          position={[0, 0, -12]}
          radius={3.0}
          label="Invoke the Key of Silence [E or Q]"
          keyHint="Q"
          markerColor="#b5deff"
          onInteract={() => {
            const store = useGameStore.getState();
            store.setFlag('causeway_revealed', true);
            audioEngine.playInteractChime();
            store.showToast('The Key of Silence illuminates the hidden stone causeway!');
            store.setObjective('Cross the luminous causeway to the Five-Petal Ananta Gate');
          }}
        >
          <pointLight color="#9dd3ff" intensity={3.5} distance={10} position={[0, 1.5, 0]} />
        </InteractZone>
      )}

      {/* Ancient Five-Petal Ananta Gate on the Hidden Isle */}
      <InteractZone
        id="ch8_ananta_gate"
        position={[0, 0, -39]}
        radius={3.6}
        label="Insert the Key of Silence into the Ananta Gate"
        markerColor="#ffd875"
        onInteract={() => {
          useGameStore.getState().startDialogue(
            STORY_DIALOGUES.ch8_cliffs,
            'ch8_gate_done',
            true,
            { position: [4, 2.5, -33], lookAt: [0, 2.2, -39], fov: 46 }
          );
        }}
      >
        <RigidBody type="fixed" colliders="cuboid">
          <mesh castShadow receiveShadow position={[0, 2.6, -0.8]}>
            <boxGeometry args={[5.4, 5.2, 1.0]} />
            <meshStandardMaterial color="#2a2d36" roughness={0.65} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 2.6, -0.26]}>
          <planeGeometry args={[3.4, 3.4]} />
          <meshStandardMaterial map={anantaTex} emissive="#d8a846" emissiveIntensity={0.4} />
        </mesh>
        <pointLight color="#ffd370" intensity={3.5} distance={12} position={[0, 2.6, 1]} />
      </InteractZone>
    </group>
  );
};
