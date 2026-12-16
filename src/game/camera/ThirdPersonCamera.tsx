import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { inputState, playerRuntime } from '../input/inputState';
import { useGameStore } from '../../store/gameStore';

const _idealPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _shotOffset = new THREE.Vector3();

interface ThirdPersonCameraProps {
  playerRigidBodyRef: React.RefObject<RapierRigidBody | null>;
}

export const ThirdPersonCamera: React.FC<ThirdPersonCameraProps> = ({ playerRigidBodyRef }) => {
  const { camera } = useThree();
  const { world, rapier } = useRapier();

  const phase = useGameStore((s) => s.phase);
  const cutsceneCamera = useGameStore((s) => s.cutsceneCamera);
  const settings = useGameStore((s) => s.settings);

  const currentPosRef = useRef(new THREE.Vector3(0, 4, 8));
  const currentLookRef = useRef(new THREE.Vector3(0, 1.4, 0));

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const persp = camera as THREE.PerspectiveCamera;
    const store = useGameStore.getState();

    // 1. Multi-Shot Cutscene & Intro Camera Director
    if (cutsceneCamera) {
      const idx = store.dialogueIndex;
      const total = store.dialogueQueue.length;
      const currentChapter = store.currentChapter;
      const elapsed = state.clock.elapsedTime;

      _idealPos.set(...cutsceneCamera.position);
      _lookTarget.set(...cutsceneCamera.lookAt);

      let targetFov = cutsceneCamera.fov ?? 44;

      // For multi-line story scenes (beyond the Chapter 0 orbital flyover), vary framing per beat
      if (currentChapter !== 0 && total > 1) {
        const beat = idx % 3;
        _shotOffset.copy(_idealPos).sub(_lookTarget);
        const dist = _shotOffset.length();

        if (beat === 1) {
          // Reverse over-the-shoulder / angled closer shot
          const angle = 0.42;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const rx = _shotOffset.x * cos - _shotOffset.z * sin;
          const rz = _shotOffset.x * sin + _shotOffset.z * cos;
          _shotOffset.set(rx * 0.85, _shotOffset.y * 0.92, rz * 0.85);
          targetFov = Math.max(35, targetFov - 5);
        } else if (beat === 2) {
          // Subtle low dramatic close-up
          const angle = -0.32;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const rx = _shotOffset.x * cos - _shotOffset.z * sin;
          const rz = _shotOffset.x * sin + _shotOffset.z * cos;
          _shotOffset.set(rx * 0.76, Math.max(0.45, _shotOffset.y * 0.78), rz * 0.76);
          targetFov = Math.max(34, targetFov - 7);
        } else if (dist > 0.5) {
          // Gentle slow establishing crane drift
          _shotOffset.x += Math.sin(elapsed * 0.35) * 0.35;
        }
        _idealPos.copy(_lookTarget).add(_shotOffset);
      }

      currentPosRef.current.lerp(_idealPos, 1 - Math.exp(-3.4 * dt));
      currentLookRef.current.lerp(_lookTarget, 1 - Math.exp(-4.2 * dt));

      camera.position.copy(currentPosRef.current);
      camera.lookAt(currentLookRef.current);

      if (Math.abs(persp.fov - targetFov) > 0.1) {
        persp.fov = THREE.MathUtils.damp(persp.fov, targetFov, 3.8, dt);
        persp.updateProjectionMatrix();
      }
      return;
    }

    // 2. Active Third-Person Follow / Lock-On Camera
    const sens = settings.cameraSensitivity * 0.0028;
    const isLockedOn = phase === 'playing' && playerRuntime.lockOnActive && playerRuntime.lockOnTargetAvailable;

    if (phase === 'playing') {
      if (isLockedOn) {
        const tx = playerRuntime.lockOnTargetPos.x;
        const tz = playerRuntime.lockOnTargetPos.z;
        const dx = tx - playerRuntime.position.x;
        const dz = tz - playerRuntime.position.z;
        const desiredCamYaw = Math.atan2(-dx, -dz);
        let diff = desiredCamYaw - playerRuntime.cameraYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRuntime.cameraYaw += diff * Math.min(1, 7.5 * dt);
        playerRuntime.cameraPitch = THREE.MathUtils.damp(playerRuntime.cameraPitch, 0.28, 6, dt);
      } else {
        playerRuntime.cameraYaw -= inputState.yawDelta * sens;
        playerRuntime.cameraPitch = THREE.MathUtils.clamp(
          playerRuntime.cameraPitch + inputState.pitchDelta * sens,
          -0.18,
          1.15
        );
      }
      playerRuntime.cameraDistance = THREE.MathUtils.clamp(
        playerRuntime.cameraDistance + inputState.zoomDelta * 0.004,
        3.2,
        10.5
      );
    }
    inputState.yawDelta = 0;
    inputState.pitchDelta = 0;
    inputState.zoomDelta = 0;

    const px = playerRuntime.position.x;
    const py = playerRuntime.position.y;
    const pz = playerRuntime.position.z;

    const yaw = playerRuntime.cameraYaw;
    const pitch = playerRuntime.cameraPitch;
    const dist = isLockedOn ? Math.max(5.2, playerRuntime.cameraDistance) : playerRuntime.cameraDistance;

    const shoulder = isLockedOn ? Math.max(0.55, settings.shoulderOffset) : settings.shoulderOffset;
    const rightX = Math.cos(yaw) * shoulder;
    const rightZ = -Math.sin(yaw) * shoulder;

    if (isLockedOn) {
      const lx = THREE.MathUtils.lerp(px + rightX, playerRuntime.lockOnTargetPos.x, 0.36);
      const ly = THREE.MathUtils.lerp(py + 1.45, playerRuntime.lockOnTargetPos.y, 0.36);
      const lz = THREE.MathUtils.lerp(pz + rightZ, playerRuntime.lockOnTargetPos.z, 0.36);
      _lookTarget.set(lx, ly, lz);
    } else {
      _lookTarget.set(px + rightX, py + 1.45, pz + rightZ);
    }

    const horizDist = Math.cos(pitch) * dist;
    const vertDist = Math.sin(pitch) * dist;

    _idealPos.set(
      px + rightX + Math.sin(yaw) * horizDist,
      py + 1.45 + vertDist,
      pz + rightZ + Math.cos(yaw) * horizDist
    );

    // Camera wall collision avoidance using Rapier raycast
    _rayDir.copy(_idealPos).sub(_lookTarget);
    const maxDist = _rayDir.length();
    if (maxDist > 0.2) {
      _rayDir.normalize();
      const camRay = new rapier.Ray(
        { x: _lookTarget.x, y: _lookTarget.y, z: _lookTarget.z },
        { x: _rayDir.x, y: _rayDir.y, z: _rayDir.z }
      );
      // Exclude Dhruvendra's own rigid body so the ray can still detect walls
      // behind the player capsule instead of stopping at a self-hit.
      const hit = world.castRay(
        camRay,
        maxDist,
        true,
        undefined,
        undefined,
        undefined,
        playerRigidBodyRef.current ?? undefined
      );
      if (hit && hit.timeOfImpact < maxDist) {
        // Keep a small clearance from obstacles, including very close walls.
        const safeDistance = Math.max(0.15, hit.timeOfImpact - 0.3);
        _idealPos.copy(_lookTarget).addScaledVector(_rayDir, Math.min(maxDist, safeDistance));
      }
    }

    // Combat hit & parry shake
    if (playerRuntime.hitFlashTimer > 0 || playerRuntime.parrySuccessTimer > 0) {
      const mag = playerRuntime.parrySuccessTimer > 0 ? 0.1 : 0.16;
      _idealPos.x += (Math.random() - 0.5) * mag;
      _idealPos.y += (Math.random() - 0.5) * mag * 0.8;
    }

    currentPosRef.current.lerp(_idealPos, 1 - Math.exp(-14 * dt));
    currentLookRef.current.lerp(_lookTarget, 1 - Math.exp(-18 * dt));

    camera.position.copy(currentPosRef.current);
    camera.lookAt(currentLookRef.current);

    // Dynamic Sprint / Parry FOV modulation
    const targetFov =
      playerRuntime.animState === 'sprint' ? 58 : playerRuntime.parrySuccessTimer > 0 ? 46 : 50;
    if (Math.abs(persp.fov - targetFov) > 0.05) {
      persp.fov = THREE.MathUtils.damp(persp.fov, targetFov, 7, dt);
      persp.updateProjectionMatrix();
    }
  });

  return null;
};
