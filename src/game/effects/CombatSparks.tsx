import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime } from '../input/inputState';

const SPARK_COUNT = 36;

interface SparkParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export const CombatSparks: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const lockRingRef = useRef<THREE.Mesh>(null);
  const lastEventIdRef = useRef(0);
  const hadActiveParticlesRef = useRef(false);

  const particles = useMemo<SparkParticle[]>(
    () =>
      Array.from({ length: SPARK_COUNT }, () => ({
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.4,
      })),
    []
  );

  const positions = useMemo(() => {
    const arr = new Float32Array(SPARK_COUNT * 3);
    for (let i = 0; i < SPARK_COUNT; i++) {
      arr[i * 3 + 1] = -50;
    }
    return arr;
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    // Spawn burst on new spark event
    if (playerRuntime.sparkEventId !== lastEventIdRef.current) {
      lastEventIdRef.current = playerRuntime.sparkEventId;
      const { x, y, z } = playerRuntime.sparkEventPos;
      const isParry = playerRuntime.sparkEventKind === 'parry';
      const speedScale = isParry ? 7.5 : 5.2;

      for (let i = 0; i < SPARK_COUNT; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.2) * Math.PI * 0.7;
        const spd = (0.4 + Math.random() * 0.8) * speedScale;
        particles[i].x = x;
        particles[i].y = y;
        particles[i].z = z;
        particles[i].vx = Math.cos(theta) * Math.cos(phi) * spd;
        particles[i].vy = Math.abs(Math.sin(phi)) * spd + 1.5;
        particles[i].vz = Math.sin(theta) * Math.cos(phi) * spd;
        particles[i].maxLife = isParry ? 0.55 : 0.36;
        particles[i].life = particles[i].maxLife;
      }

      if (pointsRef.current) {
        const mat = pointsRef.current.material as THREE.PointsMaterial;
        mat.color.set(
          isParry ? '#fff1a8' : playerRuntime.sparkEventKind === 'ember' ? '#ff6a1a' : '#ffcf70'
        );
        mat.size = isParry ? 0.2 : 0.14;
      }
    }

    // Update spark simulation
    if (pointsRef.current) {
      const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      let anyAlive = false;

      for (let i = 0; i < SPARK_COUNT; i++) {
        const p = particles[i];
        if (p.life > 0) {
          p.life = Math.max(0, p.life - dt);
          if (p.life > 0) {
            anyAlive = true;
            p.vy -= 14 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            arr[i * 3] = p.x;
            arr[i * 3 + 1] = p.y;
            arr[i * 3 + 2] = p.z;
          } else {
            arr[i * 3 + 1] = -50;
          }
        } else {
          arr[i * 3 + 1] = -50;
        }
      }

      // Upload the dynamic buffer only while particles are active or on the
      // final frame needed to hide the particles that just expired.
      if (anyAlive || hadActiveParticlesRef.current) {
        attr.needsUpdate = true;
      }
      hadActiveParticlesRef.current = anyAlive;
    }

    // Lock-on target reticle ring
    if (lockRingRef.current) {
      const showLock = playerRuntime.lockOnActive && playerRuntime.lockOnTargetAvailable;
      lockRingRef.current.visible = showLock;
      if (showLock) {
        lockRingRef.current.position.set(
          playerRuntime.lockOnTargetPos.x,
          0.08,
          playerRuntime.lockOnTargetPos.z
        );
        lockRingRef.current.rotation.z = state.clock.elapsedTime * 1.8;
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 6) * 0.08;
        lockRingRef.current.scale.set(pulse, pulse, 1);
      }
    }
  });

  return (
    <group>
      <points ref={pointsRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffd27d"
          size={0.16}
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <mesh ref={lockRingRef} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.86, 24]} />
        <meshBasicMaterial color="#f5c663" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
