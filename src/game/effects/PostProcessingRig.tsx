import React, { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GraphicsQuality } from '../../store/gameStore';

const CinematicColorGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.06 },
    uSaturation: { value: 1.08 },
    uVignette: { value: 0.24 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = texel.rgb;

      // Subtle warm highlight / cool deep-shadow split-grade
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      vec3 shadows = vec3(0.96, 0.99, 1.05);
      vec3 highlights = vec3(1.04, 1.01, 0.96);
      col *= mix(shadows, highlights, smoothstep(0.15, 0.85, luma));

      // Gentle contrast & saturation polish
      col = (col - 0.5) * uContrast + 0.5;
      luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, uSaturation);

      // Subtle cinematic edge vignette
      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * uVignette;
      col *= clamp(vig, 0.65, 1.0);

      gl_FragColor = vec4(clamp(col, 0.0, 10.0), texel.a);
    }
  `,
};

export const PostProcessingRig: React.FC<{ quality: GraphicsQuality }> = ({ quality }) => {
  const { gl, scene, camera, size } = useThree();

  const { composer, bloomPass } = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(size.width, size.height, {
      type: THREE.HalfFloatType,
      samples: quality === 'ultra' ? 4 : 0,
    });
    const comp = new EffectComposer(gl, rt);
    const renderPass = new RenderPass(scene, camera);
    comp.addPass(renderPass);

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      quality === 'ultra' ? 0.48 : 0.34,
      0.42,
      quality === 'ultra' ? 0.8 : 0.86
    );
    comp.addPass(bloom);

    const gradePass = new ShaderPass(CinematicColorGradeShader);
    gradePass.uniforms.uContrast.value = quality === 'ultra' ? 1.07 : 1.04;
    gradePass.uniforms.uSaturation.value = quality === 'ultra' ? 1.09 : 1.05;
    gradePass.uniforms.uVignette.value = 0.22;
    comp.addPass(gradePass);

    const outputPass = new OutputPass();
    comp.addPass(outputPass);

    return { composer: comp, bloomPass: bloom };
  }, [gl, scene, camera, quality]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
    bloomPass.resolution.set(size.width, size.height);
  }, [composer, bloomPass, size.width, size.height]);

  useEffect(() => {
    return () => {
      composer.dispose();
    };
  }, [composer]);

  useFrame(() => {
    composer.render();
  }, 1);

  return null;
};
