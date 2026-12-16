import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { inputState, playerRuntime } from '../input/inputState';
import { useGameStore } from '../../store/gameStore';
import { audioEngine } from '../audio/AudioEngine';

interface InteractZoneProps {
  id: string;
  position: [number, number, number];
  radius?: number;
  label: string;
  keyHint?: string;
  enabled?: boolean;
  showMarker?: boolean;
  markerColor?: string;
  onInteract: () => void;
  children?: React.ReactNode;
}

export const InteractZone: React.FC<InteractZoneProps> = ({
  id,
  position,
  radius = 2.6,
  label,
  keyHint = 'E',
  enabled = true,
  showMarker = true,
  markerColor = '#e4b857',
  onInteract,
  children,
}) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const wasInRangeRef = useRef(false);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const store = useGameStore.getState();

    if (ringRef.current && enabled && showMarker) {
      ringRef.current.rotation.z += dt * 0.9;
      ringRef.current.position.y = 0.06 + Math.sin(state.clock.elapsedTime * 2.5) * 0.03;
    }

    if (!enabled || store.phase !== 'playing' || store.activePuzzle || store.journalOpen) {
      if (wasInRangeRef.current) {
        wasInRangeRef.current = false;
        if (store.interactPrompt?.id === id) {
          store.setInteractPrompt(null);
        }
      }
      return;
    }

    const dx = playerRuntime.position.x - position[0];
    const dy = playerRuntime.position.y - position[1];
    const dz = playerRuntime.position.z - position[2];
    const dist = Math.hypot(dx, dz);

    if (dist <= radius && Math.abs(dy) < 2.6) {
      wasInRangeRef.current = true;
      if (store.interactPrompt?.id !== id) {
        store.setInteractPrompt({ id, label, keyHint });
      }
      if (inputState.interactPressed) {
        inputState.interactPressed = false;
        audioEngine.playInteractChime();
        store.setInteractPrompt(null);
        onInteract();
      }
    } else if (wasInRangeRef.current) {
      wasInRangeRef.current = false;
      if (store.interactPrompt?.id === id) {
        store.setInteractPrompt(null);
      }
    }
  });

  return (
    <group position={position}>
      {children}
      {enabled && showMarker && (
        <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[0.42, 0.56, 24]} />
          <meshBasicMaterial color={markerColor} transparent opacity={0.62} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};
