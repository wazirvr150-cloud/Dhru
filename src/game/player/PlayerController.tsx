import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CapsuleCollider, RapierRigidBody, RigidBody, useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { CharacterRig } from '../characters/CharacterRig';
import { CombatSparks } from '../effects/CombatSparks';
import { inputState, playerRuntime, resetPlayerRuntime } from '../input/inputState';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../audio/AudioEngine';
import { CHAPTERS } from '../../story/storyData';

interface PlayerControllerProps {
  spawnPosition: [number, number, number];
  spawnYaw?: number;
  surfaceType?: 'marble' | 'stone' | 'sand' | 'wood' | 'forest';
  allowCombat?: boolean;
  hidePlayer?: boolean;
  playerRigidBodyRef: React.RefObject<RapierRigidBody | null>;
}

const _moveDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();

export const PlayerController: React.FC<PlayerControllerProps> = ({
  spawnPosition,
  spawnYaw = 0,
  surfaceType = 'marble',
  allowCombat = false,
  hidePlayer = false,
  playerRigidBodyRef,
}) => {
  const rbRef = playerRigidBodyRef;
  const visualGroupRef = useRef<THREE.Group>(null);
  const { world, rapier } = useRapier();

  const phase = useGameStore((s) => s.phase);
  const currentChapter = useGameStore((s) => s.currentChapter);
  const currentStage = useGameStore((s) => s.currentStage);
  const hasWoodenSword = useGameStore((s) => s.hasWoodenSword);
  const hasEmberBlade = useGameStore((s) => s.hasEmberBlade);
  const hasFlutePendant = useGameStore((s) => s.hasFlutePendant);
  const hp = useGameStore((s) => s.hp);
  const hydration = useGameStore((s) => s.hydration);
  const chapterFlags = useGameStore((s) => s.chapterFlags);

  const footstepTimerRef = useRef(0);
  const animStateRef = useRef(playerRuntime.animState);
  const [animState, setAnimState] = React.useState(playerRuntime.animState);
  const lastHurtHpRef = useRef(hp);

  // Teleport player to spawn when chapter/stage changes
  useEffect(() => {
    resetPlayerRuntime(spawnPosition[0], spawnPosition[1], spawnPosition[2], spawnYaw);
    if (rbRef.current) {
      rbRef.current.setTranslation(
        { x: spawnPosition[0], y: spawnPosition[1], z: spawnPosition[2] },
        true
      );
      rbRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
  }, [currentChapter, currentStage, spawnPosition[0], spawnPosition[1], spawnPosition[2], spawnYaw]);

  // Trigger brief hit animation when hp drops
  useEffect(() => {
    if (hp < lastHurtHpRef.current) {
      playerRuntime.hitFlashTimer = 0.28;
    }
    lastHurtHpRef.current = hp;
  }, [hp]);

  const outfit = CHAPTERS.find((c) => c.id === currentChapter)?.outfit || 'prince';

  const weapon: 'none' | 'wooden_sword' | 'ember_blade' =
    currentChapter === 4 && currentStage === 'yard' && hasWoodenSword
      ? 'wooden_sword'
      : hasEmberBlade && !(currentChapter === 8 && chapterFlags['sword_surrendered'])
        ? 'ember_blade'
        : hasWoodenSword && currentChapter === 4 && currentStage === 'cavern' && !hasEmberBlade
          ? 'wooden_sword'
          : 'none';

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const rb = rbRef.current;
    if (!rb) return;

    // Brief hit-stop freeze frame for weighty parry/heavy impact
    if (playerRuntime.hitStopTimer > 0) {
      playerRuntime.hitStopTimer -= dt;
      return;
    }

    const pos = rb.translation();
    const vel = rb.linvel();

    playerRuntime.position.x = pos.x;
    playerRuntime.position.y = pos.y;
    playerRuntime.position.z = pos.z;
    playerRuntime.velocity.x = vel.x;
    playerRuntime.velocity.y = vel.y;
    playerRuntime.velocity.z = vel.z;

    // Fall safety respawn
    if (pos.y < -14) {
      const rp = playerRuntime.respawnPoint;
      rb.setTranslation({ x: rp.x, y: rp.y, z: rp.z }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      useGameStore.getState().showToast('Returned safely to solid ground');
      return;
    }

    const store = useGameStore.getState();
    const canControl = phase === 'playing' && !store.activePuzzle && !store.journalOpen;

    // Ground detection via Rapier downward ray from slightly above feet
    const ray = new rapier.Ray({ x: pos.x, y: pos.y + 0.22, z: pos.z }, { x: 0, y: -1, z: 0 });
    const hit = world.castRay(ray, 0.38, true, undefined, undefined, undefined, rb);
    const grounded = hit !== null && hit.timeOfImpact <= 0.35 && vel.y < 3.5;

    if (grounded && !playerRuntime.wasGrounded && vel.y < -4.2) {
      playerRuntime.landSquishTimer = 0.14;
      audioEngine.playFootstep(surfaceType);
    }
    playerRuntime.wasGrounded = grounded;
    playerRuntime.grounded = grounded;
    playerRuntime.coyoteTimer = grounded ? 0.12 : Math.max(0, playerRuntime.coyoteTimer - dt);

    // Tick timers
    if (playerRuntime.attackCooldown > 0) playerRuntime.attackCooldown -= dt;
    if (playerRuntime.attackWindowTimer > 0) {
      playerRuntime.attackWindowTimer -= dt;
      playerRuntime.attackHitboxActive =
        playerRuntime.attackWindowTimer > 0.08 && playerRuntime.attackWindowTimer < 0.36;
    } else {
      playerRuntime.attackHitboxActive = false;
    }
    if (playerRuntime.comboResetTimer > 0) {
      playerRuntime.comboResetTimer -= dt;
      if (playerRuntime.comboResetTimer <= 0) playerRuntime.comboStep = 0;
    }
    if (playerRuntime.dodgeTimer > 0) playerRuntime.dodgeTimer -= dt;
    if (playerRuntime.hitFlashTimer > 0) playerRuntime.hitFlashTimer -= dt;
    if (playerRuntime.invulnerableTimer > 0) playerRuntime.invulnerableTimer -= dt;
    if (playerRuntime.landSquishTimer > 0) playerRuntime.landSquishTimer -= dt;
    if (playerRuntime.parryWindowTimer > 0) playerRuntime.parryWindowTimer -= dt;
    if (playerRuntime.parryCooldownTimer > 0) playerRuntime.parryCooldownTimer -= dt;
    if (playerRuntime.parrySuccessTimer > 0) playerRuntime.parrySuccessTimer -= dt;

    // Input Buffer timers (~180ms forgiveness)
    if (inputState.attackPressed) {
      inputState.attackPressed = false;
      playerRuntime.attackBufferTimer = 0.18;
    } else if (playerRuntime.attackBufferTimer > 0) {
      playerRuntime.attackBufferTimer -= dt;
    }

    if (inputState.heavyAttackPressed) {
      inputState.heavyAttackPressed = false;
      playerRuntime.heavyBufferTimer = 0.2;
    } else if (playerRuntime.heavyBufferTimer > 0) {
      playerRuntime.heavyBufferTimer -= dt;
    }

    if (inputState.specialPressed) {
      inputState.specialPressed = false;
      playerRuntime.dodgeBufferTimer = 0.18;
    } else if (playerRuntime.dodgeBufferTimer > 0) {
      playerRuntime.dodgeBufferTimer -= dt;
    }

    if (inputState.jumpPressed) {
      inputState.jumpPressed = false;
      playerRuntime.jumpBufferTimer = 0.16;
    } else if (playerRuntime.jumpBufferTimer > 0) {
      playerRuntime.jumpBufferTimer -= dt;
    }

    // Lock-on Toggle
    if (inputState.lockOnPressed) {
      inputState.lockOnPressed = false;
      if (allowCombat && playerRuntime.lockOnTargetAvailable) {
        playerRuntime.lockOnActive = !playerRuntime.lockOnActive;
        audioEngine.playInteractChime();
      } else {
        playerRuntime.lockOnActive = false;
      }
    }
    if (!playerRuntime.lockOnTargetAvailable) {
      playerRuntime.lockOnActive = false;
    }

    if (!canControl) {
      rb.setLinvel({ x: vel.x * 0.8, y: vel.y, z: vel.z * 0.8 }, true);
      const cutsceneAnim =
        currentChapter === 8 && chapterFlags['monk_kneeling']
          ? 'kneel'
          : currentChapter === 9 && currentStage === 'sanctuary' && phase === 'cutscene'
            ? 'kneel'
            : 'idle';
      if (animStateRef.current !== cutsceneAnim) {
        animStateRef.current = cutsceneAnim;
        setAnimState(cutsceneAnim);
      }
      if (visualGroupRef.current) {
        visualGroupRef.current.rotation.y = THREE.MathUtils.damp(
          visualGroupRef.current.rotation.y,
          playerRuntime.yaw,
          10,
          dt
        );
      }
      return;
    }

    // Read movement input
    let inX = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0) + inputState.touchMoveX;
    let inZ = (inputState.backward ? 1 : 0) - (inputState.forward ? 1 : 0) + inputState.touchMoveY;
    const len = Math.hypot(inX, inZ);
    if (len > 1) {
      inX /= len;
      inZ /= len;
    }

    // Camera-relative movement direction
    const camYaw = playerRuntime.cameraYaw;
    _forward.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    _right.set(Math.cos(camYaw), 0, -Math.sin(camYaw));
    _moveDir.set(0, 0, 0).addScaledVector(_forward, -inZ).addScaledVector(_right, inX);
    const moving = _moveDir.lengthSq() > 0.01;
    if (moving) _moveDir.normalize();

    const isBlocking = allowCombat && inputState.blockHeld && weapon !== 'none';

    // Timed Parry window opens on fresh block press (~240ms)
    if (inputState.blockJustPressed) {
      inputState.blockJustPressed = false;
      if (
        allowCombat &&
        weapon !== 'none' &&
        playerRuntime.parryCooldownTimer <= 0 &&
        playerRuntime.attackWindowTimer <= 0.05 &&
        playerRuntime.dodgeTimer <= 0
      ) {
        playerRuntime.parryWindowTimer = 0.24;
        playerRuntime.parryCooldownTimer = 0.55;
      }
    }

    // Handle Buffered Dodge (Q during combat)
    if (
      playerRuntime.dodgeBufferTimer > 0 &&
      allowCombat &&
      playerRuntime.dodgeTimer <= 0 &&
      store.stamina >= 16
    ) {
      // Allow Flame Warden Chapter 4 surrender priority when ready
      const surrenderReady =
        currentChapter === 4 &&
        currentStage === 'cavern' &&
        store.chapterFlags['warden_test_ready'] &&
        !store.chapterFlags['warden_defeated'];

      if (!surrenderReady) {
        playerRuntime.dodgeBufferTimer = 0;
        playerRuntime.dodgeTimer = 0.36;
        playerRuntime.invulnerableTimer = 0.42;
        playerRuntime.attackWindowTimer = 0;
        store.setStamina(store.stamina - 16);
        const dodgeDir = moving ? _moveDir : _forward;
        playerRuntime.yaw = Math.atan2(dodgeDir.x, dodgeDir.z);
        rb.setLinvel({ x: dodgeDir.x * 11.4, y: vel.y, z: dodgeDir.z * 11.4 }, true);
        audioEngine.playSwordSwing();
      }
    }

    // Helper: snap facing toward lock-on opponent on swing
    const snapTowardLockTarget = () => {
      if (playerRuntime.lockOnActive && playerRuntime.lockOnTargetAvailable) {
        const dx = playerRuntime.lockOnTargetPos.x - pos.x;
        const dz = playerRuntime.lockOnTargetPos.z - pos.z;
        if (Math.hypot(dx, dz) > 0.1) {
          playerRuntime.yaw = Math.atan2(dx, dz);
        }
      }
    };

    // Handle Heavy Attack (Buffered — R or Shift+Click)
    if (
      playerRuntime.heavyBufferTimer > 0 &&
      allowCombat &&
      weapon !== 'none' &&
      playerRuntime.attackCooldown <= 0 &&
      playerRuntime.dodgeTimer <= 0 &&
      !isBlocking &&
      store.stamina >= 22
    ) {
      playerRuntime.heavyBufferTimer = 0;
      playerRuntime.attackKind = 'heavy';
      playerRuntime.attackSwingId += 1;
      playerRuntime.attackCooldown = 0.62;
      playerRuntime.attackWindowTimer = 0.44;
      playerRuntime.comboStep = 0;
      store.setStamina(store.stamina - 22);
      snapTowardLockTarget();
      audioEngine.playSwordSwing();
      const lungeX = Math.sin(playerRuntime.yaw) * 5.6;
      const lungeZ = Math.cos(playerRuntime.yaw) * 5.6;
      rb.setLinvel({ x: lungeX, y: vel.y, z: lungeZ }, true);
    }

    // Handle Light Attack Combo (Buffered — Left Click)
    if (
      playerRuntime.attackBufferTimer > 0 &&
      allowCombat &&
      weapon !== 'none' &&
      playerRuntime.attackCooldown <= 0 &&
      playerRuntime.dodgeTimer <= 0 &&
      !isBlocking &&
      store.stamina >= 11
    ) {
      playerRuntime.attackBufferTimer = 0;
      playerRuntime.comboStep = (playerRuntime.comboStep + 1) % 2;
      playerRuntime.comboResetTimer = 1.1;
      playerRuntime.attackKind = playerRuntime.comboStep === 0 ? 'light1' : 'light2';
      playerRuntime.attackSwingId += 1;
      playerRuntime.attackCooldown = 0.36;
      playerRuntime.attackWindowTimer = 0.32;
      store.setStamina(store.stamina - 11);
      snapTowardLockTarget();
      audioEngine.playSwordSwing();
      const lungeX = Math.sin(playerRuntime.yaw) * 4.4;
      const lungeZ = Math.cos(playerRuntime.yaw) * 4.4;
      rb.setLinvel({ x: lungeX, y: vel.y, z: lungeZ }, true);
    }

    // Stamina regen
    if (!inputState.sprint && !isBlocking && playerRuntime.attackCooldown <= 0 && playerRuntime.dodgeTimer <= 0) {
      if (store.stamina < 100) {
        store.setStamina(store.stamina + 24 * dt);
      }
    }

    // Chapter 7 Desert Hydration drain
    if (currentChapter === 7 && !chapterFlags['basin_opened']) {
      const drainRate = moving ? 1.85 : 0.7;
      if (store.hydration > 0) {
        store.setHydration(store.hydration - drainRate * dt);
      }
    }

    // Compute horizontal target velocity
    const exhaustedFactor =
      currentChapter === 7 && hydration < 15 && !chapterFlags['basin_opened'] ? 0.55 : 1.0;
    const isSprinting =
      inputState.sprint && moving && !isBlocking && !playerRuntime.lockOnActive && store.stamina > 5;
    if (isSprinting) {
      store.setStamina(store.stamina - 14 * dt);
    }

    let speed = isBlocking ? 2.5 : isSprinting ? 7.9 : playerRuntime.lockOnActive ? 4.4 : 5.1;
    speed *= exhaustedFactor;

    let targetVx = vel.x;
    let targetVz = vel.z;

    if (playerRuntime.dodgeTimer <= 0 && playerRuntime.attackWindowTimer <= 0.1) {
      if (moving) {
        targetVx = THREE.MathUtils.damp(vel.x, _moveDir.x * speed, 15, dt);
        targetVz = THREE.MathUtils.damp(vel.z, _moveDir.z * speed, 15, dt);
      } else {
        targetVx = THREE.MathUtils.damp(vel.x, 0, 15, dt);
        targetVz = THREE.MathUtils.damp(vel.z, 0, 15, dt);
      }

      // Face locked opponent while strafing, otherwise face movement direction
      const desiredYaw =
        playerRuntime.lockOnActive && playerRuntime.lockOnTargetAvailable
          ? Math.atan2(
              playerRuntime.lockOnTargetPos.x - pos.x,
              playerRuntime.lockOnTargetPos.z - pos.z
            )
          : moving
            ? Math.atan2(_moveDir.x, _moveDir.z)
            : playerRuntime.yaw;

      let diff = desiredYaw - playerRuntime.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerRuntime.yaw += diff * Math.min(1, 15 * dt);
    }

    // Apply Skyfall Cliffs wind force unless blocking/bracing
    if (Math.abs(playerRuntime.windForceX) > 0.05) {
      const brace = inputState.blockHeld ? 0.25 : 1.0;
      targetVx += playerRuntime.windForceX * brace * dt * 6;
    }

    // Buffered + Coyote Jump
    let targetVy = vel.y;
    if (playerRuntime.jumpBufferTimer > 0 && playerRuntime.coyoteTimer > 0 && playerRuntime.dodgeTimer <= 0) {
      playerRuntime.jumpBufferTimer = 0;
      playerRuntime.coyoteTimer = 0;
      targetVy = 8.5;
      audioEngine.playFootstep(surfaceType);
    }

    rb.setLinvel({ x: targetVx, y: targetVy, z: targetVz }, true);

    // Determine Animation State
    let nextAnim: typeof animState = 'idle';
    if (playerRuntime.parrySuccessTimer > 0) nextAnim = 'parry';
    else if (playerRuntime.hitFlashTimer > 0) nextAnim = 'hit';
    else if (playerRuntime.dodgeTimer > 0) nextAnim = 'dodge';
    else if (playerRuntime.attackWindowTimer > 0) {
      nextAnim =
        playerRuntime.attackKind === 'heavy'
          ? 'attackHeavy'
          : playerRuntime.attackKind === 'light1'
            ? 'attack1'
            : 'attack2';
    } else if (isBlocking) nextAnim = 'block';
    else if (!grounded) nextAnim = vel.y > 0.5 ? 'jump' : 'fall';
    else if (playerRuntime.landSquishTimer > 0) nextAnim = 'land';
    else if (moving) nextAnim = isSprinting ? 'sprint' : 'run';

    if (animStateRef.current !== nextAnim) {
      animStateRef.current = nextAnim;
      playerRuntime.animState = nextAnim;
      setAnimState(nextAnim);
    }

    // Footstep Audio
    if (grounded && moving && playerRuntime.dodgeTimer <= 0) {
      footstepTimerRef.current -= dt * (isSprinting ? 1.55 : 1.0);
      if (footstepTimerRef.current <= 0) {
        footstepTimerRef.current = 0.35;
        audioEngine.playFootstep(surfaceType);
      }
    }

    // Smooth visual rotation
    if (visualGroupRef.current) {
      visualGroupRef.current.rotation.y = playerRuntime.yaw;
    }
  });

  return (
    <>
      <CombatSparks />
      <RigidBody
        ref={rbRef}
        type="dynamic"
        colliders={false}
        enabledRotations={[false, false, false]}
        position={spawnPosition}
        linearDamping={0.3}
        mass={1}
        name="player"
      >
        <CapsuleCollider args={[0.45, 0.34]} position={[0, 0.79, 0]} friction={0.15} restitution={0} />
        {!hidePlayer && (
          <group ref={visualGroupRef}>
            <CharacterRig
              characterId="dhruvendra"
              outfit={outfit}
              animState={animState}
              weapon={weapon}
              hasFlutePendant={hasFlutePendant}
              autoLookAtPlayer={false}
            />
            {weapon === 'ember_blade' && (
              <pointLight color="#ff7a2b" intensity={2.0} distance={5.5} position={[0.4, 1.1, 0.4]} />
            )}
          </group>
        )}
      </RigidBody>
    </>
  );
};
