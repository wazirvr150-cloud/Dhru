import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { isSoftwareWebGL } from '../materials/proceduralTextures';

interface WaterSurfaceProps {
  mode: 'lake' | 'lagoon' | 'ocean';
  position?: [number, number, number];
  size?: [number, number];
}

const WATER_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform float uWaveScale;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.38 + uTime * 1.15) * cos(pos.y * 0.32 + uTime * 0.9);
    float w2 = sin((pos.x + pos.y) * 0.72 - uTime * 1.55) * 0.5;
    pos.z += (w1 + w2) * uWaveScale;
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const WATER_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uSkyColor;
  uniform vec3 uLightDir;
  uniform vec3 uSpecularColor;

  void main() {
    // Procedural dual-ripple analytical normal
    float gx = cos(vWorldPos.x * 1.3 + uTime * 1.6) * 0.08 + cos((vWorldPos.x - vWorldPos.z) * 2.4 - uTime * 2.1) * 0.05;
    float gz = sin(vWorldPos.z * 1.4 + uTime * 1.3) * 0.08 + sin((vWorldPos.x + vWorldPos.z) * 2.1 + uTime * 1.8) * 0.05;
    vec3 normal = normalize(vec3(gx, 1.0, gz));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.4);

    // Subtle distance shallow/deep blend + sky Fresnel reflection
    float radial = clamp(length(vWorldPos.xz) / 48.0, 0.0, 1.0);
    vec3 waterBase = mix(uShallowColor, uDeepColor, radial);
    vec3 col = mix(waterBase, uSkyColor, clamp(fresnel * 0.72, 0.05, 0.78));

    // Moonlight / Sunlight specular glint path
    vec3 halfVec = normalize(uLightDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 96.0);
    col += uSpecularColor * spec * 1.15;

    // Subtle foam crest on higher waves (ocean mode)
    float foam = smoothstep(0.11, 0.14, abs(gx) + abs(gz));
    col += vec3(0.45, 0.58, 0.72) * foam * 0.25;

    gl_FragColor = vec4(col, 0.94);
  }
`;

export const AnimatedWaterSurface: React.FC<WaterSurfaceProps> = ({
  mode,
  position = [0, -0.15, 0],
  size = [160, 160],
}) => {
  const quality = useGameStore((s) => s.settings.graphicsQuality);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const fallbackRef = useRef<THREE.Mesh>(null);

  const useSimple = isSoftwareWebGL() || quality === 'low';

  const uniforms = useMemo(() => {
    const cfg =
      mode === 'lake'
        ? {
            deep: '#081728',
            shallow: '#123352',
            sky: '#5b82b5',
            spec: '#d8ebff',
            lightDir: new THREE.Vector3(0, 0.45, -0.88).normalize(),
            waveScale: 0.065,
          }
        : mode === 'lagoon'
          ? {
              deep: '#0b182c',
              shallow: '#1a385c',
              sky: '#8ab0e6',
              spec: '#dceaff',
              lightDir: new THREE.Vector3(0.2, 0.7, 0.5).normalize(),
              waveScale: 0.035,
            }
          : {
              deep: '#0a1f30',
              shallow: '#163c56',
              sky: '#7f98b8',
              spec: '#ffe3b8',
              lightDir: new THREE.Vector3(0.4, 0.65, -0.45).normalize(),
              waveScale: 0.28,
            };

    return {
      uTime: { value: 0 },
      uWaveScale: { value: cfg.waveScale },
      uDeepColor: { value: new THREE.Color(cfg.deep) },
      uShallowColor: { value: new THREE.Color(cfg.shallow) },
      uSkyColor: { value: new THREE.Color(cfg.sky) },
      uLightDir: { value: cfg.lightDir },
      uSpecularColor: { value: new THREE.Color(cfg.spec) },
    };
  }, [mode]);

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    } else if (fallbackRef.current) {
      fallbackRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.9) * 0.03;
    }
  });

  if (useSimple) {
    return (
      <mesh ref={fallbackRef} rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
        <planeGeometry args={size} />
        <meshStandardMaterial
          color={mode === 'lagoon' ? '#142640' : '#10293d'}
          metalness={0.82}
          roughness={0.14}
        />
      </mesh>
    );
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={position} receiveShadow>
      <planeGeometry args={[size[0], size[1], 72, 72]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={WATER_VERTEX}
        fragmentShader={WATER_FRAGMENT}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
};
