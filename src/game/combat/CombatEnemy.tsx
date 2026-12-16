import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { CapsuleCollider, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { CharacterRig, AnimState } from '../characters/CharacterRig';
import { playerRuntime, triggerSparkBurst } from '../input/inputState';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../audio/AudioEngine';

interface CombatEnemyProps {
  id: 'veerath' | 'flame_warden' | 'guard';
  name: string;
  title: string;
  startPos: [number, number, number];
  maxHp: number;
  patrolPoints?: [number, number, number][];
  onDefeated?: () => void;
  onDetectedPlayer?: () => void;
  active?: boolean;
  surrendered?: boolean;
}

type BossMove = 'thrust' | 'sweep' | 'heavy_slam';

export const CombatEnemy: React.FC<CombatEnemyProps> = ({
  id,
  name,
  title,
  startPos,
  maxHp,
  patrolPoints,
  onDefeated,
  onDetectedPlayer,
  active = true,
  surrendered = false,
}) => {
  const rbRef = useRef<RapierRigidBody>(null);
  const visualRef = useRef<THREE.Group>(null);

  const [animState, setAnimState] = useState<AnimState>('idle');
  const animRef = useRef<AnimState>('idle');
  const hpRef = useRef(maxHp);
  const aiStateRef = useRef<'idle' | 'strafe' | 'chase' | 'windup' | 'strike' | 'recover' | 'stagger' | 'done'>('idle');
  const moveTypeRef = useRef<BossMove>('thrust');
  const strafeDirRef = useRef(1);
  const timerRef = useRef(0);
  const patrolIdxRef = useRef(0);
  const lastSwingIdRef = useRef(-1);
  const yawRef = useRef(Math.PI);

  const setAnimSafe = (next: AnimState) => {
    if (animRef.current !== next) {
      animRef.current = next;
      setAnimState(next);
    }
  };

  useEffect(() => {
    if (id !== 'guard' && active && !surrendered) {
      playerRuntime.lockOnTargetAvailable = true;
      playerRuntime.lockOnTargetPos = { x: startPos[0], y: startPos[1] + 1.2, z: startPos[2] };
    }
    return () => {
      if (id !== 'guard') {
        playerRuntime.lockOnTargetAvailable = false;
        playerRuntime.lockOnActive = false;
      }
    };
  }, [id, active, surrendered, startPos[0], startPos[1], startPos[2]]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const rb = rbRef.current;
    if (!rb || !active) return;

    if (playerRuntime.hitStopTimer > 0) return;

    const store = useGameStore.getState();
    const pos = rb.translation();
    const px = playerRuntime.position.x;
    const py = playerRuntime.position.y;
    const pz = playerRuntime.position.z;

    const dx = px - pos.x;
    const dz = pz - pos.z;
    const dist = Math.hypot(dx, dz);

    // 1. Stealth Guard Patrol (Chapter 2 Library)
    if (id === 'guard') {
      if (store.phase !== 'playing') {
        rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
        return;
      }
      const pts = patrolPoints || [startPos, [startPos[0], startPos[1], startPos[2] + 10]];
      const target = pts[patrolIdxRef.current];
      const tx = target[0] - pos.x;
      const tz = target[2] - pos.z;
      const tDist = Math.hypot(tx, tz);

      if (tDist < 0.6) {
        patrolIdxRef.current = (patrolIdxRef.current + 1) % pts.length;
      } else {
        const vx = (tx / tDist) * 2.25;
        const vz = (tz / tDist) * 2.25;
        rb.setLinvel({ x: vx, y: 0, z: vz }, true);
        yawRef.current = Math.atan2(vx, vz);
      }

      if (visualRef.current) visualRef.current.rotation.y = yawRef.current;
      setAnimSafe('walk');

      if (dist < 6.5 && Math.abs(py - pos.y) < 2) {
        const dirToPlayerX = dx / (dist || 1);
        const dirToPlayerZ = dz / (dist || 1);
        const forwardX = Math.sin(yawRef.current);
        const forwardZ = Math.cos(yawRef.current);
        const dot = dirToPlayerX * forwardX + dirToPlayerZ * forwardZ;
        if (dot > 0.68 && dist < 4.5) {
          onDetectedPlayer?.();
        }
      }
      return;
    }

    // Update lock-on target coordinates for camera & player facing
    playerRuntime.lockOnTargetAvailable = !surrendered && aiStateRef.current !== 'done';
    playerRuntime.lockOnTargetPos.x = pos.x;
    playerRuntime.lockOnTargetPos.y = pos.y + 1.25;
    playerRuntime.lockOnTargetPos.z = pos.z;

    // 2. Boss / Duel AI (Veerath & Flame Warden)
    if (surrendered || aiStateRef.current === 'done' || store.phase !== 'playing') {
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      setAnimSafe('idle');
      return;
    }

    // Face player
    if (dist > 0.1) {
      yawRef.current = Math.atan2(dx, dz);
    }
    if (visualRef.current) {
      visualRef.current.rotation.y = THREE.MathUtils.damp(visualRef.current.rotation.y, yawRef.current, 10, dt);
    }

    // Receive damage once per player swing (per-swing ID deduplication + directional check)
    if (
      playerRuntime.attackHitboxActive &&
      lastSwingIdRef.current !== playerRuntime.attackSwingId &&
      dist < (playerRuntime.attackKind === 'heavy' ? 2.95 : 2.65)
    ) {
      lastSwingIdRef.current = playerRuntime.attackSwingId;

      const isHeavy = playerRuntime.attackKind === 'heavy';
      const isStaggered = aiStateRef.current === 'stagger';
      const veerathBlockedLight =
        id === 'veerath' && !isHeavy && !isStaggered && aiStateRef.current === 'strafe' && Math.random() < 0.45;

      const midX = (pos.x + px) * 0.5;
      const midZ = (pos.z + pz) * 0.5;

      if (veerathBlockedLight) {
        audioEngine.playSwordClash(true);
        triggerSparkBurst(midX, 1.25, midZ, 'hit');
        setAnimSafe('block');
        store.showToast('Veerath deflected your light strike — use a Heavy Strike [R] or Parry!');
      } else {
        const baseDmg = id === 'veerath' ? 14 : 11;
        const dmg = Math.round(baseDmg * (isHeavy ? 1.75 : 1.0) * (isStaggered ? 1.35 : 1.0));
        hpRef.current = Math.max(10, hpRef.current - dmg);
        store.setEnemyHud({ hp: hpRef.current, maxHp });
        audioEngine.playSwordClash(id === 'veerath');
        triggerSparkBurst(midX, 1.2, midZ, id === 'flame_warden' ? 'ember' : 'hit');
        playerRuntime.hitStopTimer = isHeavy ? 0.055 : 0.025;

        // Heavy strikes or staggered hits break poise cleanly
        if (isHeavy || isStaggered || aiStateRef.current !== 'windup') {
          aiStateRef.current = 'stagger';
          timerRef.current = isHeavy ? 0.85 : 0.46;
          setAnimSafe(isHeavy ? 'stagger' : 'hit');
        }

        // Knockback impulse away from Dhruvendra
        const kb = isHeavy ? 4.5 : 2.4;
        rb.setLinvel({ x: -(dx / (dist || 1)) * kb, y: 0, z: -(dz / (dist || 1)) * kb }, true);

        // Veerath duel resolution
        if (id === 'veerath' && hpRef.current <= 28) {
          aiStateRef.current = 'done';
          playerRuntime.lockOnTargetAvailable = false;
          playerRuntime.lockOnActive = false;
          store.setEnemyHud({ hp: 28, telegraph: '' });
          onDefeated?.();
          return;
        }

        // Flame Warden reaches critical threshold -> surrender blade prompt
        if (id === 'flame_warden' && hpRef.current <= 35 && !store.chapterFlags['warden_test_ready']) {
          store.setFlag('warden_test_ready', true);
          store.showToast('The Flame Warden mirrors your doubt! Press [Q] to release your blade and face your fear.');
        }
      }
    }

    timerRef.current -= dt;
    const phaseTwo = id === 'flame_warden' && hpRef.current <= 65;

    switch (aiStateRef.current) {
      case 'idle':
      case 'chase': {
        if (dist > 2.45) {
          const spd = id === 'veerath' ? 4.1 : phaseTwo ? 3.8 : 3.2;
          rb.setLinvel({ x: (dx / (dist || 1)) * spd, y: 0, z: (dz / (dist || 1)) * spd }, true);
          setAnimSafe('run');
        } else if (id === 'veerath' && Math.random() < 0.45) {
          aiStateRef.current = 'strafe';
          strafeDirRef.current = Math.random() < 0.5 ? 1 : -1;
          timerRef.current = 0.75;
          setAnimSafe('block');
        } else {
          // Pick an attack move
          const roll = Math.random();
          moveTypeRef.current =
            id === 'flame_warden' && roll > 0.55
              ? 'heavy_slam'
              : roll > 0.45
                ? 'sweep'
                : 'thrust';
          rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
          aiStateRef.current = 'windup';
          timerRef.current =
            moveTypeRef.current === 'heavy_slam'
              ? phaseTwo
                ? 0.68
                : 0.85
              : id === 'veerath'
                ? 0.52
                : 0.65;
          setAnimSafe('block');

          const telegraph =
            moveTypeRef.current === 'heavy_slam'
              ? 'Flame Warden raises molten spear — Parry or Dodge [Q]!'
              : id === 'veerath'
                ? moveTypeRef.current === 'sweep'
                  ? 'Veerath winds up a sweeping slash!'
                  : 'Veerath coils for a serpent thrust!'
                : 'Flame Warden lunges through the embers!';
          store.setEnemyHud({ telegraph });
        }
        break;
      }
      case 'strafe': {
        const perpX = (-dz / (dist || 1)) * strafeDirRef.current;
        const perpZ = (dx / (dist || 1)) * strafeDirRef.current;
        rb.setLinvel({ x: perpX * 2.5, y: 0, z: perpZ * 2.5 }, true);
        setAnimSafe('block');
        if (timerRef.current <= 0 || dist > 3.6) {
          aiStateRef.current = 'chase';
        }
        break;
      }
      case 'windup': {
        rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
        if (timerRef.current <= 0) {
          aiStateRef.current = 'strike';
          timerRef.current = 0.34;
          setAnimSafe(moveTypeRef.current === 'heavy_slam' ? 'attackHeavy' : moveTypeRef.current === 'sweep' ? 'attack2' : 'attack1');
          audioEngine.playSwordSwing();
          store.setEnemyHud({ telegraph: '' });

          const reach = moveTypeRef.current === 'heavy_slam' ? 3.2 : 2.7;
          if (dist < reach && playerRuntime.invulnerableTimer <= 0) {
            const midX = (pos.x + px) * 0.5;
            const midZ = (pos.z + pz) * 0.5;

            if (playerRuntime.parryWindowTimer > 0) {
              // Timed Parry!
              audioEngine.playParryRing();
              triggerSparkBurst(midX, 1.35, midZ, 'parry');
              playerRuntime.parrySuccessTimer = 0.32;
              playerRuntime.hitStopTimer = 0.07;
              playerRuntime.invulnerableTimer = 0.45;
              store.setStamina(store.stamina + 28);
              store.showToast('Perfect Parry! Strike while staggered!');
              aiStateRef.current = 'stagger';
              timerRef.current = 1.35;
              setAnimSafe('stagger');
            } else if (playerRuntime.animState === 'block') {
              // Held guard absorbs most damage at stamina cost
              audioEngine.playSwordClash(id === 'veerath');
              triggerSparkBurst(midX, 1.25, midZ, 'hit');
              store.setStamina(store.stamina - 16);
              store.showToast('Guarded!');
              aiStateRef.current = 'recover';
              timerRef.current = 0.72;
            } else {
              const dmg = moveTypeRef.current === 'heavy_slam' ? 24 : id === 'veerath' ? 14 : 18;
              store.damagePlayer(dmg);
              audioEngine.playSwordClash(false);
              triggerSparkBurst(px, 1.2, pz, id === 'flame_warden' ? 'ember' : 'hit');
              if (useGameStore.getState().hp <= 0) {
                store.healPlayer(100);
                store.showToast('Recovered resolve—time your Parry [Right-Click] or Dodge [Q]!');
              }
            }
          }
        }
        break;
      }
      case 'strike': {
        const lunge = moveTypeRef.current === 'thrust' ? 3.6 : 2.2;
        rb.setLinvel({ x: (dx / (dist || 1)) * lunge, y: 0, z: (dz / (dist || 1)) * lunge }, true);
        if (timerRef.current <= 0) {
          aiStateRef.current = 'recover';
          timerRef.current = id === 'veerath' ? 0.68 : phaseTwo ? 0.62 : 0.85;
          setAnimSafe('idle');
        }
        break;
      }
      case 'recover':
      case 'stagger': {
        rb.setLinvel({ x: velX(rb) * 0.85, y: 0, z: velZ(rb) * 0.85 }, true);
        if (timerRef.current <= 0) {
          aiStateRef.current = 'chase';
        }
        break;
      }
    }
  });

  if (!active) return null;

  return (
    <RigidBody
      ref={rbRef}
      type="dynamic"
      colliders={false}
      enabledRotations={[false, false, false]}
      position={startPos}
      mass={3}
      linearDamping={2}
    >
      <CapsuleCollider args={[0.5, 0.38]} position={[0, 0.88, 0]} />
      <group ref={visualRef}>
        <CharacterRig
          characterId={id}
          animState={animState}
          weapon={id === 'veerath' ? 'wooden_sword' : 'spear'}
          emotion="stern"
          autoLookAtPlayer={false}
        />
      </group>
      {id === 'guard' && (
        <mesh position={[0, 0.04, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[1.6, 4.5, 16, 1, true]} />
          <meshBasicMaterial color="#e09a3c" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </RigidBody>
  );
};

function velX(rb: RapierRigidBody): number {
  return rb.linvel().x;
}
function velZ(rb: RapierRigidBody): number {
  return rb.linvel().z;
}
