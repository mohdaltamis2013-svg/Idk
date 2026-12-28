import * as THREE from 'three';
import {
  BuildingStyle,
  createAirportTerminal,
  createBoeing757,
  createCargoShip,
  createCommercialAirliner,
  createContainerCrane,
  createControlTower,
  createCruiseShipModel,
  createDeciduousTree,
  createEvergreenTree,
  createRealisticBuilding,
  createScienceArches,
  createSpaceNeedle,
  createStadiumArch,
  createTrafficLight,
} from './models';
import { ProceduralTextures } from './textures';
import {
  BEACH_BOUNDS,
  BEACH_PARKING_BOUNDS,
  BLACKHAWK_PAD_POS,
  DC_AIRPORT_BOUNDS,
  DC_AIRPORT_POS,
  DC_MIL_AIRPORT_POS,
  DC_POS,
  GARAGE_POS,
  MILITARY_BASE_POS,
  OIL_RIG_DECK_BOUNDS,
  OIL_RIG_DECK_Y,
  OIL_RIG_HELIPAD_POS,
  OIL_RIG_HELIPAD_RADIUS,
  OIL_RIG_POS,
  PLAYER_HOME_POS,
  POLICE_STATION_POS,
  QUEEN_ANNE_HOUSE_POS,
  RACE_CORNER_R,
  RACE_GARAGE_POS,
  RACE_GARAGE_TRIGGER,
  RACE_STRAIGHT_HALF,
  RACE_TRACK_BOUNDS,
  RACE_TRACK_POS,
  RACE_TRACK_WIDTH,
  RAILWAY_ARC_LEN,
  RAILWAY_LOOP_LENGTH,
  RAILWAY_STRAIGHT_LEN,
  RAILWAY_Z,
  RAILTOWN_AVES,
  RAILTOWN_HELIPAD_POS,
  RAILTOWN_MIL_AIRPORT_BOUNDS,
  RAILTOWN_MIL_AIRPORT_POS,
  RAILTOWN_STS,
  RAIL_CROSSINGS_X,
  RESTAURANTS,
  distanceToRailwayLoop,
  sampleCruiseLoop,
  sampleRaceTrackLoop,
  sampleRailwayLoop,
  TimeOfDay,
  WATER_EDGE_X,
  WEAPON_SHOPS,
  WHITE_HOUSE_POS,
} from './types';

export interface AabbCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
  label?: string;
}

export interface SkyPreset {
  top: number;
  horizon: number;
  bottom: number;
  fog: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  exposure: number;
  waterTint: number;
}

export const SKY_PRESETS: Record<TimeOfDay, SkyPreset> = {
  day: {
    top: 0x0962cc,
    horizon: 0x93d4ff,
    bottom: 0xcbe8ff,
    fog: 0x9fd3f6,
    fogDensity: 0.00062,
    sunColor: 0xfff6e3,
    sunIntensity: 2.55,
    hemiSky: 0x8ad0ff,
    hemiGround: 0x4b5f42,
    hemiIntensity: 1.15,
    exposure: 1.12,
    waterTint: 0x1d5f91,
  },
  sunset: {
    top: 0x26356e,
    horizon: 0xff9854,
    bottom: 0xd9754d,
    fog: 0xe89566,
    fogDensity: 0.00088,
    sunColor: 0xffb266,
    sunIntensity: 2.35,
    hemiSky: 0xffb885,
    hemiGround: 0x3b333a,
    hemiIntensity: 0.92,
    exposure: 1.06,
    waterTint: 0x364d7a,
  },
  mist: {
    top: 0x6b8299,
    horizon: 0xc2cfd9,
    bottom: 0x9aa9b5,
    fog: 0xbdcad4,
    fogDensity: 0.00145,
    sunColor: 0xe6eef5,
    sunIntensity: 1.48,
    hemiSky: 0xc6d5e0,
    hemiGround: 0x4b5752,
    hemiIntensity: 1.2,
    exposure: 1.02,
    waterTint: 0x35586b,
  },
  night: {
    top: 0x050c1b,
    horizon: 0x162b4a,
    bottom: 0x0b1526,
    fog: 0x12233b,
    fogDensity: 0.00105,
    sunColor: 0xa4ccff,
    sunIntensity: 0.98,
    hemiSky: 0x2d4e7a,
    hemiGround: 0x141b24,
    hemiIntensity: 0.74,
    exposure: 1.02,
    waterTint: 0x0d2138,
  },
};

export const ROAD_LINES = [-600, -540, -480, -420, -360, -300, -240, -180, -120, -60, 0, 60, 120, 180, 240];
export const ROAD_WIDTH = 16;

export interface SeattleWorld {
  colliders: AabbCollider[];
  spaceNeedleBeacon: THREE.Mesh;
  atcRadar: THREE.Object3D;
  atcBeacon: THREE.Mesh;
  dcAtcRadar: THREE.Object3D;
  dcAtcBeacon: THREE.Mesh;
  runwayLights: THREE.MeshStandardMaterial;
  waterMesh: THREE.Mesh;
  waterMat: THREE.MeshStandardMaterial;
  skyMat: THREE.ShaderMaterial;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  streetLights: THREE.MeshStandardMaterial;
  rainierTip: THREE.Vector3;
  runwayPos: THREE.Vector3;
  jetSpawnPos: THREE.Vector3;
  f22SpawnPos: THREE.Vector3;
  f18SpawnPos: THREE.Vector3;
  blackhawkSpawnPos: THREE.Vector3;
  seaKingSeaTacPadPos: THREE.Vector3;
  seaKingDcPadPos: THREE.Vector3;
  oilRigHelipadPos: THREE.Vector3;
  militaryBaseHelipadPos: THREE.Vector3;
  helipadPos: THREE.Vector3;
  railtownHelipadPos: THREE.Vector3;
  airportHelipadPos: THREE.Vector3;
  seattleCenterPad: THREE.Vector3;
  groundHeightAt: (x: number, z: number) => number;
  applyTimeOfDay: (tod: TimeOfDay, fogEnabled: boolean) => void;
  minimapBuildings: { x: number; z: number; w: number; d: number; color: string }[];
  railCrossings: RailCrossingRig[];
  jailDoorGroup: THREE.Group;
  jailDoorCollider: AabbCollider;
  jailBeaconRed: THREE.MeshStandardMaterial;
  jailBeaconBlue: THREE.MeshStandardMaterial;
  cruiseShip: THREE.Group;
  beachFoamMesh: THREE.Mesh;
}

export interface RailCrossingRig {
  x: number;
  armNorth: THREE.Group;
  armSouth: THREE.Group;
  lampA: THREE.MeshStandardMaterial;
  lampB: THREE.MeshStandardMaterial;
  gateClose: number;
}

export function groundHeightAt(x: number, z: number): number {
  // Elevated Queen Anne / Magnolia Overlook mound framing the NW edge beyond expanded 15x15 city grid
  const dx = x - -658;
  const dz = z - -490;
  const dist = Math.hypot(dx, dz);
  if (dist < 76) {
    const t = Math.max(0, 1 - dist / 76);
    return t * t * (3 - 2 * t) * 18.0;
  }
  return 0;
}

function createSkyDome(): { mesh: THREE.Mesh; mat: THREE.ShaderMaterial } {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(SKY_PRESETS.day.top) },
      horizonColor: { value: new THREE.Color(SKY_PRESETS.day.horizon) },
      bottomColor: { value: new THREE.Color(SKY_PRESETS.day.bottom) },
      sunDir: { value: new THREE.Vector3(-0.55, 0.56, -0.42).normalize() },
      sunColor: { value: new THREE.Color(0xfff4cf) },
      cloudOpacity: { value: 0.42 },
      time: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      uniform float cloudOpacity;
      uniform float time;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = h >= 0.0
          ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.48))
          : mix(horizonColor, bottomColor, pow(clamp(-h, 0.0, 1.0), 0.6));

        // Sun glow halo + crisp solar disc
        float sDot = max(dot(dir, normalize(sunDir)), 0.0);
        col += sunColor * pow(sDot, 10.0) * 0.28;
        col += sunColor * smoothstep(0.9965, 0.9992, sDot) * 1.15;

        // Soft drifting Pacific Northwest cumulus clouds
        if (h > 0.04) {
          vec2 uv = dir.xz / (h + 0.18) * 1.45 + vec2(time * 0.008, time * 0.003);
          float n = noise(uv) * 0.6 + noise(uv * 2.2) * 0.28 + noise(uv * 4.5) * 0.12;
          float cloudMask = smoothstep(0.52, 0.82, n) * smoothstep(0.04, 0.22, h) * cloudOpacity;
          vec3 cloudCol = mix(horizonColor * 1.05, vec3(1.0, 0.99, 0.97), 0.68);
          col = mix(col, cloudCol, cloudMask);
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(2400, 36, 22), mat);
  return { mesh, mat };
}

/** Sculpted Mount Rainier volcanic massif + smooth Cascade foothills (no flatShading!) */
function createMountRainier(): THREE.Group {
  const group = new THREE.Group();

  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.82, metalness: 0.04 });
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x7398bf, roughness: 0.88, metalness: 0.04 });
  const foothillMat = new THREE.MeshStandardMaterial({ color: 0x356480, roughness: 0.92, metalness: 0.02 });

  const baseGeo = new THREE.ConeGeometry(315, 214, 36, 12);
  const pos = baseGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const angle = Math.atan2(vz, vx);
    const heightNorm = (vy + 107) / 214;
    if (heightNorm < 0.97 && heightNorm > 0.02) {
      const ridge =
        Math.sin(angle * 7) * 18 +
        Math.cos(angle * 4) * 14 +
        Math.sin(angle * 13 + heightNorm * 5) * 7 +
        Math.sin(heightNorm * 9) * 8;
      const scale = 1 + (ridge / 235) * (1 - heightNorm * 0.45);
      pos.setX(i, vx * scale);
      pos.setZ(i, vz * scale);
    }
    if (heightNorm > 0.86) {
      pos.setY(i, vy * 0.95 + Math.sin(angle * 3) * 4.5);
    }
  }
  baseGeo.computeVertexNormals();
  const baseMesh = new THREE.Mesh(baseGeo, snowMat);
  baseMesh.position.set(0, 98, 0);
  group.add(baseMesh);

  const leftGeo = new THREE.ConeGeometry(185, 144, 24, 6);
  const lp = leftGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const a = Math.atan2(lp.getZ(i), lp.getX(i));
    const s = 1 + Math.sin(a * 5) * 0.08 + Math.cos(a * 9) * 0.04;
    lp.setX(i, lp.getX(i) * s);
    lp.setZ(i, lp.getZ(i) * s);
  }
  leftGeo.computeVertexNormals();
  const leftPeak = new THREE.Mesh(leftGeo, ridgeMat);
  leftPeak.position.set(-165, 62, 25);
  group.add(leftPeak);

  const rightGeo = new THREE.ConeGeometry(172, 128, 24, 6);
  const rp = rightGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    const a = Math.atan2(rp.getZ(i), rp.getX(i));
    const s = 1 + Math.cos(a * 6) * 0.07;
    rp.setX(i, rp.getX(i) * s);
    rp.setZ(i, rp.getZ(i) * s);
  }
  rightGeo.computeVertexNormals();
  const rightPeak = new THREE.Mesh(rightGeo, snowMat);
  rightPeak.position.set(155, 56, -20);
  group.add(rightPeak);

  for (let i = -5; i <= 5; i++) {
    const w = 195 + ((i * 37) & 63);
    const h = 46 + Math.abs(Math.sin(i * 1.4)) * 42;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(w, h, 16, 2), foothillMat);
    hill.position.set(i * 235, h * 0.42, -90 + (i % 2) * 55);
    hill.scale.set(1.5, 1, 0.7);
    group.add(hill);
  }

  return group;
}

export function buildSeattleWorld(
  scene: THREE.Scene,
  textures: ProceduralTextures,
  isSoftwareGl: boolean
): SeattleWorld {
  const colliders: AabbCollider[] = [];
  const minimapBuildings: { x: number; z: number; w: number; d: number; color: string }[] = [];
  const isCoarseMobile =
    typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false);

  // Sky Dome
  const sky = createSkyDome();
  scene.add(sky.mesh);

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(
    SKY_PRESETS.day.hemiSky,
    SKY_PRESETS.day.hemiGround,
    SKY_PRESETS.day.hemiIntensity
  );
  hemiLight.position.set(0, 260, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(SKY_PRESETS.day.sunColor, SKY_PRESETS.day.sunIntensity);
  sunLight.position.set(-220, 280, -150);
  sunLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    const sSize = isCoarseMobile ? 512 : 1024;
    const sSpan = isCoarseMobile ? 76 : 96;
    sunLight.shadow.mapSize.set(sSize, sSize);
    sunLight.shadow.camera.near = 15;
    sunLight.shadow.camera.far = 480;
    sunLight.shadow.camera.left = -sSpan;
    sunLight.shadow.camera.right = sSpan;
    sunLight.shadow.camera.top = sSpan;
    sunLight.shadow.camera.bottom = -sSpan;
    sunLight.shadow.bias = -0.0006;
    sunLight.shadow.normalBias = 0.04;
  }
  scene.add(sunLight);
  scene.add(sunLight.target);

  const rimLight = new THREE.DirectionalLight(0x8bc9f5, 0.68);
  rimLight.position.set(380, 140, 260);
  scene.add(rimLight);

  // Base mainland mass extending far beyond expanded 15x15 city bounds
  const landMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    bumpMap: isCoarseMobile ? undefined : textures.grassBump,
    bumpScale: 0.18,
    roughness: 0.9,
    metalness: 0.0,
  });
  const mainLand = new THREE.Mesh(new THREE.BoxGeometry(2450, 6, 2240), landMat);
  mainLand.position.set(WATER_EDGE_X - 1225, -3.02, -140);
  mainLand.receiveShadow = true;
  scene.add(mainLand);

  // City concrete sidewalk slab beneath trimmed Seattle road network (-620..215, -432..265)
  const concreteMat = new THREE.MeshStandardMaterial({ map: textures.sidewalk, roughness: 0.8, metalness: 0.04 });
  const citySlab = new THREE.Mesh(new THREE.PlaneGeometry(835, 697), concreteMat);
  citySlab.rotation.x = -Math.PI / 2;
  citySlab.position.set(-202.5, 0.03, -83.5);
  citySlab.receiveShadow = true;
  scene.add(citySlab);

  // Magnolia / Sunset Hill bluff framing expanded NW skyline
  const hillGeo = new THREE.CircleGeometry(84, 32);
  hillGeo.rotateX(-Math.PI / 2);
  const hp = hillGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const lx = hp.getX(i);
    const lz = hp.getZ(i);
    hp.setY(i, groundHeightAt(lx - 658, lz - 490));
  }
  hillGeo.computeVertexNormals();
  const hillMesh = new THREE.Mesh(hillGeo, landMat);
  hillMesh.position.set(-658, 0.04, -490);
  hillMesh.receiveShadow = true;
  scene.add(hillMesh);

  // Elliott Bay animated water extending to horizon (fast MeshStandardMaterial for silky FPS)
  const waterMat = new THREE.MeshStandardMaterial({
    color: SKY_PRESETS.day.waterTint,
    map: textures.water,
    bumpMap: isCoarseMobile ? undefined : textures.waterBump,
    bumpScale: 0.24,
    roughness: 0.14,
    metalness: isCoarseMobile ? 0.25 : 0.45,
  });
  const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(3200, 3600), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(WATER_EDGE_X + 1580, -1.65, -80);
  waterMesh.receiveShadow = false;
  scene.add(waterMesh);

  // Seawall concrete edge along Elliott Bay
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x7c858e, roughness: 0.8 });
  const seawall = new THREE.Mesh(new THREE.BoxGeometry(4, 3.6, 1080), wallMat);
  seawall.position.set(WATER_EDGE_X - 1.5, -1.4, -140);
  scene.add(seawall);

  // Far-side shoreline pushed far east to open a wide Pacific Ocean vista for Costa Concordia
  const farShore = new THREE.Mesh(
    new THREE.BoxGeometry(420, 34, 2400),
    new THREE.MeshStandardMaterial({ color: 0x2a5853, roughness: 0.94 })
  );
  farShore.position.set(1280, 8, -40);
  scene.add(farShore);

  // === EMERALD BEACH (golden sandy shoreline east of seawall, north of piers & Sea-Tac!) ===
  const beachLen = BEACH_BOUNDS.maxZ - BEACH_BOUNDS.minZ; // 450
  const beachWid = BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX; // 73
  const beachCenterZ = (BEACH_BOUNDS.minZ + BEACH_BOUNDS.maxZ) * 0.5;
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xe8c98a, roughness: 0.92, metalness: 0.0 });
  const wetSandMat = new THREE.MeshStandardMaterial({ color: 0xc29f64, roughness: 0.65, metalness: 0.06 });
  const shallowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.36, depthWrite: false });
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.72, depthWrite: false });
  const woodBoardMat = new THREE.MeshStandardMaterial({ color: 0x9b7248, roughness: 0.82 });

  // Solid sloped golden sand beach (from seawall y = 0.04 gently down to shoreline y = -1.45)
  const sandGeo = new THREE.BoxGeometry(beachWid + 10, 2.2, beachLen);
  const sandPositions = sandGeo.attributes.position;
  for (let i = 0; i < sandPositions.count; i++) {
    const lx = sandPositions.getX(i);
    if (sandPositions.getY(i) > 0) {
      const t = Math.max(0, Math.min(1, (lx + (beachWid + 10) * 0.5) / (beachWid + 10)));
      sandPositions.setY(i, 1.1 - t * 1.48);
    }
  }
  sandGeo.computeVertexNormals();
  const beachSand = new THREE.Mesh(sandGeo, sandMat);
  beachSand.position.set(BEACH_BOUNDS.minX + beachWid * 0.5 + 2, -1.06, beachCenterZ);
  beachSand.receiveShadow = true;
  scene.add(beachSand);

  // Wet sand strip & turquoise shallow surf wash
  const wetStrip = new THREE.Mesh(new THREE.PlaneGeometry(18, beachLen), wetSandMat);
  wetStrip.rotation.x = -Math.PI / 2;
  wetStrip.position.set(BEACH_BOUNDS.maxX - 2, -1.48, beachCenterZ);
  scene.add(wetStrip);

  const shallowSurf = new THREE.Mesh(new THREE.PlaneGeometry(42, beachLen + 36), shallowMat);
  shallowSurf.rotation.x = -Math.PI / 2;
  shallowSurf.position.set(BEACH_BOUNDS.maxX + 20, -1.58, beachCenterZ);
  scene.add(shallowSurf);

  const beachFoamMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.5, beachLen + 12), foamMat);
  beachFoamMesh.rotation.x = -Math.PI / 2;
  beachFoamMesh.position.set(BEACH_BOUNDS.maxX + 4, -1.52, beachCenterZ);
  scene.add(beachFoamMesh);

  // Wooden coastal boardwalk hugging the seawall edge of Emerald Beach
  const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.45, beachLen - 16), woodBoardMat);
  boardwalk.position.set(BEACH_BOUNDS.minX + 5.2, 0.08, beachCenterZ);
  boardwalk.receiveShadow = true;
  scene.add(boardwalk);

  // Paved Emerald Beach Parking Lot right between east Seattle streets and the boardwalk
  const pkLotW = BEACH_PARKING_BOUNDS.maxX - BEACH_PARKING_BOUNDS.minX;
  const pkLotL = BEACH_PARKING_BOUNDS.maxZ - BEACH_PARKING_BOUNDS.minZ;
  const pkLotCX = (BEACH_PARKING_BOUNDS.minX + BEACH_PARKING_BOUNDS.maxX) * 0.5;
  const pkLotCZ = (BEACH_PARKING_BOUNDS.minZ + BEACH_PARKING_BOUNDS.maxZ) * 0.5;
  const pkAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x30363f, roughness: 0.78, metalness: 0.04 });
  const pkLineMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.82 });
  const pkCurbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
  const beachParkLot = new THREE.Mesh(new THREE.BoxGeometry(pkLotW, 0.14, pkLotL), pkAsphaltMat);
  beachParkLot.position.set(pkLotCX, 0.02, pkLotCZ);
  beachParkLot.receiveShadow = true;
  scene.add(beachParkLot);

  // Painted parking stalls & concrete wheel stops facing the beach boardwalk
  for (let sz = -396; sz <= -136; sz += 18) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 0.24), pkLineMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(209.6, 0.105, sz - 9);
    scene.add(stripe);
    const wheelStop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 2.4), pkCurbMat);
    wheelStop.position.set(213.2, 0.18, sz);
    scene.add(wheelStop);
  }
  const endStripe = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 0.24), pkLineMat);
  endStripe.rotation.x = -Math.PI / 2;
  endStripe.position.set(209.6, 0.105, -127);
  scene.add(endStripe);

  // Curved tropical palm trees along the beach
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5332, roughness: 0.9 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x2f8f3d, roughness: 0.72, side: THREE.DoubleSide });
  const addPalm = (px: number, pz: number, rot: number, scale = 1) => {
    const pg = new THREE.Group();
    const t = Math.max(0, Math.min(1, (px - BEACH_BOUNDS.minX) / beachWid));
    pg.position.set(px, 0.04 - t * 1.44, pz);
    pg.rotation.y = rot;
    pg.scale.setScalar(scale);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 7.6, 7), trunkMat);
    trunk.position.set(0.5, 3.7, 0);
    trunk.rotation.z = -0.14;
    pg.add(trunk);
    for (let f = 0; f < 6; f++) {
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 4.4), frondMat);
      const a = (f / 6) * Math.PI * 2;
      frond.position.set(1.0 + Math.sin(a) * 1.9, 7.3, Math.cos(a) * 1.9);
      frond.rotation.y = a;
      frond.rotation.x = 0.42;
      pg.add(frond);
    }
    scene.add(pg);
  };
  for (let pz = -530; pz <= -140; pz += 48) {
    addPalm(234 + ((Math.abs(pz) * 3) % 14), pz, pz * 0.13, 0.95 + ((Math.abs(pz) % 3) * 0.1));
    if (pz % 96 !== 0) addPalm(252 + ((Math.abs(pz) * 5) % 12), pz + 20, -pz * 0.21, 0.85);
  }

  // Colorful beach umbrellas & lounge chairs (shared canopy materials for lower GPU overhead)
  const umbColors = [0xef4444, 0x0284c7, 0xfacc15, 0x10b981, 0xf97316, 0xec4899];
  const umbMats = umbColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }));
  const whiteCloth = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });
  const poleGrey = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.4 });
  for (let i = 0; i < 14; i++) {
    const ux = 256 + (i % 3) * 9.5;
    const uz = -525 + i * 29;
    const t = Math.max(0, Math.min(1, (ux - BEACH_BOUNDS.minX) / beachWid));
    const gy = 0.04 - t * 1.44;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 6), poleGrey);
    pole.position.set(ux, gy + 1.35, uz);
    scene.add(pole);
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(2.35, 0.85, 8),
      umbMats[i % umbMats.length]
    );
    canopy.position.set(ux, gy + 2.65, uz);
    scene.add(canopy);
    for (const czOff of [-1.2, 1.2]) {
      const chair = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 0.72), whiteCloth);
      chair.position.set(ux + 1.2, gy + 0.16, uz + czOff);
      scene.add(chair);
    }
  }

  // Classic Red & White Lifeguard Tower overlooking the cruise ship route
  {
    const lgX = 264;
    const lgZ = -340;
    const lgT = (lgX - BEACH_BOUNDS.minX) / beachWid;
    const lgY = 0.04 - lgT * 1.44;
    const lgGroup = new THREE.Group();
    lgGroup.position.set(lgX, lgY, lgZ);
    const legMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
    for (const [lx, lz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.8, 0.24), legMat);
      leg.position.set(lx, 1.9, lz);
      lgGroup.add(leg);
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.25, 4.2), legMat);
    deck.position.y = 3.8;
    lgGroup.add(deck);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 3.2), redMat);
    cabin.position.y = 5.1;
    lgGroup.add(cabin);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.2, 4), legMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 6.9;
    lgGroup.add(roof);
    scene.add(lgGroup);
    colliders.push({ minX: lgX - 2.2, maxX: lgX + 2.2, minZ: lgZ - 2.2, maxZ: lgZ + 2.2, maxY: 8, label: 'Lifeguard Tower' });
  }

  // === COSTA CONCORDIA CRUISE SHIP (moves round and round on open Pacific Ocean east of Emerald Beach) ===
  const cruiseShip = createCruiseShipModel();
  const c0 = sampleCruiseLoop(0);
  cruiseShip.position.set(c0.x, -1.5, c0.z);
  cruiseShip.rotation.y = c0.yaw;
  scene.add(cruiseShip);

  // === EXPANDED 13x13 ROAD NETWORK (Wet-sheen Seattle asphalt; shared textures with explicit upload!) ===
  const cityAsphaltTex = textures.asphalt.clone();
  cityAsphaltTex.repeat.set(1, 22);
  cityAsphaltTex.needsUpdate = true;
  const roadMatNS = new THREE.MeshStandardMaterial({
    map: cityAsphaltTex,
    bumpMap: isCoarseMobile ? undefined : textures.asphaltBump,
    bumpScale: 0.14,
    roughness: isCoarseMobile ? 0.62 : 0.44,
    metalness: isCoarseMobile ? 0.06 : 0.14,
  });
  const roadMatEW = roadMatNS;

  textures.highway.repeat.set(1, 26);
  textures.highway.needsUpdate = true;
  const highwayMatNS = new THREE.MeshStandardMaterial({
    map: textures.highway,
    bumpMap: isCoarseMobile ? undefined : textures.asphaltBump,
    bumpScale: 0.14,
    roughness: isCoarseMobile ? 0.58 : 0.4,
    metalness: isCoarseMobile ? 0.08 : 0.16,
  });
  const highwayMatEW = highwayMatNS;

  const crossMat = new THREE.MeshStandardMaterial({
    map: textures.crosswalk,
    bumpMap: isCoarseMobile ? undefined : textures.asphaltBump,
    bumpScale: 0.12,
    roughness: isCoarseMobile ? 0.64 : 0.48,
    metalness: isCoarseMobile ? 0.04 : 0.1,
  });

  // North-South Avenues (x = -600, -480, -360, -240 are wide 4-lane expressways; top 3 Seattle rows cut at z = -420)
  for (const rx of ROAD_LINES) {
    if (rx >= WATER_EDGE_X) continue;
    const isHwy = rx === -600 || rx === -480 || rx === -360 || rx === -240;
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(isHwy ? 22 : ROAD_WIDTH, 672),
      isHwy ? highwayMatNS : roadMatNS
    );
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(rx, isHwy ? 0.072 : 0.07, -88);
    strip.receiveShadow = true;
    scene.add(strip);
  }

  // East-West Streets (top 3 Seattle rows z < -420 removed; clipped at x = 196 on mainland)
  for (const rz of ROAD_LINES) {
    if (rz < -420) continue;
    const isHwy = rz === -420 || rz === -360 || rz === 180 || rz === 240;
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(isHwy ? 22 : ROAD_WIDTH, 816),
      isHwy ? highwayMatEW : roadMatEW
    );
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = Math.PI / 2;
    strip.position.set(-212, isHwy ? 0.068 : 0.065, rz);
    strip.receiveShadow = true;
    scene.add(strip);
  }

  // Intersection Crosswalks (strictly on trimmed Seattle grid west of seawall)
  for (const rx of ROAD_LINES) {
    if (rx >= WATER_EDGE_X) continue;
    for (const rz of ROAD_LINES) {
      if (rz < -420) continue;
      const box = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH + 0.6, ROAD_WIDTH + 0.6), crossMat);
      box.rotation.x = -Math.PI / 2;
      box.position.set(rx, 0.08, rz);
      box.receiveShadow = true;
      scene.add(box);
    }
  }

  // Cantilever Traffic Lights across expanded downtown & outer avenues
  const trafficCoords: [number, number][] = [
    [-360, -360], [-240, -360], [-120, -360], [0, -360], [120, -360],
    [-360, -240], [-240, -240], [-120, -240], [0, -240], [120, -240],
    [-240, -180], [-180, -180], [-120, -180], [-60, -180], [0, -180], [60, -180],
    [-240, -120], [-120, -120], [0, -120], [120, -120],
    [-360, -60], [-240, -60], [-120, -60], [-60, -60], [0, -60], [60, -60], [120, -60],
    [-360, 0], [-240, 0], [-120, 0], [-60, 0], [0, 0], [60, 0], [120, 0],
    [-240, 60], [-60, 60], [0, 60], [60, 60], [120, 60],
    [0, 120], [60, 120], [120, 120], [180, 120], [0, 180], [120, 180],
  ];
  for (const [ix, iz] of trafficCoords) {
    const tl = createTrafficLight();
    tl.position.set(ix - 9.2, 0.08, iz - 9.2);
    scene.add(tl);
  }

  // Street lamps along major avenues (InstancedMesh for crisp GPU perf)
  const streetLightsMat = new THREE.MeshStandardMaterial({
    color: 0xffe9b0,
    emissive: 0xffd27a,
    emissiveIntensity: 0.2,
    roughness: 0.2,
  });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x263038, roughness: 0.5, metalness: 0.72 });
  const lampPositions: [number, number][] = [];
  for (const rz of [-420, -360, -300, -240, -180, -120, -60, 0, 60, 120, 180, 240]) {
    for (let x = -580; x <= 190; x += 58) {
      if (ROAD_LINES.some((r) => Math.abs(x - r) < 12)) continue;
      lampPositions.push([x, rz - 9.6], [x, rz + 9.6]);
    }
  }
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.15, 0.21, 7.2, 6), poleMat, lampPositions.length);
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.35, 8, 8), streetLightsMat, lampPositions.length);
  const dummy = new THREE.Object3D();
  lampPositions.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 3.6, lz);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
    dummy.position.set(lx, 7.3, lz);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  });
  poles.computeBoundingSphere();
  bulbs.computeBoundingSphere();
  scene.add(poles, bulbs);

  // Realistic Architectural Facade Materials (lightweight MeshStandardMaterial on mobile to prevent black/blank shader loss)
  const mGlassBlue = isCoarseMobile
    ? new THREE.MeshStandardMaterial({ map: textures.glassBlue, roughness: 0.3, metalness: 0.35 })
    : new THREE.MeshPhysicalMaterial({
        map: textures.glassBlue,
        roughnessMap: textures.facadeRoughness,
        roughness: 1.0,
        metalness: 0.62,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08,
      });
  const mGlassTeal = isCoarseMobile
    ? new THREE.MeshStandardMaterial({ map: textures.glassTeal, roughness: 0.32, metalness: 0.32 })
    : new THREE.MeshPhysicalMaterial({
        map: textures.glassTeal,
        roughnessMap: textures.facadeRoughness,
        roughness: 1.0,
        metalness: 0.58,
        clearcoat: 0.85,
        clearcoatRoughness: 0.08,
      });
  const mGlassDark = isCoarseMobile
    ? new THREE.MeshStandardMaterial({ map: textures.glassDark, roughness: 0.28, metalness: 0.42 })
    : new THREE.MeshPhysicalMaterial({
        map: textures.glassDark,
        roughnessMap: textures.facadeRoughness,
        roughness: 1.0,
        metalness: 0.74,
        clearcoat: 0.95,
        clearcoatRoughness: 0.06,
      });
  const mBrick = new THREE.MeshStandardMaterial({
    map: textures.brickWarm,
    bumpMap: isCoarseMobile ? undefined : textures.brickBump,
    bumpScale: 0.25,
    roughness: 0.78,
    metalness: 0.08,
  });
  const mYellow = new THREE.MeshStandardMaterial({
    map: textures.midriseYellow,
    bumpMap: isCoarseMobile ? undefined : textures.brickBump,
    bumpScale: 0.16,
    roughness: 0.64,
    metalness: 0.14,
  });
  const mConcrete = new THREE.MeshStandardMaterial({
    map: textures.concreteTower,
    bumpMap: isCoarseMobile ? undefined : textures.brickBump,
    bumpScale: 0.18,
    roughness: 0.58,
    metalness: isCoarseMobile ? 0.1 : 0.22,
  });

  const isReservedLot = (x: number, z: number): boolean => {
    if (Math.hypot(x - PLAYER_HOME_POS.x, z - PLAYER_HOME_POS.z) < 22) return true;
    for (const s of WEAPON_SHOPS) {
      if (Math.hypot(x - s.x, z - s.z) < 22) return true;
    }
    for (const r of RESTAURANTS) {
      if (Math.hypot(x - r.x, z - r.z) < 22) return true;
    }
    return false;
  };

  const addBuilding = (
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    mat: THREE.Material,
    style: BuildingStyle,
    mapColor: string,
    label?: string
  ) => {
    if (isReservedLot(x, z)) return;
    const bGroup = createRealisticBuilding(w, d, h, mat, style, isSoftwareGl);
    bGroup.position.set(x, 0, z);
    scene.add(bGroup);
    colliders.push({
      minX: x - w / 2 - 0.8,
      maxX: x + w / 2 + 0.8,
      minZ: z - d / 2 - 0.8,
      maxZ: z + d / 2 + 0.8,
      maxY: h + 4,
      label,
    });
    minimapBuildings.push({ x, z, w, d, color: mapColor });
  };

  // === ICONIC LANDMARK 1: SEATTLE CENTER & SPACE NEEDLE (block -30, -90) ===
  const spaceNeedlePos = { x: -30, z: -90 };
  const spaceNeedle = createSpaceNeedle();
  spaceNeedle.group.position.set(spaceNeedlePos.x, 0, spaceNeedlePos.z);
  scene.add(spaceNeedle.group);
  colliders.push({
    minX: spaceNeedlePos.x - 16,
    maxX: spaceNeedlePos.x + 16,
    minZ: spaceNeedlePos.z - 16,
    maxZ: spaceNeedlePos.z + 16,
    maxY: 16,
    label: 'Space Needle',
  });
  minimapBuildings.push({ x: spaceNeedlePos.x, z: spaceNeedlePos.z, w: 28, d: 28, color: '#f59e0b' });

  // Climate Pledge Arena pyramidal roof (block -90, -90)
  const arenaMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.52, metalness: 0.35 });
  const arenaRoof = new THREE.Mesh(new THREE.ConeGeometry(26, 12, 4), arenaMat);
  arenaRoof.rotation.y = Math.PI / 4;
  arenaRoof.position.set(-90, 12, -90);
  arenaRoof.castShadow = !isSoftwareGl;
  scene.add(arenaRoof);
  const arenaBase = new THREE.Mesh(new THREE.BoxGeometry(36, 6, 36), mConcrete);
  arenaBase.position.set(-90, 3, -90);
  scene.add(arenaBase);
  colliders.push({ minX: -109, maxX: -71, minZ: -109, maxZ: -71, maxY: 14, label: 'Climate Pledge Arena' });
  minimapBuildings.push({ x: -90, z: -90, w: 36, d: 36, color: '#64748b' });

  // Pacific Science Center white gothic arches (block -90, -30)
  const sciArches = createScienceArches();
  sciArches.position.set(-90, 0, -30);
  scene.add(sciArches);

  // Seattle Center pad reference (moved off Belltown Weapon Shop lot so the armory entrance stays completely clear)
  const seattleCenterPad = new THREE.Vector3(-150, 0.14, -30);
  const padMat = new THREE.MeshStandardMaterial({ map: textures.helipad, roughness: 0.8 });

  // Kerry Park overlook plaza (block -150, -150 — clear view of Space Needle!)
  const parkPatch = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), landMat);
  parkPatch.rotation.x = -Math.PI / 2;
  parkPatch.position.set(-150, 0.05, -150);
  scene.add(parkPatch);

  // === ICONIC LANDMARK 2: DOWNTOWN SEATTLE SKYLINE (100% Realistic Multi-Tier Architecture, NO Blocks) ===
  // Core Downtown High-Rises
  addBuilding(30, -30, 30, 28, 134, mGlassDark, 'columbia', '#1e293b', 'Columbia Center');
  addBuilding(30, 30, 26, 26, 102, mGlassBlue, 'rainier_pedestal', '#2563eb', 'Rainier Tower');
  addBuilding(-30, -30, 26, 24, 92, mGlassTeal, 'slanted_glass', '#0d9488', 'Two Union Square');
  addBuilding(-30, 30, 24, 24, 78, mConcrete, 'pyramid_tower', '#64748b', 'Smith Tower');
  addBuilding(30, -90, 28, 24, 90, mGlassDark, 'stepped_highrise', '#334155', 'Key Tower');
  addBuilding(90, -30, 26, 26, 84, mGlassBlue, 'curved_condo', '#3b82f6', 'Bayview Spire');
  addBuilding(90, 30, 28, 26, 76, mGlassTeal, 'stepped_highrise', '#0f766e', '4th Ave Plaza');
  addBuilding(90, -90, 26, 24, 70, mGlassBlue, 'slanted_glass', '#2563eb', 'Harbor Steps');

  // Waterfront & East Blocks
  addBuilding(150, -90, 24, 22, 62, mGlassTeal, 'curved_condo', '#0d9488', 'Waterfront Condos');
  addBuilding(150, 30, 26, 24, 68, mConcrete, 'stepped_highrise', '#64748b');
  addBuilding(150, 90, 28, 22, 36, mBrick, 'brick_apartments', '#9a5b42');
  addBuilding(150, -150, 24, 22, 54, mGlassBlue, 'curved_condo', '#3b82f6');
  addBuilding(150, 150, 26, 22, 28, mYellow, 'terrace_midrise', '#ca8a04');
  addBuilding(90, 90, 26, 24, 52, mConcrete, 'pyramid_tower', '#64748b');
  addBuilding(90, 150, 26, 24, 34, mBrick, 'brick_apartments', '#9a5b42');

  // Belltown / South Lake Union / Queen Anne Mid-Rises (matching the photo's warm brick & yellow-accent apartments!)
  addBuilding(-90, 30, 30, 24, 28, mBrick, 'brick_apartments', '#9a5b42');
  addBuilding(-90, 90, 32, 24, 24, mYellow, 'terrace_midrise', '#ca8a04');
  addBuilding(-30, 90, 28, 24, 42, mConcrete, 'curved_condo', '#71717a');
  addBuilding(-30, 150, 28, 22, 32, mBrick, 'brick_apartments', '#9a5b42');
  addBuilding(-90, 150, 30, 24, 26, mYellow, 'terrace_midrise', '#d97706');
  addBuilding(-150, 30, 26, 24, 30, mBrick, 'brick_apartments', '#9a5b42');
  addBuilding(-150, 90, 28, 24, 26, mYellow, 'terrace_midrise', '#ca8a04');
  addBuilding(-150, 150, 26, 22, 24, mConcrete, 'terrace_midrise', '#64748b');
  addBuilding(-150, -90, 26, 22, 26, mBrick, 'brick_apartments', '#9a5b42');
  addBuilding(-90, -150, 28, 24, 32, mYellow, 'terrace_midrise', '#ca8a04');
  addBuilding(-30, -150, 26, 24, 46, mGlassTeal, 'stepped_highrise', '#0f766e');
  addBuilding(30, -150, 28, 24, 62, mGlassBlue, 'rainier_pedestal', '#2563eb');
  addBuilding(90, -150, 26, 24, 58, mGlassDark, 'slanted_glass', '#334155');

  // Far-West Belltown West Avenue blocks (-210 column)
  addBuilding(-210, -150, 24, 22, 22, mBrick, 'brick_apartments', '#9a5b42');
  addBuilding(-210, -90, 26, 22, 26, mYellow, 'terrace_midrise', '#ca8a04');
  addBuilding(-210, -30, 26, 24, 34, mConcrete, 'curved_condo', '#64748b');
  addBuilding(-210, 30, 24, 24, 28, mBrick, 'brick_apartments', '#9a5b42');
  addBuilding(-210, 90, 26, 24, 24, mYellow, 'terrace_midrise', '#ca8a04');
  addBuilding(-210, 150, 24, 22, 22, mConcrete, 'terrace_midrise', '#64748b');

  // Northern South Lake Union Row (-210 z row)
  addBuilding(-210, -210, 24, 22, 20, mBrick, 'brick_apartments', '#9a5b42');
  addBuilding(-150, -210, 26, 22, 26, mYellow, 'terrace_midrise', '#ca8a04');
  addBuilding(-90, -210, 28, 24, 36, mGlassTeal, 'curved_condo', '#0d9488');
  addBuilding(-30, -210, 26, 24, 48, mGlassBlue, 'slanted_glass', '#2563eb');
  addBuilding(30, -210, 28, 24, 54, mConcrete, 'stepped_highrise', '#64748b');
  addBuilding(90, -210, 26, 24, 42, mGlassDark, 'pyramid_tower', '#334155');
  addBuilding(150, -210, 24, 22, 34, mBrick, 'brick_apartments', '#9a5b42');

  // Expanded Fremont / North SLU Districts (-270 & -330 z rows)
  const expMats = [mGlassBlue, mGlassTeal, mGlassDark, mBrick, mYellow, mConcrete];
  const expStyles: BuildingStyle[] = [
    'curved_condo',
    'stepped_highrise',
    'slanted_glass',
    'brick_apartments',
    'terrace_midrise',
    'pyramid_tower',
    'rainier_pedestal',
  ];
  const expCols = ['#2563eb', '#0d9488', '#334155', '#9a5b42', '#ca8a04', '#64748b'];
  let bIdx = 0;
  for (const bz of [-270, -330]) {
    for (const bx of [-330, -270, -210, -150, -90, -30, 30, 90, 150]) {
      if (bx === -330 && bz === -270) continue; // Reserved for Emerald Armory · Fremont
      const m = expMats[bIdx % expMats.length];
      const st = expStyles[bIdx % expStyles.length];
      const h = bx >= -90 && bx <= 90 ? 38 + (bIdx % 5) * 14 : 22 + (bIdx % 4) * 7;
      addBuilding(bx, bz, 25 + (bIdx % 3) * 2, 22 + (bIdx % 2) * 2, h, m, st, expCols[bIdx % expCols.length]);
      bIdx++;
    }
  }

  // Expanded Ballard & Magnolia West Districts (-270 & -330 x columns, skip -330,-270 reserved for Emerald Armory North!)
  for (const bx of [-270, -330]) {
    for (const bz of [-210, -150, -90, -30, 30, 90, 150]) {
      const m = expMats[bIdx % expMats.length];
      const st = expStyles[(bIdx + 2) % expStyles.length];
      const h = 24 + (bIdx % 4) * 8;
      addBuilding(bx, bz, 24 + (bIdx % 3) * 2, 22 + (bIdx % 2) * 2, h, m, st, expCols[bIdx % expCols.length]);
      bIdx++;
    }
  }

  // North Capitol Hill & University District (-390 z row; top 3 rows -450, -510, -570 removed)
  for (const bz of [-390]) {
    for (const bx of [-450, -390, -330, -270, -210, -150, -90, -30, 30, 90, 150]) {
      if (isReservedLot(bx, bz)) continue;
      const m = expMats[bIdx % expMats.length];
      const st = expStyles[(bIdx + 1) % expStyles.length];
      const h = bx >= -90 && bx <= 90 ? 42 + (bIdx % 4) * 14 : 24 + (bIdx % 4) * 7;
      addBuilding(bx, bz, 25 + (bIdx % 3) * 2, 22 + (bIdx % 2) * 2, h, m, st, expCols[bIdx % expCols.length]);
      bIdx++;
    }
  }

  // Far-West Ballard & Sunset Hill (-390 & -450 x columns)
  for (const bx of [-390, -450]) {
    for (const bz of [-330, -270, -210, -150, -90, -30, 30, 90, 150, 210]) {
      const m = expMats[bIdx % expMats.length];
      const st = expStyles[(bIdx + 3) % expStyles.length];
      const h = 22 + (bIdx % 4) * 9;
      addBuilding(bx, bz, 24 + (bIdx % 3) * 2, 22 + (bIdx % 2) * 2, h, m, st, expCols[bIdx % expCols.length]);
      bIdx++;
    }
  }

  // Georgetown South / Beacon Hill Row (+210 z row)
  for (const bx of [-570, -510, -450, -390, -330, -270, -210, -150, -90, -30, 30, 90, 150]) {
    const m = expMats[bIdx % expMats.length];
    const st = expStyles[(bIdx + 4) % expStyles.length];
    const h = 20 + (bIdx % 3) * 8;
    addBuilding(bx, 210, 26, 22, h, m, st, expCols[bIdx % expCols.length]);
    bIdx++;
  }

  // West Ballard Shores & Magnolia Bluff (-510 & -570 x columns, trimmed below z = -420)
  for (const bx of [-510, -570]) {
    for (const bz of [-390, -330, -270, -210, -150, -90, -30, 30, 90, 150]) {
      const m = expMats[bIdx % expMats.length];
      const st = expStyles[(bIdx + 5) % expStyles.length];
      const h = 18 + (bIdx % 4) * 8;
      addBuilding(bx, bz, 24 + (bIdx % 2) * 2, 22 + (bIdx % 2) * 2, h, m, st, expCols[bIdx % expCols.length]);
      bIdx++;
    }
  }

  // === ICONIC LANDMARK 3: STADIUM DISTRICT (SoDo block 30, 150) ===
  const stadium = createStadiumArch();
  stadium.scale.set(0.58, 0.72, 0.58);
  stadium.position.set(30, 0, 150);
  scene.add(stadium);
  colliders.push({ minX: 9, maxX: 51, minZ: 134, maxZ: 166, maxY: 22, label: 'Stadium' });
  minimapBuildings.push({ x: 30, z: 150, w: 42, d: 32, color: '#94a3b8' });

  // === BAYSIDE GARAGE (Pay 'n' Spray at GARAGE_POS = 148, -30) ===
  const garageGroup = new THREE.Group();
  garageGroup.position.set(GARAGE_POS.x, 0, GARAGE_POS.z);
  const gRoof = new THREE.Mesh(
    new THREE.BoxGeometry(16, 1.2, 18),
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.7 })
  );
  gRoof.position.set(0, 6.2, 0);
  garageGroup.add(gRoof);
  const gBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 6.2, 18),
    new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.75 })
  );
  gBack.position.set(7.4, 3.1, 0);
  garageGroup.add(gBack);
  for (const gz of [-8.4, 8.4]) {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 6.2, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 })
    );
    pillar.position.set(-7.2, 3.1, gz);
    garageGroup.add(pillar);
  }
  const gSign = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3.5),
    new THREE.MeshStandardMaterial({ map: textures.garageSign, emissive: 0x332200, emissiveIntensity: 0.5, roughness: 0.4 })
  );
  gSign.rotation.y = -Math.PI / 2;
  gSign.position.set(-8.1, 6.5, 0);
  garageGroup.add(gSign);
  const bayFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 16),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 })
  );
  bayFloor.rotation.x = -Math.PI / 2;
  bayFloor.position.set(0, 0.1, 0);
  garageGroup.add(bayFloor);
  scene.add(garageGroup);

  // === WEAPON SHOPS (EMERALD ARMORY) ===
  for (const shop of WEAPON_SHOPS) {
    const shopGroup = new THREE.Group();
    const sy = groundHeightAt(shop.x, shop.z);
    shopGroup.position.set(shop.x, sy, shop.z);

    // Concrete foundation pad
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(15, 0.25, 11),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 })
    );
    pad.position.set(0, 0.1, 0);
    shopGroup.add(pad);

    // Main shop building behind counter
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x142228, roughness: 0.65, metalness: 0.22 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(13.5, 5.2, 6.2), wallMat);
    body.position.set(0, 2.6, -2.1);
    body.castShadow = true;
    body.receiveShadow = true;
    shopGroup.add(body);

    // Illuminated green glass display windows
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x064e3b,
      emissive: 0x047857,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.5,
    });
    for (const wx of [-4.2, 4.2]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 0.18), glassMat);
      win.position.set(wx, 2.2, 1.05);
      shopGroup.add(win);
    }

    // Overhang canopy & neon emerald trim
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(14.8, 0.75, 10.6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
    );
    roof.position.set(0, 5.4, 0.2);
    shopGroup.add(roof);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(15.0, 0.22, 10.8),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.4, roughness: 0.3 })
    );
    trim.position.set(0, 5.1, 0.2);
    shopGroup.add(trim);

    // Front sign facing open entrance
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, 2.7),
      new THREE.MeshStandardMaterial({ map: textures.armorySign, emissive: 0x052e20, emissiveIntensity: 0.65, roughness: 0.38 })
    );
    sign.position.set(0, 6.95, 4.8);
    shopGroup.add(sign);

    const signBack = sign.clone();
    signBack.rotation.y = Math.PI;
    signBack.position.set(0, 6.95, 4.72);
    shopGroup.add(signBack);

    // Walk-up counter pillars & glowing entrance ring
    for (const px of [-6.4, 6.4]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 5.1, 0.65),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4, metalness: 0.5 })
      );
      post.position.set(px, 2.55, 4.8);
      shopGroup.add(post);
    }

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.15, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.35 })
    );
    counter.position.set(0, 0.68, 1.5);
    shopGroup.add(counter);

    const markerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.0, 2.55, 28),
      new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    markerRing.rotation.x = -Math.PI / 2;
    markerRing.position.set(0, 0.28, 3.8);
    shopGroup.add(markerRing);

    scene.add(shopGroup);
    colliders.push({
      minX: shop.x - 6.8,
      maxX: shop.x + 6.8,
      minZ: shop.z - 5.2,
      maxZ: shop.z + 1.0,
      maxY: 6.5,
      label: shop.name,
    });
    minimapBuildings.push({ x: shop.x, z: shop.z, w: 14, d: 10, color: '#10b981' });
  }

  // === PLAYER STARTER HOUSE (Walkable Craftsman PNW Home at PLAYER_HOME_POS) ===
  {
    const home = new THREE.Group();
    home.position.set(PLAYER_HOME_POS.x, 0, PLAYER_HOME_POS.z);

    // Lush lawn plot + paved driveway leading south to street + front walkway
    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(38, 0.14, 34),
      new THREE.MeshStandardMaterial({ color: 0x3f6e33, roughness: 0.92 })
    );
    lawn.position.set(0, 0.05, 0);
    lawn.receiveShadow = true;
    home.add(lawn);

    const driveway = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 22),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
    );
    driveway.rotation.x = -Math.PI / 2;
    driveway.position.set(8.5, 0.14, 5.5);
    driveway.receiveShadow = true;
    home.add(driveway);

    const walk = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 10.5),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 })
    );
    walk.rotation.x = -Math.PI / 2;
    walk.position.set(-2.5, 0.14, 11.4);
    home.add(walk);

    // Materials (exterior Craftsman siding + warm cream interior walls + hardwood floor)
    const sidingMat = new THREE.MeshStandardMaterial({ color: 0x476a7a, roughness: 0.72 });
    const innerWallMat = new THREE.MeshStandardMaterial({ color: 0xefe9dc, roughness: 0.84 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 });
    const roofShingleMat = new THREE.MeshStandardMaterial({ color: 0x2c343d, roughness: 0.84 });
    const woodFloorMat = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.58 });
    const homeWinMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.3,
    });

    // Hardwood floor spanning entire walkable interior (x: -10.8..4.4, z: -5.5..6.5)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.24, 12.0), woodFloorMat);
    floor.position.set(-3.2, 0.12, 0.5);
    floor.receiveShadow = true;
    home.add(floor);

    // Woven living room area rug right under spawn area
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x1e4e5f, roughness: 0.92 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(-3.2, 0.25, 0.8);
    home.add(rug);

    // Hollow exterior walls with open 4.0m front doorway at local x = -4.5..-0.5, z = 6.3
    const addWall = (lx: number, ly: number, lz: number, w: number, h: number, d: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(lx, ly, lz);
      m.castShadow = !isSoftwareGl;
      m.receiveShadow = true;
      home.add(m);
    };
    // Back wall (with inner liner)
    addWall(-3.2, 3.8, -5.45, 15.6, 7.6, 0.45, sidingMat);
    addWall(-3.2, 3.8, -5.18, 14.9, 7.3, 0.1, innerWallMat);
    // West wall
    addWall(-10.85, 3.8, 0.5, 0.45, 7.6, 12.0, sidingMat);
    addWall(-10.58, 3.8, 0.5, 0.1, 7.3, 11.4, innerWallMat);
    // East wall
    addWall(4.45, 3.8, 0.5, 0.45, 7.6, 12.0, sidingMat);
    addWall(4.18, 3.8, 0.5, 0.1, 7.3, 11.4, innerWallMat);
    // Front-Left wall (x: -10.85..-4.5)
    addWall(-7.68, 3.8, 6.32, 6.35, 7.6, 0.45, sidingMat);
    addWall(-7.68, 3.8, 6.06, 6.1, 7.3, 0.1, innerWallMat);
    // Front-Right wall (x: -0.5..4.45)
    addWall(1.98, 3.8, 6.32, 4.95, 7.6, 0.45, sidingMat);
    addWall(1.98, 3.8, 6.06, 4.7, 7.3, 0.1, innerWallMat);
    // Doorway header above open 4.0m doorway
    addWall(-2.5, 5.75, 6.32, 4.2, 3.7, 0.48, sidingMat);
    // Door frame trim + open wooden front door swung inward
    addWall(-4.52, 1.95, 6.32, 0.16, 3.9, 0.56, trimMat);
    addWall(-0.48, 1.95, 6.32, 0.16, 3.9, 0.56, trimMat);
    addWall(-2.5, 3.9, 6.32, 4.2, 0.18, 0.56, trimMat);
    const openDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 3.6, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.48 })
    );
    openDoor.position.set(-4.35, 1.95, 5.25);
    openDoor.rotation.y = Math.PI * 0.42;
    home.add(openDoor);

    // Cozy interior furniture (sofa, coffee table, lamp, kitchen counter, framed picture)
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 1.45), sofaMat);
    sofaBase.position.set(-7.6, 0.58, -1.6);
    home.add(sofaBase);
    const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.15, 0.35), sofaMat);
    sofaBack.position.set(-7.6, 1.12, -2.18);
    home.add(sofaBack);
    const coffeeTable = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.55, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.55 })
    );
    coffeeTable.position.set(-7.6, 0.5, 0.25);
    home.add(coffeeTable);

    // Floor lamp with warm cozy indoor point light
    const lampStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.16, 2.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 })
    );
    lampStand.position.set(-9.6, 1.45, -3.5);
    home.add(lampStand);
    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.48, 0.55, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 1.4 })
    );
    lampShade.position.set(-9.6, 2.85, -3.5);
    home.add(lampShade);

    const interiorLight = new THREE.PointLight(0xffdfb0, 18, 22, 1.3);
    interiorLight.position.set(-3.2, 5.2, 0.8);
    home.add(interiorLight);

    // Kitchen counter along east interior wall
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.15, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 })
    );
    counter.position.set(3.2, 0.8, -1.8);
    home.add(counter);
    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.12, 5.3),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25 })
    );
    counterTop.position.set(3.2, 1.42, -1.8);
    home.add(counterTop);

    // Framed wall art on back wall
    const art = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.9, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.45 })
    );
    art.position.set(-2.5, 3.8, -5.08);
    home.add(art);

    // Walk-in attached parking garage on east side facing front driveway (x: 4.35..12.85, z: -5.25..4.25)
    const gFloor = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 0.24, 9.5),
      new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.86 })
    );
    gFloor.position.set(8.6, 0.12, -0.5);
    gFloor.receiveShadow = true;
    home.add(gFloor);

    // Subtle painted bike-bay mat inside garage floor
    const bikeBayMat = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
    );
    bikeBayMat.rotation.x = -Math.PI / 2;
    bikeBayMat.position.set(8.6, 0.245, -0.6);
    home.add(bikeBayMat);

    // Hollow back & east walls (siding outside, clean drywall inside)
    const gBackWall = new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.2, 0.45), sidingMat);
    gBackWall.position.set(8.6, 2.7, -5.05);
    gBackWall.castShadow = !isSoftwareGl;
    home.add(gBackWall);

    const gEastWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 9.5), sidingMat);
    gEastWall.position.set(12.63, 2.7, -0.5);
    gEastWall.castShadow = !isSoftwareGl;
    home.add(gEastWall);

    // Front lintel header & side piers framing open 6.4m wide garage doorway facing south driveway
    const gFrontHeader = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.55, 0.45), sidingMat);
    gFrontHeader.position.set(8.6, 4.52, 4.08);
    home.add(gFrontHeader);
    for (const px of [4.95, 12.25]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 3.75, 0.45), sidingMat);
      pier.position.set(px, 1.98, 4.08);
      home.add(pier);
    }

    // Rolled-up white slatted garage door visible tucked overhead inside the opening
    const rolledDoor = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.32, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 })
    );
    rolledDoor.position.set(8.6, 3.68, 3.45);
    home.add(rolledDoor);

    // Overhead warm garage ceiling light fixture & wooden workbench along back wall
    const gLight = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.12, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 1.5 })
    );
    gLight.position.set(8.6, 5.08, -0.4);
    home.add(gLight);

    const workbench = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.95, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x78502e, roughness: 0.78 })
    );
    workbench.position.set(8.6, 0.72, -4.3);
    home.add(workbench);

    const garageRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.55, 10.6), roofShingleMat);
    garageRoof.position.set(8.6, 5.45, -0.5);
    home.add(garageRoof);

    // Ceiling & pitched Craftsman gable roof above interior
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.35, 12.2), innerWallMat);
    ceiling.position.set(-3.2, 7.65, 0.5);
    home.add(ceiling);

    const roofGeo = new THREE.CylinderGeometry(0, 10.8, 4.4, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roofMesh = new THREE.Mesh(roofGeo, roofShingleMat);
    roofMesh.scale.set(1.22, 1.0, 0.96);
    roofMesh.position.set(-3.2, 9.9, 0.5);
    roofMesh.castShadow = !isSoftwareGl;
    home.add(roofMesh);

    // Chimney
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 4.2, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x7c4a38, roughness: 0.88 })
    );
    chimney.position.set(-8.6, 10.5, -2.0);
    home.add(chimney);

    // Front porch deck, columns & awning framing the open front doorway
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.28, 3.6), trimMat);
    porchDeck.position.set(-2.5, 0.14, 8.2);
    home.add(porchDeck);
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.38, 4.0), roofShingleMat);
    porchRoof.position.set(-2.5, 4.15, 8.2);
    home.add(porchRoof);
    for (const px of [-7.8, -4.7, -0.3, 2.8]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.9, 0.4), trimMat);
      col.position.set(px, 2.15, 9.6);
      home.add(col);
    }

    // Glowing exterior windows
    for (const wx of [-7.6, 1.9]) {
      const wLow = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 0.18), homeWinMat);
      wLow.position.set(wx, 2.4, 6.56);
      home.add(wLow);
      const wUp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 0.18), homeWinMat);
      wUp.position.set(wx, 5.8, 6.56);
      home.add(wUp);
      const wBack = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 0.18), homeWinMat);
      wBack.position.set(wx, 2.5, -5.68);
      home.add(wBack);
    }

    // Starter Home blue welcome ring right outside porch steps
    const homeRing = new THREE.Mesh(
      new THREE.RingGeometry(2.0, 2.55, 28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    homeRing.rotation.x = -Math.PI / 2;
    homeRing.position.set(-2.5, 0.18, 11.4);
    home.add(homeRing);

    // Yard evergreens
    const yardTree1 = createEvergreenTree(0.95);
    yardTree1.position.set(-14.5, 0.1, 8.5);
    home.add(yardTree1);
    const yardTree2 = createDeciduousTree(0.88, 0x5c943e);
    yardTree2.position.set(14.8, 0.1, 9.8);
    home.add(yardTree2);

    // Low white picket front fence segments (leaving driveway & front walk open!)
    const fenceLeft = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.1, 0.25), trimMat);
    fenceLeft.position.set(-12.5, 0.62, 15.8);
    home.add(fenceLeft);

    scene.add(home);

    // Individual wall colliders so the interior & 4.0m front doorway are 100% walkable!
    const hx = PLAYER_HOME_POS.x;
    const hz = PLAYER_HOME_POS.z;
    colliders.push(
      { minX: hx - 11.2, maxX: hx + 4.8, minZ: hz - 5.9, maxZ: hz - 5.0, maxY: 12, label: 'House Back Wall' },
      { minX: hx - 11.2, maxX: hx - 10.4, minZ: hz - 5.9, maxZ: hz + 6.7, maxY: 12, label: 'House West Wall' },
      { minX: hx + 4.1, maxX: hx + 4.9, minZ: hz - 5.9, maxZ: hz + 6.7, maxY: 12, label: 'House East Wall' },
      { minX: hx - 11.2, maxX: hx - 4.5, minZ: hz + 5.9, maxZ: hz + 6.7, maxY: 12, label: 'House Front Left' },
      { minX: hx - 0.5, maxX: hx + 4.9, minZ: hz + 5.9, maxZ: hz + 6.7, maxY: 12, label: 'House Front Right' },
      { minX: hx + 4.3, maxX: hx + 13.0, minZ: hz - 5.4, maxZ: hz - 4.75, maxY: 6.5, label: 'Garage Back Wall' },
      { minX: hx + 12.35, maxX: hx + 13.0, minZ: hz - 5.4, maxZ: hz + 4.4, maxY: 6.5, label: 'Garage East Wall' },
      { minX: hx + 4.3, maxX: hx + 5.55, minZ: hz + 3.8, maxZ: hz + 4.35, maxY: 6.5, label: 'Garage Front Left' },
      { minX: hx + 11.65, maxX: hx + 12.9, minZ: hz + 3.8, maxZ: hz + 4.35, maxY: 6.5, label: 'Garage Front Right' },
      { minX: hx + 6.3, maxX: hx + 10.9, minZ: hz - 4.8, maxZ: hz - 3.75, maxY: 1.4, label: 'Garage Workbench' },
      // Furniture light collision
      { minX: hx - 9.8, maxX: hx - 5.4, minZ: hz - 2.4, maxZ: hz - 0.8, maxY: 1.6, label: 'Sofa' },
      { minX: hx + 2.4, maxX: hx + 4.2, minZ: hz - 4.5, maxZ: hz + 0.9, maxY: 1.6, label: 'Kitchen Counter' }
    );
    minimapBuildings.push({ x: hx, z: hz, w: 22, d: 14, color: '#38bdf8' });
  }

  // === QUEEN ANNE SAFEHOUSE (Walkable House on Kerry Park plaza — enter for Mission 5 & Queen Anne Drop!) ===
  {
    const qx = QUEEN_ANNE_HOUSE_POS.x;
    const qz = QUEEN_ANNE_HOUSE_POS.z;
    const qHome = new THREE.Group();
    qHome.position.set(qx, 0, qz);

    // Exterior walkway & garden apron facing south toward street
    const qWalk = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 8.5),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82 })
    );
    qWalk.rotation.x = -Math.PI / 2;
    qWalk.position.set(0, 0.14, 9.0);
    qWalk.receiveShadow = true;
    qHome.add(qWalk);

    const qSidingMat = new THREE.MeshStandardMaterial({ color: 0x7c3f34, roughness: 0.74 });
    const qInnerMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.85 });
    const qTrimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
    const qRoofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86 });
    const qFloorMat = new THREE.MeshStandardMaterial({ color: 0x7c4f2e, roughness: 0.56 });
    const qWinMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.18,
      metalness: 0.25,
    });

    // Hardwood walkable floor (local x: -6.5..6.5, z: -5.0..5.0)
    const qFloor = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.24, 10.0), qFloorMat);
    qFloor.position.set(0, 0.12, 0);
    qFloor.receiveShadow = true;
    qHome.add(qFloor);

    // Emerald interior area rug
    const qRug = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.92 })
    );
    qRug.rotation.x = -Math.PI / 2;
    qRug.position.set(0, 0.25, -0.3);
    qHome.add(qRug);

    const addQWall = (lx: number, ly: number, lz: number, w: number, h: number, d: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(lx, ly, lz);
      m.castShadow = !isSoftwareGl;
      m.receiveShadow = true;
      qHome.add(m);
    };

    // Hollow exterior walls with wide 4.0m open front doorway at local x = -2.0..2.0, z = +5.0
    addQWall(0, 3.4, -4.9, 13.0, 6.8, 0.42, qSidingMat);
    addQWall(0, 3.4, -4.65, 12.2, 6.5, 0.1, qInnerMat);
    addQWall(-6.4, 3.4, 0, 0.42, 6.8, 10.0, qSidingMat);
    addQWall(-6.15, 3.4, 0, 0.1, 6.5, 9.4, qInnerMat);
    addQWall(6.4, 3.4, 0, 0.42, 6.8, 10.0, qSidingMat);
    addQWall(6.15, 3.4, 0, 0.1, 6.5, 9.4, qInnerMat);
    addQWall(-4.25, 3.4, 4.9, 4.5, 6.8, 0.42, qSidingMat);
    addQWall(-4.25, 3.4, 4.65, 4.2, 6.5, 0.1, qInnerMat);
    addQWall(4.25, 3.4, 4.9, 4.5, 6.8, 0.42, qSidingMat);
    addQWall(4.25, 3.4, 4.65, 4.2, 6.5, 0.1, qInnerMat);
    // Doorway header & white trim framing the open doorway
    addQWall(0, 5.25, 4.9, 4.2, 3.1, 0.44, qSidingMat);
    addQWall(-2.02, 1.85, 4.9, 0.18, 3.7, 0.54, qTrimMat);
    addQWall(2.02, 1.85, 4.9, 0.18, 3.7, 0.54, qTrimMat);
    addQWall(0, 3.72, 4.9, 4.24, 0.18, 0.54, qTrimMat);

    // Front wooden door swung open inward
    const qDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 3.45, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.45 })
    );
    qDoor.position.set(-1.9, 1.82, 3.9);
    qDoor.rotation.y = Math.PI * 0.42;
    qHome.add(qDoor);

    // Cozy safehouse furniture (sofa, wooden desk, warm lamp)
    const qSofaMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const qSofa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 1.3), qSofaMat);
    qSofa.position.set(-3.8, 0.58, -1.8);
    qHome.add(qSofa);
    const qSofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.12, 0.3), qSofaMat);
    qSofaBack.position.set(-3.8, 1.1, -2.35);
    qHome.add(qSofaBack);

    const qDesk = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.85, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.52 })
    );
    qDesk.position.set(3.8, 0.65, -2.1);
    qHome.add(qDesk);
    const qLamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.38, 0.48, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 1.5 })
    );
    qLamp.position.set(4.5, 1.3, -2.1);
    qHome.add(qLamp);

    const qLight = new THREE.PointLight(0xffe0b2, 18, 20, 1.3);
    qLight.position.set(0, 4.9, 0);
    qHome.add(qLight);

    // Ceiling & pitched Queen Anne slate roof
    const qCeiling = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.32, 10.2), qInnerMat);
    qCeiling.position.set(0, 6.85, 0);
    qHome.add(qCeiling);

    const qRoofGeo = new THREE.CylinderGeometry(0, 9.2, 3.8, 4);
    qRoofGeo.rotateY(Math.PI / 4);
    const qRoof = new THREE.Mesh(qRoofGeo, qRoofMat);
    qRoof.scale.set(1.22, 1.0, 0.94);
    qRoof.position.set(0, 8.8, 0);
    qRoof.castShadow = !isSoftwareGl;
    qHome.add(qRoof);

    // Covered front porch deck & columns
    const qPorch = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.24, 3.0), qTrimMat);
    qPorch.position.set(0, 0.12, 6.5);
    qHome.add(qPorch);
    const qPorchRoof = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.32, 3.3), qRoofMat);
    qPorchRoof.position.set(0, 3.9, 6.5);
    qHome.add(qPorchRoof);
    for (const px of [-4.4, -2.2, 2.2, 4.4]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.34, 3.65, 0.34), qTrimMat);
      col.position.set(px, 2.0, 7.8);
      qHome.add(col);
    }

    // Glowing front & back windows
    for (const wx of [-4.3, 4.3]) {
      const wf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.6, 0.18), qWinMat);
      wf.position.set(wx, 2.4, 5.14);
      qHome.add(wf);
      const wb = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 0.18), qWinMat);
      wb.position.set(wx, 2.4, -5.14);
      qHome.add(wb);
    }

    // Glowing emerald safehouse welcome ring right outside the open doorway
    const qRing = new THREE.Mesh(
      new THREE.RingGeometry(1.9, 2.45, 28),
      new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    qRing.rotation.x = -Math.PI / 2;
    qRing.position.set(0, 0.18, 8.6);
    qHome.add(qRing);

    scene.add(qHome);

    // Individual wall colliders leaving the 4.0m front doorway 100% open & walkable
    colliders.push(
      { minX: qx - 6.7, maxX: qx + 6.7, minZ: qz - 5.2, maxZ: qz - 4.5, maxY: 11, label: 'Queen Anne Back Wall' },
      { minX: qx - 6.7, maxX: qx - 6.0, minZ: qz - 5.2, maxZ: qz + 5.2, maxY: 11, label: 'Queen Anne West Wall' },
      { minX: qx + 6.0, maxX: qx + 6.7, minZ: qz - 5.2, maxZ: qz + 5.2, maxY: 11, label: 'Queen Anne East Wall' },
      { minX: qx - 6.7, maxX: qx - 2.0, minZ: qz + 4.5, maxZ: qz + 5.2, maxY: 11, label: 'Queen Anne Front Left' },
      { minX: qx + 2.0, maxX: qx + 6.7, minZ: qz + 4.5, maxZ: qz + 5.2, maxY: 11, label: 'Queen Anne Front Right' },
      // Furniture light collision
      { minX: qx - 5.6, maxX: qx - 2.0, minZ: qz - 2.6, maxZ: qz - 1.1, maxY: 1.6, label: 'Queen Anne Sofa' },
      { minX: qx + 2.4, maxX: qx + 5.2, minZ: qz - 2.8, maxZ: qz - 1.4, maxY: 1.5, label: 'Queen Anne Desk' }
    );
    minimapBuildings.push({ x: qx, z: qz, w: 14, d: 11, color: '#10b981' });
  }

  // === RESTAURANTS (6 SEATTLE DINING SPOTS — Eat Meal for $40 to restore full health) ===
  for (const rest of RESTAURANTS) {
    const rGroup = new THREE.Group();
    rGroup.position.set(rest.x, groundHeightAt(rest.x, rest.z), rest.z);
    const accentCol = new THREE.Color(rest.color);

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.24, 13),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
    );
    pad.position.set(0, 0.08, 0);
    rGroup.add(pad);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(13.8, 6.2, 8.8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 })
    );
    body.position.set(0, 3.2, -1.5);
    body.castShadow = !isSoftwareGl;
    body.receiveShadow = true;
    rGroup.add(body);

    const band = new THREE.Mesh(
      new THREE.BoxGeometry(14.1, 1.35, 9.1),
      new THREE.MeshStandardMaterial({ color: accentCol, roughness: 0.42 })
    );
    band.position.set(0, 5.85, -1.5);
    rGroup.add(band);

    // Warm lit dining room windows
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xfb923c,
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.25,
    });
    for (const wx of [-4.2, 0, 4.2]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.3, 0.16), winMat);
      win.position.set(wx, 2.1, 2.95);
      rGroup.add(win);
    }

    // Storefront awning + glowing orange entrance ring
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(13.8, 0.35, 2.8),
      new THREE.MeshStandardMaterial({ color: accentCol, emissive: accentCol, emissiveIntensity: 0.2, roughness: 0.48 })
    );
    awning.rotation.x = 0.22;
    awning.position.set(0, 3.85, 4.05);
    rGroup.add(awning);

    // Rooftop sign box
    const signBox = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 1.6, 0.5),
      new THREE.MeshStandardMaterial({ color: accentCol, emissive: accentCol, emissiveIntensity: 0.9, roughness: 0.35 })
    );
    signBox.position.set(0, 7.25, 2.6);
    rGroup.add(signBox);

    const eatRing = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.7, 28),
      new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    eatRing.rotation.x = -Math.PI / 2;
    eatRing.position.set(0, 0.26, 5.2);
    rGroup.add(eatRing);

    scene.add(rGroup);
    colliders.push({
      minX: rest.x - 7.1,
      maxX: rest.x + 7.1,
      minZ: rest.z - 6.0,
      maxZ: rest.z + 3.0,
      maxY: 8,
      label: rest.name,
    });
    minimapBuildings.push({ x: rest.x, z: rest.z, w: 14, d: 10, color: rest.color });
  }

  // === ICONIC LANDMARK 4: WATERFRONT PIER, HELIPAD, PORT CRANES & CARGO SHIP ===
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.86 });
  // Flush along east edge of the x=180 side road (road spans x=172..188) so zero concrete overlaps the road
  const heliPier = new THREE.Mesh(new THREE.BoxGeometry(40, 3.2, 42), pierMat);
  heliPier.position.set(208, -0.4, -60);
  heliPier.receiveShadow = true;
  scene.add(heliPier);

  const helipadPos = new THREE.Vector3(208, 1.24, -60);
  const wfPad = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), padMat);
  wfPad.rotation.x = -Math.PI / 2;
  wfPad.position.set(helipadPos.x, 1.24, helipadPos.z);
  scene.add(wfPad);

  // Port of Seattle container port gray ground scaled flush along the side road (x=188..230, z=-16..52)
  // Clears both the x=180 north-south road (x=172..188) and the z=60 east-west road (z=52..68)
  const cranePier = new THREE.Mesh(new THREE.BoxGeometry(42, 3.2, 68), pierMat);
  cranePier.position.set(209, -0.4, 18);
  cranePier.receiveShadow = true;
  scene.add(cranePier);

  for (const cz of [-6, 18, 42]) {
    const crane = createContainerCrane();
    crane.position.set(212, 1.2, cz);
    scene.add(crane);
  }

  // Moored container cargo ship in Elliott Bay
  const ship = createCargoShip();
  ship.position.set(268, -1.5, 18);
  scene.add(ship);

  // === ICONIC LANDMARK 5: FULL SEA-TAC INTERNATIONAL AIRPORT PENINSULA ===
  // Solid gray concrete parking lot & approach ground bridging the gap from the x=180 side road to Sea-Tac (zero ocean gap!)
  // Deck fills x: 198..228, z: 68..336 (top y = 1.26) — clears the z=60 city road (z=52..68)
  const airportParkSlab = new THREE.Mesh(new THREE.BoxGeometry(30, 3.2, 268), pierMat);
  airportParkSlab.position.set(213, -0.34, 202);
  airportParkSlab.receiveShadow = true;
  scene.add(airportParkSlab);

  // Smooth sloped drive-up ramp from the x=180 road curb (x=188, y=0.07) to the parking lot deck (x=198, y=1.26)
  const rampDx = 10;
  const rampDy = 1.26 - 0.07;
  const rampLen = Math.hypot(rampDx, rampDy);
  const rampAngle = Math.atan2(rampDy, rampDx);
  const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 3.2, 164), pierMat);
  rampSlab.rotation.z = rampAngle;
  rampSlab.position.set(
    193 + Math.sin(rampAngle) * 1.6,
    0.07 + rampDy * 0.5 - Math.cos(rampAngle) * 1.6,
    186
  );
  rampSlab.receiveShadow = true;
  scene.add(rampSlab);

  // Asphalt parking lot ground & roadways connecting Seattle highways (z=120, 180, 240) into Sea-Tac Airport
  const lotAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x2b313a, roughness: 0.88, metalness: 0.08 });
  const lotSurface = new THREE.Mesh(new THREE.PlaneGeometry(29, 164), lotAsphaltMat);
  lotSurface.rotation.x = -Math.PI / 2;
  lotSurface.position.set(212.5, 1.275, 186);
  lotSurface.receiveShadow = true;
  scene.add(lotSurface);

  // Sloped asphalt roadways up the ramp + flat roadways across the parking lot to the Sea-Tac curb
  const entryRoadDefs: [number, number][] = [
    [120, 16], // Airport North Approach (straight past ATC Tower to runway)
    [180, 22], // Main Sea-Tac Terminal Highway
    [240, 22], // South Terminal & Hangar Highway
  ];
  const centerDashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const stallLineMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  for (const [rz, rw] of entryRoadDefs) {
    // Sloped ramp strip (x = 188..198)
    const rStrip = new THREE.Mesh(new THREE.PlaneGeometry(rampLen + 0.15, rw), lotAsphaltMat);
    rStrip.rotation.order = 'ZYX';
    rStrip.rotation.x = -Math.PI / 2;
    rStrip.rotation.z = rampAngle;
    rStrip.position.set(193, 0.07 + rampDy * 0.5 + 0.02, rz);
    rStrip.receiveShadow = true;
    scene.add(rStrip);

    // Flat lane strip on parking lot deck (x = 198..228)
    const fStrip = new THREE.Mesh(new THREE.PlaneGeometry(30, rw), lotAsphaltMat);
    fStrip.rotation.x = -Math.PI / 2;
    fStrip.position.set(213, 1.28, rz);
    fStrip.receiveShadow = true;
    scene.add(fStrip);

    // Dashed yellow centerline guiding drivers onto the airport
    const rDash = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.35), centerDashMat);
    rDash.rotation.order = 'ZYX';
    rDash.rotation.x = -Math.PI / 2;
    rDash.rotation.z = rampAngle;
    rDash.position.set(193, 0.07 + rampDy * 0.5 + 0.04, rz);
    scene.add(rDash);
    for (const dx of [203, 211, 219]) {
      const fDash = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.35), centerDashMat);
      fDash.rotation.x = -Math.PI / 2;
      fDash.position.set(dx, 1.288, rz);
      scene.add(fDash);
    }
  }

  // Painted parking stall bays between the entry roadways (x = 200..216)
  for (const [zStart, zEnd] of [[134, 162], [198, 224]] as [number, number][]) {
    for (let sz = zStart; sz <= zEnd; sz += 4.6) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.24), stallLineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(207, 1.286, sz);
      scene.add(line);
    }
    const spine = new THREE.Mesh(new THREE.PlaneGeometry(0.28, zEnd - zStart), stallLineMat);
    spine.rotation.x = -Math.PI / 2;
    spine.position.set(207, 1.286, (zStart + zEnd) * 0.5);
    scene.add(spine);
  }

  // Low yellow curb marker bollards framing the north/south edges of the parking lot ramp
  const bollardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
  for (const bz of [105, 130, 168, 192, 228, 252, 267]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.15, 6), bollardMat);
    b.position.set(198.2, 1.82, bz);
    scene.add(b);
  }

  // Wide elevated deck over Elliott Bay (x: 226..438, z: 64..336, top surface y = 1.26)
  // Single main runway at x = 358 (342..374) with full clearance from nose-in gates and east fighter apron
  const airportSlab = new THREE.Mesh(new THREE.BoxGeometry(212, 3.2, 272), pierMat);
  airportSlab.position.set(332, -0.34, 200);
  airportSlab.receiveShadow = true;
  scene.add(airportSlab);

  // Single Main Runway 09 / 27 (x = 342..374, z = 80..320)
  const runwayTex = textures.runway;
  const rwyMat = new THREE.MeshStandardMaterial({ map: runwayTex, roughness: 0.84 });
  const mainRunway = new THREE.Mesh(new THREE.PlaneGeometry(32, 240), rwyMat);
  mainRunway.rotation.x = -Math.PI / 2;
  mainRunway.position.set(358, 1.29, 200);
  mainRunway.receiveShadow = true;
  scene.add(mainRunway);

  // Taxiway connectors linking Terminal Apron, the single runway, and the east fighter jet apron
  const taxiMat = new THREE.MeshStandardMaterial({ map: textures.taxiway, roughness: 0.86 });
  for (const tz of [110, 200, 290]) {
    const tw = new THREE.Mesh(new THREE.PlaneGeometry(14, 106), taxiMat);
    tw.rotation.x = -Math.PI / 2;
    tw.rotation.z = Math.PI / 2;
    tw.position.set(361, 1.275, tz);
    scene.add(tw);
  }

  // Painted parking pads on east apron for F-16, F-22, and F/A-18 beside the single runway
  const apronPadMat = new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.9 });
  for (const pz of [172, 224, 276]) {
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(32, 28), apronPadMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(406, 1.272, pz);
    pad.receiveShadow = true;
    scene.add(pad);
  }

  // Runway edge strobe lights along the single Sea-Tac runway
  const runwayLights = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const rwyBulbGeo = new THREE.SphereGeometry(0.42, 6, 6);
  const rwyLightCoords: [number, number][] = [];
  for (const rx of [340, 376]) {
    for (let rz = 88; rz <= 312; rz += 28) {
      rwyLightCoords.push([rx, rz]);
    }
  }
  const rwyInst = new THREE.InstancedMesh(rwyBulbGeo, runwayLights, rwyLightCoords.length);
  rwyLightCoords.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 1.55, lz);
    dummy.updateMatrix();
    rwyInst.setMatrixAt(i, dummy.matrix);
  });
  rwyInst.computeBoundingSphere();
  scene.add(rwyInst);

  // Airport International Terminal (curved roof + glass concourse + 3 jet bridges)
  const terminal = createAirportTerminal(textures.glassTerminal, textures.airportSign);
  terminal.position.set(250, 1.26, 200);
  scene.add(terminal);
  colliders.push({ minX: 228, maxX: 272, minZ: 144, maxZ: 256, maxY: 22, label: 'Sea-Tac Terminal' });
  minimapBuildings.push({ x: 250, z: 200, w: 44, d: 112, color: '#38bdf8' });

  // Air Traffic Control (ATC) Tower with spinning radar & strobe
  const atc = createControlTower();
  atc.group.position.set(254, 1.26, 102);
  scene.add(atc.group);
  colliders.push({ minX: 245, maxX: 263, minZ: 93, maxZ: 111, maxY: 66, label: 'ATC Tower' });
  minimapBuildings.push({ x: 254, z: 102, w: 16, d: 16, color: '#e2e8f0' });

  // Twin Aviation Hangars south of Terminal
  const hangarMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.56, metalness: 0.45 });
  const hangarRoofMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.42, metalness: 0.52 });
  for (const hz of [284, 314]) {
    const hBox = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 22), hangarMat);
    hBox.position.set(252, 7.26, hz);
    hBox.castShadow = !isSoftwareGl;
    scene.add(hBox);
    const hRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 11.5, 28, 12, 1, false, 0, Math.PI),
      hangarRoofMat
    );
    hRoof.rotation.z = Math.PI / 2;
    hRoof.scale.set(1, 0.42, 1);
    hRoof.position.set(252, 13.2, hz);
    scene.add(hRoof);
    colliders.push({ minX: 238, maxX: 266, minZ: hz - 11, maxZ: hz + 11, maxY: 16, label: 'Aviation Hangar' });
  }

  // Three Parked Commercial Aircraft NOSE-IN flush at the Sea-Tac Jet Bridge Docking Collars (tip x = 286.0)
  // Both models face +Z locally, so rotation.y = -Math.PI / 2 aims nose straight WEST into each bridge!
  const gateLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  for (const gz of [168, 200, 232]) {
    const leadLine = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.35), gateLineMat);
    leadLine.rotation.x = -Math.PI / 2;
    leadLine.position.set(300.5, 1.28, gz);
    scene.add(leadLine);
    const stopBar = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 5.2), gateLineMat);
    stopBar.rotation.x = -Math.PI / 2;
    stopBar.position.set(289.2, 1.282, gz);
    scene.add(stopBar);
  }

  // Gate 1 (North): Commercial Airliner (nose-in facing west)
  const airliner1 = createCommercialAirliner(0x0369a1);
  airliner1.scale.setScalar(0.68);
  airliner1.position.set(299.2, 1.26, 168);
  airliner1.rotation.y = -Math.PI / 2;
  scene.add(airliner1);

  // Gate 2 (Center Flagship): Sculpted Boeing 757-200 (nose-in facing west!)
  const boeing757 = createBoeing757(0x1e3a8a, 0xe11d48);
  boeing757.scale.setScalar(0.62);
  boeing757.position.set(300.6, 1.26, 200);
  boeing757.rotation.y = -Math.PI / 2;
  scene.add(boeing757);

  // Gate 3 (South): Commercial Airliner (nose-in facing west)
  const airliner2 = createCommercialAirliner(0x047857);
  airliner2.scale.setScalar(0.68);
  airliner2.position.set(299.2, 1.26, 232);
  airliner2.rotation.y = -Math.PI / 2;
  scene.add(airliner2);

  // Airport Fuel Depot cylindrical tanks
  const tankMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.35 });
  for (const tx of [276, 288]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 7.5, 16), tankMat);
    tank.position.set(tx, 5.0, 316);
    scene.add(tank);
  }

  // Airport Rescue Helipad
  const airportHelipadPos = new THREE.Vector3(256, 1.29, 128);
  const apPad = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), padMat);
  apPad.rotation.x = -Math.PI / 2;
  apPad.position.set(airportHelipadPos.x, 1.29, airportHelipadPos.z);
  scene.add(apPad);

  // Far Southeast Military Apron & Dedicated UH-60 Black Hawk Helipad
  const milConnector = new THREE.Mesh(new THREE.BoxGeometry(58, 3.2, 46), pierMat);
  milConnector.position.set(456, -0.34, 336);
  milConnector.receiveShadow = true;
  scene.add(milConnector);

  const milPadDeck = new THREE.Mesh(new THREE.BoxGeometry(60, 3.2, 60), pierMat);
  milPadDeck.position.set(BLACKHAWK_PAD_POS.x, -0.34, BLACKHAWK_PAD_POS.z);
  milPadDeck.receiveShadow = true;
  scene.add(milPadDeck);

  const milStripe = new THREE.Mesh(
    new THREE.RingGeometry(15.5, 17.2, 32),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
  );
  milStripe.rotation.x = -Math.PI / 2;
  milStripe.position.set(BLACKHAWK_PAD_POS.x, 1.285, BLACKHAWK_PAD_POS.z);
  scene.add(milStripe);

  const milHeliMark = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), padMat);
  milHeliMark.rotation.x = -Math.PI / 2;
  milHeliMark.position.set(BLACKHAWK_PAD_POS.x, 1.29, BLACKHAWK_PAD_POS.z);
  scene.add(milHeliMark);

  // Corner amber beacons on far Black Hawk military pad
  const milBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.9,
    roughness: 0.25,
  });
  for (const ox of [-27, 27]) {
    for (const oz of [-27, 27]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.1, 8), milBeaconMat);
      b.position.set(BLACKHAWK_PAD_POS.x + ox, 1.8, BLACKHAWK_PAD_POS.z + oz);
      scene.add(b);
    }
  }
  const milShack = new THREE.Mesh(
    new THREE.BoxGeometry(8, 3.6, 5.5),
    new THREE.MeshStandardMaterial({ color: 0x3b4439, roughness: 0.85 })
  );
  milShack.position.set(BLACKHAWK_PAD_POS.x + 21, 3.06, BLACKHAWK_PAD_POS.z - 21);
  scene.add(milShack);
  colliders.push({
    minX: BLACKHAWK_PAD_POS.x + 17,
    maxX: BLACKHAWK_PAD_POS.x + 25,
    minZ: BLACKHAWK_PAD_POS.z - 24,
    maxZ: BLACKHAWK_PAD_POS.z - 18,
    maxY: 6,
    label: 'Military Helipad Ops',
  });
  minimapBuildings.push({ x: BLACKHAWK_PAD_POS.x, z: BLACKHAWK_PAD_POS.z, w: 56, d: 56, color: '#475569' });

  // Dedicated Sikorsky SH-3 Sea King Helipad on Sea-Tac North Apron (x=300, z=90 — well clear of roads & runway!)
  const seaKingSeaTacPadPos = new THREE.Vector3(300, 1.29, 90);
  const skStPad = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), padMat);
  skStPad.rotation.x = -Math.PI / 2;
  skStPad.position.set(seaKingSeaTacPadPos.x, 1.288, seaKingSeaTacPadPos.z);
  scene.add(skStPad);
  const skStRing = new THREE.Mesh(
    new THREE.RingGeometry(12.2, 13.4, 32),
    new THREE.MeshBasicMaterial({ color: 0xe85d04, side: THREE.DoubleSide })
  );
  skStRing.rotation.x = -Math.PI / 2;
  skStRing.position.set(seaKingSeaTacPadPos.x, 1.29, seaKingSeaTacPadPos.z);
  scene.add(skStRing);
  for (const ox of [-11.5, 11.5]) {
    for (const oz of [-11.5, 11.5]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.85, 8), milBeaconMat);
      b.position.set(seaKingSeaTacPadPos.x + ox, 1.68, seaKingSeaTacPadPos.z + oz);
      scene.add(b);
    }
  }

  // Spawn points on the single Sea-Tac runway & east fighter jet apron
  const runwayPos = new THREE.Vector3(358, 1.29, 282);
  const jetSpawnPos = new THREE.Vector3(406, 1.29, 276);
  const f22SpawnPos = new THREE.Vector3(406, 1.29, 224);
  const f18SpawnPos = new THREE.Vector3(406, 1.29, 172);
  const blackhawkSpawnPos = new THREE.Vector3(BLACKHAWK_PAD_POS.x, 1.29, BLACKHAWK_PAD_POS.z);

  // === JOINT BASE PUGET — MILITARY BASE (South of Beacon Hill, west of Sea-Tac) ===
  const mbX = MILITARY_BASE_POS.x; // -260
  const mbZ = MILITARY_BASE_POS.z; // 342
  const mbW = 144;
  const mbD = 112;
  const mbHalfW = mbW / 2;
  const mbHalfD = mbD / 2;
  const mbBaseMat = new THREE.MeshStandardMaterial({ color: 0x4b514c, roughness: 0.9, metalness: 0.06 });
  const mbWallMat = new THREE.MeshStandardMaterial({ color: 0x60665e, roughness: 0.88, metalness: 0.08 });
  const mbOliveMat = new THREE.MeshStandardMaterial({ color: 0x3f4a3c, roughness: 0.82, metalness: 0.14 });
  const mbDarkMat = new THREE.MeshStandardMaterial({ color: 0x262b26, roughness: 0.72, metalness: 0.45 });
  const mbHazardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });
  const mbBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xef4444,
    emissiveIntensity: 2.3,
    roughness: 0.25,
  });

  // Paved access road connecting Main Gate (z=286) north to Beacon Hill road (z=240)
  const accessRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 52),
    new THREE.MeshStandardMaterial({ color: 0x363b40, roughness: 0.92 })
  );
  accessRoad.rotation.x = -Math.PI / 2;
  accessRoad.position.set(mbX, 0.06, mbZ - mbHalfD - 22);
  accessRoad.receiveShadow = true;
  scene.add(accessRoad);

  // Yellow center stripe on access road
  const accessStripe = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 48),
    mbHazardMat
  );
  accessStripe.rotation.x = -Math.PI / 2;
  accessStripe.position.set(mbX, 0.075, mbZ - mbHalfD - 22);
  scene.add(accessStripe);

  // Base concrete tarmac compound pad
  const mbPad = new THREE.Mesh(new THREE.BoxGeometry(mbW, 0.18, mbD), mbBaseMat);
  mbPad.position.set(mbX, 0.04, mbZ);
  mbPad.receiveShadow = true;
  scene.add(mbPad);

  // Perimeter blast walls with wide Main Gate opening at north side (x: mbX - 14 .. mbX + 14)
  const wallH = 4.2;
  const wallT = 1.6;
  const addMbWall = (wx: number, wz: number, ww: number, wd: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(ww, wallH, wd), mbWallMat);
    m.position.set(wx, wallH / 2, wz);
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
    colliders.push({
      minX: wx - ww / 2,
      maxX: wx + ww / 2,
      minZ: wz - wd / 2,
      maxZ: wz + wd / 2,
      maxY: wallH + 0.5,
      label: 'Military Base Wall',
    });
  };
  // South, West, East solid perimeter walls
  addMbWall(mbX, mbZ + mbHalfD, mbW, wallT);
  addMbWall(mbX - mbHalfW, mbZ, wallT, mbD);
  addMbWall(mbX + mbHalfW, mbZ, wallT, mbD);
  // North wall split around 28m main entrance gate
  const northSegW = (mbW - 28) / 2;
  addMbWall(mbX - mbHalfW + northSegW / 2, mbZ - mbHalfD, northSegW, wallT);
  addMbWall(mbX + mbHalfW - northSegW / 2, mbZ - mbHalfD, northSegW, wallT);

  // Main Gate pillars, overhead sign gantry & security guard booth
  for (const gx of [mbX - 14.2, mbX + 14.2]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 6.2, 2.6), mbOliveMat);
    pillar.position.set(gx, 3.1, mbZ - mbHalfD);
    pillar.castShadow = true;
    scene.add(pillar);
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 2.8), mbHazardMat);
    topCap.position.set(gx, 6.3, mbZ - mbHalfD);
    scene.add(topCap);
  }
  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(31, 1.35, 1.2), mbOliveMat);
  gateBeam.position.set(mbX, 6.85, mbZ - mbHalfD);
  gateBeam.castShadow = true;
  scene.add(gateBeam);
  const guardBooth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 4.2), mbOliveMat);
  guardBooth.position.set(mbX - 18.5, 1.7, mbZ - mbHalfD + 5.2);
  guardBooth.castShadow = true;
  scene.add(guardBooth);
  colliders.push({
    minX: mbX - 21.1,
    maxX: mbX - 15.9,
    minZ: mbZ - mbHalfD + 3.1,
    maxZ: mbZ - mbHalfD + 7.3,
    maxY: 3.6,
    label: 'Gatehouse',
  });

  // Command HQ / Barracks (SW quadrant)
  const hqX = mbX - 36;
  const hqZ = mbZ + 30;
  const hq = new THREE.Mesh(new THREE.BoxGeometry(44, 9.2, 22), mbOliveMat);
  hq.position.set(hqX, 4.6, hqZ);
  hq.castShadow = true;
  hq.receiveShadow = true;
  scene.add(hq);
  const hqRoof = new THREE.Mesh(new THREE.BoxGeometry(45.2, 0.7, 23.2), mbDarkMat);
  hqRoof.position.set(hqX, 9.5, hqZ);
  scene.add(hqRoof);
  colliders.push({ minX: hqX - 22, maxX: hqX + 22, minZ: hqZ - 11, maxZ: hqZ + 11, maxY: 10, label: 'Command HQ' });

  // Steel Watchtower (NW corner inside compound)
  const wtX = mbX - 56;
  const wtZ = mbZ - 36;
  for (const lx of [-2.2, 2.2]) {
    for (const lz of [-2.2, 2.2]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 15, 6), mbDarkMat);
      leg.position.set(wtX + lx, 7.5, wtZ + lz);
      scene.add(leg);
    }
  }
  const wtCab = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.6, 6.4), mbOliveMat);
  wtCab.position.set(wtX, 16.4, wtZ);
  wtCab.castShadow = true;
  scene.add(wtCab);
  const wtStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), mbBeaconMat);
  wtStrobe.position.set(wtX, 19.2, wtZ);
  scene.add(wtStrobe);
  colliders.push({ minX: wtX - 3.2, maxX: wtX + 3.2, minZ: wtZ - 3.2, maxZ: wtZ + 3.2, maxY: 18.5, label: 'Watchtower' });

  // Motor pool open hangar roof canopy (West side over Humvees)
  const mpX = mbX - 42;
  const mpZ = mbZ - 12;
  const mpRoof = new THREE.Mesh(new THREE.BoxGeometry(36, 0.65, 22), mbDarkMat);
  mpRoof.position.set(mpX, 6.2, mpZ);
  mpRoof.castShadow = true;
  scene.add(mpRoof);
  for (const px of [mpX - 16, mpX + 16]) {
    for (const pz of [mpZ - 9.5, mpZ + 9.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 6.2, 8), mbDarkMat);
      col.position.set(px, 3.1, pz);
      scene.add(col);
    }
  }

  // Military fuel storage tanks & ammo crates (SE corner)
  for (const fx of [mbX + 18, mbX + 28]) {
    const fTank = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 6.5, 14), mbOliveMat);
    fTank.position.set(fx, 3.3, mbZ + 36);
    fTank.castShadow = true;
    scene.add(fTank);
    colliders.push({ minX: fx - 3.2, maxX: fx + 3.2, minZ: mbZ + 32.8, maxZ: mbZ + 39.2, maxY: 6.6, label: 'Fuel Depot' });
  }

  // Military Base dedicated UH-60 Black Hawk Helipad (East side of compound)
  const militaryBaseHelipadPos = new THREE.Vector3(mbX + 42, 0.16, mbZ - 4);
  const mbRing = new THREE.Mesh(
    new THREE.RingGeometry(13.5, 15.0, 32),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
  );
  mbRing.rotation.x = -Math.PI / 2;
  mbRing.position.set(militaryBaseHelipadPos.x, 0.145, militaryBaseHelipadPos.z);
  scene.add(mbRing);
  const mbHeliDecal = new THREE.Mesh(new THREE.PlaneGeometry(21, 21), padMat);
  mbHeliDecal.rotation.x = -Math.PI / 2;
  mbHeliDecal.position.set(militaryBaseHelipadPos.x, 0.155, militaryBaseHelipadPos.z);
  scene.add(mbHeliDecal);

  // Corner yellow parking bay markings for tanks & Humvees
  for (const sx of [mbX - 52, mbX - 42, mbX - 32]) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.35), mbHazardMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(sx, 0.15, mbZ - 3.5);
    scene.add(stripe);
  }
  minimapBuildings.push({ x: hqX, z: hqZ, w: 44, d: 22, color: '#4d5d47' });
  minimapBuildings.push({ x: mpX, z: mpZ, w: 36, d: 22, color: '#3b4338' });

  // =====================================================================
  // === WASHINGTON, D.C. & THE WHITE HOUSE (West of Seattle via I-66) ===
  // =====================================================================
  const dcX = DC_POS.x;
  const dcZ = DC_POS.z;
  const whX = WHITE_HOUSE_POS.x;
  const whZ = WHITE_HOUSE_POS.z;

  // Wide paved connector highways linking Seattle (x=-600) straight into Washington, D.C. (x=-740)
  for (const cz of [-240, -120, -60, 0]) {
    const conn = new THREE.Mesh(new THREE.PlaneGeometry(148, ROAD_WIDTH), roadMatEW);
    conn.rotation.x = -Math.PI / 2;
    conn.position.set(-670, 0.068, cz);
    conn.receiveShadow = true;
    scene.add(conn);
  }

  // Washington, D.C. expanded concrete sidewalk slab (x: -1060..-720, z: -316..76)
  const dcSlab = new THREE.Mesh(new THREE.PlaneGeometry(340, 392), concreteMat);
  dcSlab.rotation.x = -Math.PI / 2;
  dcSlab.position.set(-890, 0.032, dcZ);
  dcSlab.receiveShadow = true;
  scene.add(dcSlab);

  // Expanded D.C. road grid: 5 NS avenues (-1040..-740) and 6 EW boulevards (-300..60)
  const dcNsAves = [-1040, -980, -920, -800, -740];
  const dcEwSts = [-300, -240, -120, -60, 0, 60];
  for (const ax of dcNsAves) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 376), roadMatNS);
    s.rotation.x = -Math.PI / 2;
    s.position.set(ax, 0.072, dcZ);
    s.receiveShadow = true;
    scene.add(s);
  }
  for (const sz of dcEwSts) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(316, ROAD_WIDTH), roadMatEW);
    s.rotation.x = -Math.PI / 2;
    s.position.set(-890, 0.07, sz);
    s.receiveShadow = true;
    scene.add(s);
  }
  for (const ax of dcNsAves) {
    for (const sz of dcEwSts) {
      const box = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH + 0.6, ROAD_WIDTH + 0.6), crossMat);
      box.rotation.x = -Math.PI / 2;
      box.position.set(ax, 0.08, sz);
      box.receiveShadow = true;
      scene.add(box);
    }
  }

  // Materials for neoclassical sandstone / marble D.C. landmarks
  const whStoneMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.68, metalness: 0.05 });
  const whTrimMat = new THREE.MeshStandardMaterial({ color: 0xe6e5e0, roughness: 0.62, metalness: 0.06 });
  const whSlateMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.72, metalness: 0.2 });
  const whWinGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x1c2c3c, roughness: 0.14, metalness: 0.55, clearcoat: 0.8 });
  const whIronMat = new THREE.MeshStandardMaterial({ color: 0x1a1f24, roughness: 0.45, metalness: 0.8 });
  const whFlowerRedMat = new THREE.MeshStandardMaterial({ color: 0xc81e2b, roughness: 0.78 });
  const whFlowerDarkRedMat = new THREE.MeshStandardMaterial({ color: 0x8f141e, roughness: 0.82 });
  const whPoolMat = new THREE.MeshPhysicalMaterial({ color: 0x3ea6d6, roughness: 0.08, metalness: 0.2, clearcoat: 1.0 });
  const whSprayMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.72, depthWrite: false });
  const dcLawnA = new THREE.MeshStandardMaterial({ color: 0x4f7d32, roughness: 0.92 });
  const dcLawnB = new THREE.MeshStandardMaterial({ color: 0x5c8b3b, roughness: 0.92 });

  // Procedural crisp American flag canvas texture
  const usFlagCanvas = document.createElement('canvas');
  usFlagCanvas.width = 256;
  usFlagCanvas.height = 140;
  const fctx = usFlagCanvas.getContext('2d')!;
  for (let i = 0; i < 13; i++) {
    fctx.fillStyle = i % 2 === 0 ? '#b91c1c' : '#f8fafc';
    fctx.fillRect(0, (i * 140) / 13, 256, 140 / 13 + 1);
  }
  fctx.fillStyle = '#1e3a8a';
  fctx.fillRect(0, 0, 102, 76);
  fctx.fillStyle = '#ffffff';
  for (let r = 0; r < 5; r++) {
    for (let col = 0; col < 6; col++) {
      fctx.fillRect(8 + col * 15, 7 + r * 14, 4, 4);
    }
  }
  const usFlagTex = new THREE.CanvasTexture(usFlagCanvas);
  const usFlagMat = new THREE.MeshStandardMaterial({ map: usFlagTex, side: THREE.DoubleSide, roughness: 0.55 });

  // === THE WHITE HOUSE (faithful to attached South Portico reference photo) ===
  // South Lawn with manicured mowing stripes spanning x: -910..-810, z: -222..-128
  const lawnW = 100;
  const lawnD = 94;
  const stripeCount = 12;
  const stripeW = lawnW / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const st = new THREE.Mesh(
      new THREE.PlaneGeometry(stripeW + 0.05, lawnD),
      i % 2 === 0 ? dcLawnA : dcLawnB
    );
    st.rotation.x = -Math.PI / 2;
    st.position.set(whX - lawnW / 2 + stripeW * (i + 0.5), 0.055, whZ - 8);
    st.receiveShadow = true;
    scene.add(st);
  }

  // Semicircular & Straight White House Limousine Parking Driveway (open access from z=-120 Pennsylvania Ave!)
  const driveMat = new THREE.MeshStandardMaterial({ map: textures.asphalt, roughness: 0.58, metalness: 0.08 });
  const whDriveApron = new THREE.Mesh(new THREE.PlaneGeometry(78, 12), driveMat);
  whDriveApron.rotation.x = -Math.PI / 2;
  whDriveApron.position.set(whX, 0.068, whZ + 33); // z = -132 (connects smoothly to limos & front gate)
  whDriveApron.receiveShadow = true;
  scene.add(whDriveApron);
  // Central entrance spur straight out onto z = -120 boulevard
  const whGateRoad = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), driveMat);
  whGateRoad.rotation.x = -Math.PI / 2;
  whGateRoad.position.set(whX, 0.069, whZ + 39); // spans z=-135..-117
  whGateRoad.receiveShadow = true;
  scene.add(whGateRoad);

  // Main White House Residence (facing +Z South Lawn)
  const whGroup = new THREE.Group();
  whGroup.position.set(whX, 0, whZ - 26); // centered around z = -191
  scene.add(whGroup);

  const whMainW = 54;
  const whMainD = 22;
  const whMainH = 16.2;

  // Rusticated ground base podium
  const whBase = new THREE.Mesh(new THREE.BoxGeometry(whMainW + 0.8, 3.8, whMainD + 0.8), whTrimMat);
  whBase.position.y = 1.9;
  whBase.castShadow = true;
  whBase.receiveShadow = true;
  whGroup.add(whBase);

  // Main white neoclassical facade block
  const whBody = new THREE.Mesh(new THREE.BoxGeometry(whMainW, whMainH - 3.6, whMainD), whStoneMat);
  whBody.position.y = 3.8 + (whMainH - 3.6) / 2;
  whBody.castShadow = true;
  whBody.receiveShadow = true;
  whGroup.add(whBody);

  // Horizontal cornice & roof balustrade parapet (iconic White House roofline!)
  const whCornice = new THREE.Mesh(new THREE.BoxGeometry(whMainW + 2.4, 0.85, whMainD + 2.4), whTrimMat);
  whCornice.position.y = whMainH + 0.25;
  whGroup.add(whCornice);
  // Roof parapet solid top rail + balusters along front & back
  for (const sz of [-1, 1]) {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(whMainW + 1.4, 0.32, 0.55), whStoneMat);
    topRail.position.set(0, whMainH + 2.05, sz * (whMainD / 2 + 0.45));
    whGroup.add(topRail);
    for (let bx = -whMainW / 2 + 1; bx <= whMainW / 2 - 1; bx += 1.65) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.35, 0.32), whStoneMat);
      bal.position.set(bx, whMainH + 1.3, sz * (whMainD / 2 + 0.45));
      whGroup.add(bal);
    }
  }
  // Low slate hipped roof deck + 4 white chimneys
  const whRoof = new THREE.Mesh(new THREE.BoxGeometry(whMainW - 2.5, 1.4, whMainD - 2.5), whSlateMat);
  whRoof.position.y = whMainH + 0.9;
  whGroup.add(whRoof);
  for (const chx of [-16, -7.5, 7.5, 16]) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 1.4), whStoneMat);
    ch.position.set(chx, whMainH + 2.2, 1.5);
    ch.castShadow = true;
    whGroup.add(ch);
  }

  // Tall recessed sash windows flanking both sides of the South Portico (front +Z and rear -Z)
  for (const faceZ of [1, -1]) {
    for (const wx of [-22, -17.2, -12.4, 12.4, 17.2, 22]) {
      // Lower tall window (State Floor)
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.7, 0.25), whWinGlassMat);
      w1.position.set(wx, 6.8, faceZ * (whMainD / 2 + 0.04));
      whGroup.add(w1);
      const ped1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 0.48), whTrimMat);
      ped1.position.set(wx, 8.85, faceZ * (whMainD / 2 + 0.1));
      whGroup.add(ped1);
      // Upper window (Residence Floor)
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.1, 0.25), whWinGlassMat);
      w2.position.set(wx, 12.2, faceZ * (whMainD / 2 + 0.04));
      whGroup.add(w2);
      const sill2 = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.28, 0.42), whTrimMat);
      sill2.position.set(wx, 10.55, faceZ * (whMainD / 2 + 0.08));
      whGroup.add(sill2);
      // Ground arched window
      const wg = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.3, 0.22), whWinGlassMat);
      wg.position.set(wx, 1.9, faceZ * (whMainD / 2 + 0.42));
      whGroup.add(wg);
    }
  }

  // === SIGNATURE SEMICIRCULAR SOUTH PORTICO (6 Tall Ionic Columns + Balcony + Wrought Iron Railing) ===
  const porticoZ = whMainD / 2;
  const porticoR = 9.2;
  // Ground podium drum under portico
  const porticoBase = new THREE.Mesh(
    new THREE.CylinderGeometry(porticoR + 0.4, porticoR + 0.5, 3.9, 24, 1, false, -Math.PI / 2, Math.PI),
    whTrimMat
  );
  porticoBase.rotation.y = Math.PI / 2;
  porticoBase.position.set(0, 1.95, porticoZ);
  porticoBase.receiveShadow = true;
  whGroup.add(porticoBase);

  // Dark arched doorways along portico base
  for (const angle of [-0.55, 0, 0.55]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.8, 0.35), whWinGlassMat);
    door.position.set(Math.sin(angle) * (porticoR + 0.3), 1.45, porticoZ + Math.cos(angle) * (porticoR + 0.3));
    door.rotation.y = angle;
    whGroup.add(door);
  }
  // Curved inner wall of upper portico
  const porticoWall = new THREE.Mesh(
    new THREE.CylinderGeometry(porticoR - 2.2, porticoR - 2.2, 12.2, 24, 1, false, -Math.PI / 2, Math.PI),
    whStoneMat
  );
  porticoWall.rotation.y = Math.PI / 2;
  porticoWall.position.set(0, 9.9, porticoZ);
  whGroup.add(porticoWall);
  // Windows on curved inner wall (State + Residence floor)
  for (const angle of [-0.62, 0, 0.62]) {
    const cw1 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.3, 0.22), whWinGlassMat);
    cw1.position.set(Math.sin(angle) * (porticoR - 2.1), 6.8, porticoZ + Math.cos(angle) * (porticoR - 2.1));
    cw1.rotation.y = angle;
    whGroup.add(cw1);
    const cw2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.8, 0.22), whWinGlassMat);
    cw2.position.set(Math.sin(angle) * (porticoR - 2.1), 12.0, porticoZ + Math.cos(angle) * (porticoR - 2.1));
    cw2.rotation.y = angle;
    whGroup.add(cw2);
  }

  // 6 tall white Ionic columns around semicircular South Portico
  for (let i = 0; i < 6; i++) {
    const a = -1.08 + (i / 5) * 2.16;
    const cx = Math.sin(a) * (porticoR - 0.35);
    const cz = porticoZ + Math.cos(a) * (porticoR - 0.35);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 11.4, 14), whStoneMat);
    col.position.set(cx, 9.6, cz);
    col.castShadow = true;
    whGroup.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 1.55), whTrimMat);
    cap.position.set(cx, 15.35, cz);
    whGroup.add(cap);
  }

  // Curved Truman Balcony slab + dark wrought-iron railing at 2nd floor
  const balcony = new THREE.Mesh(
    new THREE.CylinderGeometry(porticoR + 0.15, porticoR + 0.15, 0.45, 24, 1, false, -Math.PI / 2, Math.PI),
    whTrimMat
  );
  balcony.rotation.y = Math.PI / 2;
  balcony.position.set(0, 9.7, porticoZ);
  whGroup.add(balcony);
  const balRail = new THREE.Mesh(
    new THREE.CylinderGeometry(porticoR + 0.05, porticoR + 0.05, 1.05, 24, 1, true, -Math.PI / 2, Math.PI),
    whIronMat
  );
  balRail.rotation.y = Math.PI / 2;
  balRail.position.set(0, 10.42, porticoZ);
  whGroup.add(balRail);

  // Curved top entablature & balustrade crown capping South Portico
  const pCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(porticoR + 0.75, porticoR + 0.55, 1.15, 26, 1, false, -Math.PI / 2, Math.PI),
    whStoneMat
  );
  pCrown.rotation.y = Math.PI / 2;
  pCrown.position.set(0, 16.25, porticoZ);
  pCrown.castShadow = true;
  whGroup.add(pCrown);
  const pTopBal = new THREE.Mesh(
    new THREE.CylinderGeometry(porticoR + 0.4, porticoR + 0.4, 1.35, 26, 1, true, -Math.PI / 2, Math.PI),
    whTrimMat
  );
  pTopBal.rotation.y = Math.PI / 2;
  pTopBal.position.set(0, 17.45, porticoZ);
  whGroup.add(pTopBal);

  // Low white East & West Wing Colonnades flanking the residence
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(19, 6.2, 12), whStoneMat);
    wing.position.set(sx * (whMainW / 2 + 9.5), 3.1, -1.5);
    wing.castShadow = true;
    wing.receiveShadow = true;
    whGroup.add(wing);
    const wCap = new THREE.Mesh(new THREE.BoxGeometry(19.8, 0.75, 12.8), whTrimMat);
    wCap.position.set(sx * (whMainW / 2 + 9.5), 6.5, -1.5);
    whGroup.add(wCap);
    for (let cx = 0; cx < 4; cx++) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5.2, 10), whStoneMat);
      col.position.set(sx * (whMainW / 2 + 3 + cx * 4.2), 2.7, 4.9);
      whGroup.add(col);
    }
  }

  // Rooftop American Flagpole
  const roofPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 14, 8), whStoneMat);
  roofPole.position.set(0, whMainH + 8.5, 0);
  whGroup.add(roofPole);
  const roofFlag = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.1), usFlagMat);
  roofFlag.position.set(2.9, whMainH + 13.7, 0);
  whGroup.add(roofFlag);

  // Tall Foreground South Lawn American Flagpole (matches reference photo right side!)
  const fgPoleX = whX + 16;
  const fgPoleZ = whZ + 12;
  const fgPole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 24, 10), whStoneMat);
  fgPole.position.set(fgPoleX, 12, fgPoleZ);
  fgPole.castShadow = true;
  scene.add(fgPole);
  const fgFlag = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.0), usFlagMat);
  fgFlag.position.set(fgPoleX + 3.65, 21.4, fgPoleZ);
  fgFlag.rotation.y = -0.18;
  scene.add(fgFlag);

  // South Lawn Circular White Fountain Basin + Tall Water Jets + Crimson-Red Flowerbed Ring (matches photo!)
  const ftnX = whX;
  const ftnZ = whZ + 14;
  // Vibrant crimson flowerbed bordering the fountain
  const flowerBedOuter = new THREE.Mesh(new THREE.RingGeometry(8.1, 10.6, 32), whFlowerRedMat);
  flowerBedOuter.rotation.x = -Math.PI / 2;
  flowerBedOuter.position.set(ftnX, 0.18, ftnZ);
  scene.add(flowerBedOuter);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(0.75 + (i % 3) * 0.16, 8, 6),
      i % 2 === 0 ? whFlowerRedMat : whFlowerDarkRedMat
    );
    bush.position.set(ftnX + Math.cos(a) * 9.3, 0.45, ftnZ + Math.sin(a) * 9.3);
    bush.scale.set(1.2, 0.72, 1.2);
    scene.add(bush);
  }
  // White stone circular fountain rim & shimmering water basin
  const ftnRim = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.52, 10, 32), whStoneMat);
  ftnRim.rotation.x = Math.PI / 2;
  ftnRim.position.set(ftnX, 0.48, ftnZ);
  scene.add(ftnRim);
  const ftnWater = new THREE.Mesh(new THREE.CircleGeometry(7.4, 32), whPoolMat);
  ftnWater.rotation.x = -Math.PI / 2;
  ftnWater.position.set(ftnX, 0.36, ftnZ);
  scene.add(ftnWater);
  // Central tall frothy water plume + 6 flanking angled spray jets
  const plume = new THREE.Mesh(new THREE.ConeGeometry(1.15, 7.2, 12), whSprayMat);
  plume.position.set(ftnX, 3.8, ftnZ);
  scene.add(plume);
  const plumeInner = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.65, 8.6, 10), whSprayMat);
  plumeInner.position.set(ftnX, 4.4, ftnZ);
  scene.add(plumeInner);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 2.8, 6), whSprayMat);
    jet.position.set(ftnX + Math.cos(a) * 4.5, 1.5, ftnZ + Math.sin(a) * 4.5);
    jet.rotation.z = Math.cos(a) * 0.25;
    jet.rotation.x = -Math.sin(a) * 0.25;
    scene.add(jet);
  }

  // Wrought-iron White House perimeter fence with wide open front drive-in gate at x: whX-12..whX+12
  const addWhFence = (fx: number, fz: number, fw: number, fd: number) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(fw, 2.4, fd), whIronMat);
    f.position.set(fx, 1.2, fz);
    scene.add(f);
    colliders.push({
      minX: fx - fw / 2,
      maxX: fx + fw / 2,
      minZ: fz - fd / 2,
      maxZ: fz + fd / 2,
      maxY: 2.8,
      label: 'White House Fence',
    });
  };
  addWhFence(whX, whZ - 54, 100, 0.6); // North back fence
  addWhFence(whX - 50, whZ - 9, 0.6, 90); // West fence
  addWhFence(whX + 50, whZ - 9, 0.6, 90); // East fence
  addWhFence(whX - 31, whZ + 36, 38, 0.6); // South-west fence (leaves 24m open gate!)
  addWhFence(whX + 31, whZ + 36, 38, 0.6); // South-east fence
  // Stone gate piers flanking the White House limousine gate
  for (const gx of [whX - 12.6, whX + 12.6]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.6, 1.6), whStoneMat);
    pier.position.set(gx, 1.8, whZ + 36);
    pier.castShadow = true;
    scene.add(pier);
  }

  // Framing lush trees on East & West sides of the White House (leaving South Portico view wide open!)
  for (const [tx, tz, sc, ev] of [
    [whX - 32, whZ - 14, 1.4, false],
    [whX - 28, whZ - 4, 1.25, false],
    [whX + 28, whZ - 14, 1.45, false],
    [whX + 34, whZ - 4, 1.35, false],
    [whX - 39, whZ + 8, 1.5, true],
    [whX + 41, whZ + 8, 1.4, false],
    [whX - 36, whZ - 40, 1.35, true],
    [whX + 36, whZ - 40, 1.35, true],
  ] as [number, number, number, boolean][]) {
    const tr = ev ? createEvergreenTree(sc) : createDeciduousTree(sc, 0x2f5f24);
    tr.position.set(tx, 0, tz);
    scene.add(tr);
  }

  // White House Mansion & Wings Colliders
  colliders.push({
    minX: whX - 28,
    maxX: whX + 28,
    minZ: whZ - 37.5,
    maxZ: whZ - 14,
    maxY: 18,
    label: 'The White House',
  });
  colliders.push({
    minX: whX - 46,
    maxX: whX - 27,
    minZ: whZ - 33,
    maxZ: whZ - 21,
    maxY: 7,
    label: 'White House West Wing',
  });
  colliders.push({
    minX: whX + 27,
    maxX: whX + 46,
    minZ: whZ - 33,
    maxZ: whZ - 21,
    maxY: 7,
    label: 'White House East Wing',
  });
  minimapBuildings.push({ x: whX, z: whZ - 26, w: 54, d: 22, color: '#f8fafc' });
  minimapBuildings.push({ x: whX - 36, z: whZ - 27, w: 18, d: 12, color: '#e2e8f0' });
  minimapBuildings.push({ x: whX + 36, z: whZ - 27, w: 18, d: 12, color: '#e2e8f0' });

  // === NATIONAL MALL & WASHINGTON MONUMENT (z = -30, directly south of White House) ===
  const mallLawn = new THREE.Mesh(new THREE.PlaneGeometry(100, 42), dcLawnA);
  mallLawn.rotation.x = -Math.PI / 2;
  mallLawn.position.set(dcX, 0.055, -30);
  mallLawn.receiveShadow = true;
  scene.add(mallLawn);

  // Reflecting Pool pointing straight from White House vista to the Washington Monument
  const refPoolRim = new THREE.Mesh(new THREE.BoxGeometry(14, 0.35, 22), whTrimMat);
  refPoolRim.position.set(dcX - 22, 0.12, -30);
  scene.add(refPoolRim);
  const refPoolWater = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 19.6), whPoolMat);
  refPoolWater.rotation.x = -Math.PI / 2;
  refPoolWater.position.set(dcX - 22, 0.31, -30);
  scene.add(refPoolWater);

  // Tall tapered Washington Monument Obelisk with pyramidion tip + red aircraft beacon
  const monX = dcX + 16;
  const monZ = -30;
  const monBase = new THREE.Mesh(new THREE.BoxGeometry(11, 1.4, 11), whTrimMat);
  monBase.position.set(monX, 0.7, monZ);
  scene.add(monBase);
  const monShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.4, 62, 4), whStoneMat);
  monShaft.rotation.y = Math.PI / 4;
  monShaft.position.set(monX, 32, monZ);
  monShaft.castShadow = true;
  scene.add(monShaft);
  const monTip = new THREE.Mesh(new THREE.ConeGeometry(2.6, 7.2, 4), whStoneMat);
  monTip.rotation.y = Math.PI / 4;
  monTip.position.set(monX, 66.6, monZ);
  scene.add(monTip);
  const monBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), mbBeaconMat);
  monBeacon.position.set(monX, 70.6, monZ);
  scene.add(monBeacon);
  colliders.push({ minX: monX - 5.5, maxX: monX + 5.5, minZ: monZ - 5.5, maxZ: monZ + 5.5, maxY: 68, label: 'Washington Monument' });
  minimapBuildings.push({ x: monX, z: monZ, w: 9, d: 9, color: '#ffffff' });

  // Realistic Seattle-style skyline surrounding expanded Washington, D.C. (White House & (-860,-270) Armory stay clear)
  addBuilding(-950, -180, 28, 30, 64, mGlassBlue, 'slanted_glass', '#2563eb', 'K Street Glass Tower');
  addBuilding(-770, -180, 28, 30, 72, mGlassDark, 'stepped_highrise', '#334155', 'Penn Ave Plaza');
  addBuilding(-950, -90, 26, 26, 48, mGlassTeal, 'curved_condo', '#0d9488', 'Farragut West Condos');
  addBuilding(-770, -90, 26, 26, 56, mConcrete, 'rainier_pedestal', '#64748b', 'Metro Center Tower');
  addBuilding(-950, -30, 26, 24, 34, mBrick, 'brick_apartments', '#9a5b42', 'Foggy Bottom Apartments');
  addBuilding(-770, -30, 26, 26, 62, mGlassBlue, 'pyramid_tower', '#2563eb', 'Capitol Spire');
  // South row along z = 30 (Seattle brick, terrace, and glass towers)
  addBuilding(-950, 30, 28, 22, 30, mYellow, 'terrace_midrise', '#ca8a04', 'Mall Terrace');
  addBuilding(-860, 32, 30, 26, 84, mGlassDark, 'columbia', '#1e293b', 'Independence Center');
  addBuilding(-770, 30, 28, 22, 38, mBrick, 'brick_apartments', '#9a5b42', 'Union Flats');
  // North Dupont / K Street row (z = -270, leaving center (-860,-270) open for Emerald Armory · Washington, D.C.!)
  addBuilding(-1010, -270, 26, 24, 42, mConcrete, 'curved_condo', '#64748b', 'Dupont Circle West');
  addBuilding(-950, -270, 26, 24, 58, mGlassTeal, 'stepped_highrise', '#0d9488', 'McPherson Tower');
  addBuilding(-770, -270, 26, 24, 66, mGlassBlue, 'slanted_glass', '#2563eb', 'Franklin Square Spire');
  // Expanded West End column (x = -1010)
  addBuilding(-1010, -180, 26, 26, 52, mBrick, 'brick_apartments', '#9a5b42', 'West End Flats');
  addBuilding(-1010, -90, 26, 24, 46, mYellow, 'terrace_midrise', '#ca8a04', 'Georgetown East Lofts');
  addBuilding(-1010, -30, 26, 24, 70, mGlassDark, 'rainier_pedestal', '#334155', 'Potomac Center');
  addBuilding(-1010, 30, 26, 22, 36, mGlassTeal, 'pyramid_tower', '#0d9488', 'Tidal Basin Condos');
  // Extra flanking mid-rises along far east/west corners
  addBuilding(-710, -180, 24, 24, 44, mYellow, 'terrace_midrise', '#ca8a04', 'East Capitol Terrace');
  addBuilding(-710, -90, 24, 24, 38, mBrick, 'brick_apartments', '#9a5b42', 'Chinatown Lofts');
  addBuilding(-710, 30, 24, 22, 54, mGlassBlue, 'curved_condo', '#2563eb', 'Southwest Plaza');
  addBuilding(-890, 30, 24, 22, 28, mConcrete, 'terrace_midrise', '#64748b');
  addBuilding(-830, 30, 24, 22, 32, mYellow, 'brick_apartments', '#ca8a04');

  // Street lamps along Washington, D.C. Pennsylvania Avenue
  for (const lx of [-960, -900, -820, -760]) {
    for (const lz of [-110, -70, -50, -10]) {
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 6.8, 6), whIronMat);
      lp.position.set(lx, 3.4, lz);
      scene.add(lp);
      const lb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), streetLightsMat);
      lb.position.set(lx, 7.0, lz);
      scene.add(lb);
    }
  }

  // ================================================================================
  // === WASHINGTON, D.C. INTERNATIONAL AIRPORT & JOINT BASE ANDREWS MILITARY BASE ===
  // Massive 580m x 660m airfield west of D.C. (x: -1690..-1110, z: -410..250)
  // Completely separated from city streets (zero roads connecting into runways!)
  // ================================================================================
  const dcaW = DC_AIRPORT_BOUNDS.maxX - DC_AIRPORT_BOUNDS.minX; // 580
  const dcaD = DC_AIRPORT_BOUNDS.maxZ - DC_AIRPORT_BOUNDS.minZ; // 660
  const dcaCx = DC_AIRPORT_POS.x; // -1400
  const dcaCz = DC_AIRPORT_POS.z; // -80

  // Commercial East Tarmac Apron (x: -1415..-1110, z: -410..250)
  const dcaComSlab = new THREE.Mesh(new THREE.PlaneGeometry(305, dcaD), concreteMat);
  dcaComSlab.rotation.x = -Math.PI / 2;
  dcaComSlab.position.set(-1262.5, 0.045, dcaCz);
  dcaComSlab.receiveShadow = true;
  scene.add(dcaComSlab);

  // Military West Airfield Tarmac (Joint Base Andrews: x: -1690..-1415, z: -410..250)
  const dcaMilMat = new THREE.MeshStandardMaterial({ color: 0x454d44, roughness: 0.9, metalness: 0.08 });
  const dcaMilSlab = new THREE.Mesh(new THREE.PlaneGeometry(275, dcaD), dcaMilMat);
  dcaMilSlab.rotation.x = -Math.PI / 2;
  dcaMilSlab.position.set(-1552.5, 0.048, dcaCz);
  dcaMilSlab.receiveShadow = true;
  scene.add(dcaMilSlab);

  // Subtle perimeter security curb framing the massive airport (clean separation from surrounding grass & D.C.)
  const dcaPerimeterMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.72, metalness: 0.25 });
  const dcaHazardLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  for (const pz of [DC_AIRPORT_BOUNDS.minZ + 1, DC_AIRPORT_BOUNDS.maxZ - 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(dcaW, 2.6, 1.4), dcaPerimeterMat);
    wall.position.set(dcaCx, 1.3, pz);
    scene.add(wall);
  }
  for (const px of [DC_AIRPORT_BOUNDS.minX + 1, DC_AIRPORT_BOUNDS.maxX - 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, dcaD), dcaPerimeterMat);
    wall.position.set(px, 1.3, dcaCz);
    scene.add(wall);
  }
  // Security divider stripe between Commercial International & Military Airfield (x = -1415)
  const dcaDivider = new THREE.Mesh(new THREE.PlaneGeometry(1.4, dcaD - 20), dcaHazardLineMat);
  dcaDivider.rotation.x = -Math.PI / 2;
  dcaDivider.position.set(-1415, 0.075, dcaCz);
  scene.add(dcaDivider);

  // THREE HUGE 560m × 36m PARALLEL RUNWAYS (2 Commercial International + 1 Military Tactical)
  const dcaRunwayXs = [-1305, -1375, -1485]; // 01R/19L, 01L/19R, 01M/19M (Military)
  for (const rx of dcaRunwayXs) {
    const rwy = new THREE.Mesh(new THREE.PlaneGeometry(36, 560), rwyMat);
    rwy.rotation.x = -Math.PI / 2;
    rwy.position.set(rx, 0.085, dcaCz);
    rwy.receiveShadow = true;
    scene.add(rwy);
  }

  // Five wide yellow-lined cross-taxiways linking terminal apron, all 3 runways, and military shelters
  for (const tz of [-310, -195, -80, 35, 150]) {
    const tw = new THREE.Mesh(new THREE.PlaneGeometry(18, 420), taxiMat);
    tw.rotation.x = -Math.PI / 2;
    tw.rotation.z = Math.PI / 2;
    tw.position.set(-1410, 0.072, tz);
    scene.add(tw);
  }

  // Glowing edge strobe lights along all 3 giant D.C. runways
  const dcaLightCoords: [number, number][] = [];
  for (const rx of dcaRunwayXs) {
    for (const side of [-19.5, 19.5]) {
      for (let rz = -350; rz <= 190; rz += 30) {
        dcaLightCoords.push([rx + side, rz]);
      }
    }
  }
  const dcaRwyInst = new THREE.InstancedMesh(rwyBulbGeo, runwayLights, dcaLightCoords.length);
  dcaLightCoords.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 0.35, lz);
    dummy.updateMatrix();
    dcaRwyInst.setMatrixAt(i, dummy.matrix);
  });
  dcaRwyInst.computeBoundingSphere();
  scene.add(dcaRwyInst);

  // Grand Washington, D.C. International Terminal (rotated to face WEST toward runways!)
  const dcaTerminal = createAirportTerminal(textures.glassTerminal, textures.airportSign);
  dcaTerminal.position.set(-1168, 0.05, -80);
  dcaTerminal.rotation.y = Math.PI;
  dcaTerminal.scale.set(1.2, 1.15, 1.45);
  scene.add(dcaTerminal);
  colliders.push({ minX: -1196, maxX: -1140, minZ: -162, maxZ: 2, maxY: 25, label: 'D.C. International Terminal' });
  minimapBuildings.push({ x: -1168, z: -80, w: 54, d: 162, color: '#38bdf8' });

  // D.C. Airport Air Traffic Control (ATC) Tower (animated radar & strobe!)
  const dcAtc = createControlTower();
  dcAtc.group.position.set(-1170, 0.05, -248);
  dcAtc.group.scale.setScalar(1.18);
  scene.add(dcAtc.group);
  colliders.push({ minX: -1181, maxX: -1159, minZ: -259, maxZ: -237, maxY: 74, label: 'D.C. ATC Tower' });
  minimapBuildings.push({ x: -1170, z: -248, w: 20, d: 20, color: '#e2e8f0' });

  // Static parked commercial airliners along north & south terminal gates (Boeing 757s are spawned flyable by engine!)
  for (const [gz, color] of [[-136, 0x1d4ed8], [-22, 0x0f766e]] as [number, number][]) {
    const parkedAir = createCommercialAirliner(color);
    parkedAir.scale.setScalar(0.72);
    parkedAir.position.set(-1226, 0.05, gz);
    parkedAir.rotation.y = Math.PI / 2;
    scene.add(parkedAir);
  }

  // Commercial Aviation Hangars south of terminal
  for (const hz of [70, 118, 166]) {
    const hBox = new THREE.Mesh(new THREE.BoxGeometry(36, 13, 28), hangarMat);
    hBox.position.set(-1172, 6.55, hz);
    hBox.castShadow = !isSoftwareGl;
    scene.add(hBox);
    const hRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(14.5, 14.5, 36, 12, 1, false, 0, Math.PI),
      hangarRoofMat
    );
    hRoof.rotation.z = Math.PI / 2;
    hRoof.scale.set(1, 0.42, 1);
    hRoof.position.set(-1172, 13.0, hz);
    scene.add(hRoof);
    colliders.push({ minX: -1190, maxX: -1154, minZ: hz - 14, maxZ: hz + 14, maxY: 18, label: 'D.C. Commercial Hangar' });
    minimapBuildings.push({ x: -1172, z: hz, w: 36, d: 28, color: '#64748b' });
  }

  // Commercial Fuel Farm tanks
  for (const tx of [-1218, -1234, -1250]) {
    const fTank = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 8.2, 16), tankMat);
    fTank.position.set(tx, 4.15, 205);
    scene.add(fTank);
  }

  // === JOINT BASE ANDREWS — MILITARY AIRPORT HANGARS, BUNKERS, RADAR & HELIPADS ===
  for (const hz of [-245, -160, -75, 10, 95]) {
    const milHangar = new THREE.Mesh(new THREE.BoxGeometry(40, 11, 30), mbOliveMat);
    milHangar.position.set(-1635, 5.55, hz);
    milHangar.castShadow = !isSoftwareGl;
    scene.add(milHangar);
    const milArch = new THREE.Mesh(
      new THREE.CylinderGeometry(15.2, 15.2, 40, 12, 1, false, 0, Math.PI),
      mbWallMat
    );
    milArch.rotation.z = Math.PI / 2;
    milArch.scale.set(1, 0.36, 1);
    milArch.position.set(-1635, 11.0, hz);
    scene.add(milArch);
    colliders.push({ minX: -1655, maxX: -1615, minZ: hz - 15, maxZ: hz + 15, maxY: 15, label: 'Military Fighter Hangar' });
    minimapBuildings.push({ x: -1635, z: hz, w: 40, d: 30, color: '#3f4a3c' });
  }

  // Military Command Bunker & Radar Dome on NW corner of airfield
  const cmdBunker = new THREE.Mesh(new THREE.BoxGeometry(46, 8.5, 32), mbBaseMat);
  cmdBunker.position.set(-1625, 4.3, -345);
  scene.add(cmdBunker);
  const radome = new THREE.Mesh(
    new THREE.SphereGeometry(7.2, 18, 14),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.12 })
  );
  radome.position.set(-1625, 12.2, -345);
  scene.add(radome);
  colliders.push({ minX: -1648, maxX: -1602, minZ: -361, maxZ: -329, maxY: 18, label: 'Andrews Command Bunker' });
  minimapBuildings.push({ x: -1625, z: -345, w: 46, d: 32, color: '#4d7c0f' });

  // Twin Military Helipads (North & South of fighter ramp)
  for (const hpz of [-330, 182]) {
    const hPad = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), padMat);
    hPad.rotation.x = -Math.PI / 2;
    hPad.position.set(DC_MIL_AIRPORT_POS.x, 0.095, hpz);
    scene.add(hPad);
    const hRing = new THREE.Mesh(
      new THREE.RingGeometry(17.2, 18.8, 32),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
    );
    hRing.rotation.x = -Math.PI / 2;
    hRing.position.set(DC_MIL_AIRPORT_POS.x, 0.1, hpz);
    scene.add(hRing);
  }

  // Dedicated Sikorsky SH-3 Sea King Helipad on D.C. International Airport NE Apron (well clear of roads & runways!)
  const seaKingDcPadPos = new THREE.Vector3(-1210, 0.1, -355);
  const skDcPad = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), padMat);
  skDcPad.rotation.x = -Math.PI / 2;
  skDcPad.position.set(seaKingDcPadPos.x, 0.092, seaKingDcPadPos.z);
  scene.add(skDcPad);
  const skDcRing = new THREE.Mesh(
    new THREE.RingGeometry(15.2, 16.6, 32),
    new THREE.MeshBasicMaterial({ color: 0xe85d04, side: THREE.DoubleSide })
  );
  skDcRing.rotation.x = -Math.PI / 2;
  skDcRing.position.set(seaKingDcPadPos.x, 0.098, seaKingDcPadPos.z);
  scene.add(skDcRing);
  for (const ox of [-14.5, 14.5]) {
    for (const oz of [-14.5, 14.5]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.44, 0.9, 8), milBeaconMat);
      b.position.set(seaKingDcPadPos.x + ox, 0.5, seaKingDcPadPos.z + oz);
      scene.add(b);
    }
  }

  // Military airport beacon lights at corners
  for (const [bx, bz] of [[-1680, -400], [-1422, -400], [-1680, 240], [-1422, 240]]) {
    const mbPole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 6.2, 8), mbDarkMat);
    mbPole.position.set(bx, 3.1, bz);
    scene.add(mbPole);
    const mbTop = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 8), mbBeaconMat);
    mbTop.position.set(bx, 6.6, bz);
    scene.add(mbTop);
  }

  // === LUSH PNW GRASS PARKS & TREES (STRICTLY ON GRASS, NEVER ON ROADS!) ===
  // Add sculpted green grass park lawns inside city blocks so trees sit naturally on turf
  const grassParks: { x: number; z: number; w: number; d: number }[] = [
    { x: -150, z: -150, w: 34, d: 34 }, // Kerry Park Overlook Lawn
    { x: -30, z: -90, w: 40, d: 40 },   // Seattle Center Lawn (base beneath Space Needle)
    { x: -450, z: -150, w: 36, d: 36 }, // Ballard Greenbelt Park
    { x: -210, z: -510, w: 36, d: 36 }, // Shoreline North Park
    { x: -30, z: -510, w: 36, d: 36 },  // Green Lake Lawn
    { x: -210, z: 210, w: 34, d: 34 },  // Beacon Hill Park
    { x: -390, z: 210, w: 34, d: 34 },  // West Seattle Bluff Lawn
    { x: -90, z: 210, w: 32, d: 32 },   // Rainier Commons Lawn
    { x: -570, z: -330, w: 34, d: 34 }, // Discovery Park East
    { x: -330, z: -210, w: 38, d: 28 }, // Starter House front/side green yard
  ];
  for (const gp of grassParks) {
    // Skip duplicate Seattle Center patch already created at (-30, -90)
    if (gp.x === -30 && gp.z === -90) continue;
    const turf = new THREE.Mesh(new THREE.PlaneGeometry(gp.w, gp.d), landMat);
    turf.rotation.x = -Math.PI / 2;
    turf.position.set(gp.x, 0.055, gp.z);
    turf.receiveShadow = true;
    scene.add(turf);
  }

  const isOnGrassNotRoad = (tx: number, tz: number): boolean => {
    if (tx > WATER_EDGE_X - 18) return false; // Never in Elliott Bay or Airport
    // Never within 13m of any road centerline (keeps trees completely off asphalt & sidewalks)
    for (const r of ROAD_LINES) {
      if (Math.abs(tx - r) < 13.5 || Math.abs(tz - r) < 13.5) return false;
    }
    // Keep Starter House footprint, porch, and driveway completely clear
    if (
      tx > PLAYER_HOME_POS.x - 12 &&
      tx < PLAYER_HOME_POS.x + 13 &&
      tz > PLAYER_HOME_POS.z - 8 &&
      tz < PLAYER_HOME_POS.z + 18
    ) {
      return false;
    }
    // Keep Queen Anne Safehouse footprint & front porch clear of trees
    if (
      tx > QUEEN_ANNE_HOUSE_POS.x - 10 &&
      tx < QUEEN_ANNE_HOUSE_POS.x + 10 &&
      tz > QUEEN_ANNE_HOUSE_POS.z - 8 &&
      tz < QUEEN_ANNE_HOUSE_POS.z + 13
    ) {
      return false;
    }
    // Keep SPD Central Police Station footprint & front plaza clear of trees
    if (
      tx > POLICE_STATION_POS.x - 18 &&
      tx < POLICE_STATION_POS.x + 18 &&
      tz > POLICE_STATION_POS.z - 28 &&
      tz < POLICE_STATION_POS.z + 16
    ) {
      return false;
    }
    // Keep the entire curved North Freight Railway loop completely clear of trees
    if (distanceToRailwayLoop(tx, tz) < 12) {
      return false;
    }
    // Keep Railtown crossing avenues & town streets (plus sidewalks) completely clear of trees down to Seattle z = -420
    for (const ax of RAILTOWN_AVES) {
      if (Math.abs(tx - ax) < 14 && tz > -856 && tz < -412) return false;
    }
    for (const sz of RAILTOWN_STS) {
      if (Math.abs(tz - sz) < 14 && tx > -498 && tx < -282) return false;
    }
    // Keep Railtown Military Airfield completely clear of trees
    if (
      tx > RAILTOWN_MIL_AIRPORT_BOUNDS.minX - 14 &&
      tx < RAILTOWN_MIL_AIRPORT_BOUNDS.maxX + 14 &&
      tz > RAILTOWN_MIL_AIRPORT_BOUNDS.minZ - 14 &&
      tz < RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ + 14
    ) {
      return false;
    }
    // Keep Emerald Stadium Race Track completely clear of trees
    if (
      tx > RACE_TRACK_BOUNDS.minX - 14 &&
      tx < RACE_TRACK_BOUNDS.maxX + 14 &&
      tz > RACE_TRACK_BOUNDS.minZ - 14 &&
      tz < RACE_TRACK_BOUNDS.maxZ + 14
    ) {
      return false;
    }
    // Keep Garage, Weapon Shops, and Restaurants clear
    if (Math.hypot(tx - GARAGE_POS.x, tz - GARAGE_POS.z) < 16) return false;
    for (const s of WEAPON_SHOPS) {
      if (Math.hypot(tx - s.x, tz - s.z) < 14) return false;
    }
    for (const r of RESTAURANTS) {
      if (Math.hypot(tx - r.x, tz - r.z) < 14) return false;
    }
    // Keep Joint Base Puget Military Base & its access road clear of trees
    if (
      tx > MILITARY_BASE_POS.x - 80 &&
      tx < MILITARY_BASE_POS.x + 80 &&
      tz > MILITARY_BASE_POS.z - 64 &&
      tz < MILITARY_BASE_POS.z + 64
    ) {
      return false;
    }
    if (Math.abs(tx - MILITARY_BASE_POS.x) < 14 && tz > 236 && tz < MILITARY_BASE_POS.z - 50) {
      return false;
    }
    // Keep Washington, D.C. district & Seattle-D.C. connector highways clear of random outer trees
    if (tx < -685 && tz > -328 && tz < 96) return false;
    if (tx <= -600 && tx >= -745 && (Math.abs(tz + 240) < 14 || Math.abs(tz + 120) < 14 || Math.abs(tz + 60) < 14 || Math.abs(tz) < 14)) {
      return false;
    }
    // Keep massive Washington, D.C. International & Military Airport completely clear of trees
    if (
      tx > DC_AIRPORT_BOUNDS.minX - 24 &&
      tx < DC_AIRPORT_BOUNDS.maxX + 24 &&
      tz > DC_AIRPORT_BOUNDS.minZ - 24 &&
      tz < DC_AIRPORT_BOUNDS.maxZ + 24
    ) {
      return false;
    }
    // Never inside any solid building collider
    for (const c of colliders) {
      if (tx > c.minX - 2.2 && tx < c.maxX + 2.2 && tz > c.minZ - 2.2 && tz < c.maxZ + 2.2) return false;
    }
    // Must actually sit on a grass lawn patch or on the outer grass mainland/bluff
    const onPark = grassParks.some(
      (gp) => Math.abs(tx - gp.x) < gp.w * 0.48 && Math.abs(tz - gp.z) < gp.d * 0.48
    );
    const onOuterGrass = tx < -626 || tz < -632 || tz > 272;
    return onPark || onOuterGrass;
  };

  const treeSpots: { x: number; z: number; evergreen: boolean; s: number }[] = [
    // Magnolia / Queen Anne grass bluff grove (NW outer grass)
    { x: -642, z: -470, evergreen: true, s: 1.75 },
    { x: -662, z: -455, evergreen: false, s: 1.65 },
    { x: -684, z: -482, evergreen: true, s: 1.8 },
    { x: -656, z: -512, evergreen: true, s: 1.6 },
    { x: -692, z: -522, evergreen: false, s: 1.55 },
    { x: -636, z: -520, evergreen: true, s: 1.5 },
    // Kerry Park grass overlook
    { x: -162, z: -162, evergreen: false, s: 1.2 },
    { x: -138, z: -160, evergreen: true, s: 1.25 },
    { x: -162, z: -138, evergreen: true, s: 1.15 },
    { x: -138, z: -138, evergreen: false, s: 1.15 },
    // Seattle Center grass corners (around Space Needle)
    { x: -45, z: -105, evergreen: false, s: 1.2 },
    { x: -15, z: -105, evergreen: true, s: 1.15 },
    { x: -45, z: -75, evergreen: true, s: 1.1 },
    { x: -15, z: -75, evergreen: false, s: 1.2 },
    // Starter House backyard / side yard green corners (clear of doorway & car!)
    { x: -346, z: -221, evergreen: true, s: 1.15 },
    { x: -345, z: -201, evergreen: false, s: 0.95 },
    { x: -314, z: -221, evergreen: true, s: 1.1 },
    // Ballard Greenbelt Park
    { x: -462, z: -162, evergreen: true, s: 1.25 },
    { x: -438, z: -162, evergreen: false, s: 1.2 },
    { x: -462, z: -138, evergreen: false, s: 1.15 },
    { x: -438, z: -138, evergreen: true, s: 1.3 },
    { x: -450, z: -150, evergreen: true, s: 1.35 },
    // Shoreline North Park
    { x: -222, z: -522, evergreen: true, s: 1.3 },
    { x: -198, z: -522, evergreen: false, s: 1.25 },
    { x: -222, z: -498, evergreen: false, s: 1.2 },
    { x: -198, z: -498, evergreen: true, s: 1.28 },
    { x: -210, z: -510, evergreen: true, s: 1.35 },
    // Green Lake Lawn
    { x: -42, z: -522, evergreen: false, s: 1.25 },
    { x: -18, z: -522, evergreen: true, s: 1.2 },
    { x: -42, z: -498, evergreen: true, s: 1.25 },
    { x: -18, z: -498, evergreen: false, s: 1.2 },
    // Beacon Hill Park
    { x: -222, z: 198, evergreen: true, s: 1.25 },
    { x: -198, z: 198, evergreen: false, s: 1.18 },
    { x: -222, z: 222, evergreen: false, s: 1.22 },
    { x: -198, z: 222, evergreen: true, s: 1.2 },
    // West Seattle Bluff Lawn
    { x: -402, z: 198, evergreen: true, s: 1.3 },
    { x: -378, z: 198, evergreen: true, s: 1.2 },
    { x: -402, z: 222, evergreen: false, s: 1.25 },
    { x: -378, z: 222, evergreen: true, s: 1.22 },
    // Rainier Commons Lawn
    { x: -102, z: 198, evergreen: false, s: 1.2 },
    { x: -78, z: 198, evergreen: true, s: 1.25 },
    { x: -102, z: 222, evergreen: true, s: 1.18 },
    { x: -78, z: 222, evergreen: false, s: 1.2 },
    // Discovery Park East
    { x: -582, z: -342, evergreen: true, s: 1.35 },
    { x: -558, z: -342, evergreen: true, s: 1.25 },
    { x: -582, z: -318, evergreen: false, s: 1.28 },
    { x: -558, z: -318, evergreen: true, s: 1.22 },
  ];

  // Outer PNW greenbelt perimeter forest (west of x=-630, north of z=-635, south of z=278)
  for (let oz = -610; oz <= 260; oz += 68) {
    treeSpots.push({ x: -642 - ((Math.abs(oz) * 7) % 28), z: oz, evergreen: oz % 136 === 0, s: 1.35 + ((Math.abs(oz) % 5) * 0.1) });
  }
  for (let ox = -610; ox <= 150; ox += 72) {
    treeSpots.push({ x: ox, z: -648 - ((Math.abs(ox) * 5) % 26), evergreen: ox % 144 === 0, s: 1.4 + ((Math.abs(ox) % 4) * 0.12) });
    treeSpots.push({ x: ox, z: 288 + ((Math.abs(ox) * 3) % 28), evergreen: ox % 144 !== 0, s: 1.32 + ((Math.abs(ox) % 4) * 0.12) });
  }

  // === RAILTOWN (CEDAR CREEK JUNCTION) inside the curved railway loop ===
  const railCrossings: RailCrossingRig[] = [];
  {
    // Clean town road textures (scaled proportionately for 428m & 200m spans)
    const rtAsphaltNS = textures.asphalt.clone();
    rtAsphaltNS.repeat.set(1, 13.0);
    rtAsphaltNS.needsUpdate = true;
    const rtRoadMatNS = new THREE.MeshStandardMaterial({
      map: rtAsphaltNS,
      bumpMap: isCoarseMobile ? undefined : textures.asphaltBump,
      bumpScale: 0.14,
      roughness: isCoarseMobile ? 0.62 : 0.44,
      metalness: isCoarseMobile ? 0.04 : 0.1,
    });
    const rtAsphaltEW = textures.asphalt.clone();
    rtAsphaltEW.repeat.set(1, 6.2);
    rtAsphaltEW.needsUpdate = true;
    const rtRoadMatEW = new THREE.MeshStandardMaterial({
      map: rtAsphaltEW,
      bumpMap: isCoarseMobile ? undefined : textures.asphaltBump,
      bumpScale: 0.14,
      roughness: isCoarseMobile ? 0.62 : 0.44,
      metalness: isCoarseMobile ? 0.04 : 0.1,
    });

    // Sidewalk slabs framing Railtown blocks (keep crisp separation between town grass & streets)
    const townBlockSlabGeo = new THREE.PlaneGeometry(164, 44);
    for (const bz of [-810, -750]) {
      const slab = new THREE.Mesh(townBlockSlabGeo, concreteMat);
      slab.rotation.x = -Math.PI / 2;
      slab.position.set(-390, 0.04, bz);
      slab.receiveShadow = true;
      scene.add(slab);
    }
    const depotSlab = new THREE.Mesh(new THREE.PlaneGeometry(160, 26), concreteMat);
    depotSlab.rotation.x = -Math.PI / 2;
    depotSlab.position.set(-390, 0.04, -878);
    depotSlab.receiveShadow = true;
    scene.add(depotSlab);

    // Crossing N-S Avenues connecting seamlessly from trimmed Seattle z = -420 across the railway to z = -840
    for (const ax of RAILTOWN_AVES) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 428), rtRoadMatNS);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(ax, 0.072, -630);
      strip.receiveShadow = true;
      scene.add(strip);
      // Flanking town sidewalk strips between south rail and north town street
      for (const side of [-10.2, 10.2]) {
        const sw = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 152), concreteMat);
        sw.rotation.x = -Math.PI / 2;
        sw.position.set(ax + side, 0.045, -772);
        sw.receiveShadow = true;
        scene.add(sw);
      }
    }

    // Town E-W Streets (z = -840, -780, -720) strictly inside the curved railway loop
    for (const sz of RAILTOWN_STS) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 198), rtRoadMatEW);
      strip.rotation.x = -Math.PI / 2;
      strip.rotation.z = Math.PI / 2;
      strip.position.set(-390, 0.068, sz);
      strip.receiveShadow = true;
      scene.add(strip);
    }

    // Crosswalks at every Railtown intersection
    for (const ax of RAILTOWN_AVES) {
      for (const sz of RAILTOWN_STS) {
        const box = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH + 0.6, ROAD_WIDTH + 0.6), crossMat);
        box.rotation.x = -Math.PI / 2;
        box.position.set(ax, 0.082, sz);
        box.receiveShadow = true;
        scene.add(box);
      }
    }

    // Railroad Grade Crossings (flush deck + white stop bars + animated gate arms & flashing red lamps)
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.85 });
    const stopLineMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
    const gateBaseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55, metalness: 0.5 });
    const gatePoleMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.4, metalness: 0.45 });
    const gateRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
    const gateWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const blackSignMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });

    const makeGateArm = (dirSign: 1 | -1): THREE.Group => {
      const pivot = new THREE.Group();
      const segs = 6;
      const segLen = 1.55;
      for (let i = 0; i < segs; i++) {
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(segLen, 0.16, 0.12),
          i % 2 === 0 ? gateRedMat : gateWhiteMat
        );
        seg.position.x = dirSign * (0.35 + i * segLen + segLen * 0.5);
        pivot.add(seg);
      }
      const tipLamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.8 })
      );
      tipLamp.position.set(dirSign * (0.35 + segs * segLen * 0.65), 0.16, 0);
      pivot.add(tipLamp);
      return pivot;
    };

    for (const cx of RAIL_CROSSINGS_X) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.28, 7.8), deckMat);
      deck.position.set(cx, 0.1, RAILWAY_Z);
      deck.receiveShadow = true;
      scene.add(deck);
      for (const zOff of [-5.2, 5.2]) {
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.14, 2.8), deckMat);
        ramp.position.set(cx, 0.08, RAILWAY_Z + zOff);
        ramp.receiveShadow = true;
        scene.add(ramp);
      }
      const stopNorth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 0.85), stopLineMat);
      stopNorth.position.set(cx + 3.8, 0.095, RAILWAY_Z + 16);
      scene.add(stopNorth);
      const stopSouth = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.05, 0.85), stopLineMat);
      stopSouth.position.set(cx - 3.8, 0.095, RAILWAY_Z - 16);
      scene.add(stopSouth);

      const lampA = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xef4444, emissiveIntensity: 0.15 });
      const lampB = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xef4444, emissiveIntensity: 0.15 });

      const buildGatePost = (px: number, pz: number, dirSign: 1 | -1): THREE.Group => {
        const postGroup = new THREE.Group();
        postGroup.position.set(px, 0, pz);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.95), gateBaseMat);
        plinth.position.y = 0.28;
        postGroup.add(plinth);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.6, 8), gatePoleMat);
        mast.position.y = 2.5;
        postGroup.add(mast);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.25), blackSignMat);
        bar.position.set(0, 3.15, 0);
        postGroup.add(bar);
        for (const [lx, lm] of [[-0.45, lampA], [0.45, lampB]] as [number, THREE.MeshStandardMaterial][]) {
          const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.26, 10), blackSignMat);
          hood.rotation.x = Math.PI / 2;
          hood.position.set(lx, 3.15, 0);
          postGroup.add(hood);
          const lens = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lm);
          lens.position.set(lx, 3.15, dirSign === -1 ? 0.12 : -0.12);
          postGroup.add(lens);
        }
        const xb1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 0.1), gateWhiteMat);
        xb1.position.y = 4.25;
        xb1.rotation.z = Math.PI / 4;
        postGroup.add(xb1);
        const xb2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 0.1), gateWhiteMat);
        xb2.position.y = 4.25;
        xb2.rotation.z = -Math.PI / 4;
        postGroup.add(xb2);

        const arm = makeGateArm(dirSign);
        arm.position.set(0, 1.35, 0);
        arm.rotation.z = dirSign === -1 ? -Math.PI * 0.48 : Math.PI * 0.48;
        postGroup.add(arm);
        scene.add(postGroup);
        return arm;
      };

      const armNorth = buildGatePost(cx + 9.2, RAILWAY_Z + 8.5, -1);
      const armSouth = buildGatePost(cx - 9.2, RAILWAY_Z - 8.5, 1);
      railCrossings.push({ x: cx, armNorth, armSouth, lampA, lampB, gateClose: 0 });
    }

    // === Railtown Town Buildings (all cleanly centered inside grass blocks, zero road overlap!) ===
    addBuilding(-448, -878, 22, 16, 11, mConcrete, 'brick_apartments', '#94a3b8', 'Timber Sawmill');
    addBuilding(-390, -878, 34, 18, 9.5, mBrick, 'terrace_midrise', '#b45309', 'Cedar Creek Depot');
    addBuilding(-332, -878, 22, 16, 12, mYellow, 'brick_apartments', '#eab308', 'Cedar Creek Inn');

    // Raised Rooftop Helipad for Bell 506 atop upper Railtown building (Cedar Creek Depot)
    const rthX = RAILTOWN_HELIPAD_POS.x;
    const rthY = RAILTOWN_HELIPAD_POS.y;
    const rthZ = RAILTOWN_HELIPAD_POS.z;
    const padSteelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.35 });
    const padCurbMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 });
    const padBeaconMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const railtownPadSlab = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.55, 18.6), padSteelMat);
    railtownPadSlab.position.set(rthX, rthY - 0.275, rthZ);
    railtownPadSlab.castShadow = true;
    railtownPadSlab.receiveShadow = true;
    scene.add(railtownPadSlab);
    const railtownPadDecal = new THREE.Mesh(new THREE.PlaneGeometry(16.8, 16.8), padMat);
    railtownPadDecal.rotation.x = -Math.PI / 2;
    railtownPadDecal.position.set(rthX, rthY + 0.03, rthZ);
    scene.add(railtownPadDecal);
    // 4 steel support columns anchoring the raised pad solidly onto the depot roof
    for (const [cx, cz] of [[-7.6, -7.6], [7.6, -7.6], [-7.6, 7.6], [7.6, 7.6]]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.6, 0.65), padSteelMat);
      col.position.set(rthX + cx, 11.4, rthZ + cz);
      scene.add(col);
      // Glowing corner aviation beacon lights
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), padBeaconMat);
      beacon.position.set(rthX + cx * 1.16, rthY + 0.28, rthZ + cz * 1.16);
      scene.add(beacon);
    }
    // Perimeter safety curb stripes along north/west/south edges
    const curbN = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.16, 0.45), padCurbMat);
    curbN.position.set(rthX, rthY + 0.06, rthZ - 9.05);
    const curbS = curbN.clone();
    curbS.position.z = rthZ + 9.05;
    const curbW = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 18.6), padCurbMat);
    curbW.position.set(rthX - 9.05, rthY + 0.06, rthZ);
    scene.add(curbN, curbS, curbW);

    // Upper steel bridge landing + walkable exterior stair ramp on east side (x = -369, z = -851 -> -874)
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.4, 8.0), padSteelMat);
    bridgeDeck.position.set(-374.0, rthY - 0.2, -878);
    scene.add(bridgeDeck);
    const stairDx = 23.0; // z: -851 -> -874
    const stairDy = rthY - 0.08;
    const stairLen = Math.hypot(stairDx, stairDy);
    const stairAngle = Math.atan2(stairDy, stairDx);
    const stairRamp = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, stairLen), padSteelMat);
    stairRamp.position.set(-369.0, 0.08 + stairDy * 0.5 - 0.16, -851 - stairDx * 0.5);
    stairRamp.rotation.x = stairAngle;
    scene.add(stairRamp);
    // Twin vertical steel support piers holding the east stair landing
    for (const [px, pz] of [[-370.5, -874.2], [-367.5, -874.2]]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.45, rthY, 0.45), padSteelMat);
      pier.position.set(px, rthY * 0.5, pz);
      scene.add(pier);
    }

    // Twin silver cylindrical grain silos beside the sawmill
    const siloMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.34, metalness: 0.68 });
    for (const sx of [-426, -418]) {
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 14.5, 16), siloMat);
      silo.position.set(sx, 7.25, -880);
      silo.castShadow = true;
      scene.add(silo);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), siloMat);
      dome.position.set(sx, 14.5, -880);
      scene.add(dome);
      colliders.push({ minX: sx - 3.6, maxX: sx + 3.6, minZ: -883.6, maxZ: -876.4, maxY: 18, label: 'Grain Silo' });
    }

    // North town block (z = -810, between z = -840 and z = -780)
    addBuilding(-444, -810, 24, 16, 9, mBrick, 'brick_apartments', '#c2410c', 'General Store');
    addBuilding(-404, -810, 22, 16, 8, mYellow, 'terrace_midrise', '#f59e0b', 'Junction Diner');
    addBuilding(-364, -810, 26, 18, 13.5, mConcrete, 'rainier_pedestal', '#64748b', 'Railtown Hall');
    addBuilding(-328, -810, 18, 16, 8.5, mBrick, 'brick_apartments', '#ea580c', 'Bakery & Cafe');

    // South town block (z = -750, between z = -780 and z = -720)
    addBuilding(-444, -750, 24, 16, 9.5, mConcrete, 'terrace_midrise', '#475569', 'Hardware Co.');
    addBuilding(-404, -750, 22, 16, 10.5, mGlassTeal, 'terrace_midrise', '#0f766e', 'Cedar Bank');
    addBuilding(-360, -750, 26, 18, 14.5, mBrick, 'brick_apartments', '#b91c1c', 'Railtown Lofts');
    addBuilding(-328, -750, 18, 16, 8, mYellow, 'brick_apartments', '#ca8a04', 'Post Office');

    // Two cozy outlying town houses framed by open green grass on West & East edges
    addBuilding(-532, -780, 16, 14, 7.5, mYellow, 'brick_apartments', '#d97706', 'Railtown Cottage West');
    addBuilding(-248, -780, 16, 14, 7.5, mBrick, 'brick_apartments', '#dc2626', 'Railtown Cottage East');

    // === RAILTOWN MILITARY BASE AIRPORT (260m x 182m on open meadow east of town, 0 road & 0 rail overlap!) ===
    {
      const rmaW = RAILTOWN_MIL_AIRPORT_BOUNDS.maxX - RAILTOWN_MIL_AIRPORT_BOUNDS.minX; // 260
      const rmaD = RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ - RAILTOWN_MIL_AIRPORT_BOUNDS.minZ; // 182
      const rmaCx = RAILTOWN_MIL_AIRPORT_POS.x; // -92
      const rmaCz = RAILTOWN_MIL_AIRPORT_POS.z; // -791

      // Grounded military tarmac apron
      const rmaSlab = new THREE.Mesh(new THREE.PlaneGeometry(rmaW, rmaD), mbBaseMat);
      rmaSlab.rotation.x = -Math.PI / 2;
      rmaSlab.position.set(rmaCx, 0.055, rmaCz);
      rmaSlab.receiveShadow = true;
      scene.add(rmaSlab);

      // Subtle olive-yellow security perimeter curb around airfield
      const curbMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.72 });
      for (const pz of [RAILTOWN_MIL_AIRPORT_BOUNDS.minZ + 1.2, RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ - 1.2]) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(rmaW, 0.24, 1.4), curbMat);
        edge.position.set(rmaCx, 0.14, pz);
        scene.add(edge);
      }
      for (const px of [RAILTOWN_MIL_AIRPORT_BOUNDS.minX + 1.2, RAILTOWN_MIL_AIRPORT_BOUNDS.maxX - 1.2]) {
        const edge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, rmaD), curbMat);
        edge.position.set(px, 0.14, rmaCz);
        scene.add(edge);
      }

      // Main E-W Runway 09/27 (236m x 26m at z = -742 — plenty of length for C-130 Hercules takeoff!)
      const rwZ = -742;
      const rwLen = 236;
      const rwW = 26;
      const rwMat = new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.88, metalness: 0.05 });
      const rwStrip = new THREE.Mesh(new THREE.PlaneGeometry(rwLen, rwW), rwMat);
      rwStrip.rotation.x = -Math.PI / 2;
      rwStrip.position.set(rmaCx, 0.075, rwZ);
      rwStrip.receiveShadow = true;
      scene.add(rwStrip);

      const stripeWhite = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
      const yellowLine = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      // Centerline dashes
      for (let rx = rmaCx - rwLen * 0.5 + 18; rx <= rmaCx + rwLen * 0.5 - 18; rx += 16) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 0.75), stripeWhite);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(rx, 0.088, rwZ);
        scene.add(dash);
      }
      // White threshold piano keys on West (09) & East (27) ends
      for (const endX of [rmaCx - rwLen * 0.5 + 7, rmaCx + rwLen * 0.5 - 7]) {
        for (const kz of [-9.5, -5.7, -1.9, 1.9, 5.7, 9.5]) {
          const key = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.6), stripeWhite);
          key.rotation.x = -Math.PI / 2;
          key.position.set(endX, 0.089, rwZ + kz);
          scene.add(key);
        }
      }
      // Runway edge marker lights
      for (let rx = rmaCx - rwLen * 0.5 + 8; rx <= rmaCx + rwLen * 0.5 - 8; rx += 22) {
        for (const side of [-rwW * 0.5 - 1.1, rwW * 0.5 + 1.1]) {
          const rl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.45), runwayLights);
          rl.position.set(rx, 0.22, rwZ + side);
          scene.add(rl);
        }
      }

      // Taxiway connectors from apron down to Runway 09/27
      for (const tx of [-172, -108, -46]) {
        const taxi = new THREE.Mesh(new THREE.PlaneGeometry(16, 48), rwMat);
        taxi.rotation.x = -Math.PI / 2;
        taxi.position.set(tx, 0.072, -779);
        scene.add(taxi);
        const guide = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 44), yellowLine);
        guide.rotation.x = -Math.PI / 2;
        guide.position.set(tx, 0.086, -779);
        scene.add(guide);
      }

      // 2 Arched Olive Military Aircraft Hangars on North Apron
      for (const hx of [-172, -108]) {
        const hBody = new THREE.Mesh(new THREE.BoxGeometry(42, 11.5, 28), mbOliveMat);
        hBody.position.set(hx, 5.75, -856);
        hBody.castShadow = !isSoftwareGl;
        scene.add(hBody);
        const hArch = new THREE.Mesh(
          new THREE.CylinderGeometry(14.2, 14.2, 42, 12, 1, false, 0, Math.PI),
          mbWallMat
        );
        hArch.rotation.z = Math.PI / 2;
        hArch.scale.set(1, 0.38, 1);
        hArch.position.set(hx, 11.4, -856);
        scene.add(hArch);
        // Dark hangar door recessed stripe facing South apron
        const hDoor = new THREE.Mesh(new THREE.BoxGeometry(30, 8.2, 0.4), mbDarkMat);
        hDoor.position.set(hx, 4.1, -841.9);
        scene.add(hDoor);
        colliders.push({ minX: hx - 21, maxX: hx + 21, minZ: -870, maxZ: -842, maxY: 16, label: 'Railtown Airfield Hangar' });
        minimapBuildings.push({ x: hx, z: -856, w: 42, d: 28, color: '#3f4a3c' });
      }

      // Command Tower & Radar Dome
      const twBase = new THREE.Mesh(new THREE.BoxGeometry(16, 15, 16), mbWallMat);
      twBase.position.set(-46, 7.5, -856);
      twBase.castShadow = !isSoftwareGl;
      scene.add(twBase);
      const twCab = new THREE.Mesh(
        new THREE.BoxGeometry(18.5, 4.2, 18.5),
        new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.25, metalness: 0.45 })
      );
      twCab.position.set(-46, 16.5, -856);
      scene.add(twCab);
      const twDome = new THREE.Mesh(
        new THREE.SphereGeometry(4.5, 14, 10),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.12 })
      );
      twDome.position.set(-46, 21.8, -856);
      scene.add(twDome);
      colliders.push({ minX: -54, maxX: -38, minZ: -864, maxZ: -848, maxY: 24, label: 'Railtown Airfield Tower' });
      minimapBuildings.push({ x: -46, z: -856, w: 16, d: 16, color: '#4d7c0f' });

      // Twin Military Aviation Fuel Tanks
      for (const fx of [4, 20]) {
        const fTank = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 7.8, 14), tankMat);
        fTank.position.set(fx, 3.95, -856);
        scene.add(fTank);
        colliders.push({ minX: fx - 4.4, maxX: fx + 4.4, minZ: -860.4, maxZ: -851.6, maxY: 8.5, label: 'Aviation Fuel Tank' });
      }

      // Dedicated Military Helipad on East Apron (for Black Hawk)
      const mhPad = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), padMat);
      mhPad.rotation.x = -Math.PI / 2;
      mhPad.position.set(-2, 0.088, -818);
      scene.add(mhPad);
      const mhRing = new THREE.Mesh(
        new THREE.RingGeometry(12.2, 13.4, 28),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
      );
      mhRing.rotation.x = -Math.PI / 2;
      mhRing.position.set(-2, 0.095, -818);
      scene.add(mhRing);

      // Corner Aviation Beacon Poles
      for (const [bx, bz] of [
        [RAILTOWN_MIL_AIRPORT_BOUNDS.minX + 6, RAILTOWN_MIL_AIRPORT_BOUNDS.minZ + 6],
        [RAILTOWN_MIL_AIRPORT_BOUNDS.maxX - 6, RAILTOWN_MIL_AIRPORT_BOUNDS.minZ + 6],
        [RAILTOWN_MIL_AIRPORT_BOUNDS.minX + 6, RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ - 6],
        [RAILTOWN_MIL_AIRPORT_BOUNDS.maxX - 6, RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ - 6],
      ]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 6.2, 8), mbDarkMat);
        pole.position.set(bx, 3.1, bz);
        scene.add(pole);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 8), mbBeaconMat);
        lamp.position.set(bx, 6.6, bz);
        scene.add(lamp);
      }
    }

    // Lush PNW trees strictly on open grass around Railtown & inside the railway loop (east meadow cleared for Airfield!)
    const railtownTrees: [number, number, boolean, number][] = [
      [-446, -692, true, 1.3], [-414, -690, false, 1.2], [-382, -692, true, 1.35], [-346, -690, false, 1.22],
      [-448, -639, false, 1.2], [-410, -640, true, 1.3], [-370, -638, true, 1.25], [-334, -640, false, 1.2],
      [-514, -826, true, 1.35], [-518, -736, false, 1.25], [-556, -844, true, 1.5], [-566, -792, false, 1.35],
      [-558, -738, true, 1.45], [-604, -836, true, 1.55], [-616, -780, true, 1.5], [-602, -722, false, 1.4],
      [-668, -820, true, 1.6], [-692, -756, false, 1.45], [-742, -838, true, 1.6], [-768, -748, true, 1.55],
      [-832, -828, true, 1.55], [-868, -764, false, 1.45], [-912, -812, true, 1.5],
      [-264, -826, false, 1.25], [-260, -736, true, 1.35],
      [-514, -878, true, 1.4], [-482, -882, false, 1.3], [-298, -882, true, 1.35], [-266, -878, false, 1.3],
      [-450, -898, true, 1.35], [-330, -898, true, 1.35],
    ];
    for (const [tx, tz, ev, sc] of railtownTrees) {
      treeSpots.push({ x: tx, z: tz, evergreen: ev, s: sc });
    }
  }

  treeSpots.forEach((t, idx) => {
    if (!isOnGrassNotRoad(t.x, t.z)) return;
    const gy = groundHeightAt(t.x, t.z);
    const tree = t.evergreen
      ? createEvergreenTree(t.s)
      : createDeciduousTree(t.s, idx % 2 === 0 ? 0x4e8638 : 0x5c943e);
    tree.position.set(t.x, gy, t.z);
    scene.add(tree);
  });

  // === ICONIC HORIZON: MOUNT RAINIER ===
  const rainier = createMountRainier();
  rainier.position.set(175, -2, 920);
  scene.add(rainier);
  const rainierTip = new THREE.Vector3(175, 210, 900);

  // Northern Olympic foothills (pushed north clear of the curved North Freight Railway loop)
  const backHills = new THREE.Mesh(
    new THREE.ConeGeometry(420, 118, 22),
    new THREE.MeshStandardMaterial({ color: 0x3b6c88, roughness: 0.94 })
  );
  backHills.position.set(-540, 30, -1260);
  backHills.scale.set(2.4, 1, 0.85);
  scene.add(backHills);

  // Time of Day updater
  const applyTimeOfDay = (tod: TimeOfDay, fogEnabled: boolean) => {
    const p = SKY_PRESETS[tod];
    sky.mat.uniforms.topColor.value.setHex(p.top);
    sky.mat.uniforms.horizonColor.value.setHex(p.horizon);
    sky.mat.uniforms.bottomColor.value.setHex(p.bottom);
    sky.mat.uniforms.sunColor.value.setHex(p.sunColor);
    sky.mat.uniforms.cloudOpacity.value = tod === 'night' ? 0.14 : tod === 'mist' ? 0.65 : tod === 'sunset' ? 0.5 : 0.42;
    scene.background = new THREE.Color(p.horizon);
    scene.fog = fogEnabled ? new THREE.FogExp2(p.fog, p.fogDensity) : null;
    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;
    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;
    waterMat.color.setHex(p.waterTint);
    streetLightsMat.emissiveIntensity = tod === 'night' ? 3.2 : tod === 'sunset' ? 1.8 : 0.18;
    runwayLights.emissiveIntensity = tod === 'night' ? 3.4 : tod === 'sunset' ? 2.2 : 1.15;
    if (tod === 'sunset') {
      sunLight.position.set(-340, 88, 220);
      sky.mat.uniforms.sunDir.value.set(-0.75, 0.22, 0.48).normalize();
    } else if (tod === 'night') {
      sunLight.position.set(160, 260, -180);
      sky.mat.uniforms.sunDir.value.set(0.45, 0.72, -0.52).normalize();
    } else {
      sunLight.position.set(-240, 300, -160);
      sky.mat.uniforms.sunDir.value.set(-0.55, 0.62, -0.38).normalize();
    }
  };

  // === ENDLESS CURVED NORTH FREIGHT RAILWAY LOOP (100% on empty grass land, zero roads, zero ocean!) ===
  {
    const ballastMat = new THREE.MeshStandardMaterial({ color: 0x6b7075, roughness: 0.94 });
    const tieMat = new THREE.MeshStandardMaterial({ color: 0x4b3321, roughness: 0.9 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.84 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5, metalness: 0.35 });
    const signalRedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 2.2,
    });

    // Dense samples along both 130m curves, lightweight samples along the straights
    const loopSamples: ReturnType<typeof sampleRailwayLoop>[] = [];
    const straightSteps = 20;
    const curveSteps = 44;
    const s1 = RAILWAY_STRAIGHT_LEN;
    const s2 = s1 + RAILWAY_ARC_LEN;
    const s3 = s2 + RAILWAY_STRAIGHT_LEN;
    for (let i = 0; i < straightSteps; i++) {
      loopSamples.push(sampleRailwayLoop((i / straightSteps) * s1));
    }
    for (let i = 0; i < curveSteps; i++) {
      loopSamples.push(sampleRailwayLoop(s1 + (i / curveSteps) * RAILWAY_ARC_LEN));
    }
    for (let i = 0; i < straightSteps; i++) {
      loopSamples.push(sampleRailwayLoop(s2 + (i / straightSteps) * RAILWAY_STRAIGHT_LEN));
    }
    for (let i = 0; i < curveSteps; i++) {
      loopSamples.push(sampleRailwayLoop(s3 + (i / curveSteps) * RAILWAY_ARC_LEN));
    }

    const buildClosedRibbon = (
      offset: number,
      hwBottom: number,
      hwTop: number,
      yBottom: number,
      yTop: number
    ): THREE.BufferGeometry => {
      const n = loopSamples.length;
      const positions: number[] = [];
      const addQuad = (
        ax: number, ay: number, az: number,
        bx: number, by: number, bz: number,
        cx: number, cy: number, cz: number,
        dx: number, dy: number, dz: number
      ) => {
        positions.push(
          ax, ay, az, dx, dy, dz, bx, by, bz,
          dx, dy, dz, cx, cy, cz, bx, by, bz
        );
      };
      for (let i = 0; i < n; i++) {
        const a = loopSamples[i];
        const b = loopSamples[(i + 1) % n];

        const a0x = a.x + a.nx * (offset - hwBottom);
        const a0z = a.z + a.nz * (offset - hwBottom);
        const a1x = a.x + a.nx * (offset - hwTop);
        const a1z = a.z + a.nz * (offset - hwTop);
        const a2x = a.x + a.nx * (offset + hwTop);
        const a2z = a.z + a.nz * (offset + hwTop);
        const a3x = a.x + a.nx * (offset + hwBottom);
        const a3z = a.z + a.nz * (offset + hwBottom);

        const b0x = b.x + b.nx * (offset - hwBottom);
        const b0z = b.z + b.nz * (offset - hwBottom);
        const b1x = b.x + b.nx * (offset - hwTop);
        const b1z = b.z + b.nz * (offset - hwTop);
        const b2x = b.x + b.nx * (offset + hwTop);
        const b2z = b.z + b.nz * (offset + hwTop);
        const b3x = b.x + b.nx * (offset + hwBottom);
        const b3z = b.z + b.nz * (offset + hwBottom);

        // Top deck
        addQuad(a1x, yTop, a1z, b1x, yTop, b1z, b2x, yTop, b2z, a2x, yTop, a2z);
        // Inner sloped face
        addQuad(a0x, yBottom, a0z, b0x, yBottom, b0z, b1x, yTop, b1z, a1x, yTop, a1z);
        // Outer sloped face
        addQuad(a2x, yTop, a2z, b2x, yTop, b2z, b3x, yBottom, b3z, a3x, yBottom, a3z);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.computeVertexNormals();
      return geo;
    };

    // Single draw call for entire 2.83 km sloped crushed gravel ballast bed
    const ballast = new THREE.Mesh(buildClosedRibbon(0, 4.3, 3.25, -0.02, 0.2), ballastMat);
    ballast.receiveShadow = true;
    scene.add(ballast);

    // Instanced wooden railroad ties following every straight & curve (1 draw call!)
    const tieSpacing = 2.6;
    const tieCount = Math.floor(RAILWAY_LOOP_LENGTH / tieSpacing);
    const tieGeo = new THREE.BoxGeometry(0.46, 0.14, 3.6);
    const ties = new THREE.InstancedMesh(tieGeo, tieMat, tieCount);
    const dummy = new THREE.Object3D();
    const sOut = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1, yaw: 0 };
    for (let i = 0; i < tieCount; i++) {
      sampleRailwayLoop((i / tieCount) * RAILWAY_LOOP_LENGTH, sOut);
      dummy.position.set(sOut.x, 0.22, sOut.z);
      dummy.rotation.set(0, sOut.yaw, 0);
      dummy.updateMatrix();
      ties.setMatrixAt(i, dummy.matrix);
    }
    ties.instanceMatrix.needsUpdate = true;
    scene.add(ties);

    // Two continuous parallel steel rails curving smoothly around the entire loop
    for (const side of [-1.05, 1.05]) {
      const rail = new THREE.Mesh(buildClosedRibbon(side, 0.09, 0.08, 0.25, 0.41), steelMat);
      scene.add(rail);
    }

    // Railroad crossing warning posts & red signal lights around straights and curve apexes
    const signalDistances = [
      350, // South straight west
      620, // South straight center
      920, // South straight east
      s1 + RAILWAY_ARC_LEN * 0.5, // East curve apex
      s2 + 85, // North straight east
      s2 + 385, // North straight center
      s2 + 655, // North straight west
      s3 + RAILWAY_ARC_LEN * 0.5, // West curve apex
    ];
    for (const dist of signalDistances) {
      sampleRailwayLoop(dist, sOut);
      for (const side of [-5.2, 5.2]) {
        const px = sOut.x + sOut.nx * side;
        const pz = sOut.z + sOut.nz * side;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.4, 8), postMat);
        pole.position.set(px, 2.2, pz);
        scene.add(pole);
        const cross1 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 0.1), postMat);
        cross1.position.set(px, 3.85, pz);
        cross1.rotation.set(0, sOut.yaw, Math.PI / 4);
        scene.add(cross1);
        const cross2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 0.1), postMat);
        cross2.position.set(px, 3.85, pz);
        cross2.rotation.set(0, sOut.yaw, -Math.PI / 4);
        scene.add(cross2);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), signalRedMat);
        lamp.position.set(px, 3.05, pz);
        scene.add(lamp);
      }
    }
  }

  // === WALKABLE SPD CENTRAL POLICE STATION & LOCKED JAIL CELL (x = -90, z = 273) ===
  const psX = POLICE_STATION_POS.x;
  const psZ = POLICE_STATION_POS.z;
  const jailDoorGroup = new THREE.Group();
  const jailDoorCollider: AabbCollider = {
    minX: psX - 2.2,
    maxX: psX + 2.2,
    minZ: psZ + 0.55,
    maxZ: psZ + 1.45,
    maxY: 6.0,
    label: 'Jail Cell Door',
  };
  const jailBeaconRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.2 });
  const jailBeaconBlue = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 2.2 });
  {
    const extWallMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.72, metalness: 0.08 });
    const trimBlueMat = new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.45, metalness: 0.25 });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65, metalness: 0.06 });
    const cellWallMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const barMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.35, metalness: 0.85 });
    const ceilingLightMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, emissive: 0xe0f2fe, emissiveIntensity: 1.9 });
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    const blanketMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.88 });

    // Driveway plaza connecting Police Station straight north to Seattle z = 240 highway
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(28, 0.14, 18), floorMat);
    plaza.position.set(psX, 0.05, psZ - 16.5);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Interior concrete floor slab (top surface y = 0.24)
    const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.26, 18), floorMat);
    floor.position.set(psX, 0.11, psZ);
    floor.receiveShadow = true;
    scene.add(floor);

    const wallH = 6.8;
    const wallY = wallH * 0.5;
    // South back wall (z = psZ + 9 = 282)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, wallH, 0.8), extWallMat);
    backWall.position.set(psX, wallY, psZ + 9);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    scene.add(backWall);
    colliders.push({ minX: psX - 12.2, maxX: psX + 12.2, minZ: psZ + 8.5, maxZ: psZ + 9.5, maxY: wallH + 0.5, label: 'Police Station' });

    // West & East exterior side walls
    for (const side of [-1, 1]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.8, wallH, 18.8), extWallMat);
      sw.position.set(psX + side * 12, wallY, psZ);
      sw.castShadow = true;
      sw.receiveShadow = true;
      scene.add(sw);
      colliders.push({
        minX: psX + side * 12 - 0.5,
        maxX: psX + side * 12 + 0.5,
        minZ: psZ - 9.4,
        maxZ: psZ + 9.4,
        maxY: wallH + 0.5,
        label: 'Police Station',
      });
    }

    // North front facade with 5.0m open doorway facing z = 240 highway
    const leftFront = new THREE.Mesh(new THREE.BoxGeometry(9.5, wallH, 0.8), extWallMat);
    leftFront.position.set(psX - 7.25, wallY, psZ - 9);
    leftFront.castShadow = true;
    scene.add(leftFront);
    colliders.push({ minX: psX - 12.2, maxX: psX - 2.5, minZ: psZ - 9.5, maxZ: psZ - 8.5, maxY: wallH + 0.5, label: 'Police Station' });

    const rightFront = new THREE.Mesh(new THREE.BoxGeometry(9.5, wallH, 0.8), extWallMat);
    rightFront.position.set(psX + 7.25, wallY, psZ - 9);
    rightFront.castShadow = true;
    scene.add(rightFront);
    colliders.push({ minX: psX + 2.5, maxX: psX + 12.2, minZ: psZ - 9.5, maxZ: psZ - 8.5, maxY: wallH + 0.5, label: 'Police Station' });

    const header = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.7, 0.8), extWallMat);
    header.position.set(psX, 5.45, psZ - 9);
    scene.add(header);

    // Blue SPD parapet fascia + roof slab + police sign + twin flashing beacons
    const roof = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.5, 19.2), cellWallMat);
    roof.position.set(psX, wallH + 0.2, psZ);
    roof.castShadow = true;
    scene.add(roof);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.85, 19.6), trimBlueMat);
    fascia.position.set(psX, wallH + 0.52, psZ);
    scene.add(fascia);

    // Clean glowing POLICE sign band facing north toward street
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const sCtx = signCanvas.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = '#0f295c';
      sCtx.fillRect(0, 0, 512, 128);
      sCtx.strokeStyle = '#93c5fd';
      sCtx.lineWidth = 6;
      sCtx.strokeRect(8, 8, 496, 112);
      sCtx.fillStyle = '#f8fafc';
      sCtx.font = 'bold 64px sans-serif';
      sCtx.textAlign = 'center';
      sCtx.textBaseline = 'middle';
      sCtx.fillText('SPD · POLICE', 256, 66);
    }
    const signTex = new THREE.CanvasTexture(signCanvas);
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 2.4),
      new THREE.MeshStandardMaterial({ map: signTex, emissive: 0x1d4ed8, emissiveIntensity: 0.35 })
    );
    signMesh.position.set(psX, 5.55, psZ - 9.48);
    signMesh.rotation.y = Math.PI;
    scene.add(signMesh);

    // Twin pulsing precinct beacons flanking the front roofline
    const bRed = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), jailBeaconRed);
    bRed.position.set(psX - 9.5, wallH + 1.35, psZ - 8.2);
    const bBlue = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), jailBeaconBlue);
    bBlue.position.set(psX + 9.5, wallH + 1.35, psZ - 8.2);
    scene.add(bRed, bBlue);

    // Bright overhead interior lights (lobby + jail cell)
    for (const lz of [psZ - 4.0, psZ + 4.5]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 1.2), ceilingLightMat);
      panel.position.set(psX, wallH - 0.15, lz);
      scene.add(panel);
    }

    // Lobby reception desk on east side (clear of entrance path)
    const desk = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 1.4), deskMat);
    desk.position.set(psX + 6.8, 0.78, psZ - 3.6);
    scene.add(desk);
    colliders.push({ minX: psX + 4.1, maxX: psX + 9.5, minZ: psZ - 4.4, maxZ: psZ - 2.8, maxY: 1.5, label: 'Reception Desk' });

    // === LOCKED JAIL CELL (rear center: x = psX-6..psX+6, z = psZ+1..psZ+8.6) ===
    const cellFrontZ = psZ + 1.0; // 274
    // Solid cell side walls
    for (const side of [-1, 1]) {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(0.6, wallH - 0.2, 7.8), cellWallMat);
      cw.position.set(psX + side * 6.0, wallY, psZ + 4.9);
      scene.add(cw);
      colliders.push({
        minX: psX + side * 6.0 - 0.4,
        maxX: psX + side * 6.0 + 0.4,
        minZ: cellFrontZ - 0.2,
        maxZ: psZ + 8.9,
        maxY: wallH,
        label: 'Jail Wall',
      });
    }

    // Horizontal top bar header across cell front
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 0.35), barMat);
    topBar.position.set(psX, 4.1, cellFrontZ);
    scene.add(topBar);
    const barGeo = new THREE.CylinderGeometry(0.065, 0.065, 4.1, 8);
    // Fixed left & right barred wings (x: -6..-2 and +2..+6)
    for (const wingStart of [-5.8, 2.2]) {
      for (let bx = wingStart; bx <= wingStart + 3.6 + 0.01; bx += 0.6) {
        const bar = new THREE.Mesh(barGeo, barMat);
        bar.position.set(psX + bx, 2.15, cellFrontZ);
        scene.add(bar);
      }
    }
    colliders.push({ minX: psX - 6.1, maxX: psX - 2.0, minZ: cellFrontZ - 0.35, maxZ: cellFrontZ + 0.35, maxY: wallH, label: 'Jail Bars' });
    colliders.push({ minX: psX + 2.0, maxX: psX + 6.1, minZ: cellFrontZ - 0.35, maxZ: cellFrontZ + 0.35, maxY: wallH, label: 'Jail Bars' });

    // Sliding steel prison door (slides +4.1m East when 3-minute sentence finishes!)
    jailDoorGroup.position.set(psX, 0, cellFrontZ);
    const doorTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.2, 0.18), barMat);
    doorTop.position.set(0, 3.85, 0);
    const doorBot = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.2, 0.18), barMat);
    doorBot.position.set(0, 0.38, 0);
    const lockBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.28), trimBlueMat);
    lockBox.position.set(-1.55, 1.45, 0);
    jailDoorGroup.add(doorTop, doorBot, lockBox);
    for (let dx = -1.75; dx <= 1.76; dx += 0.5) {
      const dBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.55, 8), barMat);
      dBar.position.set(dx, 2.12, 0);
      jailDoorGroup.add(dBar);
    }
    scene.add(jailDoorGroup);
    colliders.push(jailDoorCollider);

    // Interior cell bunk bed (west wall) & steel bench (east wall)
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 3.4), barMat);
    bedFrame.position.set(psX - 4.7, 0.52, psZ + 5.6);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.24, 3.2), mattressMat);
    mattress.position.set(psX - 4.7, 0.88, psZ + 5.6);
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.12, 2.1), blanketMat);
    blanket.position.set(psX - 4.7, 1.0, psZ + 6.1);
    scene.add(bedFrame, mattress, blanket);

    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.65, 2.8), deskMat);
    bench.position.set(psX + 4.9, 0.56, psZ + 5.8);
    scene.add(bench);

    minimapBuildings.push({ x: psX, z: psZ, w: 24, d: 18, color: '#1d4ed8' });
  }

  // === EMERALD STADIUM RACE TRACK (South Seattle flat open land — clear of roads, rail, PD, Military, Sea-Tac, Rainier) ===
  {
    const rtCx = RACE_TRACK_POS.x;
    const rtCz = RACE_TRACK_POS.z;
    const rtW = RACE_TRACK_BOUNDS.maxX - RACE_TRACK_BOUNDS.minX;
    const rtD = RACE_TRACK_BOUNDS.maxZ - RACE_TRACK_BOUNDS.minZ;
    const halfW = RACE_TRACK_WIDTH * 0.5;

    // 1. Concrete stadium apron + vibrant infield turf
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x3f4650, roughness: 0.92, metalness: 0.04 });
    const apronMesh = new THREE.Mesh(new THREE.BoxGeometry(rtW, 0.06, rtD), apronMat);
    apronMesh.position.set(rtCx, -0.01, rtCz);
    apronMesh.receiveShadow = true;
    scene.add(apronMesh);

    const infieldMat = new THREE.MeshStandardMaterial({ color: 0x2f7d3a, roughness: 0.95, metalness: 0.02 });
    const infieldR = RACE_CORNER_R - halfW - 1.5;
    const infieldRect = new THREE.Mesh(
      new THREE.BoxGeometry(RACE_STRAIGHT_HALF * 2, 0.06, infieldR * 2),
      infieldMat,
    );
    infieldRect.position.set(rtCx, 0.015, rtCz);
    scene.add(infieldRect);
    for (const side of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(infieldR, infieldR, 0.06, 24), infieldMat);
      cap.position.set(rtCx + side * RACE_STRAIGHT_HALF, 0.015, rtCz);
      scene.add(cap);
    }

    // 2. Smooth single-draw-call closed oval asphalt ribbon
    const segs = 120;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const inner = sampleRaceTrackLoop(u, -halfW);
      const outer = sampleRaceTrackLoop(u, halfW);
      positions.push(inner.x, 0.06, inner.z, outer.x, 0.06, outer.z);
      uvs.push(0, u * 36, 1, u * 36);
      if (i < segs) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }
    const trackGeo = new THREE.BufferGeometry();
    trackGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    trackGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    trackGeo.setIndex(indices);
    trackGeo.computeVertexNormals();
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0x22272f,
      roughness: isCoarseMobile ? 0.85 : 0.72,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    trackMesh.receiveShadow = true;
    scene.add(trackMesh);

    // 3. Instanced red/white rumble curbs + dashed center line (2 draw calls total!)
    const curbGeo = new THREE.BoxGeometry(1.1, 0.14, 3.1);
    const curbMat = new THREE.MeshStandardMaterial({ roughness: 0.65, metalness: 0.04 });
    const curbCount = segs * 2;
    const curbInst = new THREE.InstancedMesh(curbGeo, curbMat, curbCount);
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
    const dashGeo = new THREE.BoxGeometry(0.28, 0.04, 2.2);
    const dashInst = new THREE.InstancedMesh(dashGeo, whiteMat, segs);
    const tmpObj = new THREE.Object3D();
    const cRed = new THREE.Color(0xdc2626);
    const cWhite = new THREE.Color(0xf8fafc);
    let ci = 0;
    for (let i = 0; i < segs; i++) {
      const u = i / segs;
      const inPt = sampleRaceTrackLoop(u, -(halfW + 0.55));
      tmpObj.position.set(inPt.x, 0.08, inPt.z);
      tmpObj.rotation.set(0, inPt.yaw, 0);
      tmpObj.updateMatrix();
      curbInst.setMatrixAt(ci, tmpObj.matrix);
      curbInst.setColorAt(ci, i % 2 === 0 ? cRed : cWhite);
      ci++;

      const outPt = sampleRaceTrackLoop(u, halfW + 0.55);
      tmpObj.position.set(outPt.x, 0.08, outPt.z);
      tmpObj.rotation.set(0, outPt.yaw, 0);
      tmpObj.updateMatrix();
      curbInst.setMatrixAt(ci, tmpObj.matrix);
      curbInst.setColorAt(ci, i % 2 === 0 ? cWhite : cRed);
      ci++;

      const midPt = sampleRaceTrackLoop(u, 0);
      tmpObj.position.set(midPt.x, 0.085, midPt.z);
      tmpObj.rotation.set(0, midPt.yaw, 0);
      tmpObj.updateMatrix();
      dashInst.setMatrixAt(i, tmpObj.matrix);
    }
    curbInst.instanceMatrix.needsUpdate = true;
    if (curbInst.instanceColor) curbInst.instanceColor.needsUpdate = true;
    curbInst.computeBoundingSphere();
    dashInst.instanceMatrix.needsUpdate = true;
    dashInst.computeBoundingSphere();
    scene.add(curbInst, dashInst);

    // 4. Checkered Start/Finish line + overhead gantry arch
    const checkerCanvas = document.createElement('canvas');
    checkerCanvas.width = 64;
    checkerCanvas.height = 16;
    const cctx = checkerCanvas.getContext('2d')!;
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 8; x++) {
        cctx.fillStyle = (x + y) % 2 === 0 ? '#f8fafc' : '#0f172a';
        cctx.fillRect(x * 8, y * 8, 8, 8);
      }
    }
    const checkerTex = new THREE.CanvasTexture(checkerCanvas);
    checkerTex.colorSpace = THREE.SRGBColorSpace;
    const sfLine = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, RACE_TRACK_WIDTH - 0.8),
      new THREE.MeshBasicMaterial({ map: checkerTex }),
    );
    sfLine.rotation.x = -Math.PI / 2;
    sfLine.position.set(rtCx, 0.095, rtCz + RACE_CORNER_R);
    scene.add(sfLine);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.72 });
    const trimGoldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.65 });
    for (const side of [-1, 1]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 10.5, 1.1), steelMat);
      pylon.position.set(rtCx, 5.25, rtCz + RACE_CORNER_R + side * (halfW + 1.8));
      scene.add(pylon);
      colliders.push({
        minX: rtCx - 0.7,
        maxX: rtCx + 0.7,
        minZ: rtCz + RACE_CORNER_R + side * (halfW + 1.8) - 0.7,
        maxZ: rtCz + RACE_CORNER_R + side * (halfW + 1.8) + 0.7,
        maxY: 11,
        label: 'Start Gantry',
      });
    }
    const gantryBeam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, RACE_TRACK_WIDTH + 4.8), steelMat);
    gantryBeam.position.set(rtCx, 9.6, rtCz + RACE_CORNER_R);
    scene.add(gantryBeam);
    const makeRaceSignTex = (label: string, bg: string, fg: string): THREE.CanvasTexture => {
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 64;
      const ctx = cv.getContext('2d')!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, cv.width - 8, cv.height - 8);
      ctx.fillStyle = fg;
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cv.width / 2, cv.height / 2 + 1);
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };
    const gantrySign = makeRaceSignTex('EMERALD STADIUM RACE', '#0f172a', '#38bdf8');
    const signBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 2.0),
      new THREE.MeshBasicMaterial({ map: gantrySign }),
    );
    signBoard.rotation.y = -Math.PI / 2;
    signBoard.position.set(rtCx - 1.24, 9.6, rtCz + RACE_CORNER_R);
    scene.add(signBoard);
    const signBoard2 = signBoard.clone();
    signBoard2.rotation.y = Math.PI / 2;
    signBoard2.position.set(rtCx + 1.24, 9.6, rtCz + RACE_CORNER_R);
    scene.add(signBoard2);

    // 5. Tiered Stadium Grandstands + Instanced Seated NPC Spectators (only 2 draw calls for entire crowd!)
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const seatRowMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.6 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.28 });
    const spectatorTransforms: { x: number; y: number; z: number; yaw: number }[] = [];

    const addGrandstand = (cx: number, cz: number, length: number, facingYaw: number, tiers = 5) => {
      const stand = new THREE.Group();
      stand.position.set(cx, 0, cz);
      stand.rotation.y = facingYaw;
      for (let t = 0; t < tiers; t++) {
        const tierH = 1.45;
        const stepZ = -t * 2.1;
        const stepY = tierH * (t + 0.5);
        const slab = new THREE.Mesh(new THREE.BoxGeometry(length, tierH, 2.15), t % 2 === 0 ? concreteMat : seatRowMat);
        slab.position.set(0, stepY, stepZ);
        stand.add(slab);
        // Populate seated NPCs densely along every tier
        const cols = Math.floor((length - 3) / 2.25);
        for (let c = 0; c < cols; c++) {
          const lx = -length * 0.5 + 2.0 + c * 2.25 + ((t * 3 + c) % 3 === 0 ? 0.15 : -0.1);
          const seed = Math.abs(Math.sin(cx * 0.3 + cz * 0.17 + t * 13.7 + c * 7.3));
          if (seed < 0.16) continue; // Natural empty seats
          const cos = Math.cos(facingYaw);
          const sin = Math.sin(facingYaw);
          const lz = stepZ + 0.25;
          const wx = cx + lx * cos + lz * sin;
          const wz = cz - lx * sin + lz * cos;
          spectatorTransforms.push({ x: wx, y: (t + 1) * tierH, z: wz, yaw: facingYaw });
        }
      }
      // Canopy roof & support pillars
      const roofH = tiers * 1.45 + 3.4;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(length + 1.5, 0.38, tiers * 2.1 + 3.0), roofMat);
      roof.position.set(0, roofH, -(tiers * 0.5) * 2.1 + 0.6);
      stand.add(roof);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(length, tiers * 1.45 + 3.4, 0.45), concreteMat);
      backWall.position.set(0, (tiers * 1.45 + 3.4) * 0.5, -tiers * 2.1 + 0.4);
      stand.add(backWall);
      for (const px of [-length * 0.46, 0, length * 0.46]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, roofH, 0.45), steelMat);
        post.position.set(px, roofH * 0.5, -tiers * 2.1 + 0.6);
        stand.add(post);
      }
      scene.add(stand);

      // Stand footprint collider
      const halfLen = length * 0.5;
      const depth = tiers * 2.1 + 0.8;
      const absCos = Math.abs(Math.cos(facingYaw));
      const ex = absCos > 0.5 ? halfLen : depth * 0.5;
      const ez = absCos > 0.5 ? depth * 0.5 : halfLen;
      const shiftSign = Math.abs(Math.cos(facingYaw)) > 0.5 ? Math.sign(Math.cos(facingYaw)) : 0;
      const czShift = absCos > 0.5 ? -shiftSign * depth * 0.5 : 0;
      const cxShift = absCos <= 0.5 ? -Math.sign(Math.sin(facingYaw)) * depth * 0.5 : 0;
      colliders.push({
        minX: cx + cxShift - ex,
        maxX: cx + cxShift + ex,
        minZ: cz + czShift - ez,
        maxZ: cz + czShift + ez,
        maxY: roofH,
        label: 'Stadium Grandstand',
      });
    };

    // Main South Grandstand facing north onto the Start/Finish straight
    addGrandstand(rtCx, 466, 128, Math.PI, 5);
    // North-West & North-East Grandstands flanking the 3-bay Race Garage
    addGrandstand(-50, 324, 52, 0, 4);
    addGrandstand(70, 324, 52, 0, 4);
    // East & West End Curve Stands
    addGrandstand(150, rtCz, 58, -Math.PI / 2, 4);
    addGrandstand(-130, rtCz, 58, Math.PI / 2, 4);

    // Instanced colorful seated NPC crowd (body + head = ONLY 2 draw calls!)
    if (spectatorTransforms.length > 0) {
      const shirtPalette = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0xf8fafc, 0x8b5cf6, 0x06b6d4, 0x1e293b];
      const skinPalette = [0xf2c9a5, 0xd9a074, 0xa8704a, 0x70452b, 0xe8bc98];
      const bodyGeo = new THREE.BoxGeometry(0.46, 0.72, 0.34);
      const headGeo = new THREE.SphereGeometry(0.18, 7, 6);
      const bodyMat = new THREE.MeshStandardMaterial({ roughness: 0.78 });
      const headMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
      const bodyInst = new THREE.InstancedMesh(bodyGeo, bodyMat, spectatorTransforms.length);
      const headInst = new THREE.InstancedMesh(headGeo, headMat, spectatorTransforms.length);
      const tmpColor = new THREE.Color();
      for (let i = 0; i < spectatorTransforms.length; i++) {
        const sp = spectatorTransforms[i];
        tmpObj.position.set(sp.x, sp.y + 0.38, sp.z);
        tmpObj.rotation.set(0, sp.yaw, 0);
        tmpObj.updateMatrix();
        bodyInst.setMatrixAt(i, tmpObj.matrix);
        tmpColor.setHex(shirtPalette[(i * 7 + Math.floor(sp.x)) % shirtPalette.length < 0 ? 0 : (i * 7 + Math.abs(Math.floor(sp.x))) % shirtPalette.length]);
        bodyInst.setColorAt(i, tmpColor);

        tmpObj.position.set(sp.x, sp.y + 0.92, sp.z);
        tmpObj.updateMatrix();
        headInst.setMatrixAt(i, tmpObj.matrix);
        tmpColor.setHex(skinPalette[(i * 3 + Math.abs(Math.floor(sp.z))) % skinPalette.length]);
        headInst.setColorAt(i, tmpColor);
      }
      bodyInst.instanceMatrix.needsUpdate = true;
      if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
      bodyInst.computeBoundingSphere();
      headInst.instanceMatrix.needsUpdate = true;
      if (headInst.instanceColor) headInst.instanceColor.needsUpdate = true;
      headInst.computeBoundingSphere();
      scene.add(bodyInst, headInst);
    }

    // 6. 3-Bay Paddock Race Garage (F1 · ENZO · FORD GT) facing south toward the track
    const gx = RACE_GARAGE_POS.x;
    const gz = RACE_GARAGE_POS.z;
    const gw = 34;
    const gd = 10;
    const gh = 6.2;
    const garWallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.15 });
    const bayDarkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    // Back wall, side walls, and roof
    const backW = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, 0.8), garWallMat);
    backW.position.set(gx, gh * 0.5, gz - gd * 0.5);
    const roofG = new THREE.Mesh(new THREE.BoxGeometry(gw + 1.2, 0.7, gd + 2.0), steelMat);
    roofG.position.set(gx, gh + 0.25, gz + 0.4);
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(gw + 1.4, 0.9, 0.5), trimGoldMat);
    fascia.position.set(gx, gh + 0.45, gz + gd * 0.5 + 1.2);
    const backFloor = new THREE.Mesh(new THREE.BoxGeometry(gw - 1.2, gh - 0.6, gd - 1.2), bayDarkMat);
    backFloor.position.set(gx, (gh - 0.6) * 0.5, gz - 0.4);
    scene.add(backW, roofG, fascia, backFloor);
    for (const sx of [-gw * 0.5, -gw * 0.165, gw * 0.165, gw * 0.5]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, gh, gd), garWallMat);
      pillar.position.set(gx + sx, gh * 0.5, gz);
      scene.add(pillar);
    }
    const garSign = makeRaceSignTex('RACE GARAGE · F1 · ENZO · FORD GT', '#0f172a', '#facc15');
    const garSignMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 1.8),
      new THREE.MeshBasicMaterial({ map: garSign }),
    );
    garSignMesh.position.set(gx, gh + 1.65, gz + gd * 0.5 + 1.0);
    scene.add(garSignMesh);
    const garSignBack = garSignMesh.clone();
    garSignBack.rotation.y = Math.PI;
    garSignBack.position.set(gx, gh + 1.65, gz - gd * 0.5 - 0.2);
    scene.add(garSignBack);
    colliders.push({
      minX: gx - gw * 0.5,
      maxX: gx + gw * 0.5,
      minZ: gz - gd * 0.5 - 0.6,
      maxZ: gz + gd * 0.5 - 0.2,
      maxY: gh + 1,
      label: 'Race Garage',
    });

    // Glowing paddock beacon ring marking the Race Garage / Start Race trigger
    const ringGeo = new THREE.RingGeometry(2.6, 3.3, 28);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(RACE_GARAGE_TRIGGER.x, 0.08, RACE_GARAGE_TRIGGER.z);
    scene.add(ring);

    // 7. Four corner stadium floodlight towers (low-poly, zero extra draw-call bloat)
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
    for (const [fx, fz] of [
      [RACE_TRACK_BOUNDS.minX + 8, RACE_TRACK_BOUNDS.minZ + 8],
      [RACE_TRACK_BOUNDS.maxX - 8, RACE_TRACK_BOUNDS.minZ + 8],
      [RACE_TRACK_BOUNDS.minX + 8, RACE_TRACK_BOUNDS.maxZ - 8],
      [RACE_TRACK_BOUNDS.maxX - 8, RACE_TRACK_BOUNDS.maxZ - 8],
    ]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 22, 8), steelMat);
      pole.position.set(fx, 11, fz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.8, 0.8), lampGlowMat);
      head.position.set(fx, 22.4, fz);
      head.lookAt(rtCx, 0, rtCz);
      scene.add(pole, head);
    }

    minimapBuildings.push({ x: gx, z: gz, w: gw, d: gd, color: '#f59e0b' });
  }

  // === PACIFIC OFFSHORE OIL RIG & SIKORSKY SH-3 SEA KING HELIPAD ===
  const oilRigHelipadPos = new THREE.Vector3(OIL_RIG_HELIPAD_POS.x, OIL_RIG_HELIPAD_POS.y, OIL_RIG_HELIPAD_POS.z);
  {
    const rx = OIL_RIG_POS.x;
    const rz = OIL_RIG_POS.z;
    const dy = OIL_RIG_DECK_Y;
    const deckW = OIL_RIG_DECK_BOUNDS.maxX - OIL_RIG_DECK_BOUNDS.minX; // 40
    const deckD = OIL_RIG_DECK_BOUNDS.maxZ - OIL_RIG_DECK_BOUNDS.minZ; // 36

    const legYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.48, metalness: 0.55 });
    const steelDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.65 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78, metalness: 0.25 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.52, metalness: 0.2 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48, metalness: 0.18 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5, metalness: 0.22 });

    // 4 massive steel caisson legs sunk deep below waterline (-12 -> dy)
    const legH = dy + 12;
    const legGeo = new THREE.CylinderGeometry(2.1, 2.5, legH, 12);
    for (const sx of [-deckW * 0.42, deckW * 0.42]) {
      for (const sz of [-deckD * 0.42, deckD * 0.42]) {
        const leg = new THREE.Mesh(legGeo, legYellowMat);
        leg.position.set(rx + sx, dy - legH * 0.5, rz + sz);
        scene.add(leg);
      }
    }
    // Cross-bracing horizontal trusses above water
    const braceXGeo = new THREE.BoxGeometry(deckW * 0.84, 1.0, 1.0);
    const braceZGeo = new THREE.BoxGeometry(1.0, 1.0, deckD * 0.84);
    for (const sz of [-deckD * 0.42, deckD * 0.42]) {
      const b = new THREE.Mesh(braceXGeo, steelDarkMat);
      b.position.set(rx, 4.5, rz + sz);
      scene.add(b);
    }
    for (const sx of [-deckW * 0.42, deckW * 0.42]) {
      const b = new THREE.Mesh(braceZGeo, steelDarkMat);
      b.position.set(rx + sx, 4.5, rz);
      scene.add(b);
    }

    // Main steel platform deck & yellow safety edge trim
    const deck = new THREE.Mesh(new THREE.BoxGeometry(deckW, 1.8, deckD), deckMat);
    deck.position.set(rx, dy - 0.9, rz);
    deck.receiveShadow = true;
    scene.add(deck);

    const railGeoX = new THREE.BoxGeometry(deckW, 1.1, 0.35);
    const railGeoZ = new THREE.BoxGeometry(0.35, 1.1, deckD);
    for (const sz of [-deckD * 0.5 + 0.2, deckD * 0.5 - 0.2]) {
      const r = new THREE.Mesh(railGeoX, legYellowMat);
      r.position.set(rx, dy + 0.55, rz + sz);
      scene.add(r);
    }
    const eastRail = new THREE.Mesh(railGeoZ, legYellowMat);
    eastRail.position.set(rx + deckW * 0.5 - 0.2, dy + 0.55, rz);
    scene.add(eastRail);

    // Living quarters / operations block on east deck
    const qBlock = new THREE.Mesh(new THREE.BoxGeometry(12, 9.2, 24), whiteMat);
    qBlock.position.set(rx + 12, dy + 4.6, rz);
    const qBand = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.8, 24.2), orangeMat);
    qBand.position.set(rx + 12, dy + 7.2, rz);
    const qRoof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.6, 24.6), steelDarkMat);
    qRoof.position.set(rx + 12, dy + 9.4, rz);
    scene.add(qBlock, qBand, qRoof);
    colliders.push({
      minX: rx + 6,
      maxX: rx + 18,
      minZ: rz - 12,
      maxZ: rz + 12,
      maxY: dy + 10,
      label: 'Oil Rig Quarters',
    });

    // Iconic red-and-white drilling derrick tower rising above center-west deck
    const dx = rx - 6;
    for (let i = 0; i < 6; i++) {
      const s0 = 4.6 - i * 0.52;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(s0 * 2, 5.2, s0 * 2), i % 2 === 0 ? redMat : whiteMat);
      tier.position.set(dx, dy + 2.6 + i * 5.2, rz);
      scene.add(tier);
    }
    const derrickCap = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.9, 6, 8), steelDarkMat);
    derrickCap.position.set(dx, dy + 34.2, rz);
    const topBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xff2222 }),
    );
    topBeacon.position.set(dx, dy + 37.6, rz);
    scene.add(derrickCap, topBeacon);
    colliders.push({
      minX: dx - 4.4,
      maxX: dx + 4.4,
      minZ: rz - 4.4,
      maxZ: rz + 4.4,
      maxY: dy + 38,
      label: 'Drilling Derrick',
    });

    // Storage tanks on south deck
    const tankGeo = new THREE.CylinderGeometry(2.8, 2.8, 6.2, 12);
    for (const tx of [-14, -6]) {
      const tank = new THREE.Mesh(tankGeo, whiteMat);
      tank.position.set(rx + tx, dy + 3.1, rz + 13);
      scene.add(tank);
    }

    // Offshore crane boom overhanging north edge
    const craneBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 6, 10), legYellowMat);
    craneBase.position.set(rx - 14, dy + 3, rz - 13);
    const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 22), legYellowMat);
    craneBoom.position.set(rx - 14, dy + 11.5, rz - 22);
    craneBoom.rotation.x = -0.52;
    scene.add(craneBase, craneBoom);

    // Angled gas flare boom & glowing flame cone on SE corner
    const flareBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 22, 8), steelDarkMat);
    flareBoom.position.set(rx + 23, dy + 10, rz + 20);
    flareBoom.rotation.z = -0.78;
    flareBoom.rotation.x = 0.55;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 4.4, 8),
      new THREE.MeshBasicMaterial({ color: 0xff8c00 }),
    );
    flame.position.set(rx + 30.5, dy + 17.5, rz + 26);
    scene.add(flareBoom, flame);

    // Cantilevered octagonal Sikorsky SH-3 Sea King Helipad on west side
    const hpX = OIL_RIG_HELIPAD_POS.x;
    const hpZ = OIL_RIG_HELIPAD_POS.z;
    const hpR = OIL_RIG_HELIPAD_RADIUS;
    const padDisc = new THREE.Mesh(new THREE.CylinderGeometry(hpR, hpR - 0.8, 1.2, 8), steelDarkMat);
    padDisc.position.set(hpX, OIL_RIG_HELIPAD_POS.y - 0.6, hpZ);
    padDisc.receiveShadow = true;
    scene.add(padDisc);
    // Support struts bridging helipad to west deck legs
    for (const sz of [-6, 6]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(14, 1.1, 1.1), legYellowMat);
      strut.position.set(hpX + 7.5, OIL_RIG_HELIPAD_POS.y - 3.6, hpZ + sz);
      strut.rotation.z = 0.42;
      scene.add(strut);
    }
    // Painted yellow H-circle canvas texture
    const hpCanvas = document.createElement('canvas');
    hpCanvas.width = 256;
    hpCanvas.height = 256;
    const hctx = hpCanvas.getContext('2d')!;
    hctx.fillStyle = '#334155';
    hctx.fillRect(0, 0, 256, 256);
    hctx.strokeStyle = '#facc15';
    hctx.lineWidth = 12;
    hctx.beginPath();
    hctx.arc(128, 128, 98, 0, Math.PI * 2);
    hctx.stroke();
    hctx.fillStyle = '#f8fafc';
    hctx.fillRect(88, 72, 20, 112);
    hctx.fillRect(148, 72, 20, 112);
    hctx.fillRect(88, 118, 80, 20);
    hctx.fillStyle = '#facc15';
    hctx.font = 'bold 20px sans-serif';
    hctx.textAlign = 'center';
    hctx.fillText('SEA KING', 128, 242);
    const hpTex = new THREE.CanvasTexture(hpCanvas);
    hpTex.colorSpace = THREE.SRGBColorSpace;
    const hpTop = new THREE.Mesh(
      new THREE.CircleGeometry(hpR - 0.6, 24),
      new THREE.MeshBasicMaterial({ map: hpTex }),
    );
    hpTop.rotation.x = -Math.PI / 2;
    hpTop.position.set(hpX, OIL_RIG_HELIPAD_POS.y + 0.04, hpZ);
    scene.add(hpTop);

    // Instanced perimeter helipad warning lights (1 draw call!)
    const bulbGeo = new THREE.SphereGeometry(0.28, 6, 6);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const bulbCount = 12;
    const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
    const bDummy = new THREE.Object3D();
    for (let i = 0; i < bulbCount; i++) {
      const ang = (i / bulbCount) * Math.PI * 2;
      bDummy.position.set(
        hpX + Math.cos(ang) * (hpR - 0.65),
        OIL_RIG_HELIPAD_POS.y + 0.28,
        hpZ + Math.sin(ang) * (hpR - 0.65),
      );
      bDummy.updateMatrix();
      bulbInst.setMatrixAt(i, bDummy.matrix);
    }
    bulbInst.instanceMatrix.needsUpdate = true;
    bulbInst.computeBoundingSphere();
    scene.add(bulbInst);

    minimapBuildings.push({ x: rx, z: rz, w: deckW, d: deckD, color: '#eab308' });
  }

  applyTimeOfDay('day', true);

  return {
    colliders,
    spaceNeedleBeacon: spaceNeedle.beacon,
    atcRadar: atc.radar,
    atcBeacon: atc.beacon,
    dcAtcRadar: dcAtc.radar,
    dcAtcBeacon: dcAtc.beacon,
    runwayLights,
    waterMesh,
    waterMat,
    skyMat: sky.mat,
    sunLight,
    hemiLight,
    streetLights: streetLightsMat,
    rainierTip,
    runwayPos,
    jetSpawnPos,
    f22SpawnPos,
    f18SpawnPos,
    blackhawkSpawnPos,
    seaKingSeaTacPadPos,
    seaKingDcPadPos,
    oilRigHelipadPos,
    militaryBaseHelipadPos,
    helipadPos,
    railtownHelipadPos: new THREE.Vector3(RAILTOWN_HELIPAD_POS.x, RAILTOWN_HELIPAD_POS.y, RAILTOWN_HELIPAD_POS.z),
    airportHelipadPos,
    seattleCenterPad,
    groundHeightAt,
    applyTimeOfDay,
    minimapBuildings,
    railCrossings,
    jailDoorGroup,
    jailDoorCollider,
    jailBeaconRed,
    jailBeaconBlue,
    cruiseShip,
    beachFoamMesh,
  };
}
