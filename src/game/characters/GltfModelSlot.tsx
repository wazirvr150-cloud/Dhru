import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import type { PlayerAnimState } from '../input/inputState';

interface AssetManifest {
  characters?: Record<string, string | null>;
  props?: Record<string, string | null>;
}

let manifestPromise: Promise<AssetManifest> | null = null;
let cachedManifest: AssetManifest | null = null;

function loadManifestOnce(): Promise<AssetManifest> {
  if (cachedManifest) return Promise.resolve(cachedManifest);
  if (manifestPromise) return manifestPromise;

  manifestPromise = fetch('/models/manifest.json')
    .then((res) => (res.ok ? res.json() : { characters: {}, props: {} }))
    .then((data: AssetManifest) => {
      cachedManifest = data;
      return data;
    })
    .catch(() => {
      cachedManifest = { characters: {}, props: {} };
      return cachedManifest;
    });

  return manifestPromise;
}

const CLIP_ALIAS_MAP: Record<PlayerAnimState, string[]> = {
  idle: ['idle', 'breath', 'stand'],
  walk: ['walk'],
  run: ['run', 'jog'],
  sprint: ['sprint', 'fast_run'],
  jump: ['jump', 'leap'],
  fall: ['fall', 'air'],
  land: ['land'],
  attack1: ['attack1', 'slash1', 'light1', 'attack'],
  attack2: ['attack2', 'slash2', 'light2'],
  attackHeavy: ['attackheavy', 'heavy', 'slash3', 'finisher'],
  block: ['block', 'guard'],
  parry: ['parry', 'deflect'],
  dodge: ['dodge', 'roll', 'evade'],
  hit: ['hit', 'damage', 'flinch'],
  stagger: ['stagger', 'stun', 'groggy'],
  kneel: ['kneel', 'pray'],
  surrender: ['surrender', 'bow'],
  playFlute: ['playflute', 'flute'],
};

interface GltfModelSlotProps {
  slotKey: string;
  animState: PlayerAnimState;
  children: React.ReactNode;
}

/**
 * Checks `/models/manifest.json` once per session. If an external `.glb` path is
 * registered for `slotKey`, loads it with SkeletonUtils + AnimationMixer clip
 * crossfading. Otherwise renders the sculpted procedural rig cleanly with zero 404s.
 */
export const GltfModelSlot: React.FC<GltfModelSlotProps> = ({ slotKey, animState, children }) => {
  const [loadedScene, setLoadedScene] = useState<THREE.Object3D | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Map<string, THREE.AnimationAction>>(new Map());
  const currentActionRef = useRef<THREE.AnimationAction | null>(null);

  useEffect(() => {
    let cancelled = false;

    // Clear the previous slot immediately so outfit/character changes never
    // briefly render the prior GLB while the next model is loading.
    mixerRef.current?.stopAllAction();
    mixerRef.current = null;
    actionsRef.current.clear();
    currentActionRef.current = null;
    setLoadedScene(null);

    loadManifestOnce().then((manifest) => {
      const path = manifest.characters?.[slotKey];
      if (!path || cancelled) return;

      const loader = new GLTFLoader();
      loader.load(
        path,
        (gltf) => {
          if (cancelled) return;

          // Character slots must contain a real skeletal rig and at least one
          // animation clip. Invalid assets fall back to the built-in rig.
          let hasSkinnedMesh = false;
          let hasBones = false;
          gltf.scene.traverse((obj) => {
            if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
              hasSkinnedMesh = true;
              const mesh = obj as THREE.SkinnedMesh;
              hasBones = hasBones || mesh.skeleton.bones.length > 0;
            }
          });

          if (!hasSkinnedMesh || !hasBones || gltf.animations.length === 0) {
            console.warn(
              `[Dhruvendra] Ignoring character asset "${slotKey}": expected a skinned mesh, bones, and animation clips. Using procedural fallback.`
            );
            return;
          }

          const cloned = cloneSkeleton(gltf.scene);
          cloned.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });

          const mixer = new THREE.AnimationMixer(cloned);
          const map = new Map<string, THREE.AnimationAction>();
          gltf.animations.forEach((clip) => {
            map.set(clip.name.toLowerCase(), mixer.clipAction(clip));
          });

          mixerRef.current = mixer;
          actionsRef.current = map;
          setLoadedScene(cloned);
        },
        undefined,
        (error) => {
          // Optional asset failures must never break chapter loading.
          console.warn(`[Dhruvendra] Failed to load character asset "${slotKey}". Using procedural fallback.`, error);
        }
      );
    });

    return () => {
      cancelled = true;
      mixerRef.current?.stopAllAction();
      mixerRef.current = null;
      actionsRef.current.clear();
      currentActionRef.current = null;
    };
  }, [slotKey]);

  useEffect(() => {
    if (!loadedScene || actionsRef.current.size === 0) return;
    const aliases = CLIP_ALIAS_MAP[animState] || ['idle'];
    let nextAction: THREE.AnimationAction | undefined;

    for (const alias of aliases) {
      for (const [name, action] of actionsRef.current.entries()) {
        if (name.includes(alias)) {
          nextAction = action;
          break;
        }
      }
      if (nextAction) break;
    }

    // Never play an arbitrary first clip (for example an attack or death
    // animation) when the requested locomotion clip is missing. Prefer a
    // recognizable idle clip, otherwise keep the model in its authored pose.
    if (!nextAction) {
      nextAction = actionsRef.current.get('idle');
    }

    if (nextAction && nextAction !== currentActionRef.current) {
      nextAction.reset().fadeIn(0.18).play();
      currentActionRef.current?.fadeOut(0.18);
      currentActionRef.current = nextAction;
    }
  }, [animState, loadedScene]);

  useFrame((_, rawDelta) => {
    if (mixerRef.current) {
      mixerRef.current.update(Math.min(rawDelta, 0.05));
    }
  });

  if (loadedScene) {
    return <primitive object={loadedScene} />;
  }

  return <>{children}</>;
};
