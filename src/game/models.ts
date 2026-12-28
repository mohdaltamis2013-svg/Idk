import * as THREE from 'three';
import { VehicleKind, WeaponId } from './types';

// Shared cached PBR materials dramatically reduce WebGL shader switches & GPU memory across 100+ buildings/cars/trees
const SHARED_BLDG_DARK_METAL = new THREE.MeshStandardMaterial({ color: 0x222a33, roughness: 0.36, metalness: 0.78 });
const SHARED_BLDG_TRIM_STONE = new THREE.MeshStandardMaterial({ color: 0xc2cbd4, roughness: 0.72, metalness: 0.1 });
const SHARED_BLDG_LOBBY_GLASS = new THREE.MeshPhysicalMaterial({ color: 0x2f5f82, roughness: 0.06, metalness: 0.55, clearcoat: 1.0, clearcoatRoughness: 0.06 });
const SHARED_BLDG_HVAC = new THREE.MeshStandardMaterial({ color: 0x707b86, roughness: 0.62, metalness: 0.48 });
const SHARED_BLDG_BEACON = new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2211, emissiveIntensity: 1.8 });

const SHARED_CAR_WHITE = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.35, clearcoat: 1.0, clearcoatRoughness: 0.08 });
const SHARED_CAR_GLASS = new THREE.MeshPhysicalMaterial({ color: 0x0e2233, roughness: 0.05, metalness: 0.72, clearcoat: 1.0, clearcoatRoughness: 0.04 });
const SHARED_CAR_CHROME = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.96 });
const SHARED_CAR_TRIM = new THREE.MeshStandardMaterial({ color: 0x1a1f26, roughness: 0.52, metalness: 0.55 });
const SHARED_CAR_TIRE = new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.94, metalness: 0.04 });
const SHARED_CAR_RIM = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.9 });
const SHARED_CAR_TAXI_SIGN = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.75 });
const SHARED_CAPRICE_GOLD = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.65, roughness: 0.28 });
const SHARED_CAPRICE_REARBAND = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0x7f1d1d, emissiveIntensity: 0.55 });

const SHARED_TREE_TRUNK = new THREE.MeshStandardMaterial({ color: 0x573f32, roughness: 0.94 });
const SHARED_EVERGREEN_A = new THREE.MeshStandardMaterial({ color: 0x265230, roughness: 0.86 });
const SHARED_EVERGREEN_B = new THREE.MeshStandardMaterial({ color: 0x35693c, roughness: 0.84 });

const _carPaintCache = new Map<string, THREE.MeshPhysicalMaterial>();
function getCarPaintMat(colorHex: number, isSports: boolean): THREE.MeshPhysicalMaterial {
  const key = `${colorHex}_${isSports ? 1 : 0}`;
  let m = _carPaintCache.get(key);
  if (!m) {
    m = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: isSports ? 0.14 : 0.22,
      metalness: isSports ? 0.78 : 0.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
    });
    _carPaintCache.set(key, m);
  }
  return m;
}

const _treeCrownCache = new Map<number, THREE.MeshStandardMaterial>();
function getTreeCrownMat(tint: number): THREE.MeshStandardMaterial {
  let m = _treeCrownCache.get(tint);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: tint, roughness: 0.85, metalness: 0.02 });
    _treeCrownCache.set(tint, m);
  }
  return m;
}

function addShadowBlob(group: THREE.Group, shadowTex: THREE.Texture, w: number, l: number): void {
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.56,
  });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mat);
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.04;
  group.add(blob);
}

/** Iconic Seattle Space Needle composite model (bottom-center pivot at y = 0) */
export function createSpaceNeedle(): { group: THREE.Group; beacon: THREE.Mesh } {
  const group = new THREE.Group();

  const whiteSteel = new THREE.MeshStandardMaterial({ color: 0xebeef2, roughness: 0.38, metalness: 0.38 });
  const legGrey = new THREE.MeshStandardMaterial({ color: 0xbac2cb, roughness: 0.46, metalness: 0.42 });
  const goldRoof = new THREE.MeshStandardMaterial({ color: 0xd9a13b, roughness: 0.28, metalness: 0.78 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7fd2f2,
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x262f3a, roughness: 0.5, metalness: 0.68 });

  // Ground pavilion plaza base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(16, 18.8, 4.6, 28), legGrey);
  base.position.y = 2.3;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const pavilionGlass = new THREE.Mesh(new THREE.CylinderGeometry(12.6, 13.6, 5.2, 22), glassMat);
  pavilionGlass.position.y = 6.9;
  group.add(pavilionGlass);

  // Central elevator core shaft
  const core = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 114, 14), whiteSteel);
  core.position.y = 57;
  core.castShadow = true;
  group.add(core);

  // 3 pairs of curved tapered steel legs
  for (let i = 0; i < 3; i++) {
    const baseAngle = (i * Math.PI * 2) / 3;
    for (const side of [-0.14, 0.14]) {
      const a = baseAngle + side;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 14.5, 2.5, Math.sin(a) * 14.5),
        new THREE.Vector3(Math.cos(a) * 9.5, 36, Math.sin(a) * 9.5),
        new THREE.Vector3(Math.cos(a) * 5.2, 68, Math.sin(a) * 5.2),
        new THREE.Vector3(Math.cos(a) * 7.8, 92, Math.sin(a) * 7.8),
        new THREE.Vector3(Math.cos(a) * 11.4, 110, Math.sin(a) * 11.4),
      ]);
      const leg = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.92, 8, false), whiteSteel);
      leg.castShadow = true;
      group.add(leg);
    }
    for (const by of [28, 52, 78, 96]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.65, 3.8), darkMetal);
      const rad = by < 65 ? 10 - by * 0.06 : 5.4 + (by - 65) * 0.16;
      brace.position.set(Math.cos(baseAngle) * rad, by, Math.sin(baseAngle) * rad);
      brace.rotation.y = -baseAngle;
      group.add(brace);
    }
  }

  const lowerBowl = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 9.8, 5.2, 32), legGrey);
  lowerBowl.position.y = 110.2;
  group.add(lowerBowl);

  const obsDeck = new THREE.Mesh(new THREE.CylinderGeometry(19.6, 17.6, 4.6, 32), glassMat);
  obsDeck.position.y = 114.6;
  group.add(obsDeck);

  const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(20.6, 20.6, 1.4, 32), goldRoof);
  goldBand.position.y = 117.3;
  group.add(goldBand);

  const saucerTop = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 20.4, 3.6, 32), whiteSteel);
  saucerTop.position.y = 119.8;
  group.add(saucerTop);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 9.2, 4.2, 24), darkMetal);
  crown.position.y = 123.5;
  group.add(crown);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5.8, 2.2, 20), goldRoof);
  cap.position.y = 126.4;
  group.add(cap);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.95, 26, 10), whiteSteel);
  spire.position.y = 140;
  group.add(spire);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xff2211,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 10), beaconMat);
  beacon.position.y = 153.2;
  group.add(beacon);

  return { group, beacon };
}

/** Realistic multi-tier architectural building — NO plain rectangular boxes */
export type BuildingStyle =
  | 'columbia'
  | 'rainier_pedestal'
  | 'pyramid_tower'
  | 'slanted_glass'
  | 'stepped_highrise'
  | 'curved_condo'
  | 'terrace_midrise'
  | 'brick_apartments';

export function createRealisticBuilding(
  w: number,
  d: number,
  h: number,
  facadeMat: THREE.Material,
  style: BuildingStyle,
  isSoftwareGl: boolean
): THREE.Group {
  const g = new THREE.Group();
  const darkMetal = SHARED_BLDG_DARK_METAL;
  const trimStone = SHARED_BLDG_TRIM_STONE;
  const lobbyGlass = SHARED_BLDG_LOBBY_GLASS;
  const hvacMat = SHARED_BLDG_HVAC;
  const beaconMat = SHARED_BLDG_BEACON;

  // Ground podium / retail storefront base (all real buildings have articulated bases)
  const podiumH = Math.min(8, h * 0.2);
  const podium = new THREE.Mesh(new THREE.BoxGeometry(w * 1.06, podiumH, d * 1.06), trimStone);
  podium.position.y = podiumH / 2;
  podium.receiveShadow = true;
  g.add(podium);

  // Recessed glass storefront ribbon on podium
  const storefront = new THREE.Mesh(new THREE.BoxGeometry(w * 1.08, podiumH * 0.52, d * 1.08), lobbyGlass);
  storefront.position.y = podiumH * 0.38;
  g.add(storefront);

  // Entrance awning overhang
  const awning = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.45, 2.8), darkMetal);
  awning.position.set(0, podiumH * 0.66, d * 0.53 + 1.1);
  g.add(awning);

  // Lobby structural columns along front edge
  for (const cx of [-w * 0.42, -w * 0.14, w * 0.14, w * 0.42]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, podiumH, 8), trimStone);
    col.position.set(cx, podiumH / 2, d * 0.52);
    g.add(col);
  }

  const bodyH = h - podiumH;

  if (style === 'rainier_pedestal') {
    // Iconic Seattle Rainier Tower flared concrete pedestal base!
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.48, w * 0.24, 18, 12), trimStone);
    ped.position.y = 9;
    ped.castShadow = !isSoftwareGl;
    g.add(ped);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH - 8, d), facadeMat);
    tower.position.y = 18 + (bodyH - 8) / 2;
    tower.castShadow = !isSoftwareGl;
    tower.receiveShadow = true;
    g.add(tower);
  } else if (style === 'curved_condo') {
    // Sculpted elliptical curved glass condo tower with floor slabs
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.5, w * 0.52, bodyH, 18), facadeMat);
    cyl.scale.set(1, 1, d / w);
    cyl.position.y = podiumH + bodyH / 2;
    cyl.castShadow = !isSoftwareGl;
    cyl.receiveShadow = true;
    g.add(cyl);
    const rings = Math.min(8, Math.floor(bodyH / 9));
    for (let i = 1; i <= rings; i++) {
      const slab = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.535, w * 0.535, 0.55, 18), trimStone);
      slab.scale.set(1, 1, d / w);
      slab.position.y = podiumH + (bodyH * i) / rings;
      g.add(slab);
    }
  } else if (style === 'columbia') {
    // Multi-wing curved/chamfered dark skyscraper (Columbia Center inspired)
    const wingA = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.52, w * 0.54, bodyH, 6), facadeMat);
    wingA.position.set(0, podiumH + bodyH / 2, 0);
    wingA.castShadow = !isSoftwareGl;
    g.add(wingA);
    const wingB = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, bodyH * 0.86, d * 0.88), facadeMat);
    wingB.position.set(-w * 0.16, podiumH + (bodyH * 0.86) / 2, d * 0.08);
    g.add(wingB);
    const topTier = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.36, w * 0.44, bodyH * 0.2, 6), facadeMat);
    topTier.position.set(w * 0.04, podiumH + bodyH + bodyH * 0.08, -d * 0.04);
    g.add(topTier);
  } else {
    // Main sculpted tower shaft
    const mainTower = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), facadeMat);
    mainTower.position.y = podiumH + bodyH / 2;
    mainTower.castShadow = !isSoftwareGl;
    mainTower.receiveShadow = true;
    g.add(mainTower);

    // Corner structural pilasters / steel fins (eliminates boxy edges!)
    for (const sx of [-w / 2, w / 2]) {
      for (const sz of [-d / 2, d / 2]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(1.15, bodyH + 0.8, 1.15), darkMetal);
        fin.position.set(sx, podiumH + bodyH / 2, sz);
        g.add(fin);
      }
    }

    // Horizontal protruding cornice ledges & balconies
    const levels = Math.min(7, Math.max(2, Math.floor(bodyH / 12)));
    for (let i = 1; i <= levels; i++) {
      const ly = podiumH + (bodyH * i) / levels;
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.6, d + 0.9), trimStone);
      ledge.position.y = ly;
      g.add(ledge);
    }

    // Distinct architectural crowns
    if (style === 'stepped_highrise') {
      const mid = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, bodyH * 0.22, d * 0.72), facadeMat);
      mid.position.y = h + bodyH * 0.11;
      g.add(mid);
      const top = new THREE.Mesh(new THREE.BoxGeometry(w * 0.44, bodyH * 0.12, d * 0.44), darkMetal);
      top.position.y = h + bodyH * 0.28;
      g.add(top);
    } else if (style === 'pyramid_tower') {
      // Smith Tower ornate stepped white pyramid crown
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w * 1.08, 1.8, d * 1.08), trimStone);
      cornice.position.y = h + 0.9;
      g.add(cornice);
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(Math.min(w, d) * 0.56, 17, 4), trimStone);
      pyr.rotation.y = Math.PI / 4;
      pyr.position.y = h + 10.2;
      g.add(pyr);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 12), new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.9 }));
      globe.position.y = h + 19.2;
      g.add(globe);
    } else if (style === 'slanted_glass') {
      // Angled dramatic glass crown fin
      const slope = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 16, d * 0.24), lobbyGlass);
      slope.position.set(0, h + 7, d * 0.22);
      slope.rotation.x = 0.28;
      g.add(slope);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 1.2, d * 0.8), darkMetal);
      frame.position.set(0, h + 1.2, 0);
      g.add(frame);
    } else if (style === 'terrace_midrise' || style === 'brick_apartments') {
      // Rooftop terrace parapet wall & recessed penthouse
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.5, d + 0.6), darkMetal);
      parapet.position.y = h + 0.75;
      g.add(parapet);
      const pent = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 4.2, d * 0.55), facadeMat);
      pent.position.set(w * 0.08, h + 2.1, -d * 0.08);
      g.add(pent);
      // Warm residential window awnings / balconies on front face
      for (let b = 0; b < 3; b++) {
        const bal = new THREE.Mesh(new THREE.BoxGeometry(w * 0.24, 0.35, 1.6), trimStone);
        bal.position.set((b - 1) * w * 0.3, podiumH + bodyH * 0.45, d / 2 + 0.7);
        g.add(bal);
        const bal2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.24, 0.35, 1.6), trimStone);
        bal2.position.set((b - 1) * w * 0.3, podiumH + bodyH * 0.74, d / 2 + 0.7);
        g.add(bal2);
      }
    }
  }

  // Rooftop mechanical penthouse, HVAC chillers & spire beacon
  const mech = new THREE.Mesh(new THREE.BoxGeometry(w * 0.28, 3.4, d * 0.28), hvacMat);
  mech.position.set(-w * 0.16, h + 1.7, d * 0.14);
  g.add(mech);

  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.9, 2.4), hvacMat);
  acUnit.position.set(w * 0.2, h + 0.95, -d * 0.18);
  g.add(acUnit);

  if (h > 55) {
    const mastH = 14 + (h % 12);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.55, mastH, 8), darkMetal);
    mast.position.set(0, h + (style === 'stepped_highrise' ? bodyH * 0.32 : 4) + mastH / 2, 0);
    g.add(mast);
    const redTip = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), beaconMat);
    redTip.position.set(0, mast.position.y + mastH / 2, 0);
    g.add(redTip);
  }

  return g;
}

/** Airport International Terminal with sweeping curved roof & jet bridges */
export function createAirportTerminal(glassTex: THREE.Texture, signTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe6edf5, roughness: 0.38, metalness: 0.45 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.72 });
  const glassMat = new THREE.MeshPhysicalMaterial({ map: glassTex, roughness: 0.12, metalness: 0.42, clearcoat: 0.85 });

  // Main glass concourse hall
  const hall = new THREE.Mesh(new THREE.BoxGeometry(44, 15, 112), glassMat);
  hall.position.set(0, 7.5, 0);
  hall.castShadow = true;
  hall.receiveShadow = true;
  g.add(hall);

  // Sweeping vaulted curved airport roof
  const archRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(28, 28, 122, 24, 1, true, 0, Math.PI),
    roofMat
  );
  archRoof.rotation.z = Math.PI / 2;
  archRoof.rotation.y = Math.PI / 2;
  archRoof.scale.set(1.0, 0.34, 1.0);
  archRoof.material.side = THREE.DoubleSide;
  archRoof.position.set(0, 14.2, 0);
  g.add(archRoof);

  // Structural steel roof ribs
  for (let rz = -48; rz <= 48; rz += 24) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(50, 1.4, 1.2), steelMat);
    rib.position.set(0, 15.2, rz);
    g.add(rib);
  }

  // Glowing Sea-Tac Terminal sign facing west city road
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 8.5),
    new THREE.MeshStandardMaterial({ map: signTex, emissive: 0x0c345a, emissiveIntensity: 0.45 })
  );
  sign.rotation.y = -Math.PI / 2;
  sign.position.set(-22.5, 11.5, 0);
  g.add(sign);

  // 3 Telescoping Jet Bridges reaching east toward apron with docking bellows collars!
  const collarMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
  for (const jz of [-32, 0, 32]) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(14, 3.4, 3.2), roofMat);
    bridge.position.set(28, 5.2, jz);
    bridge.castShadow = true;
    g.add(bridge);
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.8, 3.7), collarMat);
    collar.position.set(35.3, 5.2, jz);
    g.add(collar);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 5.2, 8), steelMat);
    leg.position.set(32, 2.6, jz);
    g.add(leg);
  }

  return g;
}

/** Air Traffic Control (ATC) Tower with angled 360° glass cab & spinning radar */
export function createControlTower(): { group: THREE.Group; radar: THREE.Object3D; beacon: THREE.Mesh } {
  const group = new THREE.Group();
  const concrete = new THREE.MeshStandardMaterial({ color: 0xd0d7df, roughness: 0.65, metalness: 0.1 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x24303c, roughness: 0.42, metalness: 0.72 });
  const glassCab = new THREE.MeshPhysicalMaterial({ color: 0x4fb8d4, roughness: 0.08, metalness: 0.3, clearcoat: 1.0, transparent: true, opacity: 0.78 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 16), concrete);
  base.position.y = 3;
  group.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.6, 46, 8), concrete);
  shaft.position.y = 29;
  shaft.castShadow = true;
  group.add(shaft);

  const catwalk = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 5.2, 3.2, 8), darkSteel);
  catwalk.position.y = 53.5;
  group.add(catwalk);

  const cab = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 7.2, 6.2, 8), glassCab);
  cab.position.y = 58.2;
  group.add(cab);

  const roof = new THREE.Mesh(new THREE.CylinderGeometry(9.4, 9.0, 1.6, 8), darkSteel);
  roof.position.y = 62;
  group.add(roof);

  const radar = new THREE.Group();
  radar.position.set(0, 65.5, 0);
  const dish = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.8, 1.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
  radar.add(dish);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 4, 8), darkSteel);
  mast.position.y = -2;
  radar.add(mast);
  group.add(radar);

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.7, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff1e1e, emissiveIntensity: 2.5 })
  );
  beacon.position.set(0, 68.5, 0);
  group.add(beacon);

  return { group, radar, beacon };
}

/** Realistic Commercial Airliner parked at Sea-Tac gate */
export function createCommercialAirliner(liveryColor = 0x0369a1): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.3, clearcoat: 0.8 });
  const liveryMat = new THREE.MeshStandardMaterial({ color: liveryColor, roughness: 0.35, metalness: 0.4 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.78 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 28, 18), whiteMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = 4.2;
  body.castShadow = true;
  g.add(body);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 12), whiteMat);
  nose.scale.set(1, 1, 1.9);
  nose.position.set(0, 4.2, 14);
  g.add(nose);

  const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.9, 1.4), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.6 }));
  cockpitGlass.position.set(0, 5.2, 16.5);
  g.add(cockpitGlass);

  // Swept wings
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.5, 4.6), whiteMat);
    wing.position.set(side * 9.5, 3.6, 0.8);
    wing.rotation.y = side * -0.28;
    wing.castShadow = true;
    g.add(wing);

    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.6, 1.6), liveryMat);
    winglet.position.set(side * 17.8, 4.8, -1.6);
    g.add(winglet);

    const engine = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.05, 4.4, 14), liveryMat);
    engine.rotation.x = Math.PI / 2;
    engine.position.set(side * 6.5, 2.4, 3.2);
    g.add(engine);

    const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.4, 14), metalMat);
    intake.rotation.x = Math.PI / 2;
    intake.position.set(side * 6.5, 2.4, 5.35);
    g.add(intake);
  }

  // Tail fin & horizontal stabilizers
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 7.6, 5.4), liveryMat);
  tailFin.position.set(0, 8.8, -12.6);
  tailFin.rotation.x = -0.32;
  g.add(tailFin);

  const stab = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 3.0), whiteMat);
  stab.position.set(0, 5.4, -13.2);
  g.add(stab);

  // Landing gear
  for (const [gx, gz] of [[0, 11.5], [-3.2, -1.2], [3.2, -1.2]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.8, 8), metalMat);
    leg.position.set(gx, 1.4, gz);
    g.add(leg);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 10), metalMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(gx, 0.55, gz);
    g.add(tire);
  }

  // Wingtip navigation lights & fuselage cheatline
  for (const side of [-1, 1]) {
    const navCol = side < 0 ? 0xef4444 : 0x22c55e;
    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 6, 6),
      new THREE.MeshBasicMaterial({ color: navCol })
    );
    nav.position.set(side * 18.0, 6.0, -1.6);
    g.add(nav);
  }

  return g;
}

/** Authentic slender Boeing 757-200 parked nose-in at Sea-Tac Gate 2 (forward = +Z) */
export function createBoeing757(liveryColor = 0x1e3a8a, accentColor = 0xe11d48): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.28, clearcoat: 0.88 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.34, metalness: 0.62 });
  const liveryMat = new THREE.MeshStandardMaterial({ color: liveryColor, roughness: 0.32, metalness: 0.42 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.36, metalness: 0.3 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.78 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.78 });

  // Long slender 757 fuselage (radius 1.95, length 34m!)
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.98, 34, 20), whiteMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.y = 4.6;
  fuselage.castShadow = true;
  g.add(fuselage);

  // Lower metallic gray belly fairing
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.92, 30, 16, 1, false, Math.PI * 0.65, Math.PI * 0.7), bellyMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, 4.5, -0.5);
  g.add(belly);

  // Tapered iconic 757 nose cone & angled cockpit brow windows
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.98, 16, 14), whiteMat);
  nose.scale.set(1, 0.96, 2.55);
  nose.position.set(0, 4.55, 16.9);
  g.add(nose);

  const radome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), liveryMat);
  radome.scale.set(1, 0.9, 1.5);
  radome.position.set(0, 4.35, 21.1);
  g.add(radome);

  // Angled dark cockpit windscreen wrap
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.65, 1.55), glassMat);
  cockpit.position.set(0, 5.45, 18.2);
  cockpit.rotation.x = 0.22;
  g.add(cockpit);

  // Tapered tail cone with APU exhaust
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.98, 9.2, 18), whiteMat);
  tailCone.rotation.x = -Math.PI / 2;
  tailCone.position.set(0, 4.95, -21.6);
  g.add(tailCone);

  const apu = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.9, 8), metalMat);
  apu.rotation.x = Math.PI / 2;
  apu.position.set(0, 4.95, -26.2);
  g.add(apu);

  // Airline cheatline stripe + passenger cabin window rows
  for (const side of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 31.5), liveryMat);
    stripe.position.set(side * 1.98, 4.35, -0.5);
    g.add(stripe);
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 31.0), accentMat);
    pin.position.set(side * 1.985, 4.65, -0.5);
    g.add(pin);
    // Forward boarding door outline (aligns right next to jet bridge!)
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.6, 0.9), metalMat);
    door.position.set(side * 1.97, 4.65, 12.6);
    g.add(door);
    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 24.5), glassMat);
    winStrip.position.set(side * 1.96, 5.05, -0.2);
    g.add(winStrip);
  }

  // Long swept 757 wings + tall blended winglets + huge high-bypass Rolls-Royce/PW engines
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.42, 4.2), whiteMat);
    wing.position.set(side * 10.2, 3.85, 0.6);
    wing.rotation.y = side * -0.32;
    wing.rotation.z = side * 0.05;
    wing.castShadow = true;
    g.add(wing);

    // Blended winglet curving upward
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.9, 1.55), liveryMat);
    winglet.position.set(side * 19.2, 5.55, -2.55);
    winglet.rotation.z = side * -0.18;
    g.add(winglet);

    // High-bypass turbofan engine pod hung well forward on wing pylon
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 2.6), bellyMat);
    pylon.position.set(side * 6.2, 3.2, 2.6);
    g.add(pylon);
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.06, 4.7, 16), liveryMat);
    nacelle.rotation.x = Math.PI / 2;
    nacelle.position.set(side * 6.2, 2.25, 3.6);
    nacelle.castShadow = true;
    g.add(nacelle);
    const lip = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 0.45, 16), bellyMat);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(side * 6.2, 2.25, 5.85);
    g.add(lip);
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.25, 12), metalMat);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(side * 6.2, 2.25, 5.65);
    g.add(fan);

    // Wingtip navigation lights
    const nav = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 6, 6),
      new THREE.MeshBasicMaterial({ color: side < 0 ? 0xef4444 : 0x22c55e })
    );
    nav.position.set(side * 19.55, 6.85, -2.55);
    g.add(nav);
  }

  // Tall signature 757 vertical tail fin + horizontal stabilizers
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 8.8, 5.8), liveryMat);
  tailFin.position.set(0, 9.7, -18.2);
  tailFin.rotation.x = -0.34;
  tailFin.castShadow = true;
  g.add(tailFin);
  const finStripe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.4, 5.4), accentMat);
  finStripe.position.set(0, 10.6, -18.4);
  finStripe.rotation.x = -0.34;
  g.add(finStripe);

  for (const side of [-1, 1]) {
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 2.9), whiteMat);
    hStab.position.set(side * 3.6, 5.3, -19.2);
    hStab.rotation.y = side * -0.3;
    g.add(hStab);
  }

  // Animated trailing-edge wing flaps (pivot around wing trailing edge so rotation.x tilts down!)
  const flaps: THREE.Object3D[] = [];
  for (const side of [-1, 1]) {
    const flapPivot = new THREE.Group();
    flapPivot.position.set(side * 9.8, 3.82, -1.65);
    flapPivot.rotation.y = side * -0.32;
    const flapMesh = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.24, 1.35), bellyMat);
    flapMesh.position.set(0, 0, -0.65);
    flapPivot.add(flapMesh);
    g.add(flapPivot);
    flaps.push(flapPivot);
  }

  // Hinged vertical rudder on back edge of tail fin
  const rudderPivot = new THREE.Group();
  rudderPivot.position.set(0, 9.5, -20.8);
  const rudderBlade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 7.6, 1.65), accentMat);
  rudderBlade.position.set(0, 0, -0.82);
  rudderBlade.rotation.x = -0.34;
  rudderPivot.add(rudderBlade);
  g.add(rudderPivot);

  // Tall signature 757 landing gear grouped for retraction toggle (nose gear + twin 4-wheel main bogies)
  const gearGroup = new THREE.Group();
  const noseLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.6, 8), metalMat);
  noseLeg.position.set(0, 2.1, 14.8);
  gearGroup.add(noseLeg);
  for (const ox of [-0.35, 0.35]) {
    const nw = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 10), tireMat);
    nw.rotation.z = Math.PI / 2;
    nw.position.set(ox, 0.45, 14.8);
    gearGroup.add(nw);
  }
  for (const side of [-1, 1]) {
    const mLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.5, 8), metalMat);
    mLeg.position.set(side * 3.4, 2.15, -0.8);
    gearGroup.add(mLeg);
    for (const tz of [-1.4, -0.2]) {
      for (const tx of [-0.45, 0.45]) {
        const mw = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.34, 10), tireMat);
        mw.rotation.z = Math.PI / 2;
        mw.position.set(side * 3.4 + tx, 0.58, tz);
        gearGroup.add(mw);
      }
    }
  }
  g.add(gearGroup);

  g.userData.rudders = [rudderPivot];
  g.userData.flaps = flaps;
  g.userData.landingGear = [gearGroup];

  return g;
}

/** Realistic intersection traffic light cantilever pole */
export function createTrafficLight(): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.5, metalness: 0.7 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 6.2, 8), poleMat);
  pole.position.y = 3.1;
  g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 0.16), poleMat);
  arm.position.set(2.3, 5.9, 0);
  g.add(arm);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 0.4), poleMat);
  housing.position.set(3.8, 5.3, 0);
  g.add(housing);
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.8 }));
  red.position.set(3.8, 5.7, 0.2);
  const yel = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.4 }));
  yel.position.set(3.8, 5.3, 0.2);
  const grn = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.6 }));
  grn.position.set(3.8, 4.9, 0.2);
  g.add(red, yel, grn);
  return g;
}

/** Pacific Science Center inspired white gothic arches */
export function createScienceArches(): THREE.Group {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.55, metalness: 0.1 });
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 9.5;
    const archGroup = new THREE.Group();
    archGroup.position.x = x;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.6, 0, 0),
      new THREE.Vector3(-3.4, 13, 0),
      new THREE.Vector3(-2.0, 22, 0),
      new THREE.Vector3(0, 26, 0),
      new THREE.Vector3(2.0, 22, 0),
      new THREE.Vector3(3.4, 13, 0),
      new THREE.Vector3(3.6, 0, 0),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.55, 6, false), whiteMat);
    tube.castShadow = true;
    archGroup.add(tube);
    const tube2 = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.45, 6, false), whiteMat);
    tube2.rotation.y = Math.PI / 2;
    archGroup.add(tube2);
    group.add(archGroup);
  }
  return group;
}

/** Port of Seattle red gantry container crane */
export function createContainerCrane(): THREE.Group {
  const group = new THREE.Group();
  const redSteel = new THREE.MeshStandardMaterial({ color: 0xb8382c, roughness: 0.48, metalness: 0.55 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x333c47, roughness: 0.6, metalness: 0.65 });
  for (const [lx, lz] of [[-4.5, -5.5], [4.5, -5.5], [-4.5, 5.5], [4.5, 5.5]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(1.1, 36, 1.1), redSteel);
    leg.position.set(lx, 18, lz);
    leg.castShadow = true;
    group.add(leg);
  }
  const beamLower = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.6, 12.2), redSteel);
  beamLower.position.set(0, 14, 0);
  group.add(beamLower);
  const beamUpper = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.8, 12.5), redSteel);
  beamUpper.position.set(0, 35, 0);
  group.add(beamUpper);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(46, 1.8, 2.4), redSteel);
  boom.position.set(10, 36.2, 0);
  boom.castShadow = true;
  group.add(boom);
  for (const az of [-4, 4]) {
    const apex = new THREE.Mesh(new THREE.BoxGeometry(1.2, 16, 1.2), redSteel);
    apex.position.set(-1.5, 44, az);
    group.add(apex);
  }
  const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 3.0), darkSteel);
  cab.position.set(19, 34, 0);
  group.add(cab);
  const stay = new THREE.Mesh(new THREE.BoxGeometry(34, 0.25, 0.25), new THREE.MeshBasicMaterial({ color: 0x22272e }));
  stay.position.set(15, 44, 0);
  stay.rotation.z = -0.42;
  group.add(stay);
  return group;
}

/** Moored container cargo ship in Elliott Bay */
export function createCargoShip(): THREE.Group {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x8f2820, roughness: 0.65, metalness: 0.35 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x2c3640, roughness: 0.72, metalness: 0.4 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.5, metalness: 0.1 });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(18, 9, 86), hullMat);
  hull.position.y = 2.5;
  hull.castShadow = true;
  group.add(hull);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(17.5, 1.2, 84), deckMat);
  deck.position.y = 7.4;
  group.add(deck);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(14, 15, 12), whiteMat);
  bridge.position.set(0, 15.2, -30);
  group.add(bridge);
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 6, 12), hullMat);
  funnel.position.set(0, 24.5, -31);
  group.add(funnel);
  const colors = [0x1f6feb, 0xc2410c, 0x15803d, 0xd97706, 0x334155, 0x0284c7];
  const geo = new THREE.BoxGeometry(4.4, 3.2, 10);
  let idx = 0;
  for (let row = 0; row < 4; row++) {
    for (let col = -1; col <= 1; col++) {
      const stacks = 1 + ((row + col + 4) % 3);
      for (let s = 0; s < stacks; s++) {
        const box = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: colors[idx++ % colors.length], roughness: 0.65, metalness: 0.25 }));
        box.position.set(col * 5.0, 9.6 + s * 3.3, -10 + row * 12.2);
        group.add(box);
      }
    }
  }
  return group;
}

/** Iconic Costa Concordia cruise ship with white multi-deck hull, painted bow name, yellow 'C' funnel, pools, lifeboats & wake */
export function createCruiseShipModel(): THREE.Group {
  const group = new THREE.Group();
  const hullWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36, metalness: 0.08 });
  const hullNavy = new THREE.MeshStandardMaterial({ color: 0x0f2a5c, roughness: 0.42, metalness: 0.14 });
  const keelRed = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55, metalness: 0.12 });
  const deckWood = new THREE.MeshStandardMaterial({ color: 0xb68952, roughness: 0.8 });
  const glassDark = new THREE.MeshStandardMaterial({ color: 0x16314f, roughness: 0.18, metalness: 0.55 });
  const costaYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.12 });
  const poolAqua = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.45, roughness: 0.15 });
  const lifeboatOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.1 });
  const trimSteel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.55 });

  // Lower red keel / waterline + royal blue stripe (bow faces +Z)
  const keel = new THREE.Mesh(new THREE.BoxGeometry(19.2, 2.6, 110), keelRed);
  keel.position.set(0, 0.2, -2);
  group.add(keel);

  const blueStripe = new THREE.Mesh(new THREE.BoxGeometry(19.6, 1.3, 114), hullNavy);
  blueStripe.position.set(0, 2.0, -1);
  group.add(blueStripe);

  // Main white hull body + tapered bow prow pointing +Z
  const hull = new THREE.Mesh(new THREE.BoxGeometry(19.8, 7.6, 108), hullWhite);
  hull.position.set(0, 6.2, -3);
  hull.castShadow = true;
  group.add(hull);

  // Pointed flared cruise bow (+Z)
  const bowGeo = new THREE.ConeGeometry(13.8, 28, 4);
  bowGeo.rotateX(Math.PI / 2);
  bowGeo.rotateZ(Math.PI / 4);
  bowGeo.scale(1.01, 0.52, 1.0);
  const bow = new THREE.Mesh(bowGeo, hullWhite);
  bow.position.set(0, 6.2, 62);
  bow.castShadow = true;
  group.add(bow);

  const bowDeck = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.8, 12), deckWood);
  bowDeck.position.set(0, 10.2, 50);
  group.add(bowDeck);

  // Painted "COSTA CONCORDIA" nameplate on both sides of the white bow
  const nameCanvas = document.createElement('canvas');
  nameCanvas.width = 512;
  nameCanvas.height = 96;
  const nctx = nameCanvas.getContext('2d')!;
  nctx.clearRect(0, 0, 512, 96);
  nctx.fillStyle = '#0f2a5c';
  nctx.font = 'bold 44px sans-serif';
  nctx.textAlign = 'center';
  nctx.textBaseline = 'middle';
  nctx.fillText('COSTA CONCORDIA', 256, 48);
  const nameTex = new THREE.CanvasTexture(nameCanvas);
  nameTex.colorSpace = THREE.SRGBColorSpace;
  const nameMat = new THREE.MeshBasicMaterial({ map: nameTex, transparent: true });
  for (const sx of [-1, 1]) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(30, 5.2), nameMat);
    sign.position.set(sx * 10.02, 7.2, 24);
    sign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(sign);
  }

  // Row of orange lifeboats tucked cleanly along both lower promenade sides
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const boat = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 5.2, 4, 8), lifeboatOrange);
      boat.rotation.x = Math.PI / 2;
      boat.position.set(sx * 10.0, 9.2, -32 + i * 11.5);
      group.add(boat);
    }
  }

  // Multi-tier passenger balcony cabin superstructure (Decks 1–5)
  const deckSpecs = [
    { y: 11.6, h: 3.1, w: 18.6, l: 96, z: -4 },
    { y: 14.6, h: 3.0, w: 17.8, l: 90, z: -5 },
    { y: 17.5, h: 2.9, w: 17.0, l: 82, z: -6 },
    { y: 20.3, h: 2.6, w: 15.8, l: 72, z: -6 },
  ];
  for (const dk of deckSpecs) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(dk.w, dk.h, dk.l), hullWhite);
    tier.position.set(0, dk.y, dk.z);
    tier.castShadow = true;
    group.add(tier);
    // Recessed panoramic window strip on both sides
    for (const sx of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, dk.h * 0.56, dk.l * 0.9), glassDark);
      strip.position.set(sx * (dk.w * 0.5 + 0.04), dk.y + 0.15, dk.z);
      group.add(strip);
    }
  }

  // Forward panoramic captain's bridge wings
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(22.4, 2.7, 9.5), hullWhite);
  bridge.position.set(0, 17.6, 36);
  group.add(bridge);
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(22.6, 1.3, 4.2), glassDark);
  bridgeGlass.position.set(0, 17.9, 39);
  group.add(bridgeGlass);

  // Lido sun deck + two glowing turquoise swimming pools
  const lido = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.5, 70), deckWood);
  lido.position.set(0, 21.85, -6);
  group.add(lido);
  for (const pz of [-22, 12]) {
    const pool = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.25, 13.5), poolAqua);
    pool.position.set(0, 22.12, pz);
    group.add(pool);
  }

  // Signature Costa yellow funnel with blue band & bold blue 'C' emblem
  const funnelCanvas = document.createElement('canvas');
  funnelCanvas.width = 256;
  funnelCanvas.height = 256;
  const fctx = funnelCanvas.getContext('2d')!;
  fctx.fillStyle = '#facc15';
  fctx.fillRect(0, 0, 256, 256);
  fctx.fillStyle = '#0f2a5c';
  fctx.fillRect(0, 0, 256, 34);
  fctx.font = 'bold 170px sans-serif';
  fctx.textAlign = 'center';
  fctx.textBaseline = 'middle';
  fctx.fillText('C', 128, 152);
  const funnelTex = new THREE.CanvasTexture(funnelCanvas);
  funnelTex.colorSpace = THREE.SRGBColorSpace;
  const funnelFaceMat = new THREE.MeshBasicMaterial({ map: funnelTex });

  const funnel = new THREE.Mesh(new THREE.BoxGeometry(7.2, 9.6, 11.8), costaYellow);
  funnel.position.set(0, 26.6, -11);
  funnel.castShadow = true;
  group.add(funnel);
  const funnelCap = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.4, 12.2), hullNavy);
  funnelCap.position.set(0, 31.8, -11);
  group.add(funnelCap);
  for (const sx of [-1, 1]) {
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.8), funnelFaceMat);
    badge.position.set(sx * 3.66, 26.6, -11);
    badge.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(badge);
  }

  // Forward white communication mast & dual radar domes
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.9, 10.5, 8), trimSteel);
  mast.position.set(0, 26.8, 28);
  group.add(mast);
  for (const dx of [-3.4, 3.4]) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 8), hullWhite);
    dome.position.set(dx, 22.8, 29);
    group.add(dome);
  }

  // Crisp trailing white V-wake foam behind stern (-Z)
  const wakeMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const sx of [-1, 1]) {
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 58), wakeMat);
    wake.rotation.x = -Math.PI / 2;
    wake.rotation.z = sx * -0.24;
    wake.position.set(sx * 11, 0.12, -84);
    group.add(wake);
  }

  return group;
}

/** Iconic Stadium arched steel roof */
export function createStadiumArch(): THREE.Group {
  const group = new THREE.Group();
  const bowlMat = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.68, metalness: 0.25 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf2, roughness: 0.45, metalness: 0.3 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.4, metalness: 0.7 });
  const bowl = new THREE.Mesh(new THREE.BoxGeometry(74, 15, 56), bowlMat);
  bowl.position.y = 7.5;
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  group.add(bowl);
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(58, 40), new THREE.MeshStandardMaterial({ color: 0x2f7d3d, roughness: 0.9 }));
  turf.rotation.x = -Math.PI / 2;
  turf.position.y = 15.1;
  group.add(turf);
  for (const z of [-24, 24]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-40, 2, z),
      new THREE.Vector3(-22, 26, z),
      new THREE.Vector3(0, 32, z),
      new THREE.Vector3(22, 26, z),
      new THREE.Vector3(40, 2, z),
    ]);
    const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 1.35, 8, false), steelMat);
    arch.castShadow = true;
    group.add(arch);
  }
  const shellGeo = new THREE.CylinderGeometry(31, 31, 50, 24, 1, true, 0, Math.PI);
  shellGeo.rotateZ(Math.PI / 2);
  shellGeo.rotateY(Math.PI / 2);
  shellGeo.scale(1.25, 0.36, 1.0);
  const shell = new THREE.Mesh(shellGeo, roofMat);
  shell.position.y = 17.5;
  shell.material.side = THREE.DoubleSide;
  group.add(shell);
  return group;
}

/** Sculpted 3D Cash Stack bundle (used for ground pickups & NPC drops) */
export function createCashStackModel(): THREE.Group {
  const g = new THREE.Group();
  const billMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.45, roughness: 0.55 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.35, roughness: 0.4 });
  for (let i = 0; i < 3; i++) {
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.34), billMat);
    stack.position.set((i - 1) * 0.08, i * 0.14 - 0.12, (i % 2 === 0 ? -1 : 1) * 0.04);
    stack.rotation.y = (i - 1) * 0.22;
    g.add(stack);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.175, 0.355), bandMat);
    band.position.copy(stack.position);
    band.rotation.y = stack.rotation.y;
    g.add(band);
  }
  return g;
}

/** Sculpted 3D Parachute backpack pickup (placed at Home) */
export function createParachutePackModel(): THREE.Group {
  const g = new THREE.Group();
  const packMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.65, metalness: 0.12 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, emissiveIntensity: 0.35, roughness: 0.5 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.15 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.9 });

  // Main contoured chute pack
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 0.36), packMat);
  g.add(body);
  // Rounded top canopy compartment
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.36, 10), packMat);
  topCap.rotation.x = Math.PI / 2;
  topCap.position.y = 0.42;
  g.add(topCap);
  // High-vis orange reserve flap & stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.38), accentMat);
  stripe.position.y = 0.12;
  g.add(stripe);
  const reserve = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.1), accentMat);
  reserve.position.set(0, -0.22, 0.2);
  g.add(reserve);
  // Shoulder harness straps
  for (const side of [-0.21, 0.21]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.08), strapMat);
    strap.position.set(side, 0.05, -0.2);
    g.add(strap);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.1), metalMat);
    buckle.position.set(side, -0.06, -0.22);
    g.add(buckle);
  }
  // Silver ripcord D-ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 12), metalMat);
  ring.position.set(0.28, 0.14, 0.2);
  g.add(ring);
  // Ground halo ring so it's unmistakable inside Home
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.88, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = -0.92;
  g.add(halo);
  return g;
}

/** Sculpted 3D deployed ram-air parachute canopy with cylindrical suspension lines (no LineBasicMaterial) */
export function createParachuteCanopyModel(): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65, side: THREE.DoubleSide });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6, side: THREE.DoubleSide });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.6, side: THREE.DoubleSide });
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });

  // Curved multi-cell ram-air canopy spanning ~7.2m wide above player
  const cells = 7;
  const span = 7.4;
  const cellW = span / cells;
  const canopyY = 4.6;
  const chord = 2.9;

  for (let i = 0; i < cells; i++) {
    const t = (i - (cells - 1) / 2) / ((cells - 1) / 2); // -1..1
    const archY = canopyY - t * t * 0.95;
    const tiltZ = -t * 0.42;
    const mat = i === 0 || i === cells - 1 ? orangeMat : i % 2 === 0 ? whiteMat : emeraldMat;
    const cell = new THREE.Mesh(new THREE.BoxGeometry(cellW * 1.03, 0.28, chord * (1 - Math.abs(t) * 0.14)), mat);
    cell.position.set(t * (span * 0.44), archY, 0);
    cell.rotation.z = tiltZ;
    g.add(cell);
    // Subtle dark leading-edge air intake lip for authentic parafoil silhouette
    const lip = new THREE.Mesh(new THREE.BoxGeometry(cellW * 0.9, 0.18, 0.12), lineMat);
    lip.position.set(t * (span * 0.44), archY - 0.04, chord * 0.48 * (1 - Math.abs(t) * 0.14));
    lip.rotation.z = tiltZ;
    g.add(lip);
  }

  // 8 thin 3D cylindrical riser/suspension lines from canopy down to player shoulders (zero LineBasicMaterial!)
  const attachPts: [number, number, number][] = [
    [-3.1, canopyY - 0.9, -0.9],
    [-3.1, canopyY - 0.9, 0.9],
    [-1.4, canopyY - 0.2, -1.1],
    [-1.4, canopyY - 0.2, 1.1],
    [1.4, canopyY - 0.2, -1.1],
    [1.4, canopyY - 0.2, 1.1],
    [3.1, canopyY - 0.9, -0.9],
    [3.1, canopyY - 0.9, 0.9],
  ];
  const lineGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 4);
  const up = new THREE.Vector3(0, 1, 0);
  for (const [ax, ay, az] of attachPts) {
    const start = new THREE.Vector3(ax < 0 ? -0.24 : 0.24, 0, 0);
    const end = new THREE.Vector3(ax, ay, az);
    const dir = end.clone().sub(start);
    const len = dir.length();
    const mesh = new THREE.Mesh(lineGeo, lineMat);
    mesh.position.copy(start).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(up, dir.normalize());
    mesh.scale.set(1, len, 1);
    g.add(mesh);
  }

  return g;
}

/** Realistic sculpted 3D weapon model (used right-hand-only on player & as street pickups) */
export function createWeaponModel(weaponId: WeaponId): THREE.Group {
  const g = new THREE.Group();
  const gunDark = new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.32, metalness: 0.85 });
  const gunSteel = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.25, metalness: 0.92 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.18, metalness: 0.95 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.62, metalness: 0.08 });
  const lightWood = new THREE.MeshStandardMaterial({ color: 0xc28a4f, roughness: 0.56, metalness: 0.04 });
  const olive = new THREE.MeshStandardMaterial({ color: 0x3f4f2b, roughness: 0.58, metalness: 0.28 });
  const polymer = new THREE.MeshStandardMaterial({ color: 0x1f242c, roughness: 0.62, metalness: 0.12 });
  const accentRed = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45, metalness: 0.3 });

  if (weaponId === 'unarmed') return g;

  if (weaponId === 'bat') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.26, 10), polymer);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, 0, 0.06);
    g.add(handle);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.033, 8, 8), polymer);
    knob.position.set(0, 0, -0.07);
    g.add(knob);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.023, 0.68, 12), lightWood);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(0, 0, 0.52);
    g.add(shaft);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), lightWood);
    cap.position.set(0, 0, 0.86);
    g.add(cap);
    return g;
  }

  if (weaponId === 'glock19') {
    // Compact unmistakable Glock 19 held right in hand only
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.052, 0.25), polymer);
    frame.position.set(0, 0.012, 0.12);
    g.add(frame);
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.056, 0.28), gunDark);
    slide.position.set(0, 0.056, 0.13);
    g.add(slide);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.16, 0.072), polymer);
    grip.position.set(0, -0.068, 0.03);
    grip.rotation.x = 0.18;
    g.add(grip);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 8), gunSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.06, 0.285);
    g.add(barrel);
    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.016, 0.02), chrome);
    sight.position.set(0, 0.09, 0.25);
    g.add(sight);
    return g;
  }

  if (weaponId === 'revolver') {
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.34), chrome);
    barrel.position.set(0, 0.06, 0.25);
    g.add(barrel);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.1, 10), gunSteel);
    cyl.rotation.x = Math.PI / 2;
    cyl.position.set(0, 0.05, 0.09);
    g.add(cyl);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.15, 0.068), wood);
    grip.position.set(0, -0.06, 0.02);
    grip.rotation.x = 0.28;
    g.add(grip);
    return g;
  }

  if (weaponId === 'uzi') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.12, 0.34), gunDark);
    body.position.set(0, 0.04, 0.18);
    g.add(body);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 8), gunSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.055, 0.42);
    g.add(barrel);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.18, 0.075), polymer);
    grip.position.set(0, -0.09, 0.1);
    g.add(grip);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.22, 0.052), gunSteel);
    mag.position.set(0, -0.17, 0.1);
    g.add(mag);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.22), gunSteel);
    stock.position.set(0, 0.08, -0.08);
    g.add(stock);
    return g;
  }

  if (weaponId === 'shotgun') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.34), gunDark);
    receiver.position.set(0, 0.04, 0.16);
    g.add(receiver);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.66, 10), gunSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.075, 0.6);
    g.add(barrel);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.56, 8), gunDark);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.03, 0.55);
    g.add(tube);
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.068, 0.22), wood);
    pump.position.set(0, 0.018, 0.48);
    g.add(pump);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.14, 0.36), wood);
    stock.position.set(0, -0.025, -0.16);
    stock.rotation.x = -0.14;
    g.add(stock);
    return g;
  }

  if (weaponId === 'ak47') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.11, 0.44), gunDark);
    receiver.position.set(0, 0.04, 0.22);
    g.add(receiver);
    const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.088, 0.28), wood);
    handguard.position.set(0, 0.042, 0.54);
    g.add(handguard);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), gunSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.06, 0.84);
    g.add(barrel);
    const gasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 8), gunDark);
    gasTube.rotation.x = Math.PI / 2;
    gasTube.position.set(0, 0.095, 0.58);
    g.add(gasTube);
    const sightPost = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.065, 0.028), gunDark);
    sightPost.position.set(0, 0.095, 0.98);
    g.add(sightPost);
    // Iconic curved banana mag
    const magTop = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.18, 0.088), gunSteel);
    magTop.position.set(0, -0.085, 0.34);
    magTop.rotation.x = -0.18;
    g.add(magTop);
    const magBot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.082), gunSteel);
    magBot.position.set(0, -0.21, 0.42);
    magBot.rotation.x = -0.5;
    g.add(magBot);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.13, 0.34), wood);
    stock.position.set(0, -0.015, -0.16);
    stock.rotation.x = -0.14;
    g.add(stock);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.15, 0.068), wood);
    grip.position.set(0, -0.08, 0.08);
    grip.rotation.x = 0.22;
    g.add(grip);
    return g;
  }

  if (weaponId === 'm4') {
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.115, 0.42), polymer);
    receiver.position.set(0, 0.045, 0.2);
    g.add(receiver);
    const optic = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.062, 0.12), gunDark);
    optic.position.set(0, 0.13, 0.18);
    g.add(optic);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.078, 0.34), gunDark);
    rail.position.set(0, 0.048, 0.56);
    g.add(rail);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8), gunSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.055, 0.86);
    g.add(barrel);
    const foregrip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8), polymer);
    foregrip.position.set(0, -0.05, 0.52);
    g.add(foregrip);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.22, 0.085), gunSteel);
    mag.position.set(0, -0.095, 0.3);
    mag.rotation.x = -0.1;
    g.add(mag);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.13, 0.28), polymer);
    stock.position.set(0, 0.02, -0.14);
    g.add(stock);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.14, 0.068), polymer);
    grip.position.set(0, -0.075, 0.06);
    grip.rotation.x = 0.22;
    g.add(grip);
    return g;
  }

  if (weaponId === 'mg') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.56), gunDark);
    body.position.set(0, 0.055, 0.26);
    g.add(body);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.52, 10), gunSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.068, 0.78);
    g.add(barrel);
    const boxDrum = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.16), olive);
    boxDrum.position.set(0.04, -0.08, 0.34);
    g.add(boxDrum);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.16), gunSteel);
    handle.position.set(0, 0.16, 0.36);
    g.add(handle);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.32), polymer);
    stock.position.set(0, 0.02, -0.16);
    g.add(stock);
    return g;
  }

  if (weaponId === 'grenade') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10), olive);
    body.scale.set(0.92, 1.18, 0.92);
    body.position.set(0, 0.02, 0.08);
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.055, 10), gunSteel);
    neck.position.set(0, 0.135, 0.08);
    g.add(neck);
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.048), chrome);
    lever.position.set(0, 0.11, 0.13);
    g.add(lever);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.005, 6, 12), chrome);
    ring.position.set(0.042, 0.145, 0.08);
    g.add(ring);
    return g;
  }

  if (weaponId === 'rpg') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 1.15, 12), olive);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(0, 0.08, 0.25);
    g.add(tube);
    const heatShield = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.42, 12), wood);
    heatShield.rotation.x = Math.PI / 2;
    heatShield.position.set(0, 0.08, 0.2);
    g.add(heatShield);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.088, 0.2, 12), gunDark);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0, 0.08, -0.4);
    g.add(exhaust);
    const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.26, 10), accentRed);
    warhead.rotation.x = Math.PI / 2;
    warhead.position.set(0, 0.08, 0.94);
    g.add(warhead);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.07), gunDark);
    grip.position.set(0, -0.02, 0.28);
    g.add(grip);
    return g;
  }

  if (weaponId === 'sniper') {
    // Realistic bolt-action tactical sniper rifle (upright +Y scope, +Z forward barrel!)
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.1, 0.42), gunDark);
    receiver.position.set(0, 0.055, 0.18);
    g.add(receiver);
    // Matte chassis stock + raised cheek rest
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.082, 0.46), olive);
    chassis.position.set(0, 0.025, 0.12);
    g.add(chassis);
    const buttStock = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.14, 0.34), polymer);
    buttStock.position.set(0, 0.005, -0.2);
    g.add(buttStock);
    const cheekRest = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.042, 0.18), polymer);
    cheekRest.position.set(0, 0.095, -0.18);
    g.add(cheekRest);
    // Pistol grip & detachable box mag
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.15, 0.068), polymer);
    grip.position.set(0, -0.065, 0.03);
    grip.rotation.x = 0.2;
    g.add(grip);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.092), gunDark);
    mag.position.set(0, -0.065, 0.22);
    g.add(mag);
    // Long fluted heavy barrel + tactical muzzle brake
    const forend = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.068, 0.36), olive);
    forend.position.set(0, 0.035, 0.5);
    g.add(forend);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.022, 0.72, 10), gunSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.068, 0.76);
    g.add(barrel);
    const brake = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.044, 0.1), gunDark);
    brake.position.set(0, 0.068, 1.13);
    g.add(brake);
    // Folded bipod legs under forend
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), gunDark);
      leg.rotation.x = Math.PI / 2 - 0.18;
      leg.position.set(side * 0.042, 0.0, 0.58);
      g.add(leg);
    }
    // Bolt handle on right side
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.065, 6), chrome);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0.065, 0.065, 0.09);
    g.add(bolt);
    const boltKnob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), gunDark);
    boltKnob.position.set(0.095, 0.065, 0.09);
    g.add(boltKnob);
    // High-power telescopic optic mounted upright (+Y)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.024, 0.28), gunDark);
    rail.position.set(0, 0.115, 0.18);
    g.add(rail);
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 12), gunDark);
    scopeTube.rotation.x = Math.PI / 2;
    scopeTube.position.set(0, 0.155, 0.2);
    g.add(scopeTube);
    const scopeObj = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.03, 0.11, 12), gunDark);
    scopeObj.rotation.x = Math.PI / 2;
    scopeObj.position.set(0, 0.155, 0.4);
    g.add(scopeObj);
    const lensMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4, roughness: 0.08, metalness: 0.9 });
    const frontLens = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 12), lensMat);
    frontLens.rotation.x = Math.PI / 2;
    frontLens.position.set(0, 0.155, 0.455);
    g.add(frontLens);
    const scopeEye = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.08, 12), gunDark);
    scopeEye.rotation.x = Math.PI / 2;
    scopeEye.position.set(0, 0.155, 0.01);
    g.add(scopeEye);
    const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 8), gunSteel);
    turretTop.position.set(0, 0.188, 0.2);
    g.add(turretTop);
    return g;
  }

  // Bazooka (heavy anti-armor wide tube)
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.38, 14), olive);
  tube.rotation.x = Math.PI / 2;
  tube.position.set(0, 0.1, 0.24);
  g.add(tube);
  const muzzleFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14), gunDark);
  muzzleFlange.rotation.x = Math.PI / 2;
  muzzleFlange.position.set(0, 0.1, 0.92);
  g.add(muzzleFlange);
  const rearBell = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.118, 0.18, 14), gunDark);
  rearBell.rotation.x = Math.PI / 2;
  rearBell.position.set(0, 0.1, -0.48);
  g.add(rearBell);
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.22), polymer);
  shoulder.position.set(0, 0.0, 0.04);
  g.add(shoulder);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.15, 0.075), polymer);
  grip.position.set(0, -0.02, 0.34);
  g.add(grip);
  return g;
}

/** Realistic Sculpted 3D Human Character Model (capsule anatomy, face, hair, police & SWAT gear) */
export interface CharacterRig {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  gunMesh: THREE.Group;
  muzzlePoint: THREE.Object3D;
  setHeldWeapon: (weaponId: WeaponId) => void;
}

export interface CharacterStyle {
  gender?: 'male' | 'female';
  heritage?: 'western' | 'nigerian' | 'asian';
  hairStyle?: 'short' | 'long' | 'ponytail' | 'bun' | 'braids' | 'afro' | 'gele' | 'fila' | 'cap';
  hairColor?: number;
  dress?: boolean;
  accentColor?: number;
  traditionalTrim?: boolean;
  hasBag?: boolean;
}

export function createCharacterModel(
  coatColor: number,
  pantsColor: number,
  skinColor = 0xe0b494,
  outfit: 'civilian' | 'police' | 'swat' | 'boss' | boolean = false,
  style?: CharacterStyle
): CharacterRig {
  const mode = outfit === true ? 'police' : outfit === false ? 'civilian' : outfit;
  const isPolice = mode === 'police';
  const isSwat = mode === 'swat';
  const isFemale = !isSwat && style?.gender === 'female';
  const hairStyle = style?.hairStyle ?? (isFemale ? 'long' : 'short');
  const hairColor = style?.hairColor ?? (mode === 'boss' ? 0x18181b : 0x36281c);
  const accentColor = style?.accentColor ?? 0xfacc15;

  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: isSwat ? 0x181c22 : coatColor, roughness: isSwat ? 0.55 : 0.72, metalness: isSwat ? 0.25 : 0.06 });
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x0f1419, roughness: 0.48, metalness: 0.42 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: isSwat ? 0x14181e : pantsColor, roughness: 0.82, metalness: 0.05 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.6, metalness: 0.0 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x171a1e, roughness: 0.52, metalness: 0.24 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.86, metalness: 0.05 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5, metalness: 0.2 });

  // Sculpted pelvis / hips (wider feminine hip curve for female characters)
  const pelvis = new THREE.Mesh(
    new THREE.CapsuleGeometry(isFemale ? 0.195 : 0.18, isFemale ? 0.19 : 0.16, 6, 10),
    style?.dress && !isPolice && !isSwat ? coatMat : pantsMat
  );
  pelvis.rotation.z = Math.PI / 2;
  pelvis.position.y = 0.86;
  group.add(pelvis);

  // Optional flowing dress / skirt / wrapper (iro) for female civilians
  if (isFemale && style?.dress && mode === 'civilian') {
    const skirtMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.74, metalness: 0.04 });
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.31, 0.48, 12), skirtMat);
    skirt.scale.set(1.06, 1, 0.82);
    skirt.position.y = 0.66;
    skirt.castShadow = true;
    group.add(skirt);
    if (style.traditionalTrim) {
      const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.316, 0.06, 12), accentMat);
      hem.scale.set(1.06, 1, 0.82);
      hem.position.y = 0.45;
      group.add(hem);
    }
  }

  // Contoured anatomical torso (tapered cylinder waist → shoulders)
  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(isFemale ? 0.2 : 0.24, isFemale ? 0.15 : 0.18, 0.56, 12),
    coatMat
  );
  chest.scale.set(isFemale ? 0.98 : 1.06, 1, isFemale ? 0.74 : 0.72);
  chest.position.y = 1.2;
  chest.castShadow = true;
  group.add(chest);

  // Optional Nigerian Agbada / Kaftan embroidered chest trim & longer tunic skirt
  if (!isSwat && !isPolice && style?.traditionalTrim && !isFemale) {
    const placket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.04), accentMat);
    placket.position.set(0, 1.24, 0.175);
    group.add(placket);
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.36, 12), coatMat);
    tunic.scale.set(1.06, 1, 0.78);
    tunic.position.y = 0.76;
    group.add(tunic);
    const tunicBorder = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.274, 0.05, 12), accentMat);
    tunicBorder.scale.set(1.06, 1, 0.78);
    tunicBorder.position.y = 0.6;
    group.add(tunicBorder);
  }

  // Optional stylish shoulder handbag / tote for female civilians
  if (isFemale && style?.hasBag && mode === 'civilian') {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.03), accentMat);
    strap.position.set(-0.22, 1.18, 0.12);
    strap.rotation.z = -0.35;
    group.add(strap);
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.18), accentMat);
    bag.position.set(-0.28, 0.92, 0.08);
    group.add(bag);
  }

  // Rounded shoulders cap
  const shoulders = new THREE.Mesh(
    new THREE.CapsuleGeometry(isFemale ? 0.122 : 0.145, isFemale ? 0.28 : 0.34, 6, 10),
    coatMat
  );
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 1.44;
  group.add(shoulders);

  // Police badge / Duty belt OR SWAT heavy ballistic plate carrier!
  if (isSwat) {
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.32), armorMat);
    vest.position.y = 1.22;
    vest.castShadow = true;
    group.add(vest);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.12, 10), armorMat);
    collar.position.y = 1.5;
    group.add(collar);
    // Shoulder pauldrons
    for (const sx of [-0.29, 0.29]) {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), armorMat);
      pad.scale.set(1, 1.1, 1.1);
      pad.position.set(sx, 1.42, 0);
      group.add(pad);
    }
    // White tactical stripe
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.34), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 }));
    plate.position.y = 1.32;
    group.add(plate);
  } else if (isPolice) {
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.2, 0.08, 12), bootMat);
    belt.scale.set(1.06, 1, 0.78);
    belt.position.y = 0.94;
    group.add(belt);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.04), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 }));
    badge.position.set(0.11, 1.32, 0.17);
    group.add(badge);
  }

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.064 : 0.075, isFemale ? 0.076 : 0.088, 0.14, 10), skinMat);
  neck.position.y = 1.55;
  group.add(neck);

  // Sculpted rounded human head with subtle jawline taper & facial features
  const head = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.156 : 0.165, 16, 14), skinMat);
  head.scale.set(isFemale ? 0.9 : 0.92, 1.08, 0.96);
  head.position.y = 1.72;
  head.castShadow = true;
  group.add(head);

  // Nose bridge & eyes
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.074, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.71, isFemale ? 0.152 : 0.16);
  group.add(nose);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  for (const ex of [-0.052, 0.052]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), eyeMat);
    eye.position.set(ex, 1.75, isFemale ? 0.136 : 0.142);
    group.add(eye);
  }

  // Subtle lip accent for female NPCs
  if (isFemale && mode === 'civilian') {
    const lips = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.02, 0.02),
      new THREE.MeshBasicMaterial({ color: style?.heritage === 'nigerian' ? 0x8b2f45 : 0xc05060 })
    );
    lips.position.set(0, 1.655, 0.142);
    group.add(lips);
  }

  // Headgear: SWAT ballistic helmet + visor OR police peaked cap OR diverse hairstyles & cultural headwear
  if (isSwat) {
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), armorMat);
    helmet.position.y = 1.76;
    group.add(helmet);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.1, 0.12),
      new THREE.MeshPhysicalMaterial({ color: 0x0c192c, roughness: 0.08, metalness: 0.85, clearcoat: 1.0 })
    );
    visor.position.set(0, 1.74, 0.145);
    group.add(visor);
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.12), armorMat);
    mask.position.set(0, 1.63, 0.11);
    group.add(mask);
  } else if (isPolice) {
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.155, 0.1, 14), new THREE.MeshStandardMaterial({ color: 0x13284b, roughness: 0.6 }));
    capTop.position.y = 1.86;
    group.add(capTop);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.14), bootMat);
    brim.position.set(0, 1.82, 0.14);
    group.add(brim);
  } else if (hairStyle === 'gele') {
    // Traditional pleated Nigerian Gele headwrap
    const wrapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.165, 0.12, 12), accentMat);
    wrapBase.position.set(0, 1.81, -0.01);
    wrapBase.rotation.x = -0.14;
    group.add(wrapBase);
    const wrapFan = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.18, 0.15, 12), accentMat);
    wrapFan.scale.set(1.12, 1, 0.72);
    wrapFan.position.set(0, 1.9, -0.02);
    wrapFan.rotation.x = -0.2;
    group.add(wrapFan);
  } else if (hairStyle === 'fila') {
    // Classic tilted Nigerian Fila cap
    const fila = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.14, 12), accentMat);
    fila.position.set(0.02, 1.85, -0.01);
    fila.rotation.z = -0.24;
    group.add(fila);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.162, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), hairMat);
    hair.position.set(0, 1.74, -0.02);
    group.add(hair);
  } else {
    // Base hair crown
    const hairRadius = hairStyle === 'afro' ? 0.21 : isFemale ? 0.168 : 0.172;
    const hairTheta = hairStyle === 'afro' ? Math.PI * 0.72 : Math.PI * 0.56;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(hairRadius, 12, 10, 0, Math.PI * 2, 0, hairTheta),
      hairMat
    );
    hair.position.set(0, hairStyle === 'afro' ? 1.77 : 1.75, -0.015);
    group.add(hair);

    if (hairStyle === 'long') {
      const backHair = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.14), hairMat);
      backHair.position.set(0, 1.61, -0.095);
      group.add(backHair);
    } else if (hairStyle === 'ponytail') {
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 4, 8), hairMat);
      tail.position.set(0, 1.64, -0.185);
      tail.rotation.x = 0.38;
      group.add(tail);
    } else if (hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), hairMat);
      bun.position.set(0, 1.88, -0.09);
      group.add(bun);
      if (style?.heritage === 'asian') {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), accentMat);
        pin.rotation.z = Math.PI * 0.38;
        pin.position.set(0, 1.88, -0.09);
        group.add(pin);
      }
    } else if (hairStyle === 'braids') {
      for (const bx of [-0.145, -0.075, 0, 0.075, 0.145]) {
        const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.34, 6), hairMat);
        braid.position.set(bx, 1.56, -0.09);
        braid.rotation.x = 0.12;
        group.add(braid);
      }
    } else if (hairStyle === 'cap') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.176, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), accentMat);
      cap.position.set(0, 1.77, 0);
      group.add(cap);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.13), accentMat);
      brim.position.set(0, 1.79, 0.15);
      group.add(brim);
    }
  }

  // Sculpted Capsule Legs (thigh + knee + calf + boot)
  const makeLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.84, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.28, 6, 10), pantsMat);
    thigh.position.y = -0.2;
    leg.add(thigh);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.088, 8, 8), isSwat ? armorMat : pantsMat);
    knee.position.set(0, -0.4, isSwat ? 0.025 : 0);
    leg.add(knee);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.26, 6, 10), pantsMat);
    calf.position.y = -0.58;
    leg.add(calf);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.28), bootMat);
    boot.position.set(0, -0.78, 0.05);
    leg.add(boot);
    group.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-0.125);
  const rightLeg = makeLeg(0.125);

  // Sculpted Capsule Arms (upper arm + elbow + forearm + hand)
  const makeArm = (x: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 1.44, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.2, 6, 8), coatMat);
    upper.position.y = -0.15;
    arm.add(upper);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.2, 6, 8), isSwat ? coatMat : skinMat);
    forearm.position.y = -0.39;
    arm.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), isSwat ? armorMat : skinMat);
    hand.position.y = -0.56;
    arm.add(hand);
    group.add(arm);
    return arm;
  };
  const leftArm = makeArm(-0.31);
  const rightArm = makeArm(0.31);

  // Weapon mount attached strictly to right hand only (swaps per equipped WeaponId)
  const gunMesh = new THREE.Group();
  let activeWeaponId: WeaponId | '' = '';
  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.05, 0.52);

  const setHeldWeapon = (weaponId: WeaponId) => {
    if (weaponId === activeWeaponId) return;
    activeWeaponId = weaponId;
    while (gunMesh.children.length > 0) {
      gunMesh.remove(gunMesh.children[0]);
    }
    if (weaponId === 'unarmed') {
      gunMesh.visible = false;
      return;
    }
    const model = createWeaponModel(weaponId);
    const muzzleZ =
      weaponId === 'glock19'
        ? 0.3
        : weaponId === 'revolver'
          ? 0.42
          : weaponId === 'uzi'
            ? 0.52
            : weaponId === 'grenade'
              ? 0.16
              : weaponId === 'bat'
                ? 0.86
                : weaponId === 'shotgun'
                  ? 0.94
                  : weaponId === 'rpg' || weaponId === 'bazooka'
                    ? 1.04
                    : 1.02;
    muzzlePoint.position.set(0, 0.06, muzzleZ);
    gunMesh.add(model);
    gunMesh.add(muzzlePoint);
    gunMesh.visible = true;
  };

  // Give armed outfits default weapon in hand (SWAT = M4, Police = Glock 19)
  if (isSwat) setHeldWeapon('m4');
  else if (isPolice) setHeldWeapon('glock19');

  // With rightArm raised forward (~ -PI/2), +PI/2 cancels the arm tilt so weapons stay upright and point +Z forward
  gunMesh.position.set(0, -0.54, 0.08);
  gunMesh.rotation.x = Math.PI / 2;
  gunMesh.visible = isSwat || isPolice;
  rightArm.add(gunMesh);

  return { group, leftLeg, rightLeg, leftArm, rightArm, gunMesh, muzzlePoint, setHeldWeapon };
}

export interface VehicleRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  bodyGroup?: THREE.Group;
  trailerPivot?: THREE.Group;
  trailerWheels?: THREE.Object3D[];
  taillights?: THREE.Mesh[];
  hoodMesh?: THREE.Object3D;
  mainRotor?: THREE.Object3D;
  tailRotor?: THREE.Object3D;
  propeller?: THREE.Object3D;
  propellers?: THREE.Object3D[];
  rudders?: THREE.Object3D[];
  flaps?: THREE.Object3D[];
  landingGear?: THREE.Object3D[];
  turret?: THREE.Object3D;
  sirenRed?: THREE.Mesh;
  sirenBlue?: THREE.Mesh;
  spotlight?: THREE.Mesh;
  riderGroup?: THREE.Group;
  pedalCrank?: THREE.Object3D;
}

export function createVehicleModel(
  kind: VehicleKind,
  colorHex: number,
  shadowTex: THREE.Texture,
  swatBadgeTex?: THREE.Texture
): VehicleRig {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  if (kind === 'blackhawk') {
    const hullMat = new THREE.MeshPhysicalMaterial({ color: 0x262d24, roughness: 0.42, metalness: 0.46, clearcoat: 0.25 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1a1f1b, roughness: 0.52, metalness: 0.65 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x111518, roughness: 0.38, metalness: 0.85 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0c1b29, roughness: 0.05, metalness: 0.68, clearcoat: 1.0, clearcoatRoughness: 0.05 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.8 });
    const navGreen = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.1 });

    // 1) Rounded low-profile UH-60 lower belly hull
    const belly = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.52, 6.0), hullMat);
    belly.position.set(0, 0.86, 0.25);
    belly.castShadow = true;
    group.add(belly);

    // 2) Main armored troop cabin with side recessed doorway bays
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.48, 4.9), hullMat);
    cabin.position.set(0, 1.72, 0.1);
    cabin.castShadow = true;
    group.add(cabin);
    for (const sx of [-1.35, 1.35]) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.12, 1.95), darkMetal);
      bay.position.set(sx, 1.62, -0.15);
      group.add(bay);
      // Door track rail
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 3.2), trimMat);
      rail.position.set(sx, 2.22, -0.2);
      group.add(rail);
    }

    // 3) Sculpted sloped UH-60 cockpit & tapered radar nose cone
    const cockpitBlock = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.24, 1.9), hullMat);
    cockpitBlock.position.set(0, 1.56, 3.15);
    group.add(cockpitBlock);

    const noseGeo = new THREE.SphereGeometry(1.18, 16, 12);
    noseGeo.scale(1.02, 0.62, 1.65);
    const nose = new THREE.Mesh(noseGeo, hullMat);
    nose.position.set(0, 1.22, 4.18);
    group.add(nose);

    // Chin glass windows + angled split cockpit windshields with center divider post
    const ws = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.86, 0.14), glassMat);
    ws.position.set(0, 2.04, 3.65);
    ws.rotation.x = -0.68;
    group.add(ws);
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.2), trimMat);
    pillar.position.set(0, 2.06, 3.67);
    pillar.rotation.x = -0.68;
    group.add(pillar);
    for (const sx of [-1.2, 1.2]) {
      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.68, 1.38), glassMat);
      sideGlass.position.set(sx, 1.82, 2.95);
      group.add(sideGlass);
    }

    // Wire strike cutters (iconic UH-60 shark fin blades) + FLIR ball + refueling probe
    const cutterTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.26), darkMetal);
    cutterTop.position.set(0, 2.66, 2.95);
    cutterTop.rotation.x = -0.4;
    group.add(cutterTop);
    const flir = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), darkMetal);
    flir.position.set(0, 0.86, 4.55);
    group.add(flir);
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 2.25, 8), trimMat);
    probe.rotation.x = Math.PI / 2;
    probe.position.set(0.88, 0.96, 4.75);
    group.add(probe);

    // 4) Iconic twin GE T700 turbine engine nacelles with intakes & IR-suppressor exhaust ducts
    const roofCowling = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.72, 4.1), hullMat);
    roofCowling.position.set(0, 2.68, 0.2);
    group.add(roofCowling);
    for (const sx of [-0.96, 0.96]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 3.2, 14), trimMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(sx, 2.68, 0.15);
      group.add(pod);
      const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), darkMetal);
      intake.rotation.x = Math.PI / 2;
      intake.position.set(sx, 2.68, 1.78);
      group.add(intake);
      const exhaust = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 0.72), darkMetal);
      exhaust.position.set(sx * 1.15, 2.74, -1.52);
      group.add(exhaust);
    }

    // 5) Removable ESSS stub wings with dual external fuel tanks / rocket pods + nav lights
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.2, 0.92), hullMat);
      wing.position.set(sx * 2.25, 1.88, 0.45);
      wing.rotation.z = sx * -0.14;
      group.add(wing);

      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.62), trimMat);
      pylon.position.set(sx * 2.65, 1.56, 0.48);
      group.add(pylon);

      const tankGeo = new THREE.CapsuleGeometry(0.26, 1.55, 8, 12);
      tankGeo.rotateX(Math.PI / 2);
      const fuelPod = new THREE.Mesh(tankGeo, hullMat);
      fuelPod.position.set(sx * 2.65, 1.24, 0.52);
      group.add(fuelPod);

      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.45, 8), darkMetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(sx * 1.92, 1.5, 1.25);
      group.add(barrel);

      const navLight = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), sx < 0 ? accentMat : navGreen);
      navLight.position.set(sx * 3.4, 1.72, 0.52);
      group.add(navLight);
    }

    // 6) Tapered armored UH-60 tail boom transitioning smoothly into canted 20° vertical tail fin + low stabilator
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.66, 6.8, 10), hullMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 1.94, -5.2);
    boom.castShadow = true;
    group.add(boom);

    // Swept vertical tail fin
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.85, 1.55), hullMat);
    fin.position.set(0, 3.05, -8.55);
    fin.rotation.x = -0.34;
    group.add(fin);

    // Low-mounted wide horizontal stabilator
    const stab = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.16, 0.92), hullMat);
    stab.position.set(0, 1.62, -8.35);
    group.add(stab);

    const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), accentMat);
    strobe.position.set(0, 4.42, -9.05);
    group.add(strobe);

    // 7) Authentic UH-60 heavy trailing-arm main landing gear + tail wheel strut
    for (const sx of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.25, 8), trimMat);
      strut.position.set(sx * 1.38, 0.72, 1.28);
      strut.rotation.z = sx * 0.35;
      group.add(strut);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.28, 14), SHARED_CAR_TIRE);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx * 1.55, 0.34, 1.42);
      group.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 10), SHARED_CAR_RIM);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(sx * 1.55, 0.34, 1.42);
      group.add(hub);
      wheels.push(wheel);
    }
    const tStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.35, 8), trimMat);
    tStrut.position.set(0, 1.05, -7.8);
    tStrut.rotation.x = 0.28;
    group.add(tStrut);
    const tailWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 12), SHARED_CAR_TIRE);
    tailWheel.rotation.z = Math.PI / 2;
    tailWheel.position.set(0, 0.22, -8.05);
    group.add(tailWheel);
    wheels.push(tailWheel);

    // 8) Articulated 4-blade UH-60 main rotor mast & swept tip caps
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 3.62, 0.32);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.92, 12), darkMetal);
    mast.position.y = -0.36;
    mainRotor.add(mast);
    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.48, 0.24, 12), trimMat);
    mainRotor.add(hubCap);
    for (let i = 0; i < 4; i++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.y = (i * Math.PI) / 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.075, 0.46), darkMetal);
      blade.position.x = 3.85;
      bladeWrap.add(blade);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.44), SHARED_CAR_TAXI_SIGN);
      tip.position.x = 7.45;
      bladeWrap.add(tip);
      mainRotor.add(bladeWrap);
    }
    group.add(mainRotor);

    // 9) Iconic 20° canted 4-blade UH-60 tail rotor mounted on right side of fin
    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.36, 3.68, -8.72);
    tailRotor.rotation.z = -0.35;
    tailRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.55, 0.24), darkMetal));
    tailRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 2.55), darkMetal));
    group.add(tailRotor);

    const spotlight = new THREE.Mesh(
      new THREE.ConeGeometry(11, 52, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
    );
    spotlight.position.set(0, -24, 3.2);
    spotlight.visible = true;
    group.add(spotlight);

    addShadowBlob(group, shadowTex, 6.2, 11.4);
    return { group, wheels, mainRotor, tailRotor, spotlight };
  }

  if (kind === 'sh3_seaking') {
    // Authentic Sikorsky SH-3 Sea King US Navy / Maritime Search & Rescue amphibious helicopter
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: colorHex || 0x5c6d7e,
      roughness: 0.36,
      metalness: 0.34,
      clearcoat: 0.42,
      clearcoatRoughness: 0.22,
    });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.44, metalness: 0.28 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xe85d04, roughness: 0.38, metalness: 0.14 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e252d, roughness: 0.52, metalness: 0.62 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x111518, roughness: 0.36, metalness: 0.85 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1a28,
      roughness: 0.05,
      metalness: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    const navRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.25 });
    const navGreen = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.2 });
    const navWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 1.2 });
    const tipYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });

    // 1) Iconic deep amphibious boat-hull fuselage & curved keel underside
    const keelGeo = new THREE.CylinderGeometry(1.18, 1.18, 5.8, 16);
    keelGeo.rotateX(Math.PI / 2);
    keelGeo.scale(1.18, 0.56, 1.0);
    const keel = new THREE.Mesh(keelGeo, bellyMat);
    keel.position.set(0, 0.94, 0.35);
    keel.castShadow = true;
    group.add(keel);

    // Rounded bow keel curving upward toward the nose
    const bowKeelGeo = new THREE.SphereGeometry(1.24, 16, 12);
    bowKeelGeo.scale(1.08, 0.62, 1.55);
    const bowKeel = new THREE.Mesh(bowKeelGeo, bellyMat);
    bowKeel.position.set(0, 1.12, 3.25);
    group.add(bowKeel);

    // Main deep rounded cabin fuselage body
    const cabinGeo = new THREE.CylinderGeometry(1.36, 1.38, 5.4, 16);
    cabinGeo.rotateX(Math.PI / 2);
    cabinGeo.scale(1.02, 0.9, 1.0);
    const cabin = new THREE.Mesh(cabinGeo, hullMat);
    cabin.position.set(0, 1.92, 0.2);
    cabin.castShadow = true;
    group.add(cabin);

    // Tapered rear fuselage fairing smoothly joining the upper tail boom
    const rearFairGeo = new THREE.CylinderGeometry(0.84, 1.34, 2.8, 14);
    rearFairGeo.rotateX(Math.PI / 2);
    rearFairGeo.scale(1.0, 0.92, 1.0);
    const rearFair = new THREE.Mesh(rearFairGeo, hullMat);
    rearFair.position.set(0, 2.02, -3.55);
    rearFair.castShadow = true;
    group.add(rearFair);

    // High-vis International Orange fuselage rescue stripe
    const sarBand = new THREE.Mesh(new THREE.CylinderGeometry(1.39, 1.39, 0.72, 16), orangeMat);
    sarBand.rotation.x = Math.PI / 2;
    sarBand.scale.set(1.03, 0.91, 1.0);
    sarBand.position.set(0, 1.92, -1.65);
    group.add(sarBand);

    // ASW ventral dipping-sonar circular hatch beneath belly
    const sonarHatch = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 14), darkMetal);
    sonarHatch.position.set(0, 0.34, 0.15);
    group.add(sonarHatch);

    // Starboard sliding cargo door recess + rail + rescue hoist boom
    const doorRecess = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.24, 1.65), trimMat);
    doorRecess.position.set(1.34, 1.78, 0.15);
    group.add(doorRecess);
    const doorRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 2.8), darkMetal);
    doorRail.position.set(1.36, 2.48, -0.15);
    group.add(doorRail);
    const hoistArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.95, 8), darkMetal);
    hoistArm.rotation.z = Math.PI / 2;
    hoistArm.position.set(1.62, 2.66, 0.65);
    group.add(hoistArm);
    const hoistWinch = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.34, 10), trimMat);
    hoistWinch.rotation.x = Math.PI / 2;
    hoistWinch.position.set(1.96, 2.62, 0.65);
    group.add(hoistWinch);

    // Oval/rounded cabin side windows along both flanks
    for (const sx of [-1.37, 1.37]) {
      const wzList = sx > 0 ? [-1.1, 1.55] : [-1.1, -0.1, 0.85, 1.55];
      for (const wz of wzList) {
        const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.62), trimMat);
        winFrame.position.set(sx, 2.02, wz);
        group.add(winFrame);
        const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.5), glassMat);
        winGlass.position.set(sx * 1.005, 2.02, wz);
        group.add(winGlass);
      }
    }

    // 2) Rounded SH-3 nose + wrap-around multi-pane cockpit greenhouse + chin radome
    const noseGeo = new THREE.SphereGeometry(1.32, 18, 14);
    noseGeo.scale(1.01, 0.78, 1.35);
    const nose = new THREE.Mesh(noseGeo, hullMat);
    nose.position.set(0, 1.72, 3.35);
    nose.castShadow = true;
    group.add(nose);

    // Matte dark anti-glare upper nose panel + orange rescue chevron nose band
    const antiGlare = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 1.15), trimMat);
    antiGlare.position.set(0, 2.24, 4.18);
    antiGlare.rotation.x = 0.24;
    group.add(antiGlare);
    const noseStripe = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.22, 0.45), orangeMat);
    noseStripe.position.set(0, 1.56, 4.92);
    group.add(noseStripe);

    // Characteristic rounded ASW chin radome bump beneath nose
    const radome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), bellyMat);
    radome.scale.set(1.15, 0.52, 1.25);
    radome.position.set(0, 0.78, 3.92);
    group.add(radome);

    // Wrap-around curved cockpit windshield panes + vertical center mullion
    const windMain = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.86, 0.14), glassMat);
    windMain.position.set(0, 2.48, 3.74);
    windMain.rotation.x = -0.64;
    group.add(windMain);
    const windDivider = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.9, 0.18), trimMat);
    windDivider.position.set(0, 2.5, 3.78);
    windDivider.rotation.x = -0.64;
    group.add(windDivider);
    for (const sx of [-1, 1]) {
      const cheekGlass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.12), glassMat);
      cheekGlass.position.set(sx * 1.05, 2.44, 3.38);
      cheekGlass.rotation.y = sx * 0.78;
      cheekGlass.rotation.x = -0.45;
      group.add(cheekGlass);
      const sidePilotGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.68, 1.15), glassMat);
      sidePilotGlass.position.set(sx * 1.32, 2.32, 2.66);
      group.add(sidePilotGlass);
    }

    // 3) Tall rounded dorsal engine doghouse housing twin GE T58 turboshafts
    const doghouseGeo = new THREE.CylinderGeometry(0.95, 1.12, 4.4, 14);
    doghouseGeo.rotateX(Math.PI / 2);
    doghouseGeo.scale(1.02, 0.78, 1.0);
    const doghouse = new THREE.Mesh(doghouseGeo, hullMat);
    doghouse.position.set(0, 3.12, 0.45);
    doghouse.castShadow = true;
    group.add(doghouse);

    // Transmission dome collar right below the main rotor mast
    const mastCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.92, 0.62, 14), trimMat);
    mastCollar.position.set(0, 3.68, 0.48);
    group.add(mastCollar);

    // Twin forward circular turboshaft air intakes + twin flared rear side exhausts
    for (const sx of [-0.52, 0.52]) {
      const intakeShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.9, 14), trimMat);
      intakeShroud.rotation.x = Math.PI / 2;
      intakeShroud.position.set(sx, 3.12, 2.35);
      group.add(intakeShroud);
      const intakeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 12), darkMetal);
      intakeCore.rotation.x = Math.PI / 2;
      intakeCore.position.set(sx, 3.12, 2.8);
      group.add(intakeCore);
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.72, 10), darkMetal);
      exhaust.rotation.z = sx > 0 ? -Math.PI / 2.6 : Math.PI / 2.6;
      exhaust.rotation.x = -0.3;
      exhaust.position.set(sx * 2.02, 3.04, -1.25);
      group.add(exhaust);
    }

    // 4) Signature bulbous amphibious side sponson floats + retractable twin main wheels
    for (const sx of [-1, 1]) {
      // Stub wing connecting lower cabin to pontoon sponson
      const stubWing = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.28, 1.35), hullMat);
      stubWing.position.set(sx * 1.72, 1.24, 0.85);
      stubWing.rotation.z = sx * -0.14;
      group.add(stubWing);

      // Angled upper bracing strut
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.35, 8), trimMat);
      brace.position.set(sx * 1.85, 1.76, 0.72);
      brace.rotation.z = sx * 0.72;
      group.add(brace);

      // Streamlined amphibious float sponson
      const sponsonGeo = new THREE.CapsuleGeometry(0.46, 3.35, 10, 14);
      sponsonGeo.rotateX(Math.PI / 2);
      sponsonGeo.scale(1.02, 0.78, 1.0);
      const sponson = new THREE.Mesh(sponsonGeo, hullMat);
      sponson.position.set(sx * 2.42, 0.96, 0.55);
      sponson.castShadow = true;
      group.add(sponson);

      // Orange high-vis band near front of each sponson + flat waterline sole
      const spBand = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.42, 14), orangeMat);
      spBand.rotation.x = Math.PI / 2;
      spBand.scale.set(1.03, 0.79, 1.0);
      spBand.position.set(sx * 2.42, 0.96, 1.85);
      group.add(spBand);

      const spBottom = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 3.45), bellyMat);
      spBottom.position.set(sx * 2.42, 0.62, 0.55);
      group.add(spBottom);

      // Twin retractable main wheels tucked under each sponson (resting on y = 0)
      for (const wx of [-0.19, 0.19]) {
        const mainWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), SHARED_CAR_TIRE);
        mainWheel.rotation.z = Math.PI / 2;
        mainWheel.position.set(sx * 2.42 + wx, 0.32, 0.68);
        group.add(mainWheel);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 10), SHARED_CAR_RIM);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(sx * 2.42 + wx, 0.32, 0.68);
        group.add(rim);
        wheels.push(mainWheel);
      }

      // Port red / starboard green navigation lights at sponson tips
      const navLight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), sx < 0 ? navRed : navGreen);
      navLight.position.set(sx * 2.86, 1.0, 1.28);
      group.add(navLight);
    }

    // 5) High-mounted tapered tail boom rising into broad swept SH-3 vertical fin + starboard horizontal stabilizer
    const boomGeo = new THREE.CylinderGeometry(0.36, 0.86, 6.4, 12);
    boomGeo.rotateX(Math.PI / 2);
    const boom = new THREE.Mesh(boomGeo, hullMat);
    boom.position.set(0, 2.22, -6.15);
    boom.rotation.x = -0.055;
    boom.castShadow = true;
    group.add(boom);

    // Orange high-vis tail boom rescue stripe
    const boomBand = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.65, 12), orangeMat);
    boomBand.rotation.x = Math.PI / 2;
    boomBand.position.set(0, 2.18, -6.1);
    group.add(boomBand);

    // Broad swept vertical tail fin (real SH-3 silhouette!)
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(1.75, 0);
    finShape.lineTo(0.85, 2.55);
    finShape.lineTo(-0.35, 2.55);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.34, bevelEnabled: false });
    finGeo.center();
    const fin = new THREE.Mesh(finGeo, hullMat);
    fin.rotation.y = Math.PI / 2;
    fin.position.set(0, 3.22, -9.1);
    fin.castShadow = true;
    group.add(fin);

    // High-vis orange vertical fin tip cap + anti-collision red beacon + white tail nav light
    const finCap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 1.32), orangeMat);
    finCap.position.set(0, 4.32, -9.18);
    group.add(finCap);
    const tailBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), navRed);
    tailBeacon.position.set(0, 4.66, -9.38);
    group.add(tailBeacon);
    const tailLight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), navWhite);
    tailLight.position.set(0, 2.5, -9.98);
    group.add(tailLight);

    // Authentic single horizontal stabilizer mounted on STARBOARD side (opposite port tail rotor!)
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.88), hullMat);
    hStab.position.set(1.22, 2.48, -9.1);
    group.add(hStab);
    const hStabTip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.9), orangeMat);
    hStabTip.position.set(2.22, 2.48, -9.1);
    group.add(hStabTip);

    // Rear tailwheel strut + tire tucked beneath tail boom transition
    const tStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.65, 8), trimMat);
    tStrut.position.set(0, 1.05, -7.85);
    tStrut.rotation.x = 0.25;
    group.add(tStrut);
    const tailWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 12), SHARED_CAR_TIRE);
    tailWheel.rotation.z = Math.PI / 2;
    tailWheel.position.set(0, 0.22, -8.12);
    group.add(tailWheel);
    wheels.push(tailWheel);

    // Dorsal VHF blade antennas along spine
    for (const az of [-3.6, -5.0]) {
      const ant = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.24), trimMat);
      ant.position.set(0, 2.86, az);
      ant.rotation.x = -0.35;
      group.add(ant);
    }

    // 6) Authentic FIVE-BLADE SH-3 Sea King main rotor hub & long naval blades
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 4.38, 0.48);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.85, 12), darkMetal);
    mast.position.y = -0.34;
    mainRotor.add(mast);
    const hubDome = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.34, 14), trimMat);
    mainRotor.add(hubDome);
    const hubCapTop = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), darkMetal);
    hubCapTop.scale.set(1, 0.55, 1);
    hubCapTop.position.y = 0.2;
    mainRotor.add(hubCapTop);
    for (let i = 0; i < 5; i++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.y = (i * Math.PI * 2) / 5;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.075, 0.44), darkMetal);
      blade.position.x = 4.1;
      bladeWrap.add(blade);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.082, 0.45), orangeMat);
      stripe.position.x = 7.35;
      bladeWrap.add(stripe);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.082, 0.45), tipYellow);
      tip.position.x = 7.82;
      bladeWrap.add(tip);
      mainRotor.add(bladeWrap);
    }
    group.add(mainRotor);

    // 7) Authentic FIVE-BLADE tail rotor mounted on the PORT (left) side of the vertical fin
    const tailRotor = new THREE.Group();
    tailRotor.position.set(-0.46, 3.68, -9.22);
    const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.32, 10), trimMat);
    tHub.rotation.z = Math.PI / 2;
    tailRotor.add(tHub);
    for (let i = 0; i < 5; i++) {
      const tw = new THREE.Group();
      tw.rotation.x = (i * Math.PI * 2) / 5;
      const tb = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.38, 0.18), darkMetal);
      tb.position.y = 0.72;
      tw.add(tb);
      const tTip = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.26, 0.19), orangeMat);
      tTip.position.y = 1.34;
      tw.add(tTip);
      tailRotor.add(tw);
    }
    group.add(tailRotor);

    const spotlight = new THREE.Mesh(
      new THREE.ConeGeometry(11, 52, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
    );
    spotlight.position.set(0, -24, 3.6);
    spotlight.visible = true;
    group.add(spotlight);

    addShadowBlob(group, shadowTex, 7.6, 12.6);
    return { group, wheels, mainRotor, tailRotor, spotlight };
  }

  if (kind === 'tank') {
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x3b4636, roughness: 0.62, metalness: 0.38 });
    const darkArmor = new THREE.MeshStandardMaterial({ color: 0x262e24, roughness: 0.68, metalness: 0.48 });
    const trackMat = new THREE.MeshStandardMaterial({ color: 0x16181a, roughness: 0.92, metalness: 0.2 });
    const gunMat = new THREE.MeshStandardMaterial({ color: 0x2a3128, roughness: 0.42, metalness: 0.72 });

    // Heavy armored composite chassis hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, 6.9), armorMat);
    hull.position.set(0, 1.05, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;
    group.add(hull);

    // Sloped front reactive glacis armor plate
    const glacis = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.55, 1.4), darkArmor);
    glacis.position.set(0, 1.25, 3.35);
    glacis.rotation.x = 0.48;
    group.add(glacis);

    // Left & Right armored side skirts & rubberized tracks with 6 road wheels each
    for (const sx of [-1.45, 1.45]) {
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 6.65), trackMat);
      track.position.set(sx, 0.48, 0);
      track.castShadow = true;
      group.add(track);

      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.48, 6.55), armorMat);
      skirt.position.set(sx, 0.98, 0);
      group.add(skirt);

      for (let i = 0; i < 6; i++) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.82, 10), darkArmor);
        w.rotation.z = Math.PI / 2;
        w.position.set(sx, 0.38, -2.55 + i * 1.02);
        group.add(w);
        wheels.push(w);
      }
    }

    // Rear engine deck grilles
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 1.8), trackMat);
    deck.position.set(0, 1.62, -2.2);
    group.add(deck);

    // Rotating low-profile Abrams Turret + 120mm Cannon Barrel
    const turret = new THREE.Group();
    turret.position.set(0, 1.62, 0.25);

    const turBody = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.96, 3.55), armorMat);
    turBody.position.set(0, 0.48, -0.2);
    turBody.castShadow = true;
    turret.add(turBody);

    const turCheeks = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.82, 1.15), darkArmor);
    turCheeks.position.set(0, 0.45, 1.72);
    turCheeks.rotation.x = 0.22;
    turret.add(turCheeks);

    // Long 120mm smoothbore cannon + fume extractor bore evacuator
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 4.9, 12), gunMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.48, 3.85);
    barrel.castShadow = true;
    turret.add(barrel);

    const fume = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 12), darkArmor);
    fume.rotation.x = Math.PI / 2;
    fume.position.set(0, 0.48, 3.5);
    turret.add(fume);

    // Commander hatch & roof machine gun
    const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.18, 10), darkArmor);
    hatch.position.set(0.62, 1.02, -0.35);
    turret.add(hatch);

    const mg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 1.2), trackMat);
    mg.position.set(0.62, 1.24, 0.35);
    turret.add(mg);

    // Whip radio antenna
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 2.2, 6), trackMat);
    ant.position.set(-0.95, 1.95, -1.55);
    turret.add(ant);

    group.add(turret);
    addShadowBlob(group, shadowTex, 4.6, 8.6);
    return { group, wheels, turret };
  }

  if (kind === 'helicopter') {
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: colorHex, roughness: 0.26, metalness: 0.58, clearcoat: 0.85 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x1a3852, roughness: 0.06, metalness: 0.25, clearcoat: 1.0, transparent: true, opacity: 0.82 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1b2128, roughness: 0.45, metalness: 0.8 });
    const accentMat = new THREE.MeshStandardMaterial({ color: colorHex === 0x090d12 ? 0xef4444 : 0x38bdf8, roughness: 0.35, metalness: 0.3 });

    for (const sx of [-1.15, 1.15]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 5.2, 8), darkMetal);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.16, 0.2);
      group.add(skid);
      for (const sz of [-1.1, 1.1]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), darkMetal);
        strut.position.set(sx * 0.88, 0.62, sz);
        strut.rotation.z = sx > 0 ? 0.25 : -0.25;
        group.add(strut);
      }
    }
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.75, 4.1), bodyMat);
    cabin.position.set(0, 1.8, 0.4);
    cabin.castShadow = true;
    group.add(cabin);
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.22, 16, 12), glassMat);
    canopy.scale.set(0.95, 0.78, 1.35);
    canopy.position.set(0, 1.78, 1.65);
    group.add(canopy);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.28, 3.8), accentMat);
    stripe.position.set(0, 1.38, 0.3);
    group.add(stripe);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 5.2), bodyMat);
    boom.position.set(0, 2.05, -3.7);
    group.add(boom);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.8, 1.15), accentMat);
    fin.position.set(0, 2.65, -6.1);
    group.add(fin);

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 3.15, 0.2);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.65, 10), darkMetal);
    mast.position.y = -0.2;
    mainRotor.add(mast);
    mainRotor.add(new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.08, 0.38), darkMetal));
    mainRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 10.6), darkMetal));
    group.add(mainRotor);

    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.32, 2.75, -6.2);
    tailRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.18), darkMetal));
    group.add(tailRotor);

    const spotlight = new THREE.Mesh(
      new THREE.ConeGeometry(9, 44, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
    );
    spotlight.position.set(0, -20, 2);
    spotlight.visible = false;
    group.add(spotlight);

    addShadowBlob(group, shadowTex, 4.4, 7.5);
    return { group, wheels, mainRotor, tailRotor, spotlight };
  }

  // Lockheed Martin F-22 Raptor Stealth Fighter
  if (kind === 'f22') {
    const stealthLight = new THREE.MeshPhysicalMaterial({ color: 0x64748b, roughness: 0.34, metalness: 0.62, clearcoat: 0.45 });
    const stealthDark = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.72 });
    const canopyMat = new THREE.MeshPhysicalMaterial({ color: 0xd97706, roughness: 0.05, metalness: 0.85, clearcoat: 1.0, transparent: true, opacity: 0.82 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.32, metalness: 0.92 });
    const burnerMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // Wide blended diamond stealth fuselage
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.82, 8.8), stealthLight);
    hull.position.set(0, 1.5, -0.4);
    hull.castShadow = true;
    group.add(hull);

    // Chined faceted stealth nose cone
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.18, 4.1, 4), stealthDark);
    nose.rotation.x = Math.PI / 2;
    nose.rotation.y = Math.PI / 4;
    nose.scale.set(1.12, 0.56, 1.0);
    nose.position.set(0, 1.48, 5.95);
    group.add(nose);

    // Gold-tinted stealth bubble canopy
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.84, 16, 12), canopyMat);
    canopy.scale.set(0.82, 0.68, 2.35);
    canopy.position.set(0, 2.15, 2.25);
    group.add(canopy);

    // Side stealth diamond intakes & twin canted tails & horizontal stabilators
    for (const side of [-1, 1]) {
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.68, 3.6), stealthDark);
      intake.position.set(side * 1.42, 1.38, 1.55);
      intake.rotation.y = side * -0.14;
      group.add(intake);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.14, 3.9), stealthLight);
      wing.position.set(side * 3.15, 1.5, -0.95);
      wing.rotation.y = side * -0.46;
      wing.castShadow = true;
      group.add(wing);

      const stab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 2.1), stealthDark);
      stab.position.set(side * 2.1, 1.42, -4.45);
      stab.rotation.y = side * -0.35;
      group.add(stab);

      const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.45, 2.35), stealthDark);
      vTail.position.set(side * 1.35, 2.52, -4.25);
      vTail.rotation.z = side * -0.42;
      group.add(vTail);

      // Rectangular 2D thrust-vectoring nozzles + cyan/blue stealth afterburners
      const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 1.15), nozzleMat);
      nozzle.position.set(side * 0.65, 1.48, -5.25);
      group.add(nozzle);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.45, 8), burnerMat);
      flame.rotation.x = -Math.PI / 2;
      flame.position.set(side * 0.65, 1.48, -6.35);
      group.add(flame);
    }

    const rudders: THREE.Object3D[] = [];
    const flaps: THREE.Object3D[] = [];
    for (const side of [-1, 1]) {
      const rPivot = new THREE.Group();
      rPivot.position.set(side * 1.65, 2.48, -5.25);
      rPivot.rotation.z = side * -0.42;
      const rBlade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.65), stealthLight);
      rBlade.position.set(0, 0, -0.3);
      rPivot.add(rBlade);
      group.add(rPivot);
      rudders.push(rPivot);

      const fPivot = new THREE.Group();
      fPivot.position.set(side * 3.2, 1.48, -2.55);
      fPivot.rotation.y = side * -0.46;
      const fBlade = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.65), stealthDark);
      fBlade.position.set(0, 0, -0.3);
      fPivot.add(fBlade);
      group.add(fPivot);
      flaps.push(fPivot);
    }

    const gearGroup = new THREE.Group();
    for (const [gx, gz] of [[0, 4.1], [-1.75, -1.0], [1.75, -1.0]]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.05, 6), nozzleMat);
      strut.position.set(gx, 0.85, gz);
      gearGroup.add(strut);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 10), nozzleMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx, 0.3, gz);
      gearGroup.add(wheel);
      wheels.push(wheel);
    }
    group.add(gearGroup);
    addShadowBlob(group, shadowTex, 9.8, 12.2);
    return { group, wheels, rudders, flaps, landingGear: [gearGroup] };
  }

  // Authentic Sculpted Boeing F/A-18 Hornet Naval Strike Fighter (forward = +Z)
  if (kind === 'f18') {
    const navyLight = new THREE.MeshPhysicalMaterial({ color: 0xbac4cf, roughness: 0.3, metalness: 0.48, clearcoat: 0.55 });
    const navyUpper = new THREE.MeshStandardMaterial({ color: 0x6b7785, roughness: 0.38, metalness: 0.45 });
    const navyDark = new THREE.MeshStandardMaterial({ color: 0x2c343f, roughness: 0.46, metalness: 0.65 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 });
    const accentRed = new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.38, metalness: 0.35 });
    const canopyMat = new THREE.MeshPhysicalMaterial({ color: 0x102030, roughness: 0.04, metalness: 0.72, clearcoat: 1.0, transparent: true, opacity: 0.88 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x1a1f26, roughness: 0.3, metalness: 0.94 });
    const burnerMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });

    // Sculpted waisted twin-engine Hornet fuselage
    const forwardFus = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.86, 4.4, 20), navyLight);
    forwardFus.rotation.x = Math.PI / 2;
    forwardFus.scale.set(1.06, 1.0, 0.86);
    forwardFus.position.set(0, 1.48, 2.25);
    forwardFus.castShadow = true;
    group.add(forwardFus);

    const midFus = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.0, 5.4, 20), navyLight);
    midFus.rotation.x = Math.PI / 2;
    midFus.scale.set(1.18, 1.0, 0.76);
    midFus.position.set(0, 1.46, -2.0);
    midFus.castShadow = true;
    group.add(midFus);

    // Sleek spine ridge along top centerline behind canopy
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.38, 4.6), navyUpper);
    spine.position.set(0, 1.98, -1.35);
    group.add(spine);

    // Sharp ogive radar nose cone + pitot probe
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.68, 3.1, 20), navyDark);
    nose.rotation.x = Math.PI / 2;
    nose.scale.set(1.02, 1.0, 0.86);
    nose.position.set(0, 1.45, 5.95);
    group.add(nose);
    const radomeTip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.055, 0.55, 8), nozzleMat);
    radomeTip.rotation.x = Math.PI / 2;
    radomeTip.position.set(0, 1.45, 7.65);
    group.add(radomeTip);

    // Dark tinted teardrop fighter canopy + thin arch frame
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.66, 18, 14), canopyMat);
    canopy.scale.set(0.84, 0.72, 2.45);
    canopy.position.set(0, 2.08, 2.45);
    group.add(canopy);
    const cBow = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 8, 16, Math.PI), navyDark);
    cBow.position.set(0, 2.05, 3.0);
    group.add(cBow);

    // Extruded swept F/A-18 main trapezoidal wing shape (realistic airfoil thickness!)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 1.25);
    wingShape.lineTo(4.35, -0.45);
    wingShape.lineTo(4.35, -1.38);
    wingShape.lineTo(0, -1.75);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 2 });
    wingGeo.rotateX(Math.PI / 2);

    // Sweeping curved Leading-Edge Root Extension (LERX) shape
    const lerxShape = new THREE.Shape();
    lerxShape.moveTo(0, 3.85);
    lerxShape.quadraticCurveTo(0.88, 2.65, 1.22, 0.95);
    lerxShape.lineTo(0, 0.65);
    lerxShape.closePath();
    const lerxGeo = new THREE.ExtrudeGeometry(lerxShape, { depth: 0.11, bevelEnabled: false });
    lerxGeo.rotateX(Math.PI / 2);

    // Swept horizontal stabilator shape
    const stabShape = new THREE.Shape();
    stabShape.moveTo(0, 0.6);
    stabShape.lineTo(2.4, -0.68);
    stabShape.lineTo(2.4, -1.28);
    stabShape.lineTo(0, -1.0);
    stabShape.closePath();
    const stabGeo = new THREE.ExtrudeGeometry(stabShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
    stabGeo.rotateX(Math.PI / 2);

    // Authentic swept vertical stabilizer shape
    const finShape = new THREE.Shape();
    finShape.moveTo(-1.35, 0);
    finShape.lineTo(1.15, 0);
    finShape.lineTo(-0.35, 2.38);
    finShape.lineTo(-1.55, 2.38);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
    finGeo.translate(0, 0, -0.06);
    finGeo.rotateY(Math.PI / 2);

    for (const side of [-1, 1]) {
      // Main wing
      const wing = new THREE.Mesh(wingGeo, navyLight);
      wing.scale.x = side;
      wing.position.set(side * 0.95, 1.56, -0.15);
      wing.castShadow = true;
      group.add(wing);

      // LERX strake forward along cockpit sides
      const lerx = new THREE.Mesh(lerxGeo, navyUpper);
      lerx.scale.x = side;
      lerx.position.set(side * 0.56, 1.62, 0.15);
      group.add(lerx);

      // Squared D-shaped twin side engine air intakes
      const intakeShell = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 3.25), navyDark);
      intakeShell.position.set(side * 1.02, 1.32, 0.65);
      group.add(intakeShell);
      const intakeLip = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.5, 0.25), nozzleMat);
      intakeLip.position.set(side * 1.02, 1.32, 2.26);
      group.add(intakeLip);

      // Wingtip Sidewinder launch rail + AIM-9 missile
      const tipRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 1.95), navyDark);
      tipRail.position.set(side * 5.32, 1.5, -1.0);
      group.add(tipRail);
      const aim9 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.25, 8), navyLight);
      aim9.rotation.x = Math.PI / 2;
      aim9.position.set(side * 5.32, 1.5, -0.92);
      group.add(aim9);
      const aimTip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.25, 8), accentRed);
      aimTip.rotation.x = Math.PI / 2;
      aimTip.position.set(side * 5.32, 1.5, 0.32);
      group.add(aimTip);

      // Underwing pylon + drop fuel tank
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 1.25), navyDark);
      pylon.position.set(side * 2.55, 1.32, -0.65);
      group.add(pylon);
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.85, 10), navyLight);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(side * 2.55, 1.12, -0.65);
      group.add(tank);

      // Signature outward-canted TWIN F/A-18 vertical tail fins!
      const vTail = new THREE.Mesh(finGeo, navyUpper);
      vTail.position.set(side * 0.92, 1.68, -3.55);
      vTail.rotation.z = side * -0.35;
      vTail.castShadow = true;
      group.add(vTail);
      const finBand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 1.15), accentRed);
      finBand.position.set(side * 1.58, 3.68, -4.45);
      finBand.rotation.z = side * -0.35;
      group.add(finBand);

      // Horizontal stabilators
      const stab = new THREE.Mesh(stabGeo, navyLight);
      stab.scale.x = side;
      stab.position.set(side * 0.88, 1.48, -4.2);
      group.add(stab);

      // Twin GE F404 exhaust nozzles + glowing afterburners
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 1.05, 14), nozzleMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(side * 0.44, 1.45, -5.05);
      group.add(nozzle);
      const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.35, 12), burnerMat);
      flameOuter.rotation.x = -Math.PI / 2;
      flameOuter.position.set(side * 0.44, 1.45, -6.12);
      group.add(flameOuter);
      const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 10), coreMat);
      flameCore.rotation.x = -Math.PI / 2;
      flameCore.position.set(side * 0.44, 1.45, -5.82);
      group.add(flameCore);
    }

    // Centerline tail hook stripe & tricycle landing gear
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 1.4), stripeMat);
    stripe.position.set(0, 1.15, -4.4);
    group.add(stripe);

    const rudders: THREE.Object3D[] = [];
    for (const side of [-1, 1]) {
      const rPivot = new THREE.Group();
      rPivot.position.set(side * 1.45, 2.55, -5.05);
      rPivot.rotation.z = side * -0.34;
      const rBlade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.0, 0.55), accentRed);
      rBlade.position.set(0, 0, -0.26);
      rPivot.add(rBlade);
      group.add(rPivot);
      rudders.push(rPivot);
    }

    const gearGroup = new THREE.Group();
    for (const [gx, gz] of [[0, 4.1], [-1.55, -0.95], [1.55, -0.95]]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.08, 8), nozzleMat);
      strut.position.set(gx, 0.84, gz);
      gearGroup.add(strut);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.22, 12), SHARED_CAR_TIRE);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx, 0.29, gz);
      gearGroup.add(wheel);
      wheels.push(wheel);
    }
    group.add(gearGroup);
    addShadowBlob(group, shadowTex, 10.6, 12.2);
    return { group, wheels, rudders, landingGear: [gearGroup] };
  }

  // Authentic Sculpted General Dynamics F-16 Fighting Falcon (forward = +Z)
  if (kind === 'jet') {
    const f16Gray = new THREE.MeshPhysicalMaterial({ color: 0x9aa4b2, roughness: 0.3, metalness: 0.5, clearcoat: 0.52 });
    const f16Dark = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.42, metalness: 0.55 });
    const radomeMat = new THREE.MeshStandardMaterial({ color: 0x2f3640, roughness: 0.48, metalness: 0.35 });
    const accentBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.34, metalness: 0.42 });
    const accentGold = new THREE.MeshPhysicalMaterial({ color: 0xc2912b, roughness: 0.05, metalness: 0.88, clearcoat: 1.0, transparent: true, opacity: 0.86 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x1c2128, roughness: 0.28, metalness: 0.94 });
    const burnerMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });

    // Sleek blended single-engine F-16 fuselage
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.82, 8.8, 20), f16Gray);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.scale.set(1.12, 1.0, 0.84);
    fuselage.position.set(0, 1.52, -0.35);
    fuselage.castShadow = true;
    group.add(fuselage);

    // Tapered sharp F-16 nose cone + pitot probe
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.25, 20), radomeMat);
    nose.rotation.x = Math.PI / 2;
    nose.scale.set(1.06, 1.0, 0.84);
    nose.position.set(0, 1.48, 5.65);
    group.add(nose);
    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.045, 0.65, 8), nozzleMat);
    probe.rotation.x = Math.PI / 2;
    probe.position.set(0, 1.48, 7.55);
    group.add(probe);

    // Signature chin-mounted oval belly air intake scoop!
    const chinIntake = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 2.8, 16), f16Dark);
    chinIntake.rotation.x = Math.PI / 2;
    chinIntake.scale.set(1.22, 1.0, 0.66);
    chinIntake.position.set(0, 1.0, 2.15);
    group.add(chinIntake);
    const intakeMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.16, 16), nozzleMat);
    intakeMouth.rotation.x = Math.PI / 2;
    intakeMouth.scale.set(1.18, 1.0, 0.6);
    intakeMouth.position.set(0, 1.0, 3.56);
    group.add(intakeMouth);

    // Dorsal spine hump blending behind bubble canopy
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 4.35), f16Dark);
    spine.position.set(0, 1.98, -1.55);
    group.add(spine);

    // Unmistakable frameless gold-tinted F-16 bubble canopy!
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), accentGold);
    bubble.scale.set(0.82, 0.82, 2.5);
    bubble.position.set(0, 2.12, 2.35);
    group.add(bubble);

    // Extruded F-16 cropped-delta wing + blended leading edge strake
    const deltaShape = new THREE.Shape();
    deltaShape.moveTo(0, 1.85);
    deltaShape.lineTo(4.05, -0.75);
    deltaShape.lineTo(4.05, -1.62);
    deltaShape.lineTo(0, -1.85);
    deltaShape.closePath();
    const deltaGeo = new THREE.ExtrudeGeometry(deltaShape, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.03, bevelSegments: 2 });
    deltaGeo.rotateX(Math.PI / 2);

    const stabShape = new THREE.Shape();
    stabShape.moveTo(0, 0.72);
    stabShape.lineTo(2.15, -0.68);
    stabShape.lineTo(2.15, -1.25);
    stabShape.lineTo(0, -0.95);
    stabShape.closePath();
    const stabGeo = new THREE.ExtrudeGeometry(stabShape, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
    stabGeo.rotateX(Math.PI / 2);

    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(deltaGeo, f16Gray);
      wing.scale.x = side;
      wing.position.set(side * 0.68, 1.54, -0.3);
      wing.castShadow = true;
      group.add(wing);

      // Wingtip Sidewinder launch rail & missile
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.9), f16Dark);
      rail.position.set(side * 4.74, 1.5, -1.22);
      group.add(rail);
      const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), f16Gray);
      missile.rotation.x = Math.PI / 2;
      missile.position.set(side * 4.74, 1.5, -1.12);
      group.add(missile);

      // Underwing fuel drop tanks
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.6, 10), f16Dark);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(side * 2.1, 1.15, -0.75);
      group.add(tank);

      // Rear horizontal stabilators
      const stab = new THREE.Mesh(stabGeo, f16Dark);
      stab.scale.x = side;
      stab.position.set(side * 0.65, 1.48, -4.15);
      group.add(stab);
    }

    // Iconic SINGLE tall swept F-16 vertical tail fin + dorsal rudder accent!
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-1.55, 0);
    tailShape.lineTo(1.25, 0);
    tailShape.lineTo(-0.45, 2.85);
    tailShape.lineTo(-1.62, 2.85);
    tailShape.closePath();
    const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 1 });
    tailGeo.translate(0, 0, -0.07);
    tailGeo.rotateY(Math.PI / 2);
    const singleFin = new THREE.Mesh(tailGeo, f16Dark);
    singleFin.position.set(0, 1.78, -3.65);
    singleFin.castShadow = true;
    group.add(singleFin);
    const finStripe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.34, 1.1), accentBlue);
    finStripe.position.set(0, 4.35, -4.65);
    group.add(finStripe);

    // Single HUGE central F110 exhaust nozzle + crisp afterburner cone!
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.5, 1.35, 18), nozzleMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(0, 1.48, -5.05);
    group.add(nozzle);
    const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.55, 12), burnerMat);
    flameOuter.rotation.x = -Math.PI / 2;
    flameOuter.position.set(0, 1.48, -6.3);
    group.add(flameOuter);
    const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 10), coreMat);
    flameInner.rotation.x = -Math.PI / 2;
    flameInner.position.set(0, 1.48, -5.92);
    group.add(flameInner);

    // Hinged vertical rudder
    const rPivot = new THREE.Group();
    rPivot.position.set(0, 3.35, -5.25);
    const rBlade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.55), accentBlue);
    rBlade.position.set(0, 0, -0.28);
    rPivot.add(rBlade);
    group.add(rPivot);

    // Tricycle landing gear (retractable)
    const gearGroup = new THREE.Group();
    for (const [gx, gz] of [[0, 3.85], [-1.3, -1.05], [1.3, -1.05]]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.08, 8), nozzleMat);
      strut.position.set(gx, 0.84, gz);
      gearGroup.add(strut);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 12), SHARED_CAR_TIRE);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx, 0.27, gz);
      gearGroup.add(wheel);
      wheels.push(wheel);
    }
    group.add(gearGroup);
    addShadowBlob(group, shadowTex, 9.6, 11.8);
    return { group, wheels, rudders: [rPivot], landingGear: [gearGroup] };
  }

  // Flyable Boeing 757-200 Commercial Airliner
  if (kind === 'b757') {
    const jetMesh = createBoeing757(colorHex || 0x1e3a8a, 0xe11d48);
    jetMesh.scale.setScalar(0.68);
    group.add(jetMesh);
    addShadowBlob(group, shadowTex, 26, 30);
    return {
      group,
      wheels,
      rudders: jetMesh.userData.rudders as THREE.Object3D[] | undefined,
      flaps: jetMesh.userData.flaps as THREE.Object3D[] | undefined,
      landingGear: jetMesh.userData.landingGear as THREE.Object3D[] | undefined,
    };
  }

  // Flyable Lockheed C-130 Hercules Tactical Military Airlifter (4 spinning turboprops + high wing + rear ramp)
  if (kind === 'c130') {
    const hullMat = new THREE.MeshStandardMaterial({
      color: colorHex || 0x6b7785,
      roughness: 0.56,
      metalness: 0.28,
    });
    const wingDarkMat = new THREE.MeshStandardMaterial({
      color: 0x4b5563,
      roughness: 0.62,
      metalness: 0.25,
    });
    const noseMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.42,
      metalness: 0.35,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f2538,
      roughness: 0.12,
      metalness: 0.48,
      clearcoat: 0.8,
    });
    const gearMat = new THREE.MeshStandardMaterial({
      color: 0x262f38,
      roughness: 0.65,
      metalness: 0.55,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5 });

    // Primary pressurized tubular fuselage + rear upturned cargo ramp + tapered nose
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.72, 13.4, 18), hullMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.set(0, 2.55, 0.3);
    fuselage.castShadow = true;
    group.add(fuselage);

    // Side main-gear sponsons (signature C-130 lower fuselage bulge)
    for (const sx of [-1.72, 1.72]) {
      const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.12, 5.2), hullMat);
      sponson.position.set(sx, 1.65, -0.35);
      sponson.castShadow = true;
      group.add(sponson);
    }

    // Tapered nose cone & matte black weather radome
    const noseCone = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.75, 3.1, 16), hullMat);
    noseCone.rotation.x = Math.PI / 2;
    noseCone.position.set(0, 2.48, 8.55);
    group.add(noseCone);
    const radome = new THREE.Mesh(new THREE.SphereGeometry(0.96, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), noseMat);
    radome.rotation.x = Math.PI / 2;
    radome.position.set(0, 2.46, 9.95);
    group.add(radome);

    // Sloped flight-deck canopy windshield
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.85, 1.55), glassMat);
    cockpit.position.set(0, 3.55, 7.65);
    cockpit.rotation.x = 0.32;
    group.add(cockpit);
    const antiGlare = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 1.8), noseMat);
    antiGlare.position.set(0, 3.35, 8.75);
    antiGlare.rotation.x = 0.24;
    group.add(antiGlare);

    // Iconic upturned rear cargo ramp belly
    const rearTailCone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.72, 6.0, 14), hullMat);
    rearTailCone.rotation.x = -Math.PI / 2 - 0.16;
    rearTailCone.position.set(0, 3.05, -9.2);
    rearTailCone.castShadow = true;
    group.add(rearTailCone);
    const rampLip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 3.4), wingDarkMat);
    rampLip.position.set(0, 2.25, -8.35);
    rampLip.rotation.x = 0.24;
    group.add(rampLip);

    // High-mounted straight cantilever wing (25m span) + wingtips + movable trailing flaps
    const wingCenter = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.42, 3.35), hullMat);
    wingCenter.position.set(0, 4.18, 0.6);
    wingCenter.castShadow = true;
    group.add(wingCenter);
    for (const sx of [-1, 1]) {
      const outerWing = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.32, 2.45), hullMat);
      outerWing.position.set(sx * 9.8, 4.18, 0.25);
      outerWing.castShadow = true;
      group.add(outerWing);
      const wingStripe = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 2.52), stripeMat);
      wingStripe.position.set(sx * 11.4, 4.18, 0.25);
      group.add(wingStripe);
      // External underwing drop fuel tank
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 3.9, 10), wingDarkMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(sx * 7.6, 3.42, 0.45);
      group.add(tank);
    }
    const navRed = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xff2222 })
    );
    navRed.position.set(-12.85, 4.2, 0.25);
    const navGreen = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    navGreen.position.set(12.85, 4.2, 0.25);
    group.add(navRed, navGreen);

    // Movable trailing-edge flaps
    const flapPivots: THREE.Object3D[] = [];
    for (const sx of [-4.2, 4.2]) {
      const flPivot = new THREE.Group();
      flPivot.position.set(sx, 4.05, -0.95);
      const flMesh = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.85), wingDarkMat);
      flMesh.position.set(0, 0, -0.4);
      flPivot.add(flMesh);
      group.add(flPivot);
      flapPivots.push(flPivot);
    }

    // 4 Underwing Allison T56 turboprop engine nacelles + spinning 4-blade propellers
    const propellers: THREE.Object3D[] = [];
    for (const ex of [-8.8, -4.6, 4.6, 8.8]) {
      const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 3.4, 12), wingDarkMat);
      nacelle.rotation.x = Math.PI / 2;
      nacelle.position.set(ex, 3.68, 1.35);
      nacelle.castShadow = true;
      group.add(nacelle);
      const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 10), noseMat);
      spinner.rotation.x = Math.PI / 2;
      spinner.position.set(ex, 3.68, 3.32);
      group.add(spinner);

      const propGroup = new THREE.Group();
      propGroup.position.set(ex, 3.68, 3.25);
      const bladeA = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.16, 0.06), noseMat);
      const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.25, 0.06), noseMat);
      propGroup.add(bladeA, bladeB);
      group.add(propGroup);
      propellers.push(propGroup);
    }

    // Tall signature C-130 vertical stabilizer + animated rudder + horizontal tailplane
    const vStab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.85, 3.45), hullMat);
    vStab.position.set(0, 5.75, -10.15);
    vStab.castShadow = true;
    group.add(vStab);
    const vStabBand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.65, 3.5), stripeMat);
    vStabBand.position.set(0, 6.85, -10.15);
    group.add(vStabBand);
    const rudderPivot = new THREE.Group();
    rudderPivot.position.set(0, 5.75, -11.75);
    const rudderMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 0.95), wingDarkMat);
    rudderMesh.position.set(0, 0, -0.42);
    rudderPivot.add(rudderMesh);
    group.add(rudderPivot);

    const hStab = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.26, 2.05), hullMat);
    hStab.position.set(0, 3.85, -10.5);
    hStab.castShadow = true;
    group.add(hStab);

    // Retractable tricycle landing gear (grounded cleanly at y = 0)
    const gearGroup = new THREE.Group();
    const noseStrut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.24), gearMat);
    noseStrut.position.set(0, 0.95, 7.65);
    gearGroup.add(noseStrut);
    for (const gx of [-0.3, 0.3]) {
      const nw = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 12), tireMat);
      nw.rotation.z = Math.PI / 2;
      nw.position.set(gx, 0.42, 7.65);
      gearGroup.add(nw);
      wheels.push(nw);
    }
    for (const sx of [-1.72, 1.72]) {
      const mainStrut = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.32), gearMat);
      mainStrut.position.set(sx, 0.9, -0.35);
      gearGroup.add(mainStrut);
      for (const gz of [-0.95, 0.25]) {
        const mw = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.36, 12), tireMat);
        mw.rotation.z = Math.PI / 2;
        mw.position.set(sx, 0.56, gz);
        gearGroup.add(mw);
        wheels.push(mw);
      }
    }
    group.add(gearGroup);

    addShadowBlob(group, shadowTex, 24, 21);
    return {
      group,
      wheels,
      propeller: propellers[0],
      propellers,
      rudders: [rudderPivot],
      flaps: flapPivots,
      landingGear: [gearGroup],
    };
  }

  if (kind === 'airplane') {
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: colorHex, roughness: 0.24, metalness: 0.52, clearcoat: 0.85 });
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.36, metalness: 0.35 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.36, metalness: 0.32 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x224361, roughness: 0.08, metalness: 0.25, clearcoat: 1.0 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e252c, roughness: 0.55, metalness: 0.72 });

    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.45, 7.8, 14), bodyMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.set(0, 1.55, 0);
    fuselage.castShadow = true;
    group.add(fuselage);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.6, 14), accentMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.55, 4.65);
    group.add(nose);
    const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 2.2), glassMat);
    cockpit.position.set(0, 2.25, 1.0);
    group.add(cockpit);
    const wings = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 1.85), wingMat);
    wings.position.set(0, 2.45, 0.65);
    wings.castShadow = true;
    group.add(wings);
    for (const sx of [-5.5, 5.5]) {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.26, 1.88), accentMat);
      tip.position.set(sx, 2.45, 0.65);
      group.add(tip);
    }
    const tailPlane = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 1.1), wingMat);
    tailPlane.position.set(0, 1.75, -3.55);
    group.add(tailPlane);
    const rudderPivot = new THREE.Group();
    rudderPivot.position.set(0, 2.45, -4.05);
    const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 0.7), accentMat);
    rudder.position.set(0, 0, -0.35);
    rudderPivot.add(rudder);
    group.add(rudderPivot);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.0, 0.9), wingMat);
    tailFin.position.set(0, 2.45, -3.6);
    group.add(tailFin);

    const gearGroup = new THREE.Group();
    for (const [gx, gz] of [[0, 3.2], [-1.55, 0.2], [1.55, 0.2]]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), darkMetal);
      strut.position.set(gx, 0.85, gz);
      gearGroup.add(strut);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10), darkMetal);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(gx, 0.32, gz);
      gearGroup.add(wheel);
      wheels.push(wheel);
    }
    group.add(gearGroup);
    const propeller = new THREE.Group();
    propeller.position.set(0, 1.55, 5.5);
    propeller.add(new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 0.08), darkMetal));
    propeller.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.65, 0.08), darkMetal));
    group.add(propeller);

    addShadowBlob(group, shadowTex, 9.5, 8.2);
    return { group, wheels, propeller, rudders: [rudderPivot], landingGear: [gearGroup] };
  }

  // Bell 505 Jet Ranger X & Bell 506 Executive Helicopter
  if (kind === 'bell505_civ' || kind === 'bell505_police' || kind === 'bell506') {
    const isPol = kind === 'bell505_police';
    const is506 = kind === 'bell506';
    const baseColor = isPol ? 0x0f172a : colorHex;
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: baseColor, roughness: is506 ? 0.16 : 0.22, metalness: is506 ? 0.68 : 0.58, clearcoat: 0.96 });
    const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.24, metalness: 0.35, clearcoat: 0.85 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0e2a40, roughness: 0.05, metalness: 0.32, clearcoat: 1.0, transparent: true, opacity: 0.84 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1b2129, roughness: 0.44, metalness: 0.82 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: isPol ? 0x38bdf8 : is506 ? 0xfacc15 : 0xeab308, roughness: 0.26, metalness: 0.55 });

    // Bowed high-stance landing skids
    for (const sx of [-1.05, 1.05]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 4.7, 10), darkMetal);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.14, 0.3);
      group.add(skid);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 8), darkMetal);
      tip.rotation.x = Math.PI / 2 - 0.58;
      tip.position.set(sx, 0.27, 2.75);
      group.add(tip);
      for (const sz of [-0.9, 1.05]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.95, 0.12), darkMetal);
        strut.position.set(sx * 0.84, 0.6, sz);
        strut.rotation.z = sx > 0 ? 0.32 : -0.32;
        group.add(strut);
      }
    }

    // Sleek Bell 505 teardrop cabin
    const cabin = new THREE.Mesh(new THREE.SphereGeometry(1.22, 18, 14), bodyMat);
    cabin.scale.set(0.95, 0.88, 1.85);
    cabin.position.set(0, 1.72, 0.35);
    cabin.castShadow = true;
    group.add(cabin);

    // Police white side doors / upper fuselage band
    if (isPol) {
      const doorBand = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.86, 1.75), whiteMat);
      doorBand.position.set(0, 1.56, 0.35);
      group.add(doorBand);
    }

    // Wrap-around panoramic bubble canopy windshield
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.16, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), glassMat);
    canopy.rotation.x = Math.PI / 2 - 0.18;
    canopy.scale.set(0.92, 1.15, 0.82);
    canopy.position.set(0, 1.82, 1.38);
    group.add(canopy);

    // Sleek top turbine cowling & exhaust pipe
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 2.5), isPol ? bodyMat : whiteMat);
    cowl.position.set(0, 2.58, -0.05);
    group.add(cowl);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 10), darkMetal);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(0, 2.68, -1.45);
    group.add(exhaust);

    // Accent livery stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.16, 2.4), stripeMat);
    stripe.position.set(0, 1.36, 0.15);
    group.add(stripe);

    // Tapered tail boom
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 5.1, 10), bodyMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 2.02, -3.55);
    group.add(boom);

    // Signature Bell 505 horizontal stabilizer with vertical endplates
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.52), stripeMat);
    hStab.position.set(0, 1.98, -4.45);
    group.add(hStab);
    for (const ex of [-1.1, 1.1]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.48), bodyMat);
      plate.position.set(ex, 2.02, -4.45);
      group.add(plate);
    }

    // Swept vertical tail fin
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 1.05), isPol ? whiteMat : stripeMat);
    fin.position.set(0, 2.55, -6.0);
    fin.rotation.x = -0.25;
    group.add(fin);

    // 2-blade high-inertia Bell 505 main rotor & tail rotor
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 3.22, 0.15);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.6, 10), darkMetal);
    mast.position.y = -0.25;
    mainRotor.add(mast);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.07, 0.36), darkMetal);
    mainRotor.add(blade);
    group.add(mainRotor);

    const tailRotor = new THREE.Group();
    tailRotor.position.set(-0.28, 2.75, -6.12);
    tailRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.85, 0.18), darkMetal));
    group.add(tailRotor);

    let sirenRed: THREE.Mesh | undefined;
    let sirenBlue: THREE.Mesh | undefined;
    let spotlight: THREE.Mesh | undefined;
    if (isPol) {
      // Chin FLIR thermal camera ball & searchlight
      const flir = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), darkMetal);
      flir.position.set(0, 0.92, 2.15);
      group.add(flir);
      sirenRed = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 2.2 }));
      sirenRed.position.set(-0.68, 2.95, 0.55);
      sirenBlue = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 2.2 }));
      sirenBlue.position.set(0.68, 2.95, 0.55);
      group.add(sirenRed, sirenBlue);
      spotlight = new THREE.Mesh(
        new THREE.ConeGeometry(9.5, 48, 14, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfff8dc, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
      );
      spotlight.position.set(0, -22, 2.2);
      spotlight.visible = true;
      group.add(spotlight);
    }

    addShadowBlob(group, shadowTex, 4.2, 7.6);
    return { group, wheels, mainRotor, tailRotor, sirenRed, sirenBlue, spotlight };
  }

  // Heavy Vocational Dump Truck Peterbilt (rigid 3-axle chassis, ribbed dump bed, cab shield & gravel load)
  if (kind === 'peterbilt_dump') {
    const paintMat = getCarPaintMat(colorHex, false);
    const chromeMat = SHARED_CAR_CHROME;
    const chassisMat = SHARED_CAR_TRIM;
    const tireMat = SHARED_CAR_TIRE;
    const glassMat = SHARED_CAR_GLASS;
    const dumpMat = new THREE.MeshStandardMaterial({ color: 0x3f4752, roughness: 0.62, metalness: 0.48 });
    const gravelMat = new THREE.MeshStandardMaterial({ color: 0x6b5e4c, roughness: 0.96, metalness: 0.02 });
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.6 });
    const hlMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, emissive: 0xfff3c4, emissiveIntensity: 1.6 });

    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);

    // Long heavy steel frame rails
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.36, 8.2), chassisMat);
    frame.position.set(0, 0.84, -0.05);
    bodyGroup.add(frame);

    // Classic long squared Peterbilt hood + tall chrome grille + heavy steel front bumper
    const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(1.64, 1.38, 2.55), paintMat);
    hoodMesh.position.set(0, 1.56, 2.65);
    hoodMesh.castShadow = true;
    bodyGroup.add(hoodMesh);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.24, 0.14), chromeMat);
    grille.position.set(0, 1.58, 3.94);
    bodyGroup.add(grille);

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.48, 0.34), chromeMat);
    bumper.position.set(0, 0.72, 4.06);
    bodyGroup.add(bumper);

    for (const sx of [-1.06, 1.06]) {
      const fender = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.65, 1.62), paintMat);
      fender.position.set(sx, 1.15, 2.95);
      bodyGroup.add(fender);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), hlMat);
      hl.position.set(sx, 1.22, 3.78);
      bodyGroup.add(hl);
      // Chrome fuel tanks & tall twin exhaust stacks
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.45, 10), chromeMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(sx * 0.96, 0.85, 0.95);
      bodyGroup.add(tank);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 3.15, 10), chromeMat);
      stack.position.set(sx * 1.14, 2.4, 0.78);
      bodyGroup.add(stack);
      const cleaner = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 10), chromeMat);
      cleaner.position.set(sx * 0.92, 1.88, 1.45);
      bodyGroup.add(cleaner);
    }

    // Peterbilt day cab + panoramic windshield + chrome sun visor + amber marker lights
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.78, 1.55), paintMat);
    cab.position.set(0, 2.02, 0.92);
    cab.castShadow = true;
    bodyGroup.add(cab);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.76, 0.14), glassMat);
    windshield.position.set(0, 2.38, 1.66);
    bodyGroup.add(windshield);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.18, 0.4), chromeMat);
    visor.position.set(0, 2.86, 1.75);
    bodyGroup.add(visor);
    for (const ax of [-0.72, -0.36, 0, 0.36, 0.72]) {
      const mk = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.08), amberMat);
      mk.position.set(ax, 2.95, 1.55);
      bodyGroup.add(mk);
    }

    // Heavy hydraulic steel dump bed behind the cab (hollow walls + ribs + cab shield + gravel load)
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.24, 4.9), dumpMat);
    bedFloor.position.set(0, 1.24, -1.72);
    bedFloor.castShadow = true;
    bodyGroup.add(bedFloor);

    for (const sx of [-1.22, 1.22]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.48, 4.9), dumpMat);
      sideWall.position.set(sx, 2.06, -1.72);
      sideWall.castShadow = true;
      bodyGroup.add(sideWall);
      for (const rz of [-3.5, -2.5, -1.5, -0.5, 0.4]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.5, 0.16), paintMat);
        rib.position.set(sx * 1.02, 2.06, rz);
        bodyGroup.add(rib);
      }
      // Top side rail cap
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 4.92), paintMat);
      rail.position.set(sx, 2.84, -1.72);
      bodyGroup.add(rail);
    }
    // Front bulkhead + protective cab canopy shield overhanging cab roof
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.65, 0.2), dumpMat);
    frontWall.position.set(0, 2.15, 0.65);
    bodyGroup.add(frontWall);
    const cabShield = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.16, 1.05), paintMat);
    cabShield.position.set(0, 3.04, 1.1);
    cabShield.rotation.x = 0.08;
    bodyGroup.add(cabShield);

    // Hydraulic hoist cylinder tucked cleanly between cab and dump bed
    const hoist = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.5, 10), chromeMat);
    hoist.position.set(0, 1.9, 0.48);
    hoist.rotation.x = -0.18;
    bodyGroup.add(hoist);

    // Heavy sloped steel rear tailgate + reinforcement bars
    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(2.54, 1.52, 0.18), dumpMat);
    tailgate.position.set(0, 2.08, -4.15);
    tailgate.rotation.x = 0.06;
    bodyGroup.add(tailgate);
    for (const ty of [1.65, 2.45]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.24), paintMat);
      bar.position.set(0, ty, -4.18);
      bodyGroup.add(bar);
    }

    // Mounded gravel / dirt load filling the dump bed
    const loadGeo = new THREE.BoxGeometry(2.26, 0.68, 4.4);
    const load = new THREE.Mesh(loadGeo, gravelMat);
    load.position.set(0, 2.38, -1.72);
    bodyGroup.add(load);
    const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 3.9, 8), gravelMat);
    mound.rotation.x = Math.PI / 2;
    mound.scale.set(1.02, 1, 0.48);
    mound.position.set(0, 2.74, -1.72);
    bodyGroup.add(mound);

    // Rear bumper & dual brake taillights
    const rBump = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.26, 0.2), chassisMat);
    rBump.position.set(0, 0.92, -4.24);
    bodyGroup.add(rBump);
    const taillights: THREE.Mesh[] = [];
    for (const sx of [-0.95, 0.95]) {
      const tl = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.18, 0.1),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.2 })
      );
      tl.position.set(sx, 1.05, -4.32);
      bodyGroup.add(tl);
      taillights.push(tl);
    }

    // 3 heavy truck axles (1 front steer + 2 rear tandem drive)
    const wGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.36, 12);
    wGeo.rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.4, 10);
    rGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-1.18, 3.05], [1.18, 3.05],
      [-1.18, -1.85], [1.18, -1.85],
      [-1.18, -3.15], [1.18, -3.15],
    ]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.54, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, chromeMat));
      group.add(wg);
      wheels.push(wg);
    }

    addShadowBlob(group, shadowTex, 3.2, 9.6);
    return { group, wheels, bodyGroup, taillights, hoodMesh };
  }

  // Peterbilt 389 Semi Tractor + Articulated Box Trailer OR Stainless Fuel Tanker Trailer
  if (kind === 'peterbilt' || kind === 'peterbilt_tanker') {
    const isTanker = kind === 'peterbilt_tanker';
    const paintMat = new THREE.MeshPhysicalMaterial({ color: colorHex, roughness: 0.24, metalness: 0.58, clearcoat: 0.9 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.96 });
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.65, metalness: 0.5 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.92 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x122638, roughness: 0.06, metalness: 0.45, clearcoat: 1.0 });

    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);

    // Tractor steel frame rails
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 7.6), chassisMat);
    frame.position.set(0, 0.82, -0.1);
    bodyGroup.add(frame);

    // Iconic long Peterbilt 389 hood + tall chrome grille
    const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.38, 2.7), paintMat);
    hoodMesh.position.set(0, 1.56, 2.38);
    hoodMesh.castShadow = true;
    bodyGroup.add(hoodMesh);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.24, 0.14), chromeMat);
    grille.position.set(0, 1.58, 3.74);
    bodyGroup.add(grille);

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.48, 0.34), chromeMat);
    bumper.position.set(0, 0.72, 3.85);
    bodyGroup.add(bumper);

    // Front fenders & round dual headlights
    const hlMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, emissive: 0xfff3c4, emissiveIntensity: 1.6 });
    for (const sx of [-1.05, 1.05]) {
      const fender = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.65, 1.65), paintMat);
      fender.position.set(sx, 1.15, 2.78);
      bodyGroup.add(fender);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.1), hlMat);
      hl.position.set(sx, 1.22, 3.62);
      bodyGroup.add(hl);
      // Twin cylindrical chrome fuel tanks under cab
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.7, 12), chromeMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(sx * 0.96, 0.85, 0.55);
      bodyGroup.add(tank);
      // Tall twin vertical chrome exhaust stacks
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 3.25, 10), chromeMat);
      stack.position.set(sx * 1.14, 2.38, 0.65);
      bodyGroup.add(stack);
      // Air cleaner canisters
      const cleaner = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.75, 10), chromeMat);
      cleaner.position.set(sx * 0.92, 1.9, 1.25);
      bodyGroup.add(cleaner);
    }

    // Day cab + large high-roof sleeper cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.78, 1.45), paintMat);
    cab.position.set(0, 2.02, 0.52);
    cab.castShadow = true;
    bodyGroup.add(cab);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.76, 0.14), glassMat);
    windshield.position.set(0, 2.38, 1.22);
    bodyGroup.add(windshield);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.18, 0.42), chromeMat);
    visor.position.set(0, 2.86, 1.32);
    bodyGroup.add(visor);

    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.32, 1.95), paintMat);
    sleeper.position.set(0, 2.28, -0.95);
    sleeper.castShadow = true;
    bodyGroup.add(sleeper);

    // Amber roof marker lights
    const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.8 });
    for (const ax of [-0.8, -0.4, 0, 0.4, 0.8]) {
      const mk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), amberMat);
      mk.position.set(ax, 3.48, -0.02);
      bodyGroup.add(mk);
    }

    // Tractor wheels (1 steer + 2 drive axles)
    const wGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.34, 12);
    wGeo.rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.38, 10);
    rGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-1.18, 2.85], [1.18, 2.85],
      [-1.18, -2.05], [1.18, -2.05],
      [-1.18, -3.25], [1.18, -3.25],
    ]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.54, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, chromeMat));
      group.add(wg);
      wheels.push(wg);
    }

    // Fifth-wheel articulated trailer pivot!
    const trailerPivot = new THREE.Group();
    trailerPivot.position.set(0, 0, -2.6);
    const trailerWheels: THREE.Object3D[] = [];
    const taillights: THREE.Mesh[] = [];
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.2 });

    // Trailer chassis bed
    const tBed = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.26, 9.6), chassisMat);
    tBed.position.set(0, 1.16, -4.6);
    trailerPivot.add(tBed);

    if (isTanker) {
      // Gleaming stainless-steel cylindrical fuel tanker trailer!
      const tankMat = new THREE.MeshPhysicalMaterial({ color: 0xdbe4ee, roughness: 0.14, metalness: 0.94, clearcoat: 0.85 });
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 8.8, 20), tankMat);
      cyl.rotation.x = Math.PI / 2;
      cyl.position.set(0, 2.48, -4.6);
      cyl.castShadow = true;
      trailerPivot.add(cyl);

      for (const dz of [-0.2, -9.0]) {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.18, 16, 12), tankMat);
        dome.scale.set(1, 1, 0.42);
        dome.position.set(0, 2.48, dz);
        trailerPivot.add(dome);
      }
      // Reinforcement rings & hazard diamond stripes
      const hazardMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
      for (const rz of [-1.6, -4.6, -7.6]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.22, 0.18, 20), chassisMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0, 2.48, rz);
        trailerPivot.add(ring);
        const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 10), chassisMat);
        hatch.position.set(0, 3.72, rz);
        trailerPivot.add(hatch);
      }
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.21, 1.21, 0.55, 20), hazardMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 2.48, -4.6);
      trailerPivot.add(band);
      // Top catwalk
      const walk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 7.6), chassisMat);
      walk.position.set(0, 3.68, -4.6);
      trailerPivot.add(walk);
    } else {
      // Dry-van corrugated box semi-trailer
      const boxMat = new THREE.MeshStandardMaterial({ color: 0xeef2f6, roughness: 0.46, metalness: 0.22 });
      const stripeMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4, metalness: 0.3 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.58, 2.86, 9.8), boxMat);
      box.position.set(0, 2.72, -4.6);
      box.castShadow = true;
      box.receiveShadow = true;
      trailerPivot.add(box);
      const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.38, 9.4), stripeMat);
      sideStripe.position.set(0, 2.45, -4.6);
      trailerPivot.add(sideStripe);
    }

    // Rear bumper & dual taillights on trailer
    const rBump = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.24, 0.18), chromeMat);
    rBump.position.set(0, 0.96, -9.45);
    trailerPivot.add(rBump);
    for (const sx of [-0.95, 0.95]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.1), tlMat.clone());
      tl.position.set(sx, 1.18, -9.46);
      trailerPivot.add(tl);
      taillights.push(tl);
    }

    // Trailer tandem rear axles
    for (const [wx, wz] of [
      [-1.18, -7.2], [1.18, -7.2],
      [-1.18, -8.4], [1.18, -8.4],
    ]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.54, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, chromeMat));
      trailerPivot.add(wg);
      trailerWheels.push(wg);
    }

    // Retracted landing gear legs
    for (const lx of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.14), chassisMat);
      leg.position.set(lx, 0.72, -1.8);
      trailerPivot.add(leg);
    }

    group.add(trailerPivot);
    addShadowBlob(group, shadowTex, 3.6, 15.2);
    return { group, wheels, bodyGroup, trailerPivot, trailerWheels, taillights, hoodMesh };
  }

  // === BESPOKE EXOTIC SUPERCAR, MUSCLE & LUXURY SUV MODELS (forward = +Z) ===
  if (
    kind === 'f1' ||
    kind === 'ford_gt' ||
    kind === 'ferrari_enzo' ||
    kind === 'lamborghini' ||
    kind === 'porsche_911' ||
    kind === 'mustang' ||
    kind === 'gwagon'
  ) {
    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);
    const paint = getCarPaintMat(colorHex, true);
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.34, metalness: 0.52 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1623, roughness: 0.06, metalness: 0.65, clearcoat: 1.0, transparent: true, opacity: 0.88 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x101317, roughness: 0.88 });
    const alloyMat = new THREE.MeshStandardMaterial({ color: kind === 'mustang' ? 0x334155 : 0xdbe2ea, roughness: 0.22, metalness: 0.92 });
    const hlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe0f2fe, emissiveIntensity: 2.0 });
    const tlBaseMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.25 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.96 });
    const taillights: THREE.Mesh[] = [];
    const wheels: THREE.Object3D[] = [];

    const addWheels = (wX: number, wZ: number, r: number, width: number, rearWide = 0) => {
      const fGeo = new THREE.CylinderGeometry(r, r, width, 16);
      fGeo.rotateZ(Math.PI / 2);
      const rGeo = new THREE.CylinderGeometry(r, r, width + rearWide, 16);
      rGeo.rotateZ(Math.PI / 2);
      const rimGeo = new THREE.CylinderGeometry(r * 0.62, r * 0.62, width + 0.03, 10);
      rimGeo.rotateZ(Math.PI / 2);
      const rRimGeo = new THREE.CylinderGeometry(r * 0.62, r * 0.62, width + rearWide + 0.03, 10);
      rRimGeo.rotateZ(Math.PI / 2);
      for (const [sx, sz, isRear] of [[-wX, wZ, false], [wX, wZ, false], [-wX, -wZ, true], [wX, -wZ, true]] as const) {
        const wg = new THREE.Group();
        wg.position.set(sx, r, sz);
        wg.add(new THREE.Mesh(isRear ? rGeo : fGeo, tireMat));
        wg.add(new THREE.Mesh(isRear ? rRimGeo : rimGeo, alloyMat));
        group.add(wg);
        wheels.push(wg);
      }
    };

    if (kind === 'f1') {
      // Lightweight open-wheel Formula 1 car: low sculpted floor, nosecone, front/rear wings, sidepods, halo, slick tires
      const floor = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 4.1), carbonMat);
      floor.position.set(0, 0.16, -0.2);
      bodyGroup.add(floor);
      const tub = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 2.55), paint);
      tub.position.set(0, 0.38, -0.25);
      tub.castShadow = true;
      bodyGroup.add(tub);
      // Tapered nosecone
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 1.85), paint);
      nose.position.set(0, 0.31, 1.72);
      nose.rotation.x = 0.09;
      bodyGroup.add(nose);
      // Front multi-element wing + endplates
      const frontWing = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.06, 0.44), carbonMat);
      frontWing.position.set(0, 0.16, 2.48);
      bodyGroup.add(frontWing);
      const fFlap = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.22), paint);
      fFlap.position.set(0, 0.22, 2.38);
      fFlap.rotation.x = 0.28;
      bodyGroup.add(fFlap);
      for (const side of [-1, 1]) {
        const fEnd = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.48), paint);
        fEnd.position.set(side * 1.02, 0.25, 2.46);
        bodyGroup.add(fEnd);
        // Sculpted sidepods + radiator intake
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 1.95), paint);
        pod.position.set(side * 0.64, 0.34, -0.45);
        bodyGroup.add(pod);
        const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.14), carbonMat);
        inlet.position.set(side * 0.64, 0.37, 0.54);
        bodyGroup.add(inlet);
        // Suspension wishbones linking tub to exposed slicks
        for (const wz of [1.62, -1.68]) {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.08), carbonMat);
          arm.position.set(side * 0.62, 0.34, wz);
          bodyGroup.add(arm);
        }
      }
      // Airbox roll hoop + engine cover shark fin
      const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.62), paint);
      airbox.position.set(0, 0.72, -0.42);
      bodyGroup.add(airbox);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 1.38), paint);
      fin.position.set(0, 0.7, -1.25);
      bodyGroup.add(fin);
      // Open cockpit + driver helmet + halo bar
      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.85), carbonMat);
      cockpit.position.set(0, 0.53, 0.18);
      bodyGroup.add(cockpit);
      const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.3 }));
      helmet.position.set(0, 0.67, 0.06);
      bodyGroup.add(helmet);
      const halo = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.08), carbonMat);
      halo.position.set(0, 0.72, 0.42);
      bodyGroup.add(halo);
      const haloStrut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.06), carbonMat);
      haloStrut.position.set(0, 0.62, 0.56);
      haloStrut.rotation.x = -0.5;
      bodyGroup.add(haloStrut);
      // High rear wing + endplates + rain light
      for (const side of [-0.46, 0.46]) {
        const endp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.5), paint);
        endp.position.set(side, 0.68, -2.28);
        bodyGroup.add(endp);
      }
      const rWingMain = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.44), carbonMat);
      rWingMain.position.set(0, 0.88, -2.32);
      rWingMain.rotation.x = 0.22;
      bodyGroup.add(rWingMain);
      const rainLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), tlBaseMat.clone());
      rainLight.position.set(0, 0.32, -2.36);
      bodyGroup.add(rainLight);
      taillights.push(rainLight);
      addWheels(0.98, 1.62, 0.35, 0.34, 0.12);
      addShadowBlob(group, shadowTex, 2.8, 5.9);
      return { group, wheels, bodyGroup, taillights };
    }

    if (kind === 'ford_gt') {
      // Low wide sculpted Ford GT supercar with twin racing stripes & flying buttresses
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.35 });
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.1, 4.62), carbonMat);
      splitter.position.set(0, 0.22, 0);
      bodyGroup.add(splitter);
      const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.4, 4.35), paint);
      lowerBody.position.set(0, 0.46, -0.04);
      lowerBody.castShadow = true;
      bodyGroup.add(lowerBody);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 1.38), paint);
      hood.position.set(0, 0.56, 1.48);
      hood.rotation.x = 0.16;
      bodyGroup.add(hood);
      // Iconic dual Ford GT stripes over nose, roof, and tail
      for (const sx of [-0.22, 0.22]) {
        const sHood = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 1.36), stripeMat);
        sHood.position.set(sx, 0.69, 1.48);
        sHood.rotation.x = 0.16;
        bodyGroup.add(sHood);
        const sRoof = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 1.3), stripeMat);
        sRoof.position.set(sx, 1.07, 0.06);
        bodyGroup.add(sRoof);
        const sTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 1.42), stripeMat);
        sTail.position.set(sx, 0.69, -1.42);
        bodyGroup.add(sTail);
      }
      // Teardrop canopy & flying buttresses
      const cabin = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.94, 1.65, 12), glassMat);
      cabin.rotation.x = Math.PI / 2;
      cabin.scale.set(1.0, 0.48, 1.0);
      cabin.position.set(0, 0.82, 0.22);
      bodyGroup.add(cabin);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 1.24), paint);
      roof.position.set(0, 1.02, 0.06);
      bodyGroup.add(roof);
      for (const side of [-1, 1]) {
        const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 1.32), paint);
        buttress.position.set(side * 0.72, 0.82, -1.06);
        buttress.rotation.x = -0.22;
        buttress.rotation.y = side * -0.14;
        bodyGroup.add(buttress);
        // Vertical LED headlights
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.34), hlMat);
        hl.position.set(side * 0.76, 0.64, 1.88);
        bodyGroup.add(hl);
        // Dual iconic round taillights
        const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), tlBaseMat.clone());
        tl.rotation.x = Math.PI / 2;
        tl.position.set(side * 0.72, 0.56, -2.23);
        bodyGroup.add(tl);
        taillights.push(tl);
      }
      // Rear active wing & center dual exhaust
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.06, 0.36), carbonMat);
      wing.position.set(0, 0.82, -2.14);
      bodyGroup.add(wing);
      const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.2, 0.26), carbonMat);
      diffuser.position.set(0, 0.3, -2.22);
      bodyGroup.add(diffuser);
      for (const ex of [-0.18, 0.18]) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10), chromeMat);
        pipe.rotation.x = Math.PI / 2;
        pipe.position.set(ex, 0.52, -2.24);
        bodyGroup.add(pipe);
      }
      addWheels(0.96, 1.44, 0.35, 0.3, 0.08);
      addShadowBlob(group, shadowTex, 2.9, 5.6);
      return { group, wheels, bodyGroup, taillights };
    }

    if (kind === 'ferrari_enzo') {
      // Sculpted F1-inspired Ferrari Enzo
      const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 4.55), carbonMat);
      splitter.position.set(0, 0.24, 0);
      bodyGroup.add(splitter);
      const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.44, 4.1), paint);
      lowerBody.position.set(0, 0.5, -0.15);
      lowerBody.castShadow = true;
      bodyGroup.add(lowerBody);
      // Iconic sharp F1 nose cone
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 1.05), paint);
      nose.position.set(0, 0.48, 2.02);
      nose.rotation.x = 0.18;
      bodyGroup.add(nose);
      for (const side of [-1, 1]) {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.85), paint);
        cheek.position.set(side * 0.75, 0.48, 1.88);
        cheek.rotation.x = 0.16;
        bodyGroup.add(cheek);
        // Deep side air intakes
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.32, 1.15), carbonMat);
        intake.position.set(side * 1.01, 0.56, -0.35);
        bodyGroup.add(intake);
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.24), hlMat);
        hl.position.set(side * 0.74, 0.65, 1.82);
        bodyGroup.add(hl);
      }
      // Teardrop canopy + visible red V12 engine bay glass deck
      const cabin = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 1.0, 1.75, 12), glassMat);
      cabin.rotation.x = Math.PI / 2;
      cabin.scale.set(1.0, 0.48, 1.0);
      cabin.position.set(0, 0.84, 0.28);
      bodyGroup.add(cabin);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 0.95), paint);
      roof.position.set(0, 1.1, 0.12);
      bodyGroup.add(roof);
      const engineGlass = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 1.3), glassMat);
      engineGlass.position.set(0, 0.79, -1.25);
      engineGlass.rotation.x = -0.1;
      bodyGroup.add(engineGlass);
      const v12Mat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0x450a0a, emissiveIntensity: 0.4, metalness: 0.5 });
      for (const sx of [-0.28, 0.28]) {
        const bank = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.95), v12Mat);
        bank.position.set(sx, 0.71, -1.25);
        bodyGroup.add(bank);
      }
      // Quad round Ferrari taillights & diffuser
      for (const sx of [-0.72, -0.44, 0.44, 0.72]) {
        const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), tlBaseMat.clone());
        tl.rotation.x = Math.PI / 2;
        tl.position.set(sx, 0.58, -2.24);
        bodyGroup.add(tl);
        taillights.push(tl);
      }
      const diff = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.18, 0.25), carbonMat);
      diff.position.set(0, 0.3, -2.22);
      bodyGroup.add(diff);
      const lipWing = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.07, 0.34), carbonMat);
      lipWing.position.set(0, 0.82, -2.14);
      bodyGroup.add(lipWing);
      addWheels(0.96, 1.42, 0.36, 0.3, 0.08);
      addShadowBlob(group, shadowTex, 2.9, 5.6);
      return { group, wheels, bodyGroup, taillights };
    }

    if (kind === 'lamborghini') {
      // Sharp stealth-wedge Lamborghini Aventador
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.12, 4.72), carbonMat);
      chassis.position.set(0, 0.23, 0);
      bodyGroup.add(chassis);
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.44, 4.55), paint);
      body.position.set(0, 0.48, -0.05);
      body.castShadow = true;
      bodyGroup.add(body);
      const hoodSlope = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.26, 1.45), paint);
      hoodSlope.position.set(0, 0.52, 1.62);
      hoodSlope.rotation.x = 0.24;
      bodyGroup.add(hoodSlope);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.4, 2.05), glassMat);
      cabin.position.set(0, 0.84, 0.1);
      cabin.rotation.x = -0.1;
      bodyGroup.add(cabin);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 1.25), paint);
      roof.position.set(0, 1.07, -0.05);
      bodyGroup.add(roof);
      // Angular side scoops & wide rear haunches
      for (const side of [-1, 1]) {
        const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 1.25), carbonMat);
        scoop.position.set(side * 1.03, 0.56, -0.55);
        bodyGroup.add(scoop);
        const yLight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.14), hlMat);
        yLight.position.set(side * 0.7, 0.58, 2.28);
        yLight.rotation.y = side * -0.18;
        bodyGroup.add(yLight);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.08), tlBaseMat.clone());
        tl.position.set(side * 0.68, 0.62, -2.35);
        bodyGroup.add(tl);
        taillights.push(tl);
      }
      // Carbon rear wing & struts
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.07, 0.36), carbonMat);
      wing.position.set(0, 1.04, -2.2);
      bodyGroup.add(wing);
      for (const sx of [-0.52, 0.52]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.2), carbonMat);
        strut.position.set(sx, 0.86, -2.18);
        bodyGroup.add(strut);
      }
      const exhaust = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.16), chromeMat);
      exhaust.position.set(0, 0.35, -2.36);
      bodyGroup.add(exhaust);
      addWheels(0.98, 1.44, 0.37, 0.3, 0.1);
      addShadowBlob(group, shadowTex, 3.0, 5.8);
      return { group, wheels, bodyGroup, taillights };
    }

    if (kind === 'porsche_911') {
      // Iconic Porsche 911 Carrera / GT3 silhouette
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.54, 4.46), paint);
      body.position.set(0, 0.54, 0);
      body.castShadow = true;
      bodyGroup.add(body);
      // Wide rear fenders
      for (const side of [-1, 1]) {
        const haunch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 1.65), paint);
        haunch.position.set(side * 0.94, 0.55, -1.15);
        bodyGroup.add(haunch);
        // Classic round frog-eye headlights tilted rearward
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 14), hlMat);
        hl.rotation.x = Math.PI / 2 - 0.38;
        hl.position.set(side * 0.72, 0.74, 2.02);
        bodyGroup.add(hl);
      }
      // Curved fastback roofline
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.84, 2.05, 14), glassMat);
      dome.rotation.x = Math.PI / 2;
      dome.scale.set(1.0, 0.58, 1.0);
      dome.position.set(0, 0.92, -0.18);
      bodyGroup.add(dome);
      const roofTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.14, 1.38), paint);
      roofTop.position.set(0, 1.24, -0.2);
      bodyGroup.add(roofTop);
      // Iconic full-width red rear lightbar
      const lightbar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.1, 0.08), tlBaseMat.clone());
      lightbar.position.set(0, 0.68, -2.24);
      bodyGroup.add(lightbar);
      taillights.push(lightbar);
      // Classic ducktail / GT rear wing
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.08, 0.32), carbonMat);
      wing.position.set(0, 0.98, -2.06);
      bodyGroup.add(wing);
      for (const sx of [-0.55, 0.55]) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.16), carbonMat);
        st.position.set(sx, 0.86, -2.02);
        bodyGroup.add(st);
      }
      const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.18, 0.24), carbonMat);
      lowerLip.position.set(0, 0.3, 2.16);
      bodyGroup.add(lowerLip);
      addWheels(0.92, 1.36, 0.35, 0.28, 0.06);
      addShadowBlob(group, shadowTex, 2.75, 5.4);
      return { group, wheels, bodyGroup, taillights };
    }

    if (kind === 'gwagon') {
      // Iconic boxy Mercedes-AMG G-Wagon
      const lower = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.82, 4.72), paint);
      lower.position.set(0, 0.86, 0);
      lower.castShadow = true;
      bodyGroup.add(lower);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.78, 3.2), paint);
      cabin.position.set(0, 1.62, -0.58);
      cabin.castShadow = true;
      bodyGroup.add(cabin);
      // Flat glass greenhouse band
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.58, 2.95), glassMat);
      winBand.position.set(0, 1.6, -0.58);
      bodyGroup.add(winBand);
      // Chrome grille + steel bullbar
      const grille = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.1), chromeMat);
      grille.position.set(0, 0.92, 2.35);
      bodyGroup.add(grille);
      const bullbar = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.36, 0.2), carbonMat);
      bullbar.position.set(0, 0.58, 2.42);
      bodyGroup.add(bullbar);
      // Signature round LED halo headlights + fender-top amber turn blinkers!
      const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.0 });
      for (const side of [-1, 1]) {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 14), hlMat);
        hl.rotation.x = Math.PI / 2;
        hl.position.set(side * 0.74, 0.92, 2.36);
        bodyGroup.add(hl);
        const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.18), amberMat);
        blinker.position.set(side * 0.84, 1.32, 2.02);
        bodyGroup.add(blinker);
        const flare = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 4.3), carbonMat);
        flare.position.set(side * 1.02, 0.58, 0);
        bodyGroup.add(flare);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), tlBaseMat.clone());
        tl.position.set(side * 0.76, 0.84, -2.38);
        bodyGroup.add(tl);
        taillights.push(tl);
      }
      // Roof rack rails
      for (const sx of [-0.78, 0.78]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.65), carbonMat);
        rail.position.set(sx, 2.05, -0.58);
        bodyGroup.add(rail);
      }
      // Iconic rear-door mounted spare wheel cover
      const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 18), carbonMat);
      spare.rotation.x = Math.PI / 2;
      spare.position.set(0, 1.08, -2.48);
      bodyGroup.add(spare);
      const spareFace = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 16), chromeMat);
      spareFace.rotation.x = Math.PI / 2;
      spareFace.position.set(0, 1.08, -2.49);
      bodyGroup.add(spareFace);
      addWheels(0.98, 1.48, 0.44, 0.32);
      addShadowBlob(group, shadowTex, 2.95, 5.7);
      return { group, wheels, bodyGroup, taillights };
    }

    // Ford Mustang GT Fastback (common muscular street traffic car!)
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.62, 4.74), paint);
    body.position.set(0, 0.56, 0);
    body.castShadow = true;
    bodyGroup.add(body);
    const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.12, 1.65), paint);
    hoodMesh.position.set(0, 0.89, 1.35);
    bodyGroup.add(hoodMesh);
    // Dual iconic Mustang racing stripes
    const stripeMat = new THREE.MeshStandardMaterial({ color: colorHex === 0xe2e8f0 ? 0x1e293b : 0xf8fafc, roughness: 0.3 });
    for (const sx of [-0.18, 0.18]) {
      const sHood = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 1.72), stripeMat);
      sHood.position.set(sx, 0.96, 1.35);
      const sRoof = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 1.32), stripeMat);
      sRoof.position.set(sx, 1.36, -0.15);
      const sDeck = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.82), stripeMat);
      sDeck.position.set(sx, 0.88, -1.94);
      bodyGroup.add(sHood, sRoof, sDeck);
    }
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.46, 2.02), glassMat);
    cabin.position.set(0, 1.06, -0.2);
    bodyGroup.add(cabin);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.1, 1.35), paint);
    roof.position.set(0, 1.31, -0.15);
    bodyGroup.add(roof);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.12), carbonMat);
    grille.position.set(0, 0.56, 2.36);
    bodyGroup.add(grille);
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 0.22), carbonMat);
    spoiler.position.set(0, 0.93, -2.24);
    bodyGroup.add(spoiler);
    // Iconic tri-bar vertical Mustang taillights & angled headlights
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.1), hlMat);
      hl.position.set(side * 0.74, 0.66, 2.36);
      bodyGroup.add(hl);
      for (const bar of [-0.14, 0, 0.14]) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.08), tlBaseMat.clone());
        tl.position.set(side * 0.68 + bar, 0.64, -2.38);
        bodyGroup.add(tl);
        taillights.push(tl);
      }
    }
    addWheels(0.94, 1.44, 0.36, 0.29, 0.04);
    addShadowBlob(group, shadowTex, 2.8, 5.7);
    return { group, wheels, bodyGroup, taillights, hoodMesh };
  }

  // Heavy Armored SWAT BearCat Truck & SWAT Tactical Step-Van
  if (kind === 'swat' || kind === 'swat_van') {
    const isVan = kind === 'swat_van';
    const armorMat = new THREE.MeshStandardMaterial({ color: isVan ? 0x1a2029 : 0x15191f, roughness: 0.42, metalness: 0.62 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x2d353e, roughness: 0.48, metalness: 0.78 });
    const glassSlit = new THREE.MeshPhysicalMaterial({ color: 0x0f1f30, roughness: 0.08, metalness: 0.5, clearcoat: 1.0 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.9 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.8 });

    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);

    const len = isVan ? 5.95 : 6.2;
    const wid = isVan ? 2.32 : 2.55;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(wid, 1.05, len), armorMat);
    hull.position.y = 0.95;
    hull.castShadow = true;
    bodyGroup.add(hull);
    const body = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.08, isVan ? 1.24 : 1.15, isVan ? 5.3 : 4.9), armorMat);
    body.position.set(0, isVan ? 2.02 : 1.98, isVan ? -0.25 : -0.45);
    body.castShadow = true;
    bodyGroup.add(body);
    const ws = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.3, isVan ? 0.58 : 0.46, 0.2), glassSlit);
    ws.position.set(0, 2.02, isVan ? 2.42 : 2.02);
    ws.rotation.x = -0.18;
    bodyGroup.add(ws);
    const bull = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.08, 0.65, 0.45), steelMat);
    bull.position.set(0, 0.88, len / 2 + 0.12);
    bodyGroup.add(bull);
    if (!isVan) {
      const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.32, 10), steelMat);
      hatch.position.set(0, 2.7, -0.2);
      bodyGroup.add(hatch);
    } else {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.4, 0.16, 3.6), steelMat);
      rack.position.set(0, 2.72, -0.4);
      bodyGroup.add(rack);
    }
    if (swatBadgeTex) {
      const bMat = new THREE.MeshStandardMaterial({ map: swatBadgeTex, roughness: 0.5 });
      const leftB = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), bMat);
      leftB.rotation.y = -Math.PI / 2;
      leftB.position.set(-wid / 2 - 0.01, 1.75, -0.4);
      const rightB = leftB.clone();
      rightB.rotation.y = Math.PI / 2;
      rightB.position.x = wid / 2 + 0.01;
      bodyGroup.add(leftB, rightB);
    }
    const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 0.3), new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 2.5 }));
    sirenRed.position.set(-0.45, isVan ? 2.76 : 2.66, isVan ? 1.75 : 1.35);
    const sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.22, 0.3), new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x3b82f6, emissiveIntensity: 2.5 }));
    sirenBlue.position.set(0.45, isVan ? 2.76 : 2.66, isVan ? 1.75 : 1.35);
    bodyGroup.add(sirenRed, sirenBlue);

    const taillights: THREE.Mesh[] = [];
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.2 });
    for (const sx of [-wid * 0.36, wid * 0.36]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.08), tlMat.clone());
      tl.position.set(sx, 0.92, -len / 2 - 0.03);
      bodyGroup.add(tl);
      taillights.push(tl);
    }

    const wR = isVan ? 0.46 : 0.54;
    const wGeo = new THREE.CylinderGeometry(wR, wR, 0.38, 12);
    wGeo.rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(wR * 0.52, wR * 0.52, 0.41, 8);
    rGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [[-wid / 2 + 0.02, 2.0], [wid / 2 - 0.02, 2.0], [-wid / 2 + 0.02, -1.9], [wid / 2 - 0.02, -1.9]]) {
      const wg = new THREE.Group();
      wg.position.set(wx, wR, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, rimMat));
      group.add(wg);
      wheels.push(wg);
    }
    addShadowBlob(group, shadowTex, wid * 1.36, len * 1.22);
    return { group, wheels, bodyGroup, taillights, sirenRed, sirenBlue };
  }

  // SFD Fire Engine (Seattle Fire Department red pumper truck, ladder rack, chrome bumper, deck water cannon, flashing lightbar)
  if (kind === 'firetruck') {
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.34, metalness: 0.25 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.15 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.88 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.65 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f1f30, roughness: 0.08, metalness: 0.45, clearcoat: 1.0 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.9 });
    const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 1.8 });

    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);

    const len = 8.6;
    const wid = 2.52;
    // Lower chassis frame
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.1, 0.72, len), darkMetal);
    chassis.position.y = 0.84;
    chassis.castShadow = true;
    bodyGroup.add(chassis);
    // Extended forward crew cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(wid, 1.85, 2.95), redMat);
    cab.position.set(0, 1.98, 2.65);
    cab.castShadow = true;
    bodyGroup.add(cab);
    // Rear equipment body
    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(wid, 1.72, 5.25), redMat);
    rearBody.position.set(0, 1.92, -1.55);
    rearBody.castShadow = true;
    bodyGroup.add(rearBody);
    // White reflective safety stripe along both sides
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.04, 0.26, len - 0.2), whiteMat);
    stripe.position.set(0, 1.62, -0.05);
    bodyGroup.add(stripe);
    // Aluminum side roll-up gear shutters
    for (const side of [-1, 1]) {
      for (const rz of [-0.2, -1.7, -3.2]) {
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.15, 1.2), chromeMat);
        door.position.set(side * (wid * 0.5 + 0.01), 1.9, rz);
        bodyGroup.add(door);
      }
    }
    // Wide windshield & side cab windows
    const ws = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.24, 0.78, 0.12), glassMat);
    ws.position.set(0, 2.32, 4.1);
    bodyGroup.add(ws);
    for (const side of [-1, 1]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 2.1), glassMat);
      sw.position.set(side * (wid * 0.5 + 0.01), 2.3, 2.75);
      bodyGroup.add(sw);
    }
    // Extended chrome front bumper + headlights + grille
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.14, 0.52, 0.45), chromeMat);
    bumper.position.set(0, 0.72, len * 0.5 + 0.14);
    bodyGroup.add(bumper);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.68, 0.1), chromeMat);
    grille.position.set(0, 1.38, 4.14);
    bodyGroup.add(grille);
    for (const sx of [-0.92, 0.92]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.08), headlightMat);
      hl.position.set(sx, 1.32, 4.14);
      bodyGroup.add(hl);
    }
    // Roof extension ladder rack + aluminum rails + water cannon turret
    for (const side of [-0.55, 0.55]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 4.6), chromeMat);
      rail.position.set(side, 2.94, -1.65);
      bodyGroup.add(rail);
    }
    for (let rz = -3.6; rz <= 0.3; rz += 0.65) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.08), chromeMat);
      rung.position.set(0, 2.94, rz);
      bodyGroup.add(rung);
    }
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.48, 8), chromeMat);
    cannon.position.set(0.65, 2.98, 0.8);
    bodyGroup.add(cannon);
    // Flashing red/white cab roof emergency lightbar
    const sirenRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.24, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 2.8 })
    );
    sirenRed.position.set(-0.55, 3.04, 3.4);
    const sirenBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.24, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xfef2f2, emissiveIntensity: 2.4 })
    );
    sirenBlue.position.set(0.55, 3.04, 3.4);
    bodyGroup.add(sirenRed, sirenBlue);

    const taillights: THREE.Mesh[] = [];
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.2 });
    for (const sx of [-wid * 0.38, wid * 0.38]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.08), tlMat.clone());
      tl.position.set(sx, 1.05, -len * 0.5 + 0.05);
      bodyGroup.add(tl);
      taillights.push(tl);
    }

    const wR = 0.52;
    const wGeo = new THREE.CylinderGeometry(wR, wR, 0.36, 12);
    wGeo.rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(wR * 0.55, wR * 0.55, 0.39, 8);
    rGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-wid * 0.5 + 0.04, 2.7], [wid * 0.5 - 0.04, 2.7],
      [-wid * 0.5 + 0.04, -1.65], [wid * 0.5 - 0.04, -1.65],
      [-wid * 0.5 + 0.04, -3.05], [wid * 0.5 - 0.04, -3.05],
    ]) {
      const wg = new THREE.Group();
      wg.position.set(wx, wR, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, chromeMat));
      group.add(wg);
      wheels.push(wg);
    }
    addShadowBlob(group, shadowTex, wid * 1.38, len * 1.18);
    return { group, wheels, bodyGroup, taillights, sirenRed, sirenBlue };
  }

  // Medic One Ambulance (white box emergency unit with red stripe, medical crosses, rear double doors, flashing lightbar)
  if (kind === 'ambulance') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.14 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38, metalness: 0.18 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.78 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f1f30, roughness: 0.08, metalness: 0.45, clearcoat: 1.0 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.9 });
    const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 1.7 });

    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);

    const len = 6.8;
    const wid = 2.34;
    // Lower chassis & forward van hood
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.1, 0.72, len - 0.1), chromeMat);
    chassis.position.y = 0.72;
    bodyGroup.add(chassis);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.28, 0.76, 1.35), whiteMat);
    hood.position.set(0, 1.16, 2.7);
    hood.castShadow = true;
    bodyGroup.add(hood);
    // Cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.22, 1.48, 1.65), whiteMat);
    cab.position.set(0, 1.62, 1.6);
    cab.castShadow = true;
    bodyGroup.add(cab);
    // Rear boxy patient care module
    const box = new THREE.Mesh(new THREE.BoxGeometry(wid, 1.98, 4.15), whiteMat);
    box.position.set(0, 1.88, -1.25);
    box.castShadow = true;
    bodyGroup.add(box);
    // Bold red safety stripe around the box + cab
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.04, 0.34, 4.18), redMat);
    stripe.position.set(0, 1.48, -1.25);
    bodyGroup.add(stripe);
    // Red Cross medical emblem on both sides and rear
    for (const side of [-1, 1]) {
      const cv = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.22), redMat);
      cv.position.set(side * (wid * 0.5 + 0.01), 2.15, -1.25);
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.68), redMat);
      ch.position.set(side * (wid * 0.5 + 0.01), 2.15, -1.25);
      bodyGroup.add(cv, ch);
    }
    const rcv = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.06), redMat);
    rcv.position.set(0, 2.28, -3.34);
    const rch = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.06), redMat);
    rch.position.set(0, 2.28, -3.34);
    bodyGroup.add(rcv, rch);
    // Windshield & rear door windows
    const ws = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.42, 0.66, 0.14), glassMat);
    ws.position.set(0, 1.9, 2.38);
    ws.rotation.x = -0.24;
    bodyGroup.add(ws);
    for (const rx of [-0.46, 0.46]) {
      const rw = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.06), glassMat);
      rw.position.set(rx, 2.02, -3.34);
      bodyGroup.add(rw);
    }
    // Front bumper & headlights
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.12, 0.34, 0.28), chromeMat);
    bumper.position.set(0, 0.66, 3.36);
    bodyGroup.add(bumper);
    for (const sx of [-0.76, 0.76]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), headlightMat);
      hl.position.set(sx, 1.12, 3.39);
      bodyGroup.add(hl);
    }
    // Flashing red/blue emergency roof lightbar on box front brow
    const sirenRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.24, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 2.8 })
    );
    sirenRed.position.set(-0.5, 2.98, 0.58);
    const sirenBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.24, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x3b82f6, emissiveIntensity: 2.8 })
    );
    sirenBlue.position.set(0.5, 2.98, 0.58);
    bodyGroup.add(sirenRed, sirenBlue);

    const taillights: THREE.Mesh[] = [];
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.2 });
    for (const sx of [-wid * 0.38, wid * 0.38]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.08), tlMat.clone());
      tl.position.set(sx, 1.02, -3.35);
      bodyGroup.add(tl);
      taillights.push(tl);
    }

    const wR = 0.44;
    const wGeo = new THREE.CylinderGeometry(wR, wR, 0.32, 12);
    wGeo.rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(wR * 0.54, wR * 0.54, 0.35, 8);
    rGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-wid * 0.5 + 0.06, 2.15], [wid * 0.5 - 0.06, 2.15],
      [-wid * 0.5 + 0.06, -2.05], [wid * 0.5 - 0.06, -2.05],
    ]) {
      const wg = new THREE.Group();
      wg.position.set(wx, wR, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, chromeMat));
      group.add(wg);
      wheels.push(wg);
    }
    addShadowBlob(group, shadowTex, wid * 1.35, len * 1.18);
    return { group, wheels, bodyGroup, taillights, sirenRed, sirenBlue };
  }

  // Street Motorcycle (sport-cruiser frame, glowing twin headlight, dual exhaust, alloy wheels, optional helmeted rider)
  if (kind === 'motorcycle') {
    const paintMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.24,
      metalness: 0.48,
    });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.72 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.2, metalness: 0.9 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.82 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f1215, roughness: 0.9 });
    const headlightMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 2.1 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0c1b29, roughness: 0.1, metalness: 0.5, transparent: true, opacity: 0.78 });

    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);

    // Engine block & main frame cradle
    const engine = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.72), darkMetal);
    engine.position.set(0, 0.54, 0.02);
    engine.castShadow = true;
    bodyGroup.add(engine);

    const frameBeam = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 1.32), darkMetal);
    frameBeam.position.set(0, 0.82, 0.05);
    frameBeam.rotation.x = 0.08;
    bodyGroup.add(frameBeam);

    // Sculpted fuel tank + front fairing
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.66), paintMat);
    tank.position.set(0, 0.96, 0.18);
    tank.rotation.x = -0.14;
    tank.castShadow = true;
    bodyGroup.add(tank);

    const frontFairing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.42), paintMat);
    frontFairing.position.set(0, 0.94, 0.66);
    frontFairing.rotation.x = 0.32;
    frontFairing.castShadow = true;
    bodyGroup.add(frontFairing);

    // Windscreen visor
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.24, 0.06), glassMat);
    screen.position.set(0, 1.2, 0.64);
    screen.rotation.x = -0.58;
    bodyGroup.add(screen);

    // Twin headlights
    for (const sx of [-0.12, 0.12]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.06), headlightMat);
      hl.position.set(sx, 0.94, 0.87);
      bodyGroup.add(hl);
    }

    // Telescopic front forks angled to front axle
    for (const sx of [-0.14, 0.14]) {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.72, 8), chromeMat);
      fork.position.set(sx, 0.64, 0.68);
      fork.rotation.x = -0.36;
      bodyGroup.add(fork);
    }

    // Handlebars & grips
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), darkMetal);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.08, 0.48);
    bodyGroup.add(bar);
    for (const sx of [-0.36, 0.36]) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.14, 8), seatMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(sx, 1.08, 0.46);
      bodyGroup.add(grip);
    }

    // Seat + rear tail fairing + taillight
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.64), seatMat);
    seat.position.set(0, 0.84, -0.32);
    bodyGroup.add(seat);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.46), paintMat);
    tail.position.set(0, 0.88, -0.78);
    tail.rotation.x = 0.24;
    bodyGroup.add(tail);

    const rearSwingarm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.66), darkMetal);
    rearSwingarm.position.set(0, 0.4, -0.48);
    bodyGroup.add(rearSwingarm);

    // Dual chrome exhaust pipes
    for (const sx of [-0.24, 0.24]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.84, 8), chromeMat);
      pipe.rotation.x = Math.PI / 2 - 0.18;
      pipe.position.set(sx, 0.44, -0.48);
      bodyGroup.add(pipe);
    }

    // Taillight
    const taillights: THREE.Mesh[] = [];
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.4 });
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.06), tlMat);
    tl.position.set(0, 0.9, -1.01);
    bodyGroup.add(tl);
    taillights.push(tl);

    // Thick front & rear wheels
    const wR = 0.35;
    const tireGeo = new THREE.CylinderGeometry(wR, wR, 0.18, 16);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(wR * 0.62, wR * 0.62, 0.2, 10);
    rimGeo.rotateZ(Math.PI / 2);
    for (const wz of [0.79, -0.77]) {
      const wg = new THREE.Group();
      wg.position.set(0, wR, wz);
      wg.add(new THREE.Mesh(tireGeo, tireMat));
      wg.add(new THREE.Mesh(rimGeo, chromeMat));
      group.add(wg);
      wheels.push(wg);
    }

    // Helmeted rider group (toggled on for NPC traffic & player riding)
    const riderGroup = new THREE.Group();
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.22, metalness: 0.35 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.08, metalness: 0.85 });

    const rTorso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.24), jacketMat);
    rTorso.position.set(0, 1.18, -0.18);
    rTorso.rotation.x = 0.42;
    rTorso.castShadow = true;
    riderGroup.add(rTorso);

    const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), helmetMat);
    rHead.position.set(0, 1.54, 0.02);
    riderGroup.add(rHead);

    const rVisor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.09), visorMat);
    rVisor.position.set(0, 1.54, 0.14);
    riderGroup.add(rVisor);

    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.11), jacketMat);
      arm.position.set(side * 0.24, 1.18, 0.2);
      arm.rotation.x = -1.05;
      arm.rotation.z = side * 0.22;
      riderGroup.add(arm);

      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), pantsMat);
      thigh.position.set(side * 0.2, 0.84, -0.1);
      thigh.rotation.x = -0.95;
      riderGroup.add(thigh);

      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.12), pantsMat);
      shin.position.set(side * 0.21, 0.54, 0.02);
      shin.rotation.x = 0.28;
      riderGroup.add(shin);
    }
    riderGroup.visible = false;
    bodyGroup.add(riderGroup);

    addShadowBlob(group, shadowTex, 1.15, 2.55);
    return { group, wheels, bodyGroup, taillights, riderGroup };
  }

  // City Bicycle (tubular diamond frame, thin spoked wheels, rotating pedal crank, saddle, front lamp, optional rider)
  if (kind === 'bicycle') {
    const paintMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.55 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.88 });
    const blackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.92 });
    const lampMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 1.5 });
    const reflectorMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.2 });

    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);

    const tube = (len: number, r: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, mat: THREE.Material = paintMat) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      bodyGroup.add(m);
      return m;
    };

    // Diamond frame tubes (front wheel at z = +0.58, rear at z = -0.58, bottom bracket at z = -0.06, y = 0.32)
    tube(0.58, 0.024, 0, 0.8, 0.14, Math.PI / 2); // top tube
    tube(0.68, 0.026, 0, 0.56, 0.18, -0.78); // down tube
    tube(0.58, 0.024, 0, 0.6, -0.14, -0.25); // seat tube
    tube(0.24, 0.028, 0, 0.78, 0.43, -0.28); // head tube
    // Rear stays & fork blades
    for (const sx of [-0.07, 0.07]) {
      tube(0.54, 0.014, sx, 0.34, -0.32, Math.PI / 2 - 0.06); // chainstay
      tube(0.58, 0.014, sx, 0.57, -0.38, 0.74); // seatstay
      tube(0.46, 0.018, sx, 0.54, 0.52, -0.28, 0, 0, chromeMat); // front fork blade
    }

    // Seatpost & padded saddle
    tube(0.22, 0.017, 0, 0.94, -0.23, -0.22, 0, 0, chromeMat);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.28), blackMat);
    saddle.position.set(0, 1.05, -0.26);
    bodyGroup.add(saddle);

    // Stem, flat handlebar, rubber grips & front LED lamp
    tube(0.2, 0.018, 0, 0.96, 0.4, -0.24, 0, 0, chromeMat);
    tube(0.62, 0.017, 0, 1.04, 0.39, 0, 0, Math.PI / 2, chromeMat);
    for (const sx of [-0.28, 0.28]) {
      tube(0.12, 0.024, sx, 1.04, 0.39, 0, 0, Math.PI / 2, blackMat);
    }
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 8), lampMat);
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(0, 0.98, 0.48);
    bodyGroup.add(lamp);

    // Rear luggage rack + reflector
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.38), blackMat);
    rack.position.set(0, 0.78, -0.58);
    bodyGroup.add(rack);
    const taillights: THREE.Mesh[] = [];
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.04), reflectorMat);
    tl.position.set(0, 0.78, -0.78);
    bodyGroup.add(tl);
    taillights.push(tl);

    // Rotating bottom-bracket pedal crank
    const pedalCrank = new THREE.Group();
    pedalCrank.position.set(0, 0.33, -0.06);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 12), chromeMat);
    ring.rotation.z = Math.PI / 2;
    ring.position.x = 0.075;
    pedalCrank.add(ring);
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.025), chromeMat);
      arm.position.set(side * 0.095, side * 0.075, 0);
      pedalCrank.add(arm);
      const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.07), blackMat);
      pedal.position.set(side * 0.14, side * 0.15, 0);
      pedalCrank.add(pedal);
    }
    bodyGroup.add(pedalCrank);

    // Thin road bicycle tires with torus profile & chrome hub spokes
    const wR = 0.36;
    const tireGeo = new THREE.TorusGeometry(wR - 0.032, 0.034, 8, 22);
    tireGeo.rotateY(Math.PI / 2);
    const rimGeo = new THREE.TorusGeometry(wR - 0.056, 0.014, 6, 20);
    rimGeo.rotateY(Math.PI / 2);
    const spokeGeo = new THREE.CylinderGeometry(0.006, 0.006, (wR - 0.06) * 2, 4);
    for (const wz of [0.58, -0.58]) {
      const wg = new THREE.Group();
      wg.position.set(0, wR, wz);
      wg.add(new THREE.Mesh(tireGeo, tireMat));
      wg.add(new THREE.Mesh(rimGeo, chromeMat));
      for (let si = 0; si < 4; si++) {
        const sp = new THREE.Mesh(spokeGeo, chromeMat);
        sp.rotation.x = (si * Math.PI) / 4;
        wg.add(sp);
      }
      group.add(wg);
      wheels.push(wg);
    }

    // Rider shown when actively pedaled (matches player teal jacket!)
    const riderGroup = new THREE.Group();
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1f6b5c, roughness: 0.68 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb18d, roughness: 0.75 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.88 });

    const rTorso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.22), jacketMat);
    rTorso.position.set(0, 1.32, -0.14);
    rTorso.rotation.x = 0.34;
    rTorso.castShadow = true;
    riderGroup.add(rTorso);

    const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 10), skinMat);
    rHead.position.set(0, 1.66, 0.02);
    riderGroup.add(rHead);
    const rHair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    rHair.position.set(0, 1.68, 0.0);
    riderGroup.add(rHair);

    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.1), jacketMat);
      arm.position.set(side * 0.22, 1.24, 0.19);
      arm.rotation.x = -0.92;
      arm.rotation.z = side * 0.18;
      riderGroup.add(arm);

      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.42, 0.13), pantsMat);
      thigh.position.set(side * 0.14, 0.9, -0.14);
      thigh.rotation.x = -0.65;
      riderGroup.add(thigh);

      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.11), pantsMat);
      shin.position.set(side * 0.14, 0.56, -0.04);
      shin.rotation.x = 0.22;
      riderGroup.add(shin);
    }
    riderGroup.visible = false;
    bodyGroup.add(riderGroup);

    addShadowBlob(group, shadowTex, 0.85, 2.0);
    return { group, wheels, bodyGroup, taillights, riderGroup, pedalCrank };
  }

  // M1151 HMMWV Military Humvee (olive-drab tactical armor, split windshield, brush guard, roof .50 cal M2 turret)
  if (kind === 'humvee') {
    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);
    const oliveMat = new THREE.MeshStandardMaterial({ color: colorHex || 0x4b553b, roughness: 0.78, metalness: 0.18 });
    const armorDark = new THREE.MeshStandardMaterial({ color: 0x2a2f26, roughness: 0.72, metalness: 0.42 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b4248, roughness: 0.48, metalness: 0.72 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x10202e, roughness: 0.12, metalness: 0.55, clearcoat: 0.8 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x121416, roughness: 0.94 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x3c4333, roughness: 0.6, metalness: 0.4 });
    const hlMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 1.8 });
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.25 });

    // Wide flat chassis tub & armored lower fenders
    const tub = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.68, 4.82), oliveMat);
    tub.position.y = 0.88;
    tub.castShadow = true;
    tub.receiveShadow = true;
    bodyGroup.add(tub);

    // Classic flat angled Humvee hood
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.34, 1.56), oliveMat);
    hood.position.set(0, 1.28, 1.52);
    hood.rotation.x = 0.08;
    hood.castShadow = true;
    bodyGroup.add(hood);

    // Heavy front brush guard + tow shackles + recessed grille
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.46, 0.12), armorDark);
    grille.position.set(0, 1.0, 2.42);
    bodyGroup.add(grille);
    for (let s = -3; s <= 3; s++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.16), new THREE.MeshStandardMaterial({ color: 0x0b0e0b }));
      slot.position.set(s * 0.18, 1.0, 2.42);
      bodyGroup.add(slot);
    }
    const guardBar = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.16, 0.24), armorDark);
    guardBar.position.set(0, 0.86, 2.54);
    bodyGroup.add(guardBar);
    for (const gx of [-0.62, 0.62]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.1), armorDark);
      post.position.set(gx, 1.08, 2.56);
      bodyGroup.add(post);
    }

    // Armored cabin box + slantback tactical rear hatch
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.72, 2.55), oliveMat);
    cabin.position.set(0, 1.54, -0.25);
    cabin.castShadow = true;
    bodyGroup.add(cabin);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.12, 2.5), oliveMat);
    roof.position.set(0, 1.92, -0.25);
    roof.castShadow = true;
    bodyGroup.add(roof);
    const slantRear = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.12, 1.15), oliveMat);
    slantRear.position.set(0, 1.58, -1.86);
    slantRear.rotation.x = 0.56;
    bodyGroup.add(slantRear);

    // Split two-pane armored windshield (signature Humvee look!)
    for (const wx of [-0.46, 0.46]) {
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.48, 0.08), glassMat);
      pane.position.set(wx, 1.56, 1.04);
      pane.rotation.x = -0.18;
      bodyGroup.add(pane);
    }
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.55, 0.12), oliveMat);
    pillar.position.set(0, 1.56, 1.05);
    pillar.rotation.x = -0.18;
    bodyGroup.add(pillar);

    // Side armored windows
    for (const sx of [-1.05, 1.05]) {
      for (const wz of [0.32, -0.62]) {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.68), glassMat);
        sw.position.set(sx, 1.58, wz);
        bodyGroup.add(sw);
      }
    }

    // Roof gunner turret cupola + shield + .50 cal M2 Browning heavy MG
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.16, 12), armorDark);
    ring.position.set(0, 2.02, -0.18);
    bodyGroup.add(ring);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.38, 0.08), oliveMat);
    shield.position.set(0, 2.22, 0.24);
    bodyGroup.add(shield);
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.62), steelMat);
    receiver.position.set(0, 2.24, 0.28);
    bodyGroup.add(receiver);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.15, 8), steelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 2.26, 1.05);
    bodyGroup.add(barrel);

    // Rear spare tire & radio whip antenna
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 12), tireMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0.35, 1.12, -2.52);
    bodyGroup.add(spare);
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 1.65, 6), armorDark);
    whip.position.set(-0.92, 2.25, -2.18);
    bodyGroup.add(whip);

    // Round recessed headlights + taillights
    const taillights: THREE.Mesh[] = [];
    for (const sx of [-0.66, 0.66]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), hlMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(sx, 1.02, 2.43);
      bodyGroup.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), tlMat.clone());
      tl.position.set(sx * 1.18, 1.0, -2.42);
      bodyGroup.add(tl);
      taillights.push(tl);
    }

    // 4 heavy off-road tires & deep military rims
    const wR = 0.52;
    const wGeo = new THREE.CylinderGeometry(wR, wR, 0.42, 14);
    wGeo.rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(wR * 0.5, wR * 0.5, 0.44, 8);
    rGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [[-1.08, 1.68], [1.08, 1.68], [-1.08, -1.62], [1.08, -1.62]]) {
      const wg = new THREE.Group();
      wg.position.set(wx, wR, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, rimMat));
      group.add(wg);
      wheels.push(wg);
    }
    addShadowBlob(group, shadowTex, 3.05, 5.75);
    return { group, wheels, bodyGroup, taillights };
  }

  // Seattle Metro City Transit Bus (two-tone coach body, amber LED sign, panoramic windows, folding doors, roof AC pods)
  if (kind === 'bus') {
    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);
    const bodyWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.34, metalness: 0.18 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: colorHex || 0x0284c7, roughness: 0.36, metalness: 0.22 });
    const lowerSkirt = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.25 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f2233, roughness: 0.08, metalness: 0.62, clearcoat: 1.0 });
    const bumperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68, metalness: 0.35 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.9 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 });
    const ledSignMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.9 });
    const hlMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde68a, emissiveIntensity: 1.8 });
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.3 });

    const len = 10.6;
    const wid = 2.58;

    // Lower body skirt + main coach shell + accent stripe
    const lower = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.72, len), lowerSkirt);
    lower.position.y = 0.76;
    lower.castShadow = true;
    lower.receiveShadow = true;
    bodyGroup.add(lower);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(wid, 1.92, len), bodyWhite);
    upper.position.y = 2.04;
    upper.castShadow = true;
    upper.receiveShadow = true;
    bodyGroup.add(upper);

    // Signature transit color beltline band
    const band = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.03, 0.34, len + 0.02), stripeMat);
    band.position.y = 1.28;
    bodyGroup.add(band);

    // Roofline cap + twin white HVAC air-conditioning units
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.14, 0.16, len - 0.18), bodyWhite);
    roofCap.position.y = 3.04;
    bodyGroup.add(roofCap);
    for (const az of [1.9, -1.8]) {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.28, 2.3), new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.48 }));
      ac.position.set(0, 3.22, az);
      ac.castShadow = true;
      bodyGroup.add(ac);
    }

    // Wide panoramic front windshield & amber LED destination header
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.22, 1.15, 0.12), glassMat);
    windshield.position.set(0, 1.98, len / 2 + 0.02);
    bodyGroup.add(windshield);
    const ledSign = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 0.08), ledSignMat);
    ledSign.position.set(0, 2.74, len / 2 + 0.03);
    bodyGroup.add(ledSign);

    // Side panoramic passenger window strip along both sides
    for (const sx of [-wid / 2 - 0.015, wid / 2 + 0.015]) {
      for (let i = 0; i < 6; i++) {
        const winZ = 3.7 - i * 1.5;
        const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.96, 1.28), glassMat);
        wPane.position.set(sx, 2.1, winZ);
        bodyGroup.add(wPane);
      }
    }
    // Curb-side folding front/mid passenger glass doors (right flank)
    for (const dz of [4.15, -0.35]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.96, 0.92), glassMat);
      door.position.set(wid / 2 + 0.02, 1.55, dz);
      bodyGroup.add(door);
    }

    // Heavy front & rear rubber bumpers + swing-out side mirrors
    const fBumper = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.08, 0.36, 0.3), bumperMat);
    fBumper.position.set(0, 0.56, len / 2 + 0.1);
    bodyGroup.add(fBumper);
    const rBumper = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.08, 0.36, 0.28), bumperMat);
    rBumper.position.set(0, 0.56, -len / 2 - 0.08);
    bodyGroup.add(rBumper);
    for (const sx of [-1, 1]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.16), bumperMat);
      mirror.position.set(sx * (wid / 2 + 0.2), 2.18, len / 2 - 0.25);
      bodyGroup.add(mirror);
    }

    // Headlights & taillights
    const taillights: THREE.Mesh[] = [];
    for (const sx of [-0.92, 0.92]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.08), hlMat);
      hl.position.set(sx, 0.92, len / 2 + 0.04);
      bodyGroup.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.08), tlMat.clone());
      tl.position.set(sx, 1.05, -len / 2 - 0.03);
      bodyGroup.add(tl);
      taillights.push(tl);
    }

    // 6 heavy coach wheels (front steer axle + tandem rear axles)
    const wR = 0.52;
    const wGeo = new THREE.CylinderGeometry(wR, wR, 0.36, 14);
    wGeo.rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(wR * 0.56, wR * 0.56, 0.39, 10);
    rGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-wid / 2 + 0.04, 3.25],
      [wid / 2 - 0.04, 3.25],
      [-wid / 2 + 0.04, -2.15],
      [wid / 2 - 0.04, -2.15],
      [-wid / 2 + 0.04, -3.45],
      [wid / 2 - 0.04, -3.45],
    ]) {
      const wg = new THREE.Group();
      wg.position.set(wx, wR, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, rimMat));
      group.add(wg);
      wheels.push(wg);
    }
    addShadowBlob(group, shadowTex, wid * 1.25, len * 1.12);
    return { group, wheels, bodyGroup, taillights };
  }

  // === BESPOKE ARMORED PRESIDENTIAL LIMOUSINE ("The Beast", facing +Z) ===
  if (kind === 'limousine') {
    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);
    const len = 7.6;
    const wid = 2.22;
    const obsidianMat = getCarPaintMat(0x0c0e14, true);
    const chromeMat = SHARED_CAR_CHROME;
    const glassMat = SHARED_CAR_GLASS;
    const trimMat = SHARED_CAR_TRIM;
    const tireMat = SHARED_CAR_TIRE;
    const rimMat = SHARED_CAR_RIM;
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.85, roughness: 0.25 });

    // Armored lower chassis & rocker skirt
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(wid, 0.56, len), obsidianMat);
    chassis.position.set(0, 0.64, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    bodyGroup.add(chassis);

    // Chrome side accent strips & lower rocker trim
    for (const sx of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, len - 0.5), chromeMat);
      strip.position.set(sx * (wid / 2 + 0.015), 0.72, 0);
      bodyGroup.add(strip);
      const handleStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 3.8), chromeMat);
      handleStrip.position.set(sx * (wid / 2 + 0.015), 0.94, -0.2);
      bodyGroup.add(handleStrip);
      // Presidential Seal gold medallion on rear passenger door
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16), goldMat);
      seal.rotation.z = Math.PI / 2;
      seal.position.set(sx * (wid / 2 + 0.025), 0.76, -1.15);
      bodyGroup.add(seal);
    }

    // Long sculpted stretch hood (+Z front) & armored trunk (-Z rear)
    const hood = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.08, 0.28, 2.05), obsidianMat);
    hood.position.set(0, 1.0, 2.65);
    hood.castShadow = true;
    bodyGroup.add(hood);

    const trunk = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.08, 0.3, 1.35), obsidianMat);
    trunk.position.set(0, 1.0, -3.05);
    trunk.castShadow = true;
    bodyGroup.add(trunk);

    // Extended limousine greenhouse cabin (driver + long VIP rear compartment)
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.14, 0.58, 4.45), obsidianMat);
    cabin.position.set(0, 1.24, -0.35);
    cabin.castShadow = true;
    bodyGroup.add(cabin);

    // Crowned glossy roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.24, 0.11, 4.25), obsidianMat);
    roof.position.set(0, 1.56, -0.35);
    bodyGroup.add(roof);

    // Deep tinted ballistic side glass + pillars
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.1, 0.4, 3.92), glassMat);
    sideGlass.position.set(0, 1.26, -0.35);
    bodyGroup.add(sideGlass);
    for (const pz of [0.65, -0.55, -1.72]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.08, 0.45, 0.16), trimMat);
      pillar.position.set(0, 1.26, pz);
      bodyGroup.add(pillar);
    }

    // Sloped windshield (+Z) & rear glass (-Z)
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.22, 0.56, 0.08), glassMat);
    windshield.position.set(0, 1.24, 1.88);
    windshield.rotation.x = -0.52;
    bodyGroup.add(windshield);
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(wid - 0.24, 0.48, 0.08), glassMat);
    rearGlass.position.set(0, 1.25, -2.56);
    rearGlass.rotation.x = 0.44;
    bodyGroup.add(rearGlass);

    // Signature Cadillac chrome grille & front bumper
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.04, 0.24, 0.26), obsidianMat);
    frontBumper.position.set(0, 0.46, 3.74);
    bodyGroup.add(frontBumper);
    const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.42, 0.1), chromeMat);
    grilleFrame.position.set(0, 0.78, 3.78);
    bodyGroup.add(grilleFrame);
    const grilleDark = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.32, 0.11), trimMat);
    grilleDark.position.set(0, 0.78, 3.79);
    bodyGroup.add(grilleDark);
    for (let gy = -0.09; gy <= 0.1; gy += 0.09) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.13), chromeMat);
      bar.position.set(0, 0.78 + gy, 3.8);
      bodyGroup.add(bar);
    }

    // Vertical stacked LED headlights & subtle amber corner markers
    const hlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef6ff, emissiveIntensity: 2.2 });
    for (const sx of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.1), hlMat);
      hl.position.set(sx * 0.86, 0.78, 3.79);
      bodyGroup.add(hl);
    }

    // Dual front-fender Presidential miniature flags (U.S. Flag right, Presidential Flag left)
    const usFlagTex = new THREE.CanvasTexture((() => {
      const cv = document.createElement('canvas');
      cv.width = 64;
      cv.height = 40;
      const c = cv.getContext('2d')!;
      for (let i = 0; i < 13; i++) {
        c.fillStyle = i % 2 === 0 ? '#b91c1c' : '#f8fafc';
        c.fillRect(0, (i * 40) / 13, 64, 40 / 13 + 0.5);
      }
      c.fillStyle = '#1d4ed8';
      c.fillRect(0, 0, 26, 22);
      c.fillStyle = '#ffffff';
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 5; col++) {
          c.fillRect(3 + col * 4.8, 3 + r * 4.8, 1.5, 1.5);
        }
      }
      return cv;
    })());
    const presFlagMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, side: THREE.DoubleSide, roughness: 0.55 });
    const usFlagMat = new THREE.MeshStandardMaterial({ map: usFlagTex, side: THREE.DoubleSide, roughness: 0.55 });
    for (const sx of [-1, 1]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.58, 6), chromeMat);
      pole.position.set(sx * 0.94, 1.38, 3.12);
      bodyGroup.add(pole);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), goldMat);
      finial.position.set(sx * 0.94, 1.68, 3.12);
      bodyGroup.add(finial);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), sx === 1 ? usFlagMat : presFlagMat);
      flag.position.set(sx * 0.94, 1.52, 2.94);
      flag.rotation.y = Math.PI / 2;
      bodyGroup.add(flag);
    }

    // Rear bumper, chrome trunk bar & taillights (-Z)
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(wid + 0.04, 0.24, 0.24), obsidianMat);
    rearBumper.position.set(0, 0.46, -3.74);
    bodyGroup.add(rearBumper);
    const trunkBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.06), chromeMat);
    trunkBar.position.set(0, 0.92, -3.74);
    bodyGroup.add(trunkBar);
    const tlMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.95 });
    const taillights: THREE.Mesh[] = [];
    for (const sx of [-1, 1]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.08), tlMat.clone());
      tl.position.set(sx * 0.88, 0.84, -3.77);
      bodyGroup.add(tl);
      taillights.push(tl);
    }

    // Small concealed strobe bar on grille top edge for Secret Service authenticity
    const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.05), trimMat);
    grilleBar.position.set(0, 1.01, 3.74);
    bodyGroup.add(grilleBar);

    // 4 heavy armored wheels
    const wR = 0.44;
    const wGeo = new THREE.CylinderGeometry(wR, wR, 0.34, 16);
    wGeo.rotateZ(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(wR * 0.62, wR * 0.62, 0.36, 12);
    rGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [
      [-wid / 2 + 0.04, 2.38],
      [wid / 2 - 0.04, 2.38],
      [-wid / 2 + 0.04, -2.18],
      [wid / 2 - 0.04, -2.18],
    ]) {
      const wg = new THREE.Group();
      wg.position.set(wx, wR, wz);
      wg.add(new THREE.Mesh(wGeo, tireMat));
      wg.add(new THREE.Mesh(rGeo, rimMat));
      group.add(wg);
      wheels.push(wg);
    }
    addShadowBlob(group, shadowTex, wid * 1.32, len * 1.16);
    return { group, wheels, bodyGroup, taillights };
  }

  // Realistic Composite Ground Vehicles (Crown Vic / Taxi / Police, Taurus, Yaris, F-150, Explorer / Police, Transit Van, Emerald GT)
  const isCrown = kind === 'crown_vic' || kind === 'crown_taxi' || kind === 'crown_police';
  const isCaprice = kind === 'caprice';
  const isPoliceCar = kind === 'police' || kind === 'crown_police' || kind === 'explorer_police';
  const isTaxiCar = kind === 'taxi' || kind === 'crown_taxi';
  const isExplorer = kind === 'explorer' || kind === 'explorer_police';
  const isF150 = kind === 'f150';
  const isYaris = kind === 'yaris';
  const isTaurus = kind === 'taurus';
  const isVan = kind === 'van';
  const isTall = kind === 'suv' || isExplorer || isF150 || isVan;

  const paintMat = getCarPaintMat(isPoliceCar ? 0x10161e : isTaxiCar ? 0xeab308 : colorHex, kind === 'sports');
  const whitePaint = SHARED_CAR_WHITE;
  const glassMat = SHARED_CAR_GLASS;
  const chromeMat = SHARED_CAR_CHROME;
  const trimMat = SHARED_CAR_TRIM;
  const tireMat = SHARED_CAR_TIRE;
  const rimMat = SHARED_CAR_RIM;

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const bodyW = isYaris ? 1.76 : isF150 ? 2.18 : isVan ? 2.2 : isExplorer || kind === 'suv' ? 2.1 : isCrown ? 2.02 : isCaprice ? 2.0 : 1.98;
  const bodyL = isF150 ? 5.8 : isVan ? 5.45 : isCaprice ? 5.42 : isCrown ? 5.15 : isExplorer ? 5.02 : isTaurus ? 4.92 : isYaris ? 3.88 : kind === 'suv' ? 4.85 : 4.58;
  const bodyH = kind === 'sports' ? 0.56 : isF150 ? 0.86 : isVan ? 0.88 : isExplorer || kind === 'suv' ? 0.82 : isYaris ? 0.66 : isCaprice ? 0.65 : 0.68;
  const rideY = isF150 ? 0.56 : isTall ? 0.48 : 0.42;

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyL), paintMat);
  chassis.position.y = rideY + bodyH / 2;
  chassis.castShadow = true;
  bodyGroup.add(chassis);

  // Articulated hood plate that visibly buckles when damaged!
  const hoodLen = isF150 ? 1.65 : isVan ? 0.95 : isYaris ? 0.9 : isCaprice ? 1.66 : isCrown ? 1.55 : 1.38;
  const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.08, 0.08, hoodLen), paintMat);
  hoodMesh.position.set(0, rideY + bodyH + 0.02, bodyL / 2 - hoodLen / 2 - 0.08);
  bodyGroup.add(hoodMesh);

  // Cabin shape tailored per real car model
  const cabH = kind === 'sports' ? 0.46 : isVan ? 1.08 : isExplorer || isF150 || kind === 'suv' ? 0.78 : isYaris ? 0.64 : isCaprice ? 0.54 : 0.56;
  const cabL = isVan ? 4.45 : isExplorer ? 3.38 : kind === 'suv' ? 3.2 : isF150 ? 2.25 : isYaris ? 2.55 : isCaprice ? 2.52 : isCrown ? 2.48 : isTaurus ? 2.55 : kind === 'sports' ? 2.1 : 2.35;
  const cabZ = isVan ? -0.35 : isExplorer ? -0.38 : isF150 ? 0.35 : isYaris ? -0.38 : isCaprice ? -0.22 : isCrown ? -0.18 : isTaurus ? -0.22 : -0.15;

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.16, cabH, cabL), isPoliceCar ? whitePaint : paintMat);
  cabin.position.set(0, rideY + bodyH + cabH / 2 - 0.04, cabZ);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  // Panoramic cabin windows + realistic sloped windshield & rear glass panels (removes boxy vertical step!)
  const glass = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.1, cabH * 0.72, isVan ? 1.45 : cabL - 0.16), glassMat);
  glass.position.set(0, rideY + bodyH + cabH * 0.52, isVan ? 1.15 : cabZ);
  bodyGroup.add(glass);

  const fWindshield = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.22, cabH * 0.92, 0.08), glassMat);
  fWindshield.position.set(0, rideY + bodyH + cabH * 0.42, cabZ + cabL / 2 + (isVan ? 0.16 : 0.2));
  fWindshield.rotation.x = isVan ? -0.35 : -0.62;
  bodyGroup.add(fWindshield);

  if (!isVan && !isF150) {
    const rWindow = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.24, cabH * 0.86, 0.08), glassMat);
    rWindow.position.set(0, rideY + bodyH + cabH * 0.42, cabZ - cabL / 2 - 0.18);
    rWindow.rotation.x = 0.56;
    bodyGroup.add(rWindow);
  }

  // Model-specific realistic exterior details
  if (isF150) {
    // Open pickup cargo bed with dark liner, side rails & tailgate
    const bed = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.24, 0.22, 2.22), trimMat);
    bed.position.set(0, rideY + bodyH + 0.03, -1.68);
    bodyGroup.add(bed);
    for (const sx of [-bodyW * 0.42, bodyW * 0.42]) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 2.2), chromeMat);
      step.position.set(sx * 1.18, rideY - 0.04, 0.35);
      bodyGroup.add(step);
    }
    const grille = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.76, 0.52, 0.12), chromeMat);
    grille.position.set(0, rideY + bodyH * 0.58, bodyL / 2 + 0.03);
    bodyGroup.add(grille);
  } else if (isExplorer) {
    // Roof rails & rear liftgate spoiler
    for (const rx of [-bodyW * 0.36, bodyW * 0.36]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.85), trimMat);
      rail.position.set(rx, rideY + bodyH + cabH + 0.04, cabZ);
      bodyGroup.add(rail);
    }
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.22, 0.1, 0.34), paintMat);
    spoiler.position.set(0, rideY + bodyH + cabH + 0.02, cabZ - cabL / 2 - 0.06);
    bodyGroup.add(spoiler);
  } else if (isVan) {
    // Roof ladder rack & sliding door track
    for (const rz of [-1.8, -0.5, 0.8]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.2, 0.08, 0.1), chromeMat);
      bar.position.set(0, rideY + bodyH + cabH + 0.04, rz);
      bodyGroup.add(bar);
    }
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.9), trimMat);
    track.position.set(bodyW / 2 + 0.01, rideY + bodyH * 0.7, -0.4);
    bodyGroup.add(track);
  } else if (isCrown) {
    // Classic Crown Victoria chrome horizontal grille & side trim molding
    const grille = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.56, 0.28, 0.1), chromeMat);
    grille.position.set(0, rideY + bodyH * 0.56, bodyL / 2 + 0.02);
    bodyGroup.add(grille);
    const molding = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, 0.07, bodyL * 0.86), trimMat);
    molding.position.set(0, rideY + bodyH * 0.45, 0);
    bodyGroup.add(molding);
  } else if (isCaprice) {
    // Iconic 1991–1996 Chevrolet Caprice: rounded hood edge, split chrome grille + gold bowtie,
    // full chrome beltline molding, flush rear wheel-arch fender skirts & full-width red taillight bar
    const noseSlope = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.06, 0.12, 0.36), paintMat);
    noseSlope.position.set(0, rideY + bodyH - 0.01, bodyL / 2 - 0.12);
    noseSlope.rotation.x = 0.24;
    bodyGroup.add(noseSlope);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.58, 0.24, 0.1), chromeMat);
    grille.position.set(0, rideY + bodyH * 0.54, bodyL / 2 + 0.04);
    bodyGroup.add(grille);
    const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.56, 0.045, 0.12), trimMat);
    grilleBar.position.set(0, rideY + bodyH * 0.54, bodyL / 2 + 0.06);
    bodyGroup.add(grilleBar);
    const bowtie = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.09, 0.05),
      SHARED_CAPRICE_GOLD
    );
    bowtie.position.set(0, rideY + bodyH * 0.54, bodyL / 2 + 0.11);
    bodyGroup.add(bowtie);
    // Bright chrome side trim beltline molding
    const sideChrome = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.045, 0.055, bodyL * 0.9), chromeMat);
    sideChrome.position.set(0, rideY + bodyH * 0.42, 0);
    bodyGroup.add(sideChrome);
    // Iconic rear quarter fender skirts flush with side panel covering upper rear wheel arches
    for (const sx of [-1, 1]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.98), paintMat);
      skirt.position.set(sx * (bodyW / 2 + 0.01), rideY + 0.12, -bodyL * 0.32);
      bodyGroup.add(skirt);
    }
    // Wide horizontal center red reflector panel & chrome trunk accent bar
    const rearBand = new THREE.Mesh(
      new THREE.BoxGeometry(bodyW * 0.92, 0.13, 0.06),
      SHARED_CAPRICE_REARBAND
    );
    rearBand.position.set(0, rideY + bodyH * 0.6, -bodyL / 2 - 0.032);
    bodyGroup.add(rearBand);
    const trunkChrome = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.68, 0.045, 0.05), chromeMat);
    trunkChrome.position.set(0, rideY + bodyH * 0.78, -bodyL / 2 - 0.02);
    bodyGroup.add(trunkChrome);
    // Chrome lower accent strips on front & rear bumpers
    for (const bz of [bodyL / 2 + 0.16, -bodyL / 2 - 0.16]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.06, 0.055, 0.05), chromeMat);
      strip.position.set(0, rideY + 0.11, bz);
      bodyGroup.add(strip);
    }
  } else if (isTaurus) {
    // Modern Ford Taurus hex chrome grille & twin rear exhaust tips
    const grille = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.5, 0.24, 0.1), chromeMat);
    grille.position.set(0, rideY + bodyH * 0.48, bodyL / 2 + 0.03);
    bodyGroup.add(grille);
    for (const ex of [-0.62, 0.62]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 8), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(ex, rideY + 0.12, -bodyL / 2 - 0.05);
      bodyGroup.add(pipe);
    }
  } else if (isYaris) {
    // Compact hatchback rear antenna
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.42, 6), trimMat);
    ant.position.set(0, rideY + bodyH + cabH + 0.18, cabZ - 0.75);
    ant.rotation.x = -0.35;
    bodyGroup.add(ant);
  } else if (kind === 'sports') {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.1, 0.1, 0.42), trimMat);
    wing.position.set(0, rideY + bodyH + 0.22, -bodyL / 2 + 0.24);
    bodyGroup.add(wing);
  }

  // Front & rear bumpers
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, 0.24, 0.28), trimMat);
  frontBumper.position.set(0, rideY + 0.08, bodyL / 2 + 0.02);
  const rearBumper = frontBumper.clone();
  rearBumper.position.z = -bodyL / 2 - 0.02;
  bodyGroup.add(frontBumper, rearBumper);

  // Headlights & dynamic brake taillights
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xfff3c4, emissiveIntensity: 1.5 });
  const taillights: THREE.Mesh[] = [];
  for (const sx of [-bodyW * 0.36, bodyW * 0.36]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), hlMat);
    hl.position.set(sx, rideY + bodyH * 0.56, bodyL / 2 + 0.03);
    const tl = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.16, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.0 })
    );
    tl.position.set(sx, rideY + bodyH * 0.6, -bodyL / 2 - 0.03);
    bodyGroup.add(hl, tl);
    taillights.push(tl);
  }

  // Wheels & alloy rims
  const wheelR = isF150 ? 0.47 : isTall ? 0.42 : isYaris ? 0.31 : 0.36;
  const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.28, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.56, wheelR * 0.56, 0.31, 8);
  rimGeo.rotateZ(Math.PI / 2);
  const wheelZ = bodyL * 0.32;
  const frontWheelX = bodyW / 2 - 0.02;
  const rearWheelX = isCaprice ? bodyW / 2 - 0.14 : bodyW / 2 - 0.02;
  for (const [wx, wz] of [[-frontWheelX, wheelZ], [frontWheelX, wheelZ], [-rearWheelX, -wheelZ], [rearWheelX, -wheelZ]]) {
    const wg = new THREE.Group();
    wg.position.set(wx, wheelR, wz);
    wg.add(new THREE.Mesh(wheelGeo, tireMat));
    wg.add(new THREE.Mesh(rimGeo, rimMat));
    group.add(wg);
    wheels.push(wg);
  }

  if (isTaxiCar) {
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.24, 0.3),
      SHARED_CAR_TAXI_SIGN
    );
    sign.position.set(0, rideY + bodyH + cabH + 0.1, cabZ + 0.18);
    bodyGroup.add(sign);
    const checker = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.05, 0.1, bodyL * 0.72), trimMat);
    checker.position.set(0, rideY + bodyH * 0.62, 0);
    bodyGroup.add(checker);
  }

  let sirenRed: THREE.Mesh | undefined;
  let sirenBlue: THREE.Mesh | undefined;
  if (isPoliceCar) {
    // Black-and-white SPD doors
    const whiteDoors = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.03, bodyH * 0.92, cabL * 0.92), whitePaint);
    whiteDoors.position.set(0, rideY + bodyH * 0.5, cabZ);
    bodyGroup.add(whiteDoors);
    // Steel PIT push bar bumper
    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.54, 0.62, 0.24), trimMat);
    pushBar.position.set(0, rideY + 0.32, bodyL / 2 + 0.16);
    bodyGroup.add(pushBar);
    // Roof red/blue lightbar
    sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.24), new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 0.45 }));
    sirenRed.position.set(-0.36, rideY + bodyH + cabH + 0.1, cabZ + 0.18);
    sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.24), new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x3b82f6, emissiveIntensity: 0.45 }));
    sirenBlue.position.set(0.36, rideY + bodyH + cabH + 0.1, cabZ + 0.18);
    bodyGroup.add(sirenRed, sirenBlue);
  }

  addShadowBlob(group, shadowTex, bodyW * 1.38, bodyL * 1.24);
  return { group, wheels, bodyGroup, taillights, hoodMesh, sirenRed, sirenBlue };
}

/** Pacific Northwest Evergreen Fir (smooth high-segment layered boughs, shared materials) */
export function createEvergreenTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.4 * scale, 4.4 * scale, 10), SHARED_TREE_TRUNK);
  trunk.position.y = 2.2 * scale;
  trunk.castShadow = true;
  g.add(trunk);
  for (let i = 0; i < 4; i++) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry((2.9 - i * 0.56) * scale, (4.0 - i * 0.42) * scale, 12),
      i % 2 === 0 ? SHARED_EVERGREEN_A : SHARED_EVERGREEN_B
    );
    cone.position.y = (4.2 + i * 2.0) * scale;
    cone.castShadow = i < 2;
    g.add(cone);
  }
  return g;
}

/** Smooth layered deciduous park tree (shared materials, natural organic canopy) */
export function createDeciduousTree(scale = 1, tint = 0x4b7f36): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.38 * scale, 4.2 * scale, 10), SHARED_TREE_TRUNK);
  trunk.position.y = 2.1 * scale;
  trunk.castShadow = true;
  g.add(trunk);
  const crownMat = getTreeCrownMat(tint);
  const puffs: [number, number, number, number][] = [
    [0, 5.7, 0, 2.35],
    [1.15, 5.2, 0.7, 1.65],
    [-1.1, 5.3, -0.65, 1.7],
    [0.4, 6.8, -0.5, 1.55],
    [-0.5, 5.1, 1.05, 1.5],
  ];
  for (const [px, py, pz, r] of puffs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 12, 10), crownMat);
    puff.position.set(px * scale, py * scale, pz * scale);
    puff.scale.y = 0.86;
    if (py === 5.7) puff.castShadow = true;
    g.add(puff);
  }
  return g;
}

export interface FreightTrainCar {
  group: THREE.Group;
  centerOffset: number;
  halfLength: number;
  isLoco?: boolean;
}

/** Realistic North Pacific Cargo Freight Train: articulated diesel locomotive + 5 cargo/tanker cars + caboose */
export function createFreightTrainModel(): { cars: FreightTrainCar[]; length: number; wheels: THREE.Object3D[] } {
  const trainCars: FreightTrainCar[] = [];
  const wheels: THREE.Object3D[] = [];

  const steelDark = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.55, metalness: 0.72 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x262d35, roughness: 0.65, metalness: 0.6 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.85 });
  const locoOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42, metalness: 0.32 });
  const locoCharcoal = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.52, metalness: 0.45 });
  const locoStripe = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.25 });
  const cabGlass = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.65,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef08a,
    emissiveIntensity: 3.2,
  });
  const markerRedMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.6,
  });

  const wheelGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.18, 12);
  wheelGeo.rotateX(Math.PI / 2);

  const addBogie = (parent: THREE.Group, lx: number) => {
    const bolster = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.42, 2.3), steelDark);
    bolster.position.set(lx, 0.72, 0);
    parent.add(bolster);
    for (const ax of [-0.95, 0.95]) {
      for (const side of [-1.06, 1.06]) {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.position.set(lx + ax, 0.58, side);
        parent.add(w);
        wheels.push(w);
      }
    }
  };

  // === Lead Diesel-Electric Locomotive (centered at local x = 0, nose at +locoLen/2) ===
  const loco = new THREE.Group();
  const locoLen = 16.4;

  const locoDeck = new THREE.Mesh(new THREE.BoxGeometry(locoLen, 0.62, 3.25), frameMat);
  locoDeck.position.y = 1.25;
  locoDeck.castShadow = true;
  loco.add(locoDeck);

  // Heavy fuel tank underneath
  const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.95, 2.65), steelDark);
  fuelTank.position.set(-0.2, 0.72, 0);
  loco.add(fuelTank);

  // Front cowcatcher / steel plow
  const plow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 3.0), locoStripe);
  plow.position.set(locoLen * 0.5 + 0.35, 0.76, 0);
  plow.rotation.z = -0.28;
  loco.add(plow);

  // Yellow safety sill stripe along both sides
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(locoLen + 0.08, 0.22, 3.32), locoStripe);
  stripe.position.y = 1.54;
  loco.add(stripe);

  // Short front nose hood
  const nose = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.05, 2.95), locoOrange);
  nose.position.set(locoLen * 0.5 - 1.55, 2.62, 0);
  nose.castShadow = true;
  loco.add(nose);

  // Elevated operator cab
  const cab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.05, 3.16), locoOrange);
  cab.position.set(locoLen * 0.5 - 4.45, 3.12, 0);
  cab.castShadow = true;
  loco.add(cab);

  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.36, 3.3), locoCharcoal);
  cabRoof.position.set(locoLen * 0.5 - 4.45, 4.78, 0);
  loco.add(cabRoof);

  // Windshield + side cab windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 2.55), cabGlass);
  windshield.position.set(locoLen * 0.5 - 2.52, 3.85, 0);
  loco.add(windshield);
  for (const s of [-1.6, 1.6]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.88, 0.1), cabGlass);
    sw.position.set(locoLen * 0.5 - 4.4, 3.72, s);
    loco.add(sw);
  }

  // Long rear engine hood + charcoal radiator top
  const hood = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.55, 2.55), locoOrange);
  hood.position.set(-2.9, 2.86, 0);
  hood.castShadow = true;
  loco.add(hood);

  const radTop = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.62, 2.68), locoCharcoal);
  radTop.position.set(-2.9, 4.3, 0);
  loco.add(radTop);

  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.65, 10), steelDark);
  stack.position.set(-1.6, 4.82, 0);
  loco.add(stack);

  // Twin bright front headlights + ditch lights
  const topLight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.68), headlightMat);
  topLight.position.set(locoLen * 0.5 - 2.5, 4.5, 0);
  loco.add(topLight);
  for (const side of [-0.9, 0.9]) {
    const ditch = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.34), headlightMat);
    ditch.position.set(locoLen * 0.5 + 0.04, 1.85, side);
    loco.add(ditch);
  }

  addBogie(loco, 5.1);
  addBogie(loco, -5.1);
  trainCars.push({ group: loco, centerOffset: locoLen * 0.5, halfLength: locoLen * 0.5 + 0.5, isLoco: true });

  let cursorBack = locoLen + 1.2;

  // === 5 Freight Cars (4 Colorful Intermodal Containers + 1 Industrial Oil Tanker) ===
  const carDefs: ({ type: 'container'; color: number } | { type: 'tanker'; color: number })[] = [
    { type: 'container', color: 0xb91c1c },
    { type: 'container', color: 0x1d4ed8 },
    { type: 'tanker', color: 0x1f2937 },
    { type: 'container', color: 0x047857 },
    { type: 'container', color: 0xd97706 },
  ];

  const carLen = 13.6;
  const couplerGeo = new THREE.BoxGeometry(1.4, 0.28, 0.42);
  const carDeckGeo = new THREE.BoxGeometry(carLen, 0.38, 3.05);
  const containerGeo = new THREE.BoxGeometry(carLen - 0.9, 2.95, 2.86);
  const ribGeo = new THREE.BoxGeometry(0.18, 2.82, 2.98);
  const tankGeo = new THREE.CylinderGeometry(1.48, 1.48, carLen - 1.2, 16);
  tankGeo.rotateZ(Math.PI / 2);

  for (const c of carDefs) {
    const car = new THREE.Group();

    const coupler = new THREE.Mesh(couplerGeo, steelDark);
    coupler.position.set(carLen * 0.5 + 0.6, 1.05, 0);
    car.add(coupler);

    const deck = new THREE.Mesh(carDeckGeo, frameMat);
    deck.position.y = 1.16;
    deck.castShadow = true;
    car.add(deck);

    if (c.type === 'container') {
      const box = new THREE.Mesh(
        containerGeo,
        new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.58, metalness: 0.28 })
      );
      box.position.y = 2.84;
      box.castShadow = true;
      car.add(box);
      const ribMat = new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.5, metalness: 0.4 });
      for (const rx of [-4.2, -1.4, 1.4, 4.2]) {
        const rib = new THREE.Mesh(ribGeo, ribMat);
        rib.position.set(rx, 2.84, 0);
        car.add(rib);
      }
    } else {
      const tank = new THREE.Mesh(
        tankGeo,
        new THREE.MeshStandardMaterial({ color: c.color, roughness: 0.36, metalness: 0.72 })
      );
      tank.position.y = 2.75;
      tank.castShadow = true;
      car.add(tank);
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.55, 12), locoStripe);
      dome.position.set(0, 4.35, 0);
      car.add(dome);
    }

    addBogie(car, 4.6);
    addBogie(car, -4.6);
    trainCars.push({ group: car, centerOffset: cursorBack + carLen * 0.5, halfLength: carLen * 0.5 + 0.25 });

    cursorBack += carLen + 1.15;
  }

  // === Classic Red Freight Caboose ===
  const cabLen = 10.6;
  const caboose = new THREE.Group();
  const cabCoupler = new THREE.Mesh(couplerGeo, steelDark);
  cabCoupler.position.set(cabLen * 0.5 + 0.6, 1.05, 0);
  caboose.add(cabCoupler);
  const cabDeck = new THREE.Mesh(new THREE.BoxGeometry(cabLen, 0.4, 3.05), frameMat);
  cabDeck.position.y = 1.16;
  caboose.add(cabDeck);
  const cabBody = new THREE.Mesh(
    new THREE.BoxGeometry(cabLen - 1.6, 2.5, 2.85),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55, metalness: 0.25 })
  );
  cabBody.position.y = 2.6;
  cabBody.castShadow = true;
  caboose.add(cabBody);
  const cupola = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.1, 2.7),
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.52 })
  );
  cupola.position.y = 4.35;
  caboose.add(cupola);
  const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.34), markerRedMat);
  tailLight.position.set(-cabLen * 0.5 + 0.1, 2.65, 0);
  caboose.add(tailLight);
  addBogie(caboose, 3.5);
  addBogie(caboose, -3.5);
  trainCars.push({ group: caboose, centerOffset: cursorBack + cabLen * 0.5, halfLength: cabLen * 0.5 + 0.2 });

  const totalLength = cursorBack + cabLen;
  return { cars: trainCars, length: totalLength, wheels };
}

