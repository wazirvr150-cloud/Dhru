import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { isSoftwareWebGL } from '../materials/proceduralTextures';
import { useGameStore } from '../../store/gameStore';

export const StudioEnvironmentRig: React.FC = () => {
  const { gl, scene } = useThree();
  const quality = useGameStore((s) => s.settings.graphicsQuality);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new RoomEnvironment();
    const envTarget = pmrem.fromScene(envScene, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = quality === 'ultra' ? 0.78 : 0.65;

    return () => {
      envTarget.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, quality]);

  return null;
};

interface ParticleFieldProps {
  mode: 'dust' | 'fireflies' | 'embers' | 'ash' | 'sand' | 'spray' | 'lotus_mist';
  count?: number;
  spread?: number;
  height?: number;
}

export const AtmosphericParticles: React.FC<ParticleFieldProps> = ({
  mode,
  count = 160,
  spread = 28,
  height = 10,
}) => {
  const quality = useGameStore((s) => s.settings.graphicsQuality);
  const actualCount =
    quality === 'low'
      ? Math.floor(count * 0.4)
      : quality === 'medium'
        ? Math.floor(count * 0.7)
        : quality === 'ultra'
          ? Math.floor(count * 1.3)
          : count;

  const pointsRef = useRef<THREE.Points>(null);

  const { positions, speeds, color, size } = useMemo(() => {
    const pos = new Float32Array(actualCount * 3);
    const spd = new Float32Array(actualCount);
    for (let i = 0; i < actualCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread * 2;
      pos[i * 3 + 1] = Math.random() * height;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread * 2;
      spd[i] = 0.4 + Math.random() * 1.2;
    }

    const col =
      mode === 'embers'
        ? '#ff7d26'
        : mode === 'fireflies'
          ? '#e8d07a'
          : mode === 'ash'
            ? '#9aa3b2'
            : mode === 'sand'
              ? '#b4b8c2'
              : mode === 'spray'
                ? '#c4dcf2'
                : mode === 'lotus_mist'
                  ? '#bfe0ff'
                  : '#f0dfba';

    const sz = mode === 'embers' ? 0.14 : mode === 'fireflies' ? 0.16 : mode === 'sand' ? 0.11 : 0.09;
    return { positions: pos, speeds: spd, color: col, size: sz };
  }, [actualCount, spread, height, mode]);

  useFrame((state, rawDelta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const dt = Math.min(rawDelta, 0.05);
    const attr = pts.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < actualCount; i++) {
      const idx = i * 3;
      const spd = speeds[i];

      if (mode === 'embers') {
        arr[idx + 1] += dt * spd * 1.8;
        arr[idx] += Math.sin(t * 2 + i) * dt * 0.5;
        if (arr[idx + 1] > height) arr[idx + 1] = 0.2;
      } else if (mode === 'sand' || mode === 'spray') {
        arr[idx] += dt * spd * (mode === 'sand' ? 5.5 : 3.2);
        arr[idx + 1] += Math.sin(t * 2 + i) * dt * 0.4;
        if (arr[idx] > spread) arr[idx] = -spread;
      } else if (mode === 'ash') {
        arr[idx + 1] -= dt * spd * 0.65;
        arr[idx] += Math.cos(t + i) * dt * 0.25;
        if (arr[idx + 1] < 0) arr[idx + 1] = height;
      } else {
        arr[idx + 1] += Math.sin(t * 1.2 + i) * dt * 0.28 * spd;
        arr[idx] += Math.cos(t * 0.8 + i) * dt * 0.2 * spd;
      }
    }
    attr.needsUpdate = true;
  });

  if (isSoftwareWebGL() && quality === 'low') return null;

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={mode === 'embers' || mode === 'fireflies' ? 0.88 : 0.48}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
