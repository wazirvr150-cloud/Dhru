import * as THREE from 'three';

export interface WebGLCapabilityReport {
  supported: boolean;
  software: boolean;
  version: string;
  renderer: string;
  message: string;
}

let cachedWebGLCapabilityReport: WebGLCapabilityReport | null = null;

/**
 * Three.js r163+ requires WebGL 2. Probe the same API the production renderer
 * requires; a WebGL 1 context is not a valid success signal for this game.
 */
export function getWebGLCapabilityReport(): WebGLCapabilityReport {
  if (cachedWebGLCapabilityReport) return cachedWebGLCapabilityReport;

  let context: WebGL2RenderingContext | null = null;
  try {
    const canvas = document.createElement('canvas');
    context = canvas.getContext('webgl2');

    if (!context) {
      cachedWebGLCapabilityReport = {
        supported: false,
        software: true,
        version: 'WebGL 2 unavailable',
        renderer: 'Unavailable',
        message: 'This browser could not create a WebGL 2 context.',
      };
      return cachedWebGLCapabilityReport;
    }

    const debugInfo = context.getExtension('WEBGL_debug_renderer_info');
    const rendererParam = debugInfo ? debugInfo.UNMASKED_RENDERER_WEBGL : context.RENDERER;
    const renderer = String(context.getParameter(rendererParam) || 'Unknown renderer');
    const version = String(context.getParameter(context.VERSION) || 'WebGL 2');
    const software = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);

    cachedWebGLCapabilityReport = {
      supported: true,
      software,
      version,
      renderer,
      message: software
        ? 'WebGL 2 is available through a software renderer. Reduced graphics settings are recommended.'
        : 'WebGL 2 is available.',
    };

    return cachedWebGLCapabilityReport;
  } catch (error) {
    cachedWebGLCapabilityReport = {
      supported: false,
      software: true,
      version: 'WebGL 2 check failed',
      renderer: 'Unavailable',
      message:
        error instanceof Error
          ? `WebGL 2 initialization failed: ${error.message}`
          : 'WebGL 2 initialization failed.',
    };
    return cachedWebGLCapabilityReport;
  } finally {
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

export function isSoftwareWebGL(): boolean {
  return getWebGLCapabilityReport().software;
}

const textureCache = new Map<string, THREE.CanvasTexture>();

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const pbrCache = new Map<string, PbrTextureSet>();

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  key: string,
  repeatX = 4,
  repeatY = 4,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = isSoftwareWebGL() ? 1 : 8;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Generates a tangent-space normal map from a grayscale height canvas using Sobel gradients.
 */
function buildNormalFromHeight(
  heightCanvas: HTMLCanvasElement,
  key: string,
  repeat: number,
  strength = 2.2
): THREE.CanvasTexture {
  if (textureCache.has(key)) return textureCache.get(key)!;
  const size = heightCanvas.width;
  const hCtx = heightCanvas.getContext('2d')!;
  const hData = hCtx.getImageData(0, 0, size, size).data;

  const [nCanvas, nCtx] = createCanvas(size);
  const out = nCtx.createImageData(size, size);

  const sampleH = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return hData[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * size + x) * 4;
      out.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      out.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(out, 0, 0);
  return finalizeTexture(nCanvas, key, repeat, repeat, false);
}

export function getMarbleTexture(
  variant: 'ivory' | 'obsidian' | 'gold' = 'ivory',
  repeat = 6
): THREE.CanvasTexture {
  return getMarblePbr(variant, repeat).map;
}

export function getMarblePbr(
  variant: 'ivory' | 'obsidian' | 'gold' = 'ivory',
  repeat = 6
): PbrTextureSet {
  const key = `marble_pbr_${variant}_${repeat}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [hCanvas, hCtx] = createCanvas(size);
  const [rCanvas, rCtx] = createCanvas(size);

  ctx.fillStyle = variant === 'ivory' ? '#e8dfd1' : variant === 'obsidian' ? '#151821' : '#c89b3c';
  ctx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#d8d8d8';
  hCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = variant === 'obsidian' ? '#3a3a3a' : '#4a4a4a';
  rCtx.fillRect(0, 0, size, size);

  // Mineral blotches + roughness variation
  for (let i = 0; i < 180; i++) {
    const x = hash2(i, 1) * size;
    const y = hash2(i, 2) * size;
    const r = 20 + hash2(i, 3) * 70;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    if (variant === 'ivory') {
      grad.addColorStop(0, 'rgba(212, 198, 175, 0.24)');
      grad.addColorStop(1, 'rgba(232, 223, 209, 0)');
    } else if (variant === 'obsidian') {
      grad.addColorStop(0, 'rgba(42, 48, 66, 0.28)');
      grad.addColorStop(1, 'rgba(21, 24, 33, 0)');
    } else {
      grad.addColorStop(0, 'rgba(240, 200, 110, 0.24)');
      grad.addColorStop(1, 'rgba(200, 155, 60, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    rCtx.fillStyle = i % 2 === 0 ? 'rgba(95,95,95,0.12)' : 'rgba(40,40,40,0.12)';
    rCtx.beginPath();
    rCtx.arc(x, y, r * 0.6, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Veining
  ctx.lineWidth = 1.4;
  hCtx.lineWidth = 1.2;
  for (let v = 0; v < 16; v++) {
    ctx.beginPath();
    hCtx.beginPath();
    let vx = hash2(v, 10) * size;
    let vy = 0;
    ctx.moveTo(vx, vy);
    hCtx.moveTo(vx, vy);
    for (let step = 0; step < 16; step++) {
      vx += (hash2(v * 20 + step, 3) - 0.5) * 48;
      vy += size / 16;
      ctx.lineTo(vx, vy);
      hCtx.lineTo(vx, vy);
    }
    ctx.strokeStyle =
      variant === 'ivory'
        ? 'rgba(176, 145, 92, 0.32)'
        : variant === 'obsidian'
          ? 'rgba(130, 148, 180, 0.18)'
          : 'rgba(110, 74, 18, 0.3)';
    ctx.stroke();

    hCtx.strokeStyle = 'rgba(165, 165, 165, 0.35)';
    hCtx.stroke();
  }

  // Tile grout grid (recessed in height + rougher in grout)
  ctx.strokeStyle = variant === 'obsidian' ? 'rgba(6, 7, 10, 0.65)' : 'rgba(120, 104, 82, 0.32)';
  ctx.lineWidth = 3;
  hCtx.strokeStyle = '#383838';
  hCtx.lineWidth = 4;
  rCtx.strokeStyle = '#c8c8c8';
  rCtx.lineWidth = 4;

  for (let g = 0; g <= size; g += size / 4) {
    [ctx, hCtx, rCtx].forEach((c) => {
      c.beginPath();
      c.moveTo(g, 0);
      c.lineTo(g, size);
      c.stroke();
      c.beginPath();
      c.moveTo(0, g);
      c.lineTo(size, g);
      c.stroke();
    });
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(canvas, `${key}_map`, repeat, repeat, true),
    normalMap: buildNormalFromHeight(hCanvas, `${key}_nrm`, repeat, 2.0),
    roughnessMap: finalizeTexture(rCanvas, `${key}_rgh`, repeat, repeat, false),
  };
  pbrCache.set(key, set);
  return set;
}

export function getSandstoneTexture(repeat = 4): THREE.CanvasTexture {
  return getSandstonePbr(repeat).map;
}

export function getSandstonePbr(repeat = 4): PbrTextureSet {
  const key = `sandstone_pbr_${repeat}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [hCanvas, hCtx] = createCanvas(size);
  const [rCanvas, rCtx] = createCanvas(size);

  ctx.fillStyle = '#b48a5a';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#b8b8b8';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = hash2(i, 7) * size;
    const y = hash2(i, 9) * size;
    const light = hash2(i, 11) > 0.5;
    ctx.fillStyle = light ? 'rgba(235, 200, 150, 0.2)' : 'rgba(70, 48, 26, 0.2)';
    ctx.fillRect(x, y, 2, 2);
    hCtx.fillStyle = light ? 'rgba(230,230,230,0.22)' : 'rgba(90,90,90,0.22)';
    hCtx.fillRect(x, y, 2, 2);
  }

  const rows = 8;
  const rowH = size / rows;
  ctx.strokeStyle = 'rgba(65, 44, 24, 0.5)';
  ctx.lineWidth = 2.5;
  hCtx.strokeStyle = '#303030';
  hCtx.lineWidth = 4;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    [ctx, hCtx].forEach((c) => {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(size, y);
      c.stroke();
    });
    const offset = (r % 2) * (size / 8);
    for (let cIdx = 0; cIdx < 4; cIdx++) {
      const x = (cIdx * (size / 4) + offset) % size;
      [ctx, hCtx].forEach((c) => {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y + rowH);
        c.stroke();
      });
    }
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(canvas, `${key}_map`, repeat, repeat, true),
    normalMap: buildNormalFromHeight(hCanvas, `${key}_nrm`, repeat, 2.8),
    roughnessMap: finalizeTexture(rCanvas, `${key}_rgh`, repeat, repeat, false),
  };
  pbrCache.set(key, set);
  return set;
}

export function getWoodTexture(tone: 'dark' | 'warm' = 'dark', repeat = 3): THREE.CanvasTexture {
  return getWoodPbr(tone, repeat).map;
}

export function getWoodPbr(tone: 'dark' | 'warm' = 'dark', repeat = 3): PbrTextureSet {
  const key = `wood_pbr_${tone}_${repeat}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [hCanvas, hCtx] = createCanvas(size);
  const [rCanvas, rCtx] = createCanvas(size);

  ctx.fillStyle = tone === 'dark' ? '#3a2416' : '#6c4427';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#a8a8a8';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#a6a6a6';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 110; i++) {
    const y = (i / 110) * size;
    ctx.beginPath();
    hCtx.beginPath();
    ctx.moveTo(0, y);
    hCtx.moveTo(0, y);
    for (let x = 0; x <= size; x += 24) {
      const wy = y + Math.sin(x * 0.03 + i) * 3.5;
      ctx.lineTo(x, wy);
      hCtx.lineTo(x, wy);
    }
    ctx.strokeStyle = tone === 'dark' ? 'rgba(22, 12, 6, 0.4)' : 'rgba(42, 22, 10, 0.28)';
    ctx.lineWidth = 1.5 + hash2(i, 4) * 2;
    ctx.stroke();

    hCtx.strokeStyle = 'rgba(70, 70, 70, 0.45)';
    hCtx.lineWidth = 1.5;
    hCtx.stroke();
  }

  // Plank seams
  hCtx.strokeStyle = '#222222';
  hCtx.lineWidth = 3;
  rCtx.strokeStyle = '#dcdcdc';
  rCtx.lineWidth = 3;
  for (let y = 0; y < size; y += size / 6) {
    [ctx, hCtx, rCtx].forEach((c) => {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(size, y);
      c.stroke();
    });
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(canvas, `${key}_map`, repeat, repeat, true),
    normalMap: buildNormalFromHeight(hCanvas, `${key}_nrm`, repeat, 2.4),
    roughnessMap: finalizeTexture(rCanvas, `${key}_rgh`, repeat, repeat, false),
  };
  pbrCache.set(key, set);
  return set;
}

export function getBasaltLavaTexture(molten = false, repeat = 4): THREE.CanvasTexture {
  return getBasaltLavaPbr(molten, repeat).map;
}

export function getBasaltLavaPbr(molten = false, repeat = 4): PbrTextureSet {
  const key = `basalt_pbr_${molten ? 'lava' : 'rock'}_${repeat}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [hCanvas, hCtx] = createCanvas(size);
  const [rCanvas, rCtx] = createCanvas(size);

  ctx.fillStyle = molten ? '#2a0903' : '#1b1a1f';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#909090';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = molten ? '#707070' : '#d2d2d2';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 320; i++) {
    const x = hash2(i, 15) * size;
    const y = hash2(i, 17) * size;
    const r = 10 + hash2(i, 19) * 45;
    const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
    if (molten) {
      grad.addColorStop(0, 'rgba(255, 130, 20, 0.82)');
      grad.addColorStop(0.5, 'rgba(220, 45, 5, 0.35)');
      grad.addColorStop(1, 'rgba(42, 9, 3, 0)');
    } else {
      grad.addColorStop(0, 'rgba(48, 44, 52, 0.38)');
      grad.addColorStop(1, 'rgba(20, 18, 22, 0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    hCtx.fillStyle = i % 2 === 0 ? 'rgba(210,210,210,0.22)' : 'rgba(55,55,55,0.22)';
    hCtx.beginPath();
    hCtx.arc(x, y, r * 0.5, 0, Math.PI * 2);
    hCtx.fill();
  }

  for (let c = 0; c < 20; c++) {
    ctx.beginPath();
    hCtx.beginPath();
    let cx = hash2(c, 30) * size;
    let cy = hash2(c, 31) * size;
    ctx.moveTo(cx, cy);
    hCtx.moveTo(cx, cy);
    for (let s = 0; s < 8; s++) {
      cx += (hash2(c * 10 + s, 40) - 0.5) * 60;
      cy += (hash2(c * 10 + s, 41) - 0.5) * 60;
      ctx.lineTo(cx, cy);
      hCtx.lineTo(cx, cy);
    }
    ctx.strokeStyle = molten ? 'rgba(255, 185, 60, 0.9)' : 'rgba(255, 92, 24, 0.14)';
    ctx.lineWidth = molten ? 3.2 : 1.5;
    ctx.stroke();

    hCtx.strokeStyle = '#181818';
    hCtx.lineWidth = 3;
    hCtx.stroke();
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(canvas, `${key}_map`, repeat, repeat, true),
    normalMap: buildNormalFromHeight(hCanvas, `${key}_nrm`, repeat, 3.0),
    roughnessMap: finalizeTexture(rCanvas, `${key}_rgh`, repeat, repeat, false),
  };
  pbrCache.set(key, set);
  return set;
}

export function getDesertSandTexture(repeat = 10): THREE.CanvasTexture {
  return getDesertSandPbr(repeat).map;
}

export function getDesertSandPbr(repeat = 10): PbrTextureSet {
  const key = `desert_pbr_${repeat}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [hCanvas, hCtx] = createCanvas(size);
  const [rCanvas, rCtx] = createCanvas(size);

  ctx.fillStyle = '#73767d';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 8) {
    ctx.beginPath();
    hCtx.beginPath();
    ctx.moveTo(0, y);
    hCtx.moveTo(0, y);
    for (let x = 0; x <= size; x += 24) {
      const wy = y + Math.sin(x * 0.04 + y * 0.02) * 3.5;
      ctx.lineTo(x, wy);
      hCtx.lineTo(x, wy);
    }
    ctx.strokeStyle = y % 16 === 0 ? 'rgba(185, 190, 200, 0.24)' : 'rgba(35, 38, 44, 0.24)';
    ctx.lineWidth = 3;
    ctx.stroke();

    hCtx.strokeStyle = y % 16 === 0 ? '#c8c8c8' : '#404040';
    hCtx.lineWidth = 3;
    hCtx.stroke();
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(canvas, `${key}_map`, repeat, repeat, true),
    normalMap: buildNormalFromHeight(hCanvas, `${key}_nrm`, repeat, 2.0),
    roughnessMap: finalizeTexture(rCanvas, `${key}_rgh`, repeat, repeat, false),
  };
  pbrCache.set(key, set);
  return set;
}

export function getForestFloorTexture(repeat = 8): THREE.CanvasTexture {
  return getForestFloorPbr(repeat).map;
}

export function getForestFloorPbr(repeat = 8): PbrTextureSet {
  const key = `forest_pbr_${repeat}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  const [hCanvas, hCtx] = createCanvas(size);
  const [rCanvas, rCtx] = createCanvas(size);

  ctx.fillStyle = '#243122';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const x = hash2(i, 50) * size;
    const y = hash2(i, 51) * size;
    const r = 4 + hash2(i, 52) * 18;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(56, 82, 44, 0.38)'
        : i % 3 === 1
          ? 'rgba(72, 54, 34, 0.34)'
          : 'rgba(18, 26, 18, 0.38)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    hCtx.fillStyle = i % 2 === 0 ? 'rgba(190,190,190,0.22)' : 'rgba(70,70,70,0.22)';
    hCtx.beginPath();
    hCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    hCtx.fill();
  }

  const set: PbrTextureSet = {
    map: finalizeTexture(canvas, `${key}_map`, repeat, repeat, true),
    normalMap: buildNormalFromHeight(hCanvas, `${key}_nrm`, repeat, 2.2),
    roughnessMap: finalizeTexture(rCanvas, `${key}_rgh`, repeat, repeat, false),
  };
  pbrCache.set(key, set);
  return set;
}

export function getAnantaMapTexture(): THREE.CanvasTexture {
  const key = 'ananta_map_emblem';
  if (textureCache.has(key)) return textureCache.get(key)!;

  const size = 512;
  const [canvas, ctx] = createCanvas(size);
  ctx.fillStyle = '#1b1610';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  ctx.strokeStyle = '#d8b05b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 180, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 145, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.quadraticCurveTo(45, -90, 0, -145);
    ctx.quadraticCurveTo(-45, -90, 0, -35);
    ctx.fillStyle = 'rgba(216, 176, 91, 0.24)';
    ctx.fill();
    ctx.strokeStyle = '#f0cc75';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  return finalizeTexture(canvas, key, 1, 1, true);
}
