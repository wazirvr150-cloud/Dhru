import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getBasaltLavaPbr, getSandstonePbr } from '../materials/proceduralTextures';
import { CharacterRig } from '../characters/CharacterRig';
import { CombatEnemy } from '../combat/CombatEnemy';
import { InteractZone } from '../interactions/InteractableProp';
import { AtmosphericParticles } from '../effects/AtmosphereEffects';
import { useGameStore } from '../../store/gameStore';
import { STORY_DIALOGUES } from '../../story/storyData';
import { inputState, playerRuntime } from '../input/inputState';
import { audioEngine } from '../audio/AudioEngine';

// Falling volcanic boulder hazard with Rapier dynamic physics
const FallingBoulder: React.FC<{ startPos: [number, number, number]; phaseOffset: number }> = ({
  startPos,
  phaseOffset,
}) => {
  const rbRef = useRef<RapierRigidBody>(null);
  const timerRef = useRef(phaseOffset);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const rb = rbRef.current;
    if (!rb) return;
    timerRef.current += dt;
    if (timerRef.current > 4.8) {
      timerRef.current = 0;
      rb.setTranslation({ x: startPos[0], y: startPos[1], z: startPos[2] }, true);
      rb.setLinvel({ x: 0, y: -1, z: 0 }, true);
    }
    const pos = rb.translation();
    const dist = Math.hypot(pos.x - playerRuntime.position.x, pos.z - playerRuntime.position.z);
    if (dist < 1.1 && Math.abs(pos.y - playerRuntime.position.y) < 1.3 && playerRuntime.invulnerableTimer <= 0) {
      playerRuntime.invulnerableTimer = 1.0;
      useGameStore.getState().damagePlayer(10);
      useGameStore.getState().showToast('Grazed by falling volcanic stone!');
    }
  });

  return (
    <RigidBody ref={rbRef} type="dynamic" colliders="ball" position={startPos} restitution={0.3}>
      <mesh castShadow>
        <dodecahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial color="#2a2224" roughness={0.85} />
      </mesh>
    </RigidBody>
  );
};

export const RealmTrialOfFire: React.FC = () => {
  const currentStage = useGameStore((s) => s.currentStage);
  const chapterFlags = useGameStore((s) => s.chapterFlags);

  const sandstone = useMemo(() => getSandstonePbr(6), []);
  const basalt = useMemo(() => getBasaltLavaPbr(false, 4), []);
  const lava = useMemo(() => getBasaltLavaPbr(true, 6), []);

  const [duelStarted, setDuelStarted] = useState(false);
  const [wardenStarted, setWardenStarted] = useState(false);
  const emberBladeRef = useRef<THREE.Group>(null);

  const isYard = currentStage === 'yard';
  const isCavern = currentStage === 'cavern';

  useEffect(() => {
    const store = useGameStore.getState();
    if (isYard) {
      store.grantRelic('woodenSword');
      store.setObjective(
        'Approach Veerath in the Training Ring',
        'L-Click: Light · R/Shift+Click: Heavy · R-Click: Timed Parry · Tab: Lock-On · Q: Dodge'
      );
      setDuelStarted(false);
    } else if (isCavern) {
      audioEngine.setTheme('cavern');
      store.setObjective('Cross the Cavern of Cinders to reach the Ember Blade Pedestal');
      setWardenStarted(false);
    }
  }, [isYard, isCavern]);

  // Listen for [Q] surrender input during Flame Warden climax
  useFrame((state) => {
    if (emberBladeRef.current) {
      emberBladeRef.current.position.y = 1.6 + Math.sin(state.clock.elapsedTime * 2.6) * 0.08;
    }
    const store = useGameStore.getState();
    if (
      isCavern &&
      wardenStarted &&
      store.chapterFlags['warden_test_ready'] &&
      !store.chapterFlags['warden_defeated'] &&
      inputState.specialPressed
    ) {
      inputState.specialPressed = false;
      store.setFlag('warden_defeated', true);
      store.setCombatHud(false);
      audioEngine.playInteractChime();
      store.grantRelic('emberBlade');
      store.unlockPetal(1);
      store.addMemory('In the Cavern of Cinders, Dhruvendra laid down his doubt and claimed the Ember Blade.');
      store.startDialogue(
        STORY_DIALOGUES.ch4_flame_warden_victory,
        'ch4_cavern_done',
        true,
        { position: [3.5, 2.6, -24], lookAt: [0, 1.5, -28], fov: 44 }
      );
    }
  });

  const dialogueQueueLen = useGameStore((s) => s.dialogueQueue.length);
  const onCompleteId = useGameStore((s) => s.onDialogueCompleteId);

  useEffect(() => {
    if (dialogueQueueLen > 0) return;
    const store = useGameStore.getState();
    if (onCompleteId === 'ch4_veerath_intro_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      setDuelStarted(true);
      store.setCombatHud(true, {
        name: 'Veerath',
        title: 'Childhood Friend & Rival',
        hp: 100,
        maxHp: 100,
      });
      store.setObjective(
        'Spar with Veerath',
        'L-Click: Light · R: Heavy · R-Click: Timed Parry · Tab: Lock-On · Q: Dodge'
      );
    } else if (onCompleteId === 'ch4_veerath_break_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.addMemory('Veerath shattered Dhruvendra’s wooden sword and severed their lifelong friendship.');
      store.triggerTransition(() => {
        store.setStage('cavern');
      });
    } else if (onCompleteId === 'ch4_warden_intro_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      setWardenStarted(true);
      store.setCombatHud(true, {
        name: 'The Flame Warden',
        title: 'Guardian of Doubt',
        hp: 100,
        maxHp: 100,
      });
      store.setObjective('Face the Flame Warden', 'Parry or Heavy Strike to stagger, then press [Q] when doubt breaks');
    } else if (onCompleteId === 'ch4_cavern_done') {
      useGameStore.setState({ onDialogueCompleteId: null });
      store.triggerTransition(() => {
        store.loadChapter(5, 'lake');
      });
    }
  }, [dialogueQueueLen, onCompleteId]);

  if (isYard) {
    return (
      <group>
        <color attach="background" args={['#382c26']} />
        <fog attach="fog" args={['#382c26', 24, 80]} />

        <hemisphereLight args={['#ffd79e', '#593e28', 0.8]} />
        <directionalLight castShadow position={[20, 26, 15]} intensity={2.0} color="#ffe0ad" shadow-mapSize={[2048, 2048]} />
        <AtmosphericParticles mode="dust" count={140} spread={22} height={7} />

        {/* Training Yard Ground & Perimeter */}
        <RigidBody type="fixed" friction={0.85}>
          <mesh receiveShadow position={[0, -0.5, 0]}>
            <boxGeometry args={[48, 1, 48]} />
            <meshStandardMaterial
              map={sandstone.map}
              normalMap={sandstone.normalMap}
              roughnessMap={sandstone.roughnessMap}
              color="#c49d72"
              roughness={0.82}
            />
          </mesh>
          <CuboidCollider args={[0.6, 4, 24]} position={[-18, 3, 0]} />
          <CuboidCollider args={[0.6, 4, 24]} position={[18, 3, 0]} />
          <CuboidCollider args={[24, 4, 0.6]} position={[0, 3, -18]} />
          <CuboidCollider args={[24, 4, 0.6]} position={[0, 3, 18]} />
        </RigidBody>

        {/* Stone Training Ring Border */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
          <ringGeometry args={[8.4, 9.2, 36]} />
          <meshStandardMaterial color="#8a5e36" roughness={0.8} />
        </mesh>

        {/* Practice Dummies & Weapon Racks */}
        {[-12, 12].map((x, idx) => (
          <RigidBody key={idx} type="fixed" colliders="cuboid" position={[x, 0, -6]}>
            <mesh castShadow position={[0, 1, 0]}>
              <cylinderGeometry args={[0.2, 0.25, 2, 8]} />
              <meshStandardMaterial color="#6e4727" roughness={0.8} />
            </mesh>
            <mesh castShadow position={[0, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.08, 1.4, 8]} />
              <meshStandardMaterial color="#6e4727" roughness={0.8} />
            </mesh>
          </RigidBody>
        ))}

        {/* Raj Aryan Watching from the Side */}
        <group position={[-10, 0, 4]} rotation={[0, 1.1, 0]}>
          <CharacterRig characterId="raj_aryan" weapon="staff" />
        </group>

        {/* Veerath Intro Trigger or Active Duel */}
        {!duelStarted && !chapterFlags['veerath_done'] && (
          <InteractZone
            id="ch4_veerath"
            position={[0, 0, -4]}
            radius={3.2}
            label="Step into the Ring with Veerath"
            onInteract={() => {
              useGameStore.getState().startDialogue(
                STORY_DIALOGUES.ch4_veerath_intro,
                'ch4_veerath_intro_done',
                true,
                { position: [4.5, 2.2, 1.5], lookAt: [0, 1.4, -3.5], fov: 42 }
              );
            }}
          >
            <group rotation={[0, 0, 0]}>
              <CharacterRig characterId="veerath" weapon="wooden_sword" emotion="stern" />
            </group>
          </InteractZone>
        )}

        {duelStarted && !chapterFlags['veerath_done'] && (
          <CombatEnemy
            id="veerath"
            name="Veerath"
            title="Rival Prince"
            startPos={[0, 0.2, -5]}
            maxHp={100}
            onDefeated={() => {
              const store = useGameStore.getState();
              store.setFlag('veerath_done', true);
              store.setCombatHud(false);
              store.startDialogue(
                STORY_DIALOGUES.ch4_veerath_break,
                'ch4_veerath_break_done',
                true,
                { position: [4.2, 2.0, -1], lookAt: [0, 1.3, -4], fov: 40 }
              );
            }}
          />
        )}
      </group>
    );
  }

  // ================= CAVERN OF CINDERS =================
  return (
    <group>
      <color attach="background" args={['#140806']} />
      <fog attach="fog" args={['#1a0906', 14, 54]} />

      <hemisphereLight args={['#ff7438', '#1c0a06', 0.55]} />
      <pointLight color="#ff5e14" intensity={6} distance={28} position={[0, 6, -10]} />
      <pointLight color="#ff8d2b" intensity={8} distance={26} position={[0, 6, -28]} />

      <AtmosphericParticles mode="embers" count={220} spread={26} height={12} />

      {/* Molten Lava Sea Below */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, -14]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial
          map={lava.map}
          normalMap={lava.normalMap}
          emissive="#ff4500"
          emissiveIntensity={1.9}
          roughness={0.4}
        />
      </mesh>

      {/* Basalt Entry Platform, Narrow Stone Bridge, & Boss Arena */}
      <RigidBody type="fixed" friction={0.85}>
        <mesh receiveShadow position={[0, -0.5, 4]}>
          <boxGeometry args={[10, 1, 12]} />
          <meshStandardMaterial
            map={basalt.map}
            normalMap={basalt.normalMap}
            roughnessMap={basalt.roughnessMap}
            roughness={0.82}
          />
        </mesh>
        <mesh receiveShadow position={[0, -0.5, -8]}>
          <boxGeometry args={[3.6, 1, 14]} />
          <meshStandardMaterial
            map={basalt.map}
            normalMap={basalt.normalMap}
            roughnessMap={basalt.roughnessMap}
            roughness={0.82}
          />
        </mesh>
        <mesh receiveShadow position={[0, -0.5, -26]}>
          <cylinderGeometry args={[12, 13, 1, 20]} />
          <meshStandardMaterial
            map={basalt.map}
            normalMap={basalt.normalMap}
            roughnessMap={basalt.roughnessMap}
            roughness={0.78}
          />
        </mesh>
      </RigidBody>

      <FallingBoulder startPos={[-0.6, 14, -5]} phaseOffset={0} />
      <FallingBoulder startPos={[0.7, 15, -11]} phaseOffset={2.2} />

      {[-9, 9].map((x, idx) => (
        <mesh key={idx} position={[x, 3, -26]} castShadow>
          <cylinderGeometry args={[1.2, 2.1, 12, 8]} />
          <meshStandardMaterial map={basalt.map} normalMap={basalt.normalMap} roughness={0.88} />
        </mesh>
      ))}

      <group position={[-3.2, 0, 2]} rotation={[0, 0.7, 0]}>
        <CharacterRig characterId="raj_aryan" weapon="staff" />
      </group>

      {/* Magma Pedestal & Ember Blade */}
      <group position={[0, 0, -29]}>
        <RigidBody type="fixed" colliders="hull">
          <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.8, 1.1, 1.1, 10]} />
            <meshStandardMaterial map={basalt.map} normalMap={basalt.normalMap} roughness={0.75} />
          </mesh>
        </RigidBody>
        {!chapterFlags['warden_defeated'] && (
          <group ref={emberBladeRef} position={[0, 1.6, 0]}>
            <mesh>
              <boxGeometry args={[0.07, 1.1, 0.03]} />
              <meshStandardMaterial color="#ff9933" emissive="#ff5500" emissiveIntensity={2.8} metalness={0.8} />
            </mesh>
            <pointLight color="#ff7722" intensity={4.5} distance={10} />
          </group>
        )}
      </group>

      {/* Flame Warden Encounter */}
      {!wardenStarted && !chapterFlags['warden_defeated'] && (
        <InteractZone
          id="ch4_warden_trigger"
          position={[0, 0, -23]}
          radius={3.8}
          label="Approach the Ember Blade"
          markerColor="#ff7e38"
          onInteract={() => {
            useGameStore.getState().startDialogue(
              STORY_DIALOGUES.ch4_flame_warden_intro,
              'ch4_warden_intro_done',
              true,
              { position: [4.5, 2.4, -20], lookAt: [0, 1.6, -26], fov: 46 }
            );
          }}
        >
          <CharacterRig characterId="flame_warden" weapon="spear" emotion="stern" />
        </InteractZone>
      )}

      {wardenStarted && !chapterFlags['warden_defeated'] && (
        <CombatEnemy
          id="flame_warden"
          name="The Flame Warden"
          title="Trial of Fire"
          startPos={[0, 0.2, -26]}
          maxHp={100}
        />
      )}
    </group>
  );
};
