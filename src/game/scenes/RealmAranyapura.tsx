import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getAnantaMapTexture, getMarblePbr, getSandstonePbr } from '../materials/proceduralTextures';
import { CharacterRig } from '../characters/CharacterRig';
import { InteractZone } from '../interactions/InteractableProp';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';
import { audioEngine } from '../audio/AudioEngine';

const PalacePillar: React.FC<{ position: [number, number, number]; height?: number }> = ({
  position,
  height = 5.6,
}) => {
  const marble = useMemo(() => getMarblePbr('ivory', 2), []);
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
          <boxGeometry args={[1.18, 0.5, 1.18]} />
          <meshStandardMaterial
            map={marble.map}
            normalMap={marble.normalMap}
            roughnessMap={marble.roughnessMap}
            roughness={0.42}
          />
        </mesh>
        <mesh castShadow receiveShadow position={[0, height / 2 + 0.25, 0]}>
          <cylinderGeometry args={[0.36, 0.44, height - 0.5, 16]} />
          <meshStandardMaterial
            map={marble.map}
            normalMap={marble.normalMap}
            roughnessMap={marble.roughnessMap}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, height * 0.22, 0]}>
          <torusGeometry args={[0.45, 0.045, 8, 20]} />
          <meshStandardMaterial color="#d8ab4c" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0, height * 0.78, 0]}>
          <torusGeometry args={[0.41, 0.05, 8, 20]} />
          <meshStandardMaterial color="#d8ab4c" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, height + 0.1, 0]}>
          <boxGeometry args={[1.22, 0.45, 1.22]} />
          <meshStandardMaterial
            map={marble.map}
            normalMap={marble.normalMap}
            roughnessMap={marble.roughnessMap}
            roughness={0.38}
          />
        </mesh>
      </RigidBody>
    </group>
  );
};

// Cusped Indian Palace Arch spanning adjacent pillars
const PalaceArchSpan: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0,
}) => {
  const sandstone = useMemo(() => getSandstonePbr(2), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow position={[0, 5.2, 0]}>
        <boxGeometry args={[0.7, 0.6, 6.2]} />
        <meshStandardMaterial
          map={sandstone.map}
          normalMap={sandstone.normalMap}
          roughnessMap={sandstone.roughnessMap}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0, 4.75, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[2.5, 0.22, 8, 20, Math.PI]} />
        <meshStandardMaterial color="#dfc9a6" roughness={0.45} />
      </mesh>
    </group>
  );
};

const CourtyardFountain: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const waterRef = useRef<THREE.Mesh>(null);
  const marble = useMemo(() => getMarblePbr('ivory', 2), []);
  useFrame((state) => {
    if (waterRef.current) {
      waterRef.current.position.y = 0.44 + Math.sin(state.clock.elapsedTime * 2) * 0.018;
    }
  });
  return (
    <group position={position}>
      <RigidBody type="fixed" colliders="hull">
        <mesh castShadow receiveShadow position={[0, 0.26, 0]}>
          <cylinderGeometry args={[2.5, 2.75, 0.52, 28]} />
          <meshStandardMaterial
            map={marble.map}
            normalMap={marble.normalMap}
            roughness={0.36}
          />
        </mesh>
        <mesh position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.52, 0.08, 10, 28]} />
          <meshStandardMaterial color="#d8b05b" metalness={0.82} roughness={0.22} />
        </mesh>
      </RigidBody>
      <mesh ref={waterRef} position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.32, 28]} />
        <meshStandardMaterial color="#275c7a" roughness={0.08} metalness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.24, 0.48, 1.25, 16]} />
        <meshStandardMaterial color="#d4b05d" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh castShadow position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.75, 0.22, 0.28, 18]} />
        <meshStandardMaterial color="#d8b25e" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
};

export const RealmAranyapura: React.FC = () => {
  const currentChapter = useGameStore((s) => s.currentChapter);
  const currentStage = useGameStore((s) => s.currentStage);
  const chapterFlags = useGameStore((s) => s.chapterFlags);
  const phase = useGameStore((s) => s.phase);

  const ivoryMarble = useMemo(() => getMarblePbr('ivory', 8), []);
  const sandstone = useMemo(() => getSandstonePbr(6), []);
  const goldMarble = useMemo(() => getMarblePbr('gold', 4), []);
  const anantaTex = useMemo(() => getAnantaMapTexture(), []);

  const isNight = currentChapter === 1;
  const isDawnReturn = currentChapter === 9;

  useEffect(() => {
    if (currentChapter !== 0) return;
    const store = useGameStore.getState();
    store.setObjective('Witness the Kingdom of Aranyapura', 'Coronation eve');
    store.setCutsceneCamera({
      position: [0, 18, 34],
      lookAt: [0, 3, -6],
      fov: 48,
    });
    audioEngine.playFluteCall();
    store.startDialogue(
      STORY_DIALOGUES.intro_narration,
      'intro_complete',
      true,
      { position: [14, 11, 22], lookAt: [0, 2.5, -8], fov: 46 }
    );
  }, [currentChapter]);

  useEffect(() => {
    if (currentChapter === 1 && currentStage === 'chamber') {
      const store = useGameStore.getState();
      store.setObjective(
        'Speak with Malini or inspect the Crown Pedestal',
        'Then approach the Arched Window overlooking the forest'
      );
      audioEngine.playFluteCall();
    } else if (currentChapter === 3) {
      const store = useGameStore.getState();
      store.setObjective('Speak with Raj Aryan at the Eastern Ramparts');
    } else if (currentChapter === 9 && currentStage === 'palace') {
      const store = useGameStore.getState();
      store.setObjective('Approach the Royal Dais to share the Five Paths');
    }
  }, [currentChapter, currentStage]);

  useFrame((state) => {
    if (currentChapter === 0 && phase !== 'menu') {
      const t = state.clock.elapsedTime * 0.14;
      useGameStore.getState().setCutsceneCamera({
        position: [Math.sin(t) * 24, 12 + Math.cos(t * 0.7) * 3, Math.cos(t) * 26],
        lookAt: [0, 3.2, -5],
        fov: 46,
      });
    }
  });

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0 || !onCompleteId) return;
    const store = useGameStore.getState();
    if (onCompleteId === 'intro_complete') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.triggerTransition(() => {
        store.loadChapter(1, 'chamber');
      });
    } else if (onCompleteId === 'ch1_malini_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.setFlag('spoke_malini', true);
      store.setObjective('Approach the Arched Window to listen to the flute');
    } else if (onCompleteId === 'ch3_raj_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.addMemory('Raj Aryan revealed the four sanctuaries and warned of Veerath.');
      store.triggerTransition(() => {
        store.loadChapter(4, 'yard');
      });
    } else if (onCompleteId === 'ch9_palace_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.setFlag('speech_delivered', true);
      store.setObjective('Walk freely through the sunlit Palace Gates');
      store.showToast('The Five-Petal Mosaic glows beneath the Golden Chalice.');
    }
  }, [dialogueQueueLen, onCompleteId]);

  const skyColor = isNight ? '#070a14' : isDawnReturn ? '#322629' : '#26384d';

  return (
    <group>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 26, 98]} />

      <hemisphereLight
        args={[isNight ? '#6985b8' : '#ffd9a6', isNight ? '#1b1714' : '#574330', isNight ? 0.58 : 0.88]}
      />
      <directionalLight
        castShadow
        position={isNight ? [-18, 28, -22] : [22, 32, 18]}
        intensity={isNight ? 1.25 : 2.15}
        color={isNight ? '#a7c4f2' : '#ffe3b3'}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0004}
      />

      <AtmosphericParticles mode={isNight ? 'fireflies' : 'dust'} count={170} spread={28} height={9} />

      {/* Main Palace Marble Floor & Surrounding Citadel */}
      <RigidBody type="fixed" friction={0.8}>
        <mesh receiveShadow position={[0, -0.5, 0]}>
          <boxGeometry args={[44, 1, 56]} />
          <meshStandardMaterial
            map={ivoryMarble.map}
            normalMap={ivoryMarble.normalMap}
            roughnessMap={ivoryMarble.roughnessMap}
            roughness={0.32}
            metalness={0.05}
          />
        </mesh>
        <mesh receiveShadow position={[0, -1.2, 0]}>
          <boxGeometry args={[140, 1.2, 140]} />
          <meshStandardMaterial
            map={sandstone.map}
            normalMap={sandstone.normalMap}
            roughnessMap={sandstone.roughnessMap}
            roughness={0.85}
          />
        </mesh>
      </RigidBody>

      {/* Crimson Royal Carpet Runner down the Hall */}
      <mesh receiveShadow position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 24]} />
        <meshStandardMaterial color="#6e1a22" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.02, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.1, 32]} />
        <meshStandardMaterial map={anantaTex} roughness={0.4} metalness={0.35} />
      </mesh>

      {/* Boundary Colonnade Pillars + Spanning Arches */}
      {[-14, -7, 0, 7, 14].map((z) => (
        <React.Fragment key={z}>
          <PalacePillar position={[-11, 0, z]} />
          <PalacePillar position={[11, 0, z]} />
        </React.Fragment>
      ))}
      {[-10.5, -3.5, 3.5, 10.5].map((z) => (
        <React.Fragment key={`arch-${z}`}>
          <PalaceArchSpan position={[-11, 0, z]} />
          <PalaceArchSpan position={[11, 0, z]} />
        </React.Fragment>
      ))}

      {/* Back Throne / Window Wall with Central Arch */}
      <RigidBody type="fixed">
        <mesh castShadow receiveShadow position={[-7, 3.2, -18]}>
          <boxGeometry args={[8.5, 6.4, 1.2]} />
          <meshStandardMaterial
            map={sandstone.map}
            normalMap={sandstone.normalMap}
            roughnessMap={sandstone.roughnessMap}
            roughness={0.62}
          />
        </mesh>
        <mesh castShadow receiveShadow position={[7, 3.2, -18]}>
          <boxGeometry args={[8.5, 6.4, 1.2]} />
          <meshStandardMaterial
            map={sandstone.map}
            normalMap={sandstone.normalMap}
            roughnessMap={sandstone.roughnessMap}
            roughness={0.62}
          />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 5.4, -18]}>
          <boxGeometry args={[6.5, 2.0, 1.2]} />
          <meshStandardMaterial
            map={sandstone.map}
            normalMap={sandstone.normalMap}
            roughnessMap={sandstone.roughnessMap}
            roughness={0.62}
          />
        </mesh>
      </RigidBody>

      {/* Flanking Citadel Domes & Towers in Distance */}
      {[-22, 22].map((x, idx) => (
        <group key={`tower-${idx}`} position={[x, 0, -24]}>
          <mesh castShadow position={[0, 6, 0]}>
            <cylinderGeometry args={[2.2, 2.6, 12, 12]} />
            <meshStandardMaterial
              map={sandstone.map}
              normalMap={sandstone.normalMap}
              roughness={0.75}
            />
          </mesh>
          <mesh castShadow position={[0, 13.2, 0]}>
            <sphereGeometry args={[2.3, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            <meshStandardMaterial color="#d8b05b" metalness={0.75} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* Side Perimeter Colliders */}
      <RigidBody type="fixed">
        <CuboidCollider args={[0.6, 4, 28]} position={[-13, 3, 0]} />
        <CuboidCollider args={[0.6, 4, 28]} position={[13, 3, 0]} />
        <CuboidCollider args={[14, 4, 0.6]} position={[0, 3, 25]} />
      </RigidBody>

      {/* Royal Dais */}
      <RigidBody type="fixed">
        <mesh castShadow receiveShadow position={[0, 0.25, -12]}>
          <boxGeometry args={[8.2, 0.5, 6.2]} />
          <meshStandardMaterial
            map={goldMarble.map}
            normalMap={goldMarble.normalMap}
            roughnessMap={goldMarble.roughnessMap}
            roughness={0.32}
            metalness={0.22}
          />
        </mesh>
      </RigidBody>

      {/* Torchlight Braziers */}
      {[-5.5, 5.5].map((x, idx) => (
        <group key={idx} position={[x, 0, -10]}>
          <mesh castShadow position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.35, 0.22, 1.6, 12]} />
            <meshStandardMaterial color="#4a3822" metalness={0.82} roughness={0.32} />
          </mesh>
          <mesh position={[0, 1.72, 0]}>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshStandardMaterial color="#ff9d2e" emissive="#ff6b14" emissiveIntensity={3.2} />
          </mesh>
          <pointLight color="#ff8c2b" intensity={4.8} distance={15} position={[0, 2.2, 0]} />
        </group>
      ))}

      {/* Distant Forest & Mountain Silhouettes beyond the Arched Window */}
      <group position={[0, -0.5, -38]}>
        {Array.from({ length: 16 }).map((_, i) => (
          <mesh key={i} position={[(i - 7.5) * 4.4, 3.8, -(i % 3) * 4.5]} castShadow>
            <coneGeometry args={[2.3, 9.2, 8]} />
            <meshStandardMaterial color={isNight ? '#0e1a18' : '#1f3b2a'} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* ================= CHAPTER 0: INTRO AERIAL EXTRAS ================= */}
      {currentChapter === 0 && (
        <>
          <CourtyardFountain position={[0, 0, 5]} />
          <group position={[-4, 0, 2]} rotation={[0, 0.4, 0]}>
            <CharacterRig characterId="guard" weapon="spear" autoLookAtPlayer={false} />
          </group>
          <group position={[4, 0, 2]} rotation={[0, -0.4, 0]}>
            <CharacterRig characterId="guard" weapon="spear" autoLookAtPlayer={false} />
          </group>
          <group position={[0, 0.5, -12]}>
            <CharacterRig characterId="dhruvendra" outfit="prince" animState="idle" autoLookAtPlayer={false} />
          </group>
        </>
      )}

      {/* ================= CHAPTER 1A: ROYAL CHAMBER ================= */}
      {currentChapter === 1 && currentStage === 'chamber' && (
        <>
          <CourtyardFountain position={[0, 0, 6]} />

          <InteractZone
            id="ch1_crown"
            position={[0, 0.5, -12]}
            label="Inspect Royal Crown"
            onInteract={() => {
              useGameStore.getState().addMemory('The golden crown beside Dhruvendra’s bed felt strangely empty.');
              useGameStore.getState().startDialogue(
                [
                  {
                    speaker: 'Dhruvendra',
                    text: 'Gold. Jewels. Power. Why does this crown suddenly feel so empty?',
                    emotion: 'sorrow',
                  },
                ],
                undefined,
                false
              );
            }}
          >
            <mesh castShadow position={[0, 0.6, 0]}>
              <cylinderGeometry args={[0.35, 0.44, 1.1, 14]} />
              <meshStandardMaterial color="#27222b" roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.17, 0]}>
              <cylinderGeometry args={[0.32, 0.34, 0.1, 14]} />
              <meshStandardMaterial color="#7a1b22" roughness={0.85} />
            </mesh>
            <mesh position={[0, 1.28, 0]}>
              <torusGeometry args={[0.22, 0.05, 8, 22]} />
              <meshStandardMaterial
                color="#f0c351"
                metalness={0.95}
                roughness={0.14}
                emissive="#7d5810"
                emissiveIntensity={0.4}
              />
            </mesh>
          </InteractZone>

          <InteractZone
            id="ch1_malini"
            position={[-4.5, 0, -2]}
            label="Speak with Malini"
            enabled={!chapterFlags['spoke_malini']}
            onInteract={() => {
              useGameStore.getState().startDialogue(STORY_DIALOGUES.ch1_malini, 'ch1_malini_done', true);
            }}
          >
            <group rotation={[0, 0.6, 0]}>
              <CharacterRig characterId="malini" animState="idle" />
            </group>
          </InteractZone>

          <InteractZone
            id="ch1_window"
            position={[0, 0, -16.5]}
            radius={3.0}
            label="Listen to the Flute at the Window"
            markerColor="#7fb3ff"
            onInteract={() => {
              audioEngine.playFluteCall();
              useGameStore.getState().triggerTransition(() => {
                useGameStore.getState().setStage('dream');
              });
            }}
          >
            <pointLight color="#7ea8ff" intensity={2.8} distance={10} position={[0, 2.2, 0]} />
          </InteractZone>
        </>
      )}

      {/* ================= CHAPTER 3: EASTERN RAMPARTS ================= */}
      {currentChapter === 3 && (
        <>
          <CourtyardFountain position={[0, 0, 5]} />
          <InteractZone
            id="ch3_raj_aryan"
            position={[0, 0, -14]}
            radius={3.2}
            label="Speak with Raj Aryan"
            onInteract={() => {
              useGameStore.getState().addClue(
                'Raj Aryan named the four sanctuaries: Cavern of Cinders, Moonlit Lake, Ruined Temple, and Silent Lands.'
              );
              useGameStore.getState().startDialogue(
                STORY_DIALOGUES.ch3_raj_aryan,
                'ch3_raj_done',
                true,
                { position: [4.5, 2.4, -10], lookAt: [0, 1.5, -14.5], fov: 42 }
              );
            }}
          >
            <group rotation={[0, 0.2, 0]}>
              <CharacterRig characterId="raj_aryan" weapon="staff" emotion="mystic" />
            </group>
          </InteractZone>
        </>
      )}

      {/* ================= CHAPTER 9B: RETURN TO ARANYAPURA THRONE HALL ================= */}
      {currentChapter === 9 && currentStage === 'palace' && (
        <>
          <mesh position={[0, 8, -12]}>
            <cylinderGeometry args={[2.2, 4.0, 16, 20, 1, true]} />
            <meshBasicMaterial color="#ffe4a1" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>

          <group position={[-4.5, 0, -7]} rotation={[0, 0.6, 0]}>
            <CharacterRig characterId="raj_aryan" weapon="staff" emotion="mystic" />
          </group>
          <group position={[4.5, 0, -7]} rotation={[0, -0.6, 0]}>
            <CharacterRig characterId="malini" animState="idle" />
          </group>
          <group position={[-7, 0, 0]} rotation={[0, 1.2, 0]}>
            <CharacterRig characterId="guard" weapon="spear" />
          </group>
          <group position={[7, 0, 0]} rotation={[0, -1.2, 0]}>
            <CharacterRig characterId="guard" weapon="spear" />
          </group>

          <InteractZone
            id="ch9_dais"
            position={[0, 0.5, -12]}
            radius={3.2}
            label="Place the Golden Chalice & Key of Silence"
            enabled={!chapterFlags['speech_delivered']}
            onInteract={() => {
              useGameStore.getState().startDialogue(
                STORY_DIALOGUES.ch9_throne_hall,
                'ch9_palace_done',
                true,
                { position: [5, 2.8, -6.5], lookAt: [0, 1.6, -12], fov: 44 }
              );
            }}
          >
            {chapterFlags['speech_delivered'] && (
              <group position={[0, 0.6, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.14, 0.08, 0.36, 16]} />
                  <meshStandardMaterial
                    color="#f5c957"
                    metalness={0.95}
                    roughness={0.12}
                    emissive="#b37810"
                    emissiveIntensity={0.8}
                  />
                </mesh>
                <pointLight color="#ffd873" intensity={3.8} distance={11} />
              </group>
            )}
          </InteractZone>

          {chapterFlags['speech_delivered'] && (
            <InteractZone
              id="ch9_exit_gate"
              position={[0, 0, 16]}
              radius={3.5}
              label="Step Beyond the Palace Gates"
              markerColor="#ffd873"
              onInteract={() => {
                audioEngine.playFluteCall();
                useGameStore.getState().completeGame();
              }}
            >
              <pointLight color="#ffe29a" intensity={4} distance={14} position={[0, 3, 0]} />
            </InteractZone>
          )}
        </>
      )}
    </group>
  );
};
