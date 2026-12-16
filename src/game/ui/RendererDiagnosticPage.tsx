import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CharacterRig } from '../characters/CharacterRig';
import { StudioEnvironmentRig } from '../effects/AtmosphereEffects';
import { PostProcessingRig } from '../effects/PostProcessingRig';

type DiagnosticMode = 'bare' | 'character' | 'environment' | 'postprocessing';

const MODE_COPY: Record<DiagnosticMode, { label: string; description: string }> = {
  bare: {
    label: 'Bare WebGL / R3F',
    description: 'A rotating mesh, default lights, and no game components.',
  },
  character: {
    label: 'Procedural character',
    description: 'The production Dhruvendra rig, with simple lights and no environment processing.',
  },
  environment: {
    label: 'Environment hook',
    description: 'The production environment hook, currently disabled while reflections are validated.',
  },
  postprocessing: {
    label: 'Post-processing',
    description: 'EffectComposer, bloom, and color grading over a rotating test mesh.',
  },
};

const RotatingCube: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x += Math.min(delta, 0.05) * 0.42;
    meshRef.current.rotation.y += Math.min(delta, 0.05) * 0.68;
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1.6, 1.6, 1.6]} />
      <meshNormalMaterial />
    </mesh>
  );
};

const DiagnosticScene: React.FC<{
  mode: DiagnosticMode;
  onFrameStatus: (message: string) => void;
}> = ({ mode, onFrameStatus }) => {
  const frameCountRef = useRef(0);
  const lastReportRef = useRef(0);

  useFrame((state) => {
    frameCountRef.current += 1;
    if (state.clock.elapsedTime - lastReportRef.current >= 1) {
      const drawCalls = state.gl.info.render.calls;
      const triangles = state.gl.info.render.triangles;
      const canvas = state.gl.domElement;
      canvas.dataset.rendererHeartbeat = String(Math.round(state.clock.elapsedTime * 1000));
      canvas.dataset.renderDrawCalls = String(drawCalls);
      canvas.dataset.renderTriangles = String(triangles);
      canvas.dataset.webglContextLost = String(state.gl.getContext().isContextLost());
      onFrameStatus(
        `Render loop active · ${frameCountRef.current} frames in the last second · ${drawCalls} draw calls · ${triangles} triangles`
      );
      frameCountRef.current = 0;
      lastReportRef.current = state.clock.elapsedTime;
    }
  });

  return (
    <>
      <color attach="background" args={['#101722']} />
      <hemisphereLight args={['#d9e8ff', '#303848', 1.1]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 7, 6]} intensity={2.0} color="#ffe0ad" />

      {mode === 'environment' && <StudioEnvironmentRig />}
      {mode === 'postprocessing' && <PostProcessingRig quality="high" />}

      {mode === 'character' ? (
        <>
          <group position={[0, -0.02, 0]}>
            <CharacterRig
              characterId="dhruvendra"
              outfit="prince"
              animState="idle"
              autoLookAtPlayer={false}
              scale={1}
            />
          </group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.035, 0]} receiveShadow>
            <circleGeometry args={[4, 48]} />
            <meshStandardMaterial color="#202a38" roughness={0.8} />
          </mesh>
        </>
      ) : (
        <RotatingCube />
      )}
    </>
  );
};

/**
 * Production-only, query-gated smoke-test page for isolating the WebGL/R3F,
 * procedural-character, environment hook, and post-processing layers without changing the game.
 * Open with ?rendererDiagnostic=1.
 */
export const RendererDiagnosticPage: React.FC = () => {
  const [mode, setMode] = useState<DiagnosticMode>('bare');
  const [rendererInfo, setRendererInfo] = useState('Waiting for WebGL renderer…');
  const [frameStatus, setFrameStatus] = useState('Waiting for first rendered frame…');

  return (
    <main className="fixed inset-0 flex flex-col overflow-hidden bg-[#070a10] text-[#edf0f5]">
      <header className="flex shrink-0 flex-col gap-2 border-b border-white/10 px-5 py-4 md:px-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#d7b66d]">
          Dhruvendra · Renderer diagnostics
        </p>
        <h1 className="font-display text-xl md:text-2xl">3D Rendering Isolation Test</h1>
        <p className="max-w-3xl text-xs leading-relaxed text-[#aab5c5]">
          Switch one layer at a time. The same WebGL context is reused to avoid exhausting browser GPU contexts. This page does not write save data or change game settings.
        </p>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 p-4 md:grid-cols-[minmax(0,1fr)_300px] md:p-6">
        <section data-testid="renderer-diagnostic-canvas" className="relative min-h-[42vh] overflow-hidden rounded-xl border border-white/10 bg-[#101722] md:min-h-0">
          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ fov: 42, near: 0.1, far: 60, position: [0, 2.1, 6] }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            fallback={
              <div className="flex h-full items-center justify-center bg-[#101722] p-6 text-center text-sm text-rose-300">
                WebGL 2 renderer could not be created.
              </div>
            }
            onCreated={({ gl }) => {
              gl.domElement.id = 'renderer-diagnostic-canvas';
              gl.domElement.dataset.testid = 'renderer-diagnostic-canvas';
              const context = gl.getContext();
              const version = String(context.getParameter(context.VERSION));
              const renderer = String(context.getParameter(context.RENDERER));
              setRendererInfo(`${version} · ${renderer} · canvas ${gl.domElement.width}×${gl.domElement.height}`);
              setFrameStatus('Renderer created · waiting for frame loop…');
            }}
          >
            <DiagnosticScene mode={mode} onFrameStatus={setFrameStatus} />
          </Canvas>
          <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-white/10 bg-[#070a10]/80 px-3 py-2 text-[10px] uppercase tracking-[0.16em] text-[#d7c38e]">
            {MODE_COPY[mode].label}
          </div>
        </section>

        <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto rounded-xl border border-white/10 bg-[#101722] p-4">
          <section>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8f9db2]">Test layers</p>
            <div className="mt-3 grid gap-2">
              {(['bare', 'character', 'environment', 'postprocessing'] as DiagnosticMode[]).map((value) => (
                <button
                  key={value}
                  data-testid={`diagnostic-mode-${value}`}
                  type="button"
                  onClick={() => {
                    setMode(value);
                    setFrameStatus('Waiting for first rendered frame…');
                  }}
                  aria-pressed={mode === value}
                  className={`rounded-lg border px-3 py-3 text-left text-sm transition-colors ${
                    mode === value
                      ? 'border-[#d7b66d]/70 bg-[#d7b66d]/10 text-[#f1d58d]'
                      : 'border-white/10 bg-white/[0.025] text-[#c5cedb] hover:border-white/25'
                  }`}
                >
                  <span className="block font-semibold">{MODE_COPY[value].label}</span>
                  <span className="mt-1 block text-xs leading-relaxed opacity-75">
                    {MODE_COPY[value].description}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-white/10 bg-black/20 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8f9db2]">Runtime</p>
            <p className="mt-2 break-words text-xs leading-relaxed text-[#e5d7b7]">{rendererInfo}</p>
            <p data-testid="renderer-frame-status" className="mt-2 text-xs leading-relaxed text-[#aeb9c8]">{frameStatus}</p>
          </section>

          <section className="mt-auto border-t border-white/10 pt-3">
            <a href="/" className="text-xs text-[#d7b66d] underline underline-offset-4 hover:text-[#f1d58d]">
              Return to game
            </a>
          </section>
        </aside>
      </div>
    </main>
  );
};
