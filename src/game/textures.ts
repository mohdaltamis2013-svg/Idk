import * as THREE from 'three';

export interface ProceduralTextures {
  asphalt: THREE.CanvasTexture;
  highway: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  crosswalk: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  glassBlue: THREE.CanvasTexture;
  glassTeal: THREE.CanvasTexture;
  glassDark: THREE.CanvasTexture;
  glassTerminal: THREE.CanvasTexture;
  brickWarm: THREE.CanvasTexture;
  midriseYellow: THREE.CanvasTexture;
  concreteTower: THREE.CanvasTexture;
  helipad: THREE.CanvasTexture;
  runway: THREE.CanvasTexture;
  taxiway: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  shadowBlob: THREE.CanvasTexture;
  bloodSplatter: THREE.CanvasTexture;
  garageSign: THREE.CanvasTexture;
  swatBadge: THREE.CanvasTexture;
  airportSign: THREE.CanvasTexture;
  armorySign: THREE.CanvasTexture;
  facadeRoughness: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  grassBump: THREE.CanvasTexture;
  markAllNeedsUpdate: () => void;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finishTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(4, anisotropy);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function createWindowFacade(
  baseHex: string,
  glassHexA: string,
  glassHexB: string,
  litHex: string,
  mullionHex: string,
  cols: number,
  rows: number,
  anisotropy: number,
  opts?: { warmAccent?: string; brickLines?: boolean; balconyBars?: boolean }
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brick masonry courses for realistic mid-rises
  if (opts?.brickLines) {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let y = 0; y < 512; y += 8) {
      ctx.fillRect(0, y, 512, 1.5);
    }
    for (let y = 0; y < 512; y += 8) {
      const off = (y / 8) % 2 === 0 ? 0 : 12;
      for (let x = off; x < 512; x += 24) {
        ctx.fillRect(x, y, 1.5, 8);
      }
    }
  } else {
    // Architectural panel seams
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let y = 0; y < 512; y += 32) {
      ctx.fillRect(0, y, 512, 1);
    }
  }

  const cellW = 512 / cols;
  const cellH = 512 / rows;
  const padX = cellW * 0.12;
  const padY = cellH * 0.18;

  for (let r = 0; r < rows; r++) {
    // Horizontal spandrel & slab ledge shadow
    ctx.fillStyle = mullionHex;
    ctx.fillRect(0, r * cellH, 512, cellH * 0.15);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, r * cellH + cellH * 0.15, 512, 2);

    if (opts?.warmAccent && r % 4 === 0) {
      ctx.fillStyle = opts.warmAccent;
      ctx.fillRect(0, r * cellH + cellH * 0.04, 512, cellH * 0.11);
    }

    for (let col = 0; col < cols; col++) {
      const seed = (r * 41 + col * 19 + ((r * col) % 7)) % 100;
      const x = col * cellW + padX;
      const y = r * cellH + padY;
      const w = cellW - padX * 2;
      const h = cellH - padY * 1.4;

      const grad = ctx.createLinearGradient(x, y, x + w * 0.7, y + h);
      if (seed < 14) {
        grad.addColorStop(0, litHex);
        grad.addColorStop(0.65, '#9cb9cf');
        grad.addColorStop(1, glassHexB);
      } else if (seed < 52) {
        grad.addColorStop(0, glassHexA);
        grad.addColorStop(1, glassHexB);
      } else {
        grad.addColorStop(0, glassHexB);
        grad.addColorStop(1, glassHexA);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Subtle interior blind / ceiling line
      if (seed % 3 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(x, y, w, h * 0.28);
      }
      // Crisp sky reflection highlight diagonal
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.35);
      ctx.lineTo(x + w * 0.5, y);
      ctx.lineTo(x + w * 0.72, y);
      ctx.lineTo(x, y + h * 0.62);
      ctx.closePath();
      ctx.fill();

      // Inner window mullion bar
      ctx.fillStyle = 'rgba(10,16,24,0.38)';
      ctx.fillRect(x + w * 0.49, y, 2, h);

      if (opts?.balconyBars && seed % 2 === 0) {
        ctx.fillStyle = 'rgba(220,228,236,0.5)';
        ctx.fillRect(x - 2, y + h * 0.66, w + 4, 3);
      }
    }
  }
  return finishTex(c, anisotropy, 1, 1, true);
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const all: THREE.CanvasTexture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // High-res Asphalt road tile
  const [ac, actx] = makeCanvas(512, 512);
  actx.fillStyle = '#2d333a';
  actx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) {
    const shade = 36 + ((i * 29) % 30);
    actx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    actx.fillRect((i * 137) % 512, (i * 263) % 512, 2, 2);
  }
  // Tire wear sheen lanes
  actx.fillStyle = 'rgba(14,18,22,0.28)';
  actx.fillRect(92, 0, 62, 512);
  actx.fillRect(356, 0, 62, 512);
  // Crisp white shoulder lines
  actx.fillStyle = 'rgba(241,245,249,0.82)';
  actx.fillRect(14, 0, 8, 512);
  actx.fillRect(490, 0, 8, 512);
  // Double yellow center line
  actx.fillStyle = '#e6b43c';
  actx.fillRect(244, 0, 8, 512);
  actx.fillRect(260, 0, 8, 512);
  const asphalt = reg(finishTex(ac, maxAnisotropy, 1, 8, true));

  // Multi-lane Highway asphalt (4 lanes)
  const [hwc, hwctx] = makeCanvas(512, 512);
  hwctx.fillStyle = '#272d34';
  hwctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    const shade = 32 + ((i * 23) % 26);
    hwctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 4})`;
    hwctx.fillRect((i * 101) % 512, (i * 211) % 512, 2, 2);
  }
  hwctx.fillStyle = '#f5f7fa';
  hwctx.fillRect(10, 0, 8, 512);
  hwctx.fillRect(494, 0, 8, 512);
  for (let y = 0; y < 512; y += 96) {
    hwctx.fillRect(128, y, 6, 48);
    hwctx.fillRect(378, y, 6, 48);
  }
  hwctx.fillStyle = '#e6b43c';
  hwctx.fillRect(248, 0, 6, 512);
  hwctx.fillRect(258, 0, 6, 512);
  const highway = reg(finishTex(hwc, maxAnisotropy, 1, 14, true));

  // Crosswalk tile
  const [xc, xctx] = makeCanvas(512, 512);
  xctx.fillStyle = '#2c3239';
  xctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const s = 38 + ((i * 19) % 22);
    xctx.fillStyle = `rgb(${s},${s + 2},${s + 4})`;
    xctx.fillRect((i * 83) % 512, (i * 179) % 512, 2, 2);
  }
  xctx.fillStyle = 'rgba(241,245,249,0.88)';
  for (let i = 0; i < 6; i++) {
    xctx.fillRect(44 + i * 76, 30, 44, 108);
    xctx.fillRect(44 + i * 76, 374, 44, 108);
  }
  const crosswalk = reg(finishTex(xc, maxAnisotropy, 1, 1, true));

  // Sidewalk concrete
  const [sc, sctx] = makeCanvas(512, 512);
  sctx.fillStyle = '#a4abb2';
  sctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8000; i++) {
    const v = 148 + ((i * 17) % 30);
    sctx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    sctx.fillRect((i * 97) % 512, (i * 157) % 512, 2, 2);
  }
  sctx.strokeStyle = 'rgba(65,72,80,0.42)';
  sctx.lineWidth = 4;
  for (let p = 0; p <= 512; p += 128) {
    sctx.beginPath();
    sctx.moveTo(p, 0);
    sctx.lineTo(p, 512);
    sctx.stroke();
    sctx.beginPath();
    sctx.moveTo(0, p);
    sctx.lineTo(512, p);
    sctx.stroke();
  }
  const sidewalk = reg(finishTex(sc, maxAnisotropy, 18, 18, true));

  // Lush PNW Grass
  const [gc, gctx] = makeCanvas(512, 512);
  gctx.fillStyle = '#426436';
  gctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    const r = 48 + ((i * 13) % 34);
    const g = 82 + ((i * 23) % 44);
    const b = 34 + ((i * 11) % 24);
    gctx.fillStyle = `rgb(${r},${g},${b})`;
    gctx.fillRect((i * 113) % 512, (i * 199) % 512, 3, 3);
  }
  const grass = reg(finishTex(gc, maxAnisotropy, 22, 22, true));

  // High-res realistic Seattle building facades
  const glassBlue = reg(createWindowFacade('#264a69', '#75bce8', '#1a4269', '#dff2ff', '#162d42', 8, 18, maxAnisotropy));
  const glassTeal = reg(createWindowFacade('#1f4c57', '#62c2d0', '#16434d', '#def8fa', '#163138', 6, 16, maxAnisotropy));
  const glassDark = reg(createWindowFacade('#172230', '#3d5873', '#13202e', '#ffe0ad', '#0f1822', 10, 22, maxAnisotropy));
  const glassTerminal = reg(createWindowFacade('#d8e2eb', '#76b5db', '#2c648a', '#fef3c7', '#6c7c8c', 12, 6, maxAnisotropy));
  const brickWarm = reg(createWindowFacade('#965b44', '#557d99', '#2e475c', '#ffe4b0', '#703f2c', 6, 10, maxAnisotropy, { brickLines: true, balconyBars: true }));
  const midriseYellow = reg(createWindowFacade('#d6dce3', '#527694', '#31485c', '#fff3cc', '#848e9a', 6, 9, maxAnisotropy, { warmAccent: '#e8bd2e', balconyBars: true }));
  const concreteTower = reg(createWindowFacade('#c1cad4', '#5d86ab', '#36526b', '#ebf5ff', '#8f9aa6', 6, 16, maxAnisotropy, { balconyBars: true }));

  // Helipad
  const [hc, hctx] = makeCanvas(256, 256);
  hctx.fillStyle = '#313840';
  hctx.fillRect(0, 0, 256, 256);
  hctx.strokeStyle = '#facc15';
  hctx.lineWidth = 10;
  hctx.beginPath();
  hctx.arc(128, 128, 96, 0, Math.PI * 2);
  hctx.stroke();
  hctx.strokeStyle = '#f8fafc';
  hctx.lineWidth = 4;
  hctx.strokeRect(14, 14, 228, 228);
  hctx.fillStyle = '#f8fafc';
  hctx.fillRect(78, 62, 24, 132);
  hctx.fillRect(154, 62, 24, 132);
  hctx.fillRect(78, 114, 100, 26);
  const helipad = reg(finishTex(hc, maxAnisotropy, 1, 1, true));

  // Airport Runway 09L / 27R
  const [rc, rctx] = makeCanvas(512, 1024);
  rctx.fillStyle = '#252b33';
  rctx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 8000; i++) {
    const v = 32 + ((i * 17) % 18);
    rctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    rctx.fillRect((i * 113) % 512, (i * 227) % 1024, 2, 2);
  }
  rctx.fillStyle = '#e5ebf2';
  rctx.fillRect(20, 0, 12, 1024);
  rctx.fillRect(480, 0, 12, 1024);
  // Centerline dashes
  for (let y = 36; y < 1000; y += 92) {
    rctx.fillRect(244, y, 24, 52);
  }
  // Piano key threshold markings
  for (let i = 0; i < 4; i++) {
    rctx.fillRect(62 + i * 38, 36, 22, 110);
    rctx.fillRect(318 + i * 38, 36, 22, 110);
    rctx.fillRect(62 + i * 38, 878, 22, 110);
    rctx.fillRect(318 + i * 38, 878, 22, 110);
  }
  // Touchdown bars
  rctx.fillRect(96, 240, 72, 120);
  rctx.fillRect(344, 240, 72, 120);
  rctx.fillRect(96, 664, 72, 120);
  rctx.fillRect(344, 664, 72, 120);
  const runway = reg(finishTex(rc, maxAnisotropy, 1, 1, true));

  // Airport Taxiway
  const [twc, twctx] = makeCanvas(256, 256);
  twctx.fillStyle = '#313740';
  twctx.fillRect(0, 0, 256, 256);
  twctx.fillStyle = '#facc15';
  twctx.fillRect(122, 0, 12, 256);
  const taxiway = reg(finishTex(twc, maxAnisotropy, 1, 4, true));

  // Elliott Bay Water
  const [wc, wctx] = makeCanvas(512, 512);
  wctx.fillStyle = '#1b5582';
  wctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    const y = (i * 23) % 512;
    const x = (i * 97) % 512;
    const len = 24 + (i % 56);
    wctx.fillStyle = i % 2 === 0 ? 'rgba(140,204,245,0.22)' : 'rgba(10,42,72,0.32)';
    wctx.fillRect(x, y, len, 4);
  }
  const water = reg(finishTex(wc, maxAnisotropy, 14, 20, true));

  // Soft contact shadow blob
  const [bc, bctx] = makeCanvas(128, 128);
  const grad = bctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.56)');
  grad.addColorStop(0.6, 'rgba(0,0,0,0.25)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  bctx.fillStyle = grad;
  bctx.fillRect(0, 0, 128, 128);
  const shadowBlob = reg(finishTex(bc, maxAnisotropy, 1, 1, true));
  shadowBlob.wrapS = THREE.ClampToEdgeWrapping;
  shadowBlob.wrapT = THREE.ClampToEdgeWrapping;

  // Organic crimson blood splatter decal
  const [blc, blctx] = makeCanvas(256, 256);
  blctx.clearRect(0, 0, 256, 256);
  const bGrad = blctx.createRadialGradient(128, 128, 8, 128, 128, 72);
  bGrad.addColorStop(0, 'rgba(110, 6, 12, 0.96)');
  bGrad.addColorStop(0.55, 'rgba(155, 14, 20, 0.88)');
  bGrad.addColorStop(1, 'rgba(120, 8, 14, 0)');
  blctx.fillStyle = bGrad;
  blctx.beginPath();
  blctx.arc(128, 128, 70, 0, Math.PI * 2);
  blctx.fill();
  // Organic splatters & satellite droplets
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + (i % 3) * 0.2;
    const dist = 36 + ((i * 19) % 72);
    const r = 4 + ((i * 7) % 18);
    blctx.fillStyle = i % 2 === 0 ? 'rgba(135, 10, 16, 0.9)' : 'rgba(95, 5, 10, 0.85)';
    blctx.beginPath();
    blctx.ellipse(128 + Math.cos(a) * dist, 128 + Math.sin(a) * dist, r, r * 0.72, a, 0, Math.PI * 2);
    blctx.fill();
  }
  const bloodSplatter = reg(finishTex(blc, maxAnisotropy, 1, 1, true));
  bloodSplatter.wrapS = THREE.ClampToEdgeWrapping;
  bloodSplatter.wrapT = THREE.ClampToEdgeWrapping;

  // Garage Sign
  const [sgc, sgctx] = makeCanvas(512, 128);
  sgctx.fillStyle = '#0f172a';
  sgctx.fillRect(0, 0, 512, 128);
  sgctx.strokeStyle = '#f59e0b';
  sgctx.lineWidth = 8;
  sgctx.strokeRect(8, 8, 496, 112);
  sgctx.fillStyle = '#facc15';
  sgctx.font = 'bold 54px sans-serif';
  sgctx.textAlign = 'center';
  sgctx.textBaseline = 'middle';
  sgctx.fillText('BAYSIDE GARAGE', 256, 52);
  sgctx.fillStyle = '#e2e8f0';
  sgctx.font = 'bold 26px sans-serif';
  sgctx.fillText('REPAIR & CLEAR WANTED · $500', 256, 94);
  const garageSign = reg(finishTex(sgc, maxAnisotropy, 1, 1, true));
  garageSign.wrapS = THREE.ClampToEdgeWrapping;
  garageSign.wrapT = THREE.ClampToEdgeWrapping;

  // SWAT Badge side decal
  const [swc, swctx] = makeCanvas(256, 64);
  swctx.fillStyle = '#11161c';
  swctx.fillRect(0, 0, 256, 64);
  swctx.fillStyle = '#f8fafc';
  swctx.font = 'bold 42px sans-serif';
  swctx.textAlign = 'center';
  swctx.textBaseline = 'middle';
  swctx.fillText('S.W.A.T.', 128, 34);
  const swatBadge = reg(finishTex(swc, maxAnisotropy, 1, 1, true));
  swatBadge.wrapS = THREE.ClampToEdgeWrapping;
  swatBadge.wrapT = THREE.ClampToEdgeWrapping;

  // Airport Sign
  const [apc, apctx] = makeCanvas(512, 128);
  apctx.fillStyle = '#0b2540';
  apctx.fillRect(0, 0, 512, 128);
  apctx.strokeStyle = '#38bdf8';
  apctx.lineWidth = 6;
  apctx.strokeRect(8, 8, 496, 112);
  apctx.fillStyle = '#ffffff';
  apctx.font = 'bold 46px sans-serif';
  apctx.textAlign = 'center';
  apctx.textBaseline = 'middle';
  apctx.fillText('SEA-TAC AIRPORT', 256, 52);
  apctx.fillStyle = '#93c5fd';
  apctx.font = 'bold 24px sans-serif';
  apctx.fillText('RUNWAYS 09L · 09R · HELIPAD', 256, 92);
  const airportSign = reg(finishTex(apc, maxAnisotropy, 1, 1, true));
  airportSign.wrapS = THREE.ClampToEdgeWrapping;
  airportSign.wrapT = THREE.ClampToEdgeWrapping;

  // Emerald Armory (Weapon Shop) Sign
  const [wsc, wsctx] = makeCanvas(512, 128);
  wsctx.fillStyle = '#071a16';
  wsctx.fillRect(0, 0, 512, 128);
  wsctx.strokeStyle = '#10b981';
  wsctx.lineWidth = 8;
  wsctx.strokeRect(8, 8, 496, 112);
  wsctx.fillStyle = '#34d399';
  wsctx.font = 'bold 48px sans-serif';
  wsctx.textAlign = 'center';
  wsctx.textBaseline = 'middle';
  wsctx.fillText('EMERALD ARMORY', 256, 50);
  wsctx.fillStyle = '#fef08a';
  wsctx.font = 'bold 23px sans-serif';
  wsctx.fillText('WEAPONS · AMMO · ARMOR · PRESS E', 256, 94);
  const armorySign = reg(finishTex(wsc, maxAnisotropy, 1, 1, true));
  armorySign.wrapS = THREE.ClampToEdgeWrapping;
  armorySign.wrapT = THREE.ClampToEdgeWrapping;

  // === LINEAR PBR DATA MAPS (roughnessMap & bumpMap — no sRGB colorSpace!) ===
  // 1) Glass Skyscraper Roughness Map: glossy windows (~0.08 dark), matte mullions/spandrels (~0.85 light)
  const [frc, frctx] = makeCanvas(256, 256);
  frctx.fillStyle = '#dcdcdc'; // matte mullions
  frctx.fillRect(0, 0, 256, 256);
  const fCols = 8;
  const fRows = 16;
  const fcw = 256 / fCols;
  const fch = 256 / fRows;
  for (let r = 0; r < fRows; r++) {
    for (let col = 0; col < fCols; col++) {
      const shade = 20 + ((r * 17 + col * 13) % 28); // glossy reflective glass
      frctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      frctx.fillRect(col * fcw + fcw * 0.12, r * fch + fch * 0.18, fcw * 0.76, fch * 0.68);
    }
  }
  const facadeRoughness = reg(finishTex(frc, maxAnisotropy, 1, 1, false));

  // 2) Asphalt Aggregate Bump Map
  const [abc, abctx] = makeCanvas(256, 256);
  abctx.fillStyle = '#808080';
  abctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6500; i++) {
    const v = 90 + ((i * 37) % 85);
    abctx.fillStyle = `rgb(${v},${v},${v})`;
    abctx.fillRect((i * 73) % 256, (i * 149) % 256, 2, 2);
  }
  const asphaltBump = reg(finishTex(abc, maxAnisotropy, 2, 10, false));

  // 3) Brick Masonry & Architectural Ledge Bump Map
  const [bbc, bbctx] = makeCanvas(256, 256);
  bbctx.fillStyle = '#404040'; // recessed mortar
  bbctx.fillRect(0, 0, 256, 256);
  bbctx.fillStyle = '#c8c8c8'; // raised brick faces
  for (let y = 0; y < 256; y += 8) {
    const off = (y / 8) % 2 === 0 ? 0 : 8;
    for (let x = -8; x < 256; x += 16) {
      bbctx.fillRect(x + off + 1, y + 1, 14, 6);
    }
  }
  const brickBump = reg(finishTex(bbc, maxAnisotropy, 2, 2, false));

  // 4) Elliott Bay Water Ripple Bump Map
  const [wbc, wbctx] = makeCanvas(256, 256);
  wbctx.fillStyle = '#808080';
  wbctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 4) {
      const wave =
        Math.sin(x * 0.14 + y * 0.08) * 32 +
        Math.cos(x * 0.07 - y * 0.19) * 28 +
        Math.sin((x + y) * 0.25) * 14;
      const v = Math.max(0, Math.min(255, Math.round(128 + wave)));
      wbctx.fillStyle = `rgb(${v},${v},${v})`;
      wbctx.fillRect(x, y, 4, 2);
    }
  }
  const waterBump = reg(finishTex(wbc, maxAnisotropy, 16, 22, false));

  // 5) Turf / Grass Micro-Bump Map
  const [gbc, gbctx] = makeCanvas(256, 256);
  gbctx.fillStyle = '#787878';
  gbctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const v = 80 + ((i * 29) % 100);
    gbctx.fillStyle = `rgb(${v},${v},${v})`;
    gbctx.fillRect((i * 89) % 256, (i * 193) % 256, 3, 3);
  }
  const grassBump = reg(finishTex(gbc, maxAnisotropy, 24, 24, false));

  return {
    asphalt,
    highway,
    sidewalk,
    crosswalk,
    grass,
    glassBlue,
    glassTeal,
    glassDark,
    glassTerminal,
    brickWarm,
    midriseYellow,
    concreteTower,
    helipad,
    runway,
    taxiway,
    water,
    shadowBlob,
    bloodSplatter,
    garageSign,
    swatBadge,
    airportSign,
    armorySign,
    facadeRoughness,
    asphaltBump,
    brickBump,
    waterBump,
    grassBump,
    markAllNeedsUpdate: () => {
      all.forEach((t) => {
        t.needsUpdate = true;
        if (t.source) t.source.needsUpdate = true;
      });
    },
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
