export type GameScreen = 'title' | 'playing' | 'paused' | 'wasted' | 'busted' | 'mission_passed' | 'mission_failed' | 'story_complete' | 'quit';

export type GraphicsPreset = 'low' | 'medium' | 'high' | 'ultra';
export type TimeOfDay = 'day' | 'sunset' | 'mist' | 'night';
export type DifficultyLevel = 'story' | 'standard' | 'hard';
export type TouchControlMode = 'auto' | 'on' | 'off';

export interface GraphicsSettings {
  preset: GraphicsPreset;
  resolutionScale: number; // 0.6 to 1.25
  shadows: boolean;
  fogAtmosphere: boolean;
  trafficDensity: number; // 0.3 to 1.0
  drawDistance: number; // 500 to 1500
  timeOfDay: TimeOfDay;
  fpsLimit: 0 | 30 | 60 | 120; // 0 = Unlimited
}

export interface OptionsSettings {
  masterVolume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
  musicVolume: number; // 0 to 1
  mouseSensitivity: number; // 0.4 to 2.0
  invertY: boolean;
  cameraDistance: number; // 0.8 to 1.4
  showMinimap: boolean;
  showSubtitles: boolean;
  difficulty: DifficultyLevel;
  touchControls: TouchControlMode;
}

export type WeaponId =
  | 'unarmed'
  | 'bat'
  | 'glock19'
  | 'revolver'
  | 'uzi'
  | 'shotgun'
  | 'ak47'
  | 'm4'
  | 'mg'
  | 'grenade'
  | 'rpg'
  | 'bazooka'
  | 'sniper';

export type WeaponCategory = 'melee' | 'pistol' | 'smg' | 'shotgun' | 'rifle' | 'heavy' | 'thrown';

export interface WeaponSpec {
  id: WeaponId;
  slot: number;
  hotkey: string;
  name: string;
  category: WeaponCategory;
  damage: number;
  fireRate: number; // shots/swings per second
  range: number;
  spread: number;
  pellets: number;
  magSize: number;
  reloadTime: number;
  heatPerShot: number;
  explosiveRadius?: number;
  auto: boolean;
  color: string;
  price: number;
  ammoPrice: number;
  ammoBundle: number;
  starter?: boolean;
}

export const WEAPON_LIST: WeaponSpec[] = [
  { id: 'unarmed', slot: 1, hotkey: '1', name: 'Fists', category: 'melee', damage: 26, fireRate: 2.3, range: 3.6, spread: 0, pellets: 1, magSize: 0, reloadTime: 0, heatPerShot: 0, auto: false, color: '#cbd5e1', price: 0, ammoPrice: 0, ammoBundle: 0, starter: true },
  { id: 'bat', slot: 2, hotkey: '2', name: 'Bat Stick', category: 'melee', damage: 48, fireRate: 1.75, range: 4.5, spread: 0, pellets: 1, magSize: 0, reloadTime: 0, heatPerShot: 0, auto: false, color: '#d97706', price: 150, ammoPrice: 0, ammoBundle: 0, starter: true },
  { id: 'glock19', slot: 3, hotkey: '3', name: 'Glock 19', category: 'pistol', damage: 28, fireRate: 4.8, range: 98, spread: 0.013, pellets: 1, magSize: 15, reloadTime: 0.95, heatPerShot: 0, auto: false, color: '#e2e8f0', price: 350, ammoPrice: 120, ammoBundle: 45, starter: true },
  { id: 'revolver', slot: 4, hotkey: '4', name: 'Revolver', category: 'pistol', damage: 64, fireRate: 1.85, range: 112, spread: 0.008, pellets: 1, magSize: 6, reloadTime: 1.35, heatPerShot: 0, auto: false, color: '#cbd5e1', price: 650, ammoPrice: 160, ammoBundle: 24 },
  { id: 'uzi', slot: 5, hotkey: '5', name: 'Uzi', category: 'smg', damage: 17, fireRate: 13.5, range: 78, spread: 0.042, pellets: 1, magSize: 32, reloadTime: 1.25, heatPerShot: 0, auto: true, color: '#38bdf8', price: 1100, ammoPrice: 180, ammoBundle: 96 },
  { id: 'shotgun', slot: 6, hotkey: '6', name: 'Shotgun', category: 'shotgun', damage: 18, fireRate: 1.35, range: 38, spread: 0.09, pellets: 7, magSize: 8, reloadTime: 1.7, heatPerShot: 0, auto: false, color: '#fbbf24', price: 1650, ammoPrice: 200, ammoBundle: 24 },
  { id: 'ak47', slot: 7, hotkey: '7', name: 'AK-47', category: 'rifle', damage: 38, fireRate: 7.5, range: 140, spread: 0.02, pellets: 1, magSize: 30, reloadTime: 1.55, heatPerShot: 0, auto: true, color: '#f59e0b', price: 2400, ammoPrice: 240, ammoBundle: 90 },
  { id: 'm4', slot: 8, hotkey: '8', name: 'M4', category: 'rifle', damage: 35, fireRate: 8.6, range: 152, spread: 0.012, pellets: 1, magSize: 30, reloadTime: 1.45, heatPerShot: 0, auto: true, color: '#34d399', price: 2950, ammoPrice: 260, ammoBundle: 90 },
  { id: 'mg', slot: 9, hotkey: '9', name: 'Machine Gun', category: 'heavy', damage: 32, fireRate: 10.5, range: 148, spread: 0.028, pellets: 1, magSize: 100, reloadTime: 2.35, heatPerShot: 0, auto: true, color: '#a78bfa', price: 4600, ammoPrice: 380, ammoBundle: 150 },
  { id: 'grenade', slot: 10, hotkey: '0', name: 'Grenade', category: 'thrown', damage: 190, fireRate: 0.95, range: 48, spread: 0, pellets: 1, magSize: 1, reloadTime: 0.5, heatPerShot: 0, explosiveRadius: 16, auto: false, color: '#4ade80', price: 300, ammoPrice: 250, ammoBundle: 3, starter: true },
  { id: 'rpg', slot: 11, hotkey: '-', name: 'RPG', category: 'heavy', damage: 210, fireRate: 0.55, range: 160, spread: 0.008, pellets: 1, magSize: 1, reloadTime: 2.1, heatPerShot: 0, explosiveRadius: 17, auto: false, color: '#f87171', price: 6200, ammoPrice: 450, ammoBundle: 4 },
  { id: 'bazooka', slot: 12, hotkey: '=', name: 'Bazooka', category: 'heavy', damage: 260, fireRate: 0.48, range: 170, spread: 0.006, pellets: 1, magSize: 1, reloadTime: 2.35, heatPerShot: 0, explosiveRadius: 21, auto: false, color: '#fb7185', price: 7600, ammoPrice: 550, ammoBundle: 4 },
  { id: 'sniper', slot: 13, hotkey: 'Q', name: 'Sniper Rifle', category: 'rifle', damage: 185, fireRate: 0.85, range: 360, spread: 0.001, pellets: 1, magSize: 5, reloadTime: 1.95, heatPerShot: 0, auto: false, color: '#38bdf8', price: 3800, ammoPrice: 280, ammoBundle: 15 },
];

export const WEAPON_SHOPS = [
  { id: 'belltown', name: 'Emerald Armory · Belltown', x: -148, z: -30 },
  { id: 'airport', name: 'Emerald Armory · Sea-Tac', x: 252, z: 292 },
  { id: 'north', name: 'Emerald Armory · Fremont', x: -330, z: -270 },
  { id: 'capitol', name: 'Emerald Armory · Capitol Hill', x: 90, z: -390 },
  { id: 'ballard', name: 'Emerald Armory · West Ballard', x: -510, z: -90 },
  { id: 'dc', name: 'Emerald Armory · Washington, D.C.', x: -860, z: -270 },
] as const;

export const RESTAURANTS = [
  { id: 'diner', name: 'Pike Place Diner', x: -150, z: -330, color: '#f97316' },
  { id: 'oyster', name: 'Elliott Oyster House', x: 150, z: -90, color: '#0ea5e9' },
  { id: 'ramen', name: 'Capitol Ramen Bar', x: 150, z: -390, color: '#e11d48' },
  { id: 'taco', name: 'Fremont Taco Cantina', x: -270, z: -330, color: '#eab308' },
  { id: 'burger', name: 'Ballard Burger Grill', x: -510, z: 30, color: '#ef4444' },
  { id: 'bistro', name: 'Beacon Bistro', x: -90, z: 210, color: '#a855f7' },
] as const;

export const PLAYER_HOME_POS = { x: -330, z: -210 };
export const PLAYER_SPAWN_POS = { x: -332.5, z: -207.8 };
export const QUEEN_ANNE_HOUSE_POS = { x: -152, z: -156 };
export const RAILWAY_Z = -660;
export const RAILWAY_NORTH_Z = -920;
export const RAILWAY_RADIUS = 130;
export const RAILWAY_CENTER_Z = -790;
export const RAILWAY_MIN_X = -1080;
export const RAILWAY_MAX_X = 185;
export const RAILWAY_CURVE_WEST_X = RAILWAY_MIN_X + RAILWAY_RADIUS; // -950
export const RAILWAY_CURVE_EAST_X = RAILWAY_MAX_X - RAILWAY_RADIUS; // 55
export const RAILWAY_STRAIGHT_LEN = RAILWAY_CURVE_EAST_X - RAILWAY_CURVE_WEST_X; // 1005
export const RAILWAY_ARC_LEN = Math.PI * RAILWAY_RADIUS; // ~408.407m
export const RAILWAY_LOOP_LENGTH = 2 * RAILWAY_STRAIGHT_LEN + 2 * RAILWAY_ARC_LEN; // ~2826.814m

export interface RailwaySample {
  x: number;
  z: number;
  tx: number;
  tz: number;
  nx: number;
  nz: number;
  yaw: number;
}

/** Exact C1-continuous position, tangent, right-normal, and Three.js Y-rotation along the endless curved freight loop. */
export function sampleRailwayLoop(rawDist: number, out?: RailwaySample): RailwaySample {
  const L = RAILWAY_LOOP_LENGTH;
  let s = rawDist % L;
  if (s < 0) s += L;

  const s1 = RAILWAY_STRAIGHT_LEN;
  const s2 = s1 + RAILWAY_ARC_LEN;
  const s3 = s2 + RAILWAY_STRAIGHT_LEN;
  const R = RAILWAY_RADIUS;

  let x = 0;
  let z = 0;
  let tx = 1;
  let tz = 0;

  if (s < s1) {
    // South straight (Eastbound +X) at z = -660
    x = RAILWAY_CURVE_WEST_X + s;
    z = RAILWAY_Z;
    tx = 1;
    tz = 0;
  } else if (s < s2) {
    // East curve (South -> East -> North)
    const u = (s - s1) / R;
    const sinU = Math.sin(u);
    const cosU = Math.cos(u);
    x = RAILWAY_CURVE_EAST_X + sinU * R;
    z = RAILWAY_CENTER_Z + cosU * R;
    tx = cosU;
    tz = -sinU;
  } else if (s < s3) {
    // North straight (Westbound -X) at z = -920
    x = RAILWAY_CURVE_EAST_X - (s - s2);
    z = RAILWAY_NORTH_Z;
    tx = -1;
    tz = 0;
  } else {
    // West curve (North -> West -> South)
    const u = (s - s3) / R;
    const sinU = Math.sin(u);
    const cosU = Math.cos(u);
    x = RAILWAY_CURVE_WEST_X - sinU * R;
    z = RAILWAY_CENTER_Z - cosU * R;
    tx = -cosU;
    tz = sinU;
  }

  const nx = -tz;
  const nz = tx;
  const yaw = Math.atan2(-tz, tx);

  if (out) {
    out.x = x;
    out.z = z;
    out.tx = tx;
    out.tz = tz;
    out.nx = nx;
    out.nz = nz;
    out.yaw = yaw;
    return out;
  }
  return { x, z, tx, tz, nx, nz, yaw };
}

/** Exact Euclidean distance from (x, z) to the curved railway loop centerline. */
export function distanceToRailwayLoop(x: number, z: number): number {
  const cx = Math.max(RAILWAY_CURVE_WEST_X, Math.min(RAILWAY_CURVE_EAST_X, x));
  return Math.abs(Math.hypot(x - cx, z - RAILWAY_CENTER_Z) - RAILWAY_RADIUS);
}

// Railtown (Cedar Creek Junction) nestled inside the endless curved freight loop with active crossings to Seattle
export const RAILTOWN_AVES = [-480, -300] as const;
export const RAILTOWN_STS = [-840, -780, -720] as const;
export const RAIL_CROSSINGS_X = [-480, -300] as const;
export const RAILTOWN_MIL_AIRPORT_BOUNDS = { minX: -222, maxX: 38, minZ: -882, maxZ: -700 } as const;
export const RAILTOWN_MIL_AIRPORT_POS = { x: -92, z: -791 } as const;
export const POLICE_STATION_POS = { x: -90, z: 273 };
export const POLICE_JAIL_SPAWN = { x: -90, z: 277.6 };
export const JAIL_SENTENCE_SECONDS = 180; // 3-minute jail sentence when busted
export const BLACKHAWK_PAD_POS = { x: 492, z: 348 };
export const OIL_RIG_POS = { x: 760, z: -180 } as const;
export const OIL_RIG_DECK_Y = 14.5;
export const OIL_RIG_DECK_BOUNDS = { minX: 740, maxX: 780, minZ: -198, maxZ: -162 } as const;
export const OIL_RIG_HELIPAD_POS = { x: 726, y: 14.6, z: -180 } as const;
export const OIL_RIG_HELIPAD_RADIUS = 13.0;
export function isOnOilRigSurface(x: number, z: number): boolean {
  if (
    x >= OIL_RIG_DECK_BOUNDS.minX &&
    x <= OIL_RIG_DECK_BOUNDS.maxX &&
    z >= OIL_RIG_DECK_BOUNDS.minZ &&
    z <= OIL_RIG_DECK_BOUNDS.maxZ
  ) {
    return true;
  }
  return Math.hypot(x - OIL_RIG_HELIPAD_POS.x, z - OIL_RIG_HELIPAD_POS.z) <= OIL_RIG_HELIPAD_RADIUS;
}
export const MILITARY_BASE_POS = { x: -260, z: 342 };

// Emerald Stadium Race Track (on clear flat south Seattle land, clear of roads, rail, PD, Military Base, Sea-Tac, and Rainier)
export const RACE_TRACK_BOUNDS = { minX: -148, maxX: 168, minZ: 302, maxZ: 486 } as const;
export const RACE_TRACK_POS = { x: 10, z: 394 } as const;
export const RACE_GARAGE_POS = { x: 10, z: 309 } as const;
export const RACE_GARAGE_TRIGGER = { x: 10, z: 322 } as const;
export const RACE_STRAIGHT_HALF = 68;
export const RACE_CORNER_R = 54;
export const RACE_TRACK_WIDTH = 20;
export const RACE_TOTAL_LAPS = 5;
export const RACE_CAR_CHOICES = ['f1', 'ferrari_enzo', 'ford_gt'] as const;
export type RaceCarChoice = (typeof RACE_CAR_CHOICES)[number];
export const RACE_LAP_LENGTH = RACE_STRAIGHT_HALF * 4 + 2 * Math.PI * RACE_CORNER_R;

/** Exact arc-length sampler around Emerald Stadium Race Track. u=0 starts at (10,448) heading East (+x). */
export function sampleRaceTrackLoop(
  uRaw: number,
  lateralOffset = 0,
): { x: number; z: number; yaw: number; nx: number; nz: number } {
  const u = ((uRaw % 1) + 1) % 1;
  const s = u * RACE_LAP_LENGTH;
  const cx = RACE_TRACK_POS.x;
  const cz = RACE_TRACK_POS.z;
  const halfStraight = RACE_STRAIGHT_HALF;
  const arcLen = Math.PI * RACE_CORNER_R;
  const r = RACE_CORNER_R + lateralOffset;

  // Segment lengths starting from south-straight midpoint heading East (+x):
  // 1) South half-straight: [0, halfStraight]
  // 2) East semicircle:     [halfStraight, halfStraight + arcLen]
  // 3) North full straight: [halfStraight + arcLen, halfStraight * 3 + arcLen]
  // 4) West semicircle:     [halfStraight * 3 + arcLen, halfStraight * 3 + arcLen * 2]
  // 5) South half-straight: [halfStraight * 3 + arcLen * 2, RACE_LAP_LENGTH]
  if (s < halfStraight) {
    return { x: cx + s, z: cz + r, yaw: Math.PI / 2, nx: 0, nz: 1 };
  }
  const s1 = s - halfStraight;
  if (s1 < arcLen) {
    const t = s1 / arcLen;
    const ang = Math.PI / 2 - t * Math.PI; // +pi/2 -> -pi/2
    const nx = Math.cos(ang);
    const nz = Math.sin(ang);
    const tx = Math.sin(ang);
    const tz = -Math.cos(ang);
    return { x: cx + halfStraight + r * nx, z: cz + r * nz, yaw: Math.atan2(tx, tz), nx, nz };
  }
  const s2 = s1 - arcLen;
  if (s2 < halfStraight * 2) {
    return { x: cx + halfStraight - s2, z: cz - r, yaw: -Math.PI / 2, nx: 0, nz: -1 };
  }
  const s3 = s2 - halfStraight * 2;
  if (s3 < arcLen) {
    const t = s3 / arcLen;
    const ang = -Math.PI / 2 - t * Math.PI; // -pi/2 -> -3pi/2
    const nx = Math.cos(ang);
    const nz = Math.sin(ang);
    const tx = Math.sin(ang);
    const tz = -Math.cos(ang);
    return { x: cx - halfStraight + r * nx, z: cz + r * nz, yaw: Math.atan2(tx, tz), nx, nz };
  }
  const s4 = s3 - arcLen;
  return { x: cx - halfStraight + s4, z: cz + r, yaw: Math.PI / 2, nx: 0, nz: 1 };
}

/** Inverse projection onto the race track centerline, returning normalized progress u in [0, 1). */
export function projectOntoRaceTrack(x: number, z: number): { u: number; dist: number } {
  const cx = RACE_TRACK_POS.x;
  const cz = RACE_TRACK_POS.z;
  const hs = RACE_STRAIGHT_HALF;
  const arcLen = Math.PI * RACE_CORNER_R;
  const dx = x - cx;
  const dz = z - cz;
  let s = 0;
  let dist = 0;
  if (dx >= -hs && dx <= hs) {
    if (dz >= 0) {
      dist = Math.abs(dz - RACE_CORNER_R);
      s = dx >= 0 ? dx : RACE_LAP_LENGTH + dx;
    } else {
      dist = Math.abs(Math.abs(dz) - RACE_CORNER_R);
      s = hs + arcLen + (hs - dx);
    }
  } else if (dx > hs) {
    const ex = dx - hs;
    dist = Math.abs(Math.hypot(ex, dz) - RACE_CORNER_R);
    const ang = Math.atan2(dz, ex); // -pi/2 .. +pi/2
    const t = Math.max(0, Math.min(1, (Math.PI / 2 - ang) / Math.PI));
    s = hs + t * arcLen;
  } else {
    const wx = dx + hs;
    dist = Math.abs(Math.hypot(wx, dz) - RACE_CORNER_R);
    let ang = Math.atan2(dz, wx); // right side excluded; wx < 0
    if (ang > 0) ang -= Math.PI * 2;
    const t = Math.max(0, Math.min(1, (-Math.PI / 2 - ang) / Math.PI));
    s = hs * 3 + arcLen + t * arcLen;
  }
  return { u: ((s / RACE_LAP_LENGTH) % 1 + 1) % 1, dist };
}
export const DC_POS = { x: -860, z: -120 };
export const WHITE_HOUSE_POS = { x: -860, z: -165 };
export const DC_AIRPORT_POS = { x: -1400, z: -80 };
export const DC_AIRPORT_BOUNDS = { minX: -1690, maxX: -1110, minZ: -410, maxZ: 250 };
export const DC_MIL_AIRPORT_POS = { x: -1548, z: -80 };
export const RESTAURANT_MEAL_PRICE = 40;

export const SHOP_ARMOR_PRICE = 500;
export const SHOP_HEALTH_PRICE = 250;

export type VehicleKind =
  | 'sports'
  | 'f1'
  | 'ford_gt'
  | 'ferrari_enzo'
  | 'lamborghini'
  | 'porsche_911'
  | 'gwagon'
  | 'mustang'
  | 'sedan'
  | 'crown_vic'
  | 'caprice'
  | 'taurus'
  | 'yaris'
  | 'f150'
  | 'explorer'
  | 'explorer_police'
  | 'taxi'
  | 'crown_taxi'
  | 'suv'
  | 'police'
  | 'crown_police'
  | 'swat'
  | 'swat_van'
  | 'firetruck'
  | 'ambulance'
  | 'motorcycle'
  | 'bicycle'
  | 'humvee'
  | 'tank'
  | 'bus'
  | 'limousine'
  | 'van'
  | 'peterbilt'
  | 'peterbilt_tanker'
  | 'peterbilt_dump'
  | 'helicopter'
  | 'bell505_civ'
  | 'bell505_police'
  | 'bell506'
  | 'blackhawk'
  | 'sh3_seaking'
  | 'airplane'
  | 'b757'
  | 'c130'
  | 'jet'
  | 'f22'
  | 'f18';

export interface VehicleSpec {
  kind: VehicleKind;
  name: string;
  maxSpeed: number;
  accel: number;
  turnRate: number;
  maxHp: number;
  mass: number; // relative mass for impulse-based crash physics
  isAircraft: boolean;
  hasTrailer?: boolean;
  length: number;
  width: number;
  height: number;
}

export const VEHICLE_SPECS: Record<VehicleKind, VehicleSpec> = {
  sports: { kind: 'sports', name: 'Emerald GT', maxSpeed: 52, accel: 30, turnRate: 2.38, maxHp: 175, mass: 1.5, isAircraft: false, length: 4.6, width: 2.05, height: 1.25 },
  f1: { kind: 'f1', name: 'Formula 1 Race Car', maxSpeed: 84, accel: 54, turnRate: 2.88, maxHp: 155, mass: 0.92, isAircraft: false, length: 5.2, width: 2.08, height: 0.98 },
  ford_gt: { kind: 'ford_gt', name: 'Ford GT', maxSpeed: 74, accel: 45, turnRate: 2.62, maxHp: 185, mass: 1.42, isAircraft: false, length: 4.76, width: 2.08, height: 1.12 },
  ferrari_enzo: { kind: 'ferrari_enzo', name: 'Ferrari Enzo', maxSpeed: 70, accel: 42, turnRate: 2.55, maxHp: 170, mass: 1.38, isAircraft: false, length: 4.7, width: 2.06, height: 1.15 },
  lamborghini: { kind: 'lamborghini', name: 'Lamborghini Aventador', maxSpeed: 72, accel: 44, turnRate: 2.52, maxHp: 175, mass: 1.52, isAircraft: false, length: 4.78, width: 2.08, height: 1.14 },
  porsche_911: { kind: 'porsche_911', name: 'Porsche 911', maxSpeed: 62, accel: 36, turnRate: 2.48, maxHp: 185, mass: 1.5, isAircraft: false, length: 4.52, width: 1.92, height: 1.29 },
  gwagon: { kind: 'gwagon', name: 'Mercedes G-Wagon', maxSpeed: 48, accel: 25, turnRate: 1.9, maxHp: 310, mass: 2.65, isAircraft: false, length: 4.82, width: 2.02, height: 1.98 },
  mustang: { kind: 'mustang', name: 'Ford Mustang', maxSpeed: 58, accel: 34, turnRate: 2.3, maxHp: 195, mass: 1.72, isAircraft: false, length: 4.79, width: 1.96, height: 1.38 },
  sedan: { kind: 'sedan', name: 'Rainier Sedan', maxSpeed: 36, accel: 19, turnRate: 2.05, maxHp: 150, mass: 1.6, isAircraft: false, length: 4.5, width: 1.95, height: 1.48 },
  crown_vic: { kind: 'crown_vic', name: 'Ford Crown Victoria', maxSpeed: 38, accel: 20, turnRate: 1.95, maxHp: 185, mass: 1.85, isAircraft: false, length: 5.15, width: 2.02, height: 1.5 },
  caprice: { kind: 'caprice', name: 'Chevrolet Caprice', maxSpeed: 40, accel: 21, turnRate: 1.92, maxHp: 210, mass: 1.92, isAircraft: false, length: 5.44, width: 2.0, height: 1.44 },
  taurus: { kind: 'taurus', name: 'Ford Taurus', maxSpeed: 42, accel: 22, turnRate: 2.1, maxHp: 170, mass: 1.75, isAircraft: false, length: 4.95, width: 1.98, height: 1.5 },
  yaris: { kind: 'yaris', name: 'Toyota Yaris', maxSpeed: 35, accel: 21, turnRate: 2.45, maxHp: 130, mass: 1.05, isAircraft: false, length: 3.9, width: 1.76, height: 1.48 },
  f150: { kind: 'f150', name: 'Ford F-150', maxSpeed: 39, accel: 21, turnRate: 1.8, maxHp: 265, mass: 2.65, isAircraft: false, length: 5.85, width: 2.18, height: 1.96 },
  explorer: { kind: 'explorer', name: 'Ford Explorer', maxSpeed: 41, accel: 21, turnRate: 1.9, maxHp: 235, mass: 2.25, isAircraft: false, length: 5.05, width: 2.1, height: 1.85 },
  explorer_police: { kind: 'explorer_police', name: 'SPD Ford Explorer', maxSpeed: 47, accel: 26, turnRate: 2.12, maxHp: 270, mass: 2.4, isAircraft: false, length: 5.1, width: 2.12, height: 1.9 },
  taxi: { kind: 'taxi', name: 'Seattle Cab', maxSpeed: 37, accel: 20, turnRate: 2.05, maxHp: 155, mass: 1.65, isAircraft: false, length: 4.6, width: 1.95, height: 1.52 },
  crown_taxi: { kind: 'crown_taxi', name: 'Crown Vic Taxi', maxSpeed: 38, accel: 20, turnRate: 1.98, maxHp: 185, mass: 1.85, isAircraft: false, length: 5.15, width: 2.02, height: 1.54 },
  suv: { kind: 'suv', name: 'Syndicate SUV', maxSpeed: 40, accel: 20, turnRate: 1.85, maxHp: 250, mass: 2.35, isAircraft: false, length: 5.0, width: 2.2, height: 1.95 },
  police: { kind: 'police', name: 'SPD Interceptor', maxSpeed: 46, accel: 25, turnRate: 2.25, maxHp: 215, mass: 1.95, isAircraft: false, length: 4.9, width: 2.05, height: 1.56 },
  crown_police: { kind: 'crown_police', name: 'SPD Crown Victoria', maxSpeed: 46, accel: 25, turnRate: 2.18, maxHp: 225, mass: 1.95, isAircraft: false, length: 5.2, width: 2.04, height: 1.56 },
  swat: { kind: 'swat', name: 'SWAT BearCat', maxSpeed: 34, accel: 16, turnRate: 1.55, maxHp: 480, mass: 5.8, isAircraft: false, length: 6.2, width: 2.55, height: 2.65 },
  swat_van: { kind: 'swat_van', name: 'SWAT Tactical Van', maxSpeed: 35, accel: 18, turnRate: 1.62, maxHp: 390, mass: 4.2, isAircraft: false, length: 5.95, width: 2.35, height: 2.55 },
  firetruck: { kind: 'firetruck', name: 'SFD Fire Engine', maxSpeed: 39, accel: 16, turnRate: 1.52, maxHp: 560, mass: 9.2, isAircraft: false, length: 8.6, width: 2.55, height: 3.15 },
  ambulance: { kind: 'ambulance', name: 'Medic One Ambulance', maxSpeed: 43, accel: 20, turnRate: 1.75, maxHp: 380, mass: 4.8, isAircraft: false, length: 6.8, width: 2.38, height: 2.72 },
  motorcycle: { kind: 'motorcycle', name: 'Street Motorcycle', maxSpeed: 64, accel: 38, turnRate: 2.85, maxHp: 115, mass: 0.42, isAircraft: false, length: 2.2, width: 0.85, height: 1.28 },
  bicycle: { kind: 'bicycle', name: 'City Bicycle', maxSpeed: 18, accel: 12, turnRate: 2.95, maxHp: 65, mass: 0.14, isAircraft: false, length: 1.82, width: 0.68, height: 1.15 },
  humvee: { kind: 'humvee', name: 'M1151 Humvee', maxSpeed: 43, accel: 23, turnRate: 1.95, maxHp: 460, mass: 3.9, isAircraft: false, length: 4.95, width: 2.24, height: 1.95 },
  tank: { kind: 'tank', name: 'M1A2 Tank', maxSpeed: 24, accel: 12, turnRate: 1.35, maxHp: 900, mass: 22.0, isAircraft: false, length: 7.4, width: 3.6, height: 2.7 },
  bus: { kind: 'bus', name: 'Metro City Bus', maxSpeed: 30, accel: 12, turnRate: 1.32, maxHp: 420, mass: 7.4, isAircraft: false, length: 10.6, width: 2.62, height: 3.05 },
  limousine: { kind: 'limousine', name: 'Presidential Limousine', maxSpeed: 50, accel: 25, turnRate: 1.72, maxHp: 680, mass: 5.5, isAircraft: false, length: 7.6, width: 2.22, height: 1.62 },
  van: { kind: 'van', name: 'Transit Cargo Van', maxSpeed: 31, accel: 15, turnRate: 1.6, maxHp: 280, mass: 2.85, isAircraft: false, length: 5.6, width: 2.22, height: 2.38 },
  peterbilt: { kind: 'peterbilt', name: 'Peterbilt 389 Semi', maxSpeed: 32, accel: 11, turnRate: 1.25, maxHp: 560, mass: 9.8, isAircraft: false, hasTrailer: true, length: 7.8, width: 2.58, height: 3.5 },
  peterbilt_tanker: { kind: 'peterbilt_tanker', name: 'Peterbilt Fuel Tanker', maxSpeed: 30, accel: 10, turnRate: 1.22, maxHp: 490, mass: 10.6, isAircraft: false, hasTrailer: true, length: 7.8, width: 2.58, height: 3.55 },
  peterbilt_dump: { kind: 'peterbilt_dump', name: 'Dump Truck Peterbilt', maxSpeed: 34, accel: 13, turnRate: 1.48, maxHp: 520, mass: 8.6, isAircraft: false, hasTrailer: false, length: 8.4, width: 2.6, height: 3.35 },
  helicopter: { kind: 'helicopter', name: 'KSEA Chopper', maxSpeed: 48, accel: 25, turnRate: 1.75, maxHp: 270, mass: 2.8, isAircraft: true, length: 9.2, width: 2.8, height: 3.1 },
  bell505_civ: { kind: 'bell505_civ', name: 'Bell 505 Jet Ranger', maxSpeed: 54, accel: 29, turnRate: 1.95, maxHp: 240, mass: 2.1, isAircraft: true, length: 9.6, width: 2.6, height: 3.0 },
  bell505_police: { kind: 'bell505_police', name: 'SPD Bell 505 Air Unit', maxSpeed: 56, accel: 31, turnRate: 2.02, maxHp: 295, mass: 2.3, isAircraft: true, length: 9.6, width: 2.6, height: 3.05 },
  bell506: { kind: 'bell506', name: 'Bell 506', maxSpeed: 58, accel: 31, turnRate: 2.02, maxHp: 265, mass: 2.15, isAircraft: true, length: 9.8, width: 2.65, height: 3.05 },
  blackhawk: { kind: 'blackhawk', name: 'MH-60 Blackhawk', maxSpeed: 64, accel: 34, turnRate: 2.0, maxHp: 520, mass: 6.4, isAircraft: true, length: 11.4, width: 4.8, height: 3.4 },
  sh3_seaking: { kind: 'sh3_seaking', name: 'Sikorsky SH-3 Sea King', maxSpeed: 58, accel: 28, turnRate: 1.72, maxHp: 600, mass: 8.6, isAircraft: true, length: 13.6, width: 5.4, height: 4.2 },
  airplane: { kind: 'airplane', name: 'Cascade Twin-Prop', maxSpeed: 82, accel: 30, turnRate: 1.35, maxHp: 250, mass: 3.8, isAircraft: true, length: 8.6, width: 11.2, height: 2.8 },
  b757: { kind: 'b757', name: 'Boeing 757-200', maxSpeed: 124, accel: 34, turnRate: 1.05, maxHp: 620, mass: 18.0, isAircraft: true, length: 28, width: 23, height: 6.5 },
  c130: { kind: 'c130', name: 'C-130 Hercules', maxSpeed: 108, accel: 34, turnRate: 1.15, maxHp: 680, mass: 16.5, isAircraft: true, length: 22, width: 25, height: 6.0 },
  jet: { kind: 'jet', name: 'F-16 Fighting Falcon', maxSpeed: 142, accel: 58, turnRate: 1.72, maxHp: 320, mass: 4.8, isAircraft: true, length: 12.2, width: 9.2, height: 3.1 },
  f22: { kind: 'f22', name: 'F-22 Raptor', maxSpeed: 162, accel: 68, turnRate: 1.85, maxHp: 380, mass: 6.2, isAircraft: true, length: 12.6, width: 9.8, height: 3.1 },
  f18: { kind: 'f18', name: 'F-18 Hornet', maxSpeed: 148, accel: 60, turnRate: 1.75, maxHp: 340, mass: 5.8, isAircraft: true, length: 12.0, width: 9.6, height: 3.05 },
};

export type MissionStageType =
  | 'goto'
  | 'drive_to'
  | 'eliminate'
  | 'enter_vehicle'
  | 'fly_rings'
  | 'evade_wanted'
  | 'ascend_beacon';

export interface MissionDef {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  reward: number;
  district: string;
  startLocation: { x: number; z: number; label: string };
  briefing: string;
  dialogue: { speaker: string; line: string }[];
  objectiveSummary: string;
  unlockNote: string;
}

export const STORY_MISSIONS: MissionDef[] = [
  {
    id: 1,
    code: 'Act I · Mission 01',
    title: 'Rainy Arrival',
    subtitle: 'Meet the courier beneath the Space Needle',
    reward: 2500,
    district: 'Queen Anne → Waterfront',
    startLocation: { x: -165, z: -155, label: 'Queen Anne Overlook' },
    briefing: 'Devon Hale left an Emerald GT outside Kerry Park. Grab the coupe, cruise past the Space Needle, and collect the manifest drop at Pier 66 before the Syndicate notices.',
    dialogue: [
      { speaker: 'Devon Hale', line: 'Welcome back to Seattle. Keys are in the Emerald GT—head down past the Needle to the Waterfront.' },
      { speaker: 'Devon Hale', line: 'Keep it clean on the way down. SPD loves writing tickets on First Avenue.' },
    ],
    objectiveSummary: 'Reach the Waterfront Courier Drop',
    unlockNote: 'Unlocks Compact SMG & Waterfront Garage',
  },
  {
    id: 2,
    code: 'Act I · Mission 02',
    title: 'Pike Market Shakedown',
    subtitle: 'Hit the Syndicate cash drop downtown',
    reward: 5000,
    district: 'Downtown Seattle',
    startLocation: { x: 20, z: -20, label: 'Downtown Plaza' },
    briefing: 'Four armed Syndicate runners are staging a pickup near the glass towers downtown. Clear the crew, grab the cash case, and bounce before police swarm the block.',
    dialogue: [
      { speaker: 'Devon Hale', line: 'Their runners are parked on 4th Avenue. Hit fast, clear the four guards, and watch the wanted stars.' },
      { speaker: 'Marlo Vance', line: 'You just made a big mistake stepping onto my boulevard.' },
    ],
    objectiveSummary: 'Eliminate 4 Syndicate Guards',
    unlockNote: 'Unlocks Pump Shotgun & Tactical Rifle',
  },
  {
    id: 3,
    code: 'Act II · Mission 03',
    title: 'Emerald Chopper',
    subtitle: 'Take the skies over Elliott Bay',
    reward: 8500,
    district: 'Seattle Center → Port of Seattle',
    startLocation: { x: 195, z: -60, label: 'Waterfront Helipad' },
    briefing: 'Board the tactical chopper at the Waterfront Helipad, lift off across Elliott Bay, and take out the three rooftop snipers guarding the moored container ship.',
    dialogue: [
      { speaker: 'Devon Hale', line: 'Chopper is fueled on the east pier. Use Space to climb, Shift to drop, and mouse click for the nose cannon.' },
      { speaker: 'Devon Hale', line: 'Sweeping Elliott Bay gives you a clean shot on the red cranes and the ship deck.' },
    ],
    objectiveSummary: 'Take the Helicopter & clear 3 Port Targets',
    unlockNote: 'Unlocks Free Helicopter Access',
  },
  {
    id: 4,
    code: 'Act II · Mission 04',
    title: 'Runway Clearance',
    subtitle: 'Fly the Cascade Twin-Prop around the skyline',
    reward: 12000,
    district: 'Port Runway → Downtown Airspace',
    startLocation: { x: 245, z: 165, label: 'Port Runway' },
    briefing: 'A cargo twin-prop is waiting on the south runway strip. Throttle down the tarmac, lift into the clear Pacific sky, and bank through all 5 aerial waypoints around the Space Needle.',
    dialogue: [
      { speaker: 'Devon Hale', line: 'Hold W to build speed on the runway, then tap Space to climb. A and D bank you smoothly around the Needle.' },
      { speaker: 'Tower Control', line: 'Unidentified twin-prop, clear downtown airspace immediately!' },
    ],
    objectiveSummary: 'Fly through 5 Skyline Checkpoints',
    unlockNote: 'Unlocks Rocket Launcher',
  },
  {
    id: 5,
    code: 'Act III · Mission 05',
    title: 'The Needle Drop',
    subtitle: 'Storm Seattle Center and outrun SPD',
    reward: 18000,
    district: 'Seattle Center → Queen Anne',
    startLocation: { x: -55, z: -88, label: 'Seattle Center Plaza' },
    briefing: 'Vance locked down the plaza right beneath the Space Needle. Neutralize his 6 security operatives, expect heavy SPD attention, and lose a 3-star chase at the Queen Anne Safehouse.',
    dialogue: [
      { speaker: 'Devon Hale', line: 'This is the encryption drive. Once the shots ring out, SPD is throwing everything at the plaza.' },
      { speaker: 'SPD Dispatch', line: 'All units respond to Seattle Center, armed suspect at the Space Needle.' },
    ],
    objectiveSummary: 'Clear 6 Guards & Escape Wanted Heat',
    unlockNote: 'Unlocks Armored SUV & Pay \'n\' Spray Discount',
  },
  {
    id: 6,
    code: 'Act III · Finale',
    title: 'Rainier Finale',
    subtitle: 'End the Syndicate and soar past the mountain',
    reward: 35000,
    district: 'SoDo Stadium → Mount Rainier',
    startLocation: { x: 45, z: 135, label: 'Stadium District' },
    briefing: 'Marlo Vance is making a break from the Stadium District in an armored convoy. Destroy the escort, survive the 4-star lockdown, grab any aircraft, and climb toward the Mount Rainier beacon.',
    dialogue: [
      { speaker: 'Devon Hale', line: 'Everything we bled for ends in SoDo tonight. Take out Vance and his crew, then grab wings and head for Rainier.' },
      { speaker: 'Marlo Vance', line: 'This city belongs to me! Bring every unit we have!' },
    ],
    objectiveSummary: 'Defeat Vance\'s Crew & Reach the Sky Beacon',
    unlockNote: 'Completes Act III Story Finale',
  },
];

// Expand Emerald City campaign to 50 full playable missions across the expanded Seattle metropolis
const EXTRA_MISSION_TEMPLATES: { title: string; subtitle: string; district: string; x: number; z: number; kind: 'delivery' | 'raid' | 'chase' }[] = [
  { title: 'Ballard Lock Run', subtitle: 'Deliver blueprints near the locks', district: 'West Ballard', x: -510, z: -150, kind: 'delivery' },
  { title: 'Fremont Troll Drop', subtitle: 'Intercept Syndicate dealers north', district: 'Fremont North', x: -270, z: -330, kind: 'raid' },
  { title: 'Shoreline Express', subtitle: 'Speed run across northern expressway', district: 'Shoreline North', x: -150, z: -510, kind: 'chase' },
  { title: 'Capitol Hill Ramen', subtitle: 'Clear extortion crew by the ramen bar', district: 'Capitol Hill North', x: 90, z: -450, kind: 'raid' },
  { title: 'Beacon Hill Convoy', subtitle: 'Reach the southern safehouse drop', district: 'Beacon Hill', x: -90, z: 210, kind: 'delivery' },
  { title: 'University Quad', subtitle: 'Eliminate rogue smugglers at U-District', district: 'University District', x: 30, z: -390, kind: 'raid' },
  { title: 'Magnolia Ridge', subtitle: 'Outrun spotters along the bluff', district: 'Magnolia Bluff', x: -570, z: -270, kind: 'chase' },
  { title: 'Oyster Pier Pickup', subtitle: 'Secure harbor ledger on the waterfront', district: 'Elliott Bay Pier', x: 150, z: -90, kind: 'delivery' },
  { title: 'Sunset Hill Sniper', subtitle: 'Clear rooftop gunmen overlooking bay', district: 'Sunset Hill', x: -450, z: -390, kind: 'raid' },
  { title: 'Georgetown Freight', subtitle: 'Run cargo along the industrial south', district: 'Georgetown Industrial', x: 90, z: 210, kind: 'chase' },
  { title: 'Sea-Tac Perimeter', subtitle: 'Clear trespassers at the airport gate', district: 'Sea-Tac Airport', x: 254, z: 128, kind: 'raid' },
  { title: 'Green Lake Dash', subtitle: 'Fast courier pickup north of Fremont', district: 'Green Lake North', x: -330, z: -510, kind: 'delivery' },
  { title: 'Belltown Ambush', subtitle: 'Shut down rival street crew', district: 'Belltown West', x: -210, z: -30, kind: 'raid' },
  { title: 'Harbor Run', subtitle: 'Speed test across eastern avenues', district: 'Port of Seattle', x: 150, z: 90, kind: 'chase' },
  { title: 'Armory Restock', subtitle: 'Pick up crate behind Capitol Armory', district: 'Capitol Hill North', x: 90, z: -390, kind: 'delivery' },
  { title: 'Taco Stand Heat', subtitle: 'Protect Fremont Taco Cantina', district: 'Fremont North', x: -270, z: -330, kind: 'raid' },
  { title: 'Westside Drift', subtitle: 'High-speed drop across West Ballard', district: 'West Ballard', x: -510, z: 30, kind: 'chase' },
  { title: 'Pike Diner Drop', subtitle: 'Meet inside man at Pike Place Diner', district: 'South Lake Union', x: -150, z: -330, kind: 'delivery' },
  { title: 'Stadium Lockdown', subtitle: 'Clear armed crew by the arches', district: 'Stadium District', x: 30, z: 150, kind: 'raid' },
  { title: 'Rainier Beach Run', subtitle: 'Deliver package to south docks', district: 'Georgetown Industrial', x: -210, z: 210, kind: 'delivery' },
  { title: 'Black Hawk Pad', subtitle: 'Inspect far military helipad at Sea-Tac', district: 'Sea-Tac Military Pad', x: 492, z: 348, kind: 'chase' },
  { title: 'Homefront Watch', subtitle: 'Clear prowlers near your starter house', district: 'Ballard Home Block', x: -330, z: -210, kind: 'raid' },
  { title: 'Northgate Sweep', subtitle: 'Eliminate cartel lookout squad', district: 'Shoreline North', x: -30, z: -570, kind: 'raid' },
  { title: 'Dockside Standoff', subtitle: 'Retrieve cash near cargo cranes', district: 'Port of Seattle', x: 185, z: 22, kind: 'delivery' },
  { title: 'Burger Grill Blitz', subtitle: 'Defend Ballard Burger Grill', district: 'West Ballard', x: -510, z: 30, kind: 'raid' },
  { title: 'Emerald Loop', subtitle: 'Full-throttle run through downtown', district: 'Downtown Seattle', x: -30, z: 30, kind: 'chase' },
  { title: 'SLU Data Theft', subtitle: 'Secure drive in South Lake Union', district: 'South Lake Union', x: -90, z: -210, kind: 'delivery' },
  { title: 'Northwest Sweep', subtitle: 'Clear out Ballard warehouse guards', district: 'Ballard District', x: -390, z: -150, kind: 'raid' },
  { title: 'Airport Fuel Run', subtitle: 'Deliver manifest to hangar apron', district: 'Sea-Tac Airport', x: 252, z: 292, kind: 'delivery' },
  { title: 'Beacon Blitz', subtitle: 'Take down rival enforcers south', district: 'Beacon Hill', x: -30, z: 210, kind: 'raid' },
  { title: 'Shoreline Pursuit', subtitle: 'Outrun spotters along 570 North', district: 'Shoreline North', x: -270, z: -570, kind: 'chase' },
  { title: 'Crown Vic Chase', subtitle: 'Deliver getaway keys downtown', district: 'Downtown Seattle', x: 90, z: -30, kind: 'delivery' },
  { title: 'Armory Siege', subtitle: 'Clear hostiles near West Ballard Armory', district: 'West Ballard', x: -510, z: -90, kind: 'raid' },
  { title: 'Magnolia Vista', subtitle: 'High-speed overlook run', district: 'Magnolia Bluff', x: -570, z: -390, kind: 'chase' },
  { title: 'Queen Anne Drop', subtitle: 'Enter the Queen Anne Safehouse', district: 'Queen Anne Overlook', x: -152, z: -156, kind: 'delivery' },
  { title: 'Needle Perimeter', subtitle: 'Clear Syndicate scouts near Needle', district: 'Seattle Center', x: -30, z: -90, kind: 'raid' },
  { title: 'Fremont Express', subtitle: 'Deliver parts to Fremont Armory', district: 'Fremont North', x: -330, z: -270, kind: 'delivery' },
  { title: 'Industrial Showdown', subtitle: 'Neutralize armed crew in Georgetown', district: 'Georgetown Industrial', x: -330, z: 210, kind: 'raid' },
  { title: 'Skyway Sprint', subtitle: 'Race to the airport east causeway', district: 'Airport Approach', x: 180, z: 120, kind: 'chase' },
  { title: 'Capitol Sweep', subtitle: 'Clear rival lieutenants uptown', district: 'Capitol Hill North', x: -30, z: -450, kind: 'raid' },
  { title: 'Oyster House Run', subtitle: 'Pick up marked duffel on pier', district: 'Elliott Bay Pier', x: 150, z: -90, kind: 'delivery' },
  { title: 'Northern Ring', subtitle: 'High-speed cruise across Shoreline', district: 'Shoreline North', x: 90, z: -570, kind: 'chase' },
  { title: 'Bluff Ambush', subtitle: 'Eliminate Sunset Hill ambushers', district: 'Sunset Hill', x: -510, z: -450, kind: 'raid' },
  { title: 'Emerald Finale II', subtitle: 'Secure the far-airport UH-60 landing pad', district: 'Sea-Tac Military Pad', x: 492, z: 348, kind: 'delivery' },
  { title: 'Offshore Rig Drop', subtitle: 'Fly to the Pacific Oil Rig Sea King helipad', district: 'Pacific Oil Rig', x: 726, z: -180, kind: 'delivery' },
  { title: 'Stadium Drift Run', subtitle: 'Hit the Emerald Stadium Race Garage', district: 'Emerald Stadium Race Track', x: 10, z: 322, kind: 'chase' },
  { title: 'Beachfront Sweep', subtitle: 'Clear armed crew along Emerald Beach', district: 'Emerald Beach', x: 248, z: -260, kind: 'raid' },
  { title: 'Hercules Hangar', subtitle: 'Reach the Railtown Military Airfield', district: 'Railtown Military Airfield', x: -92, z: -791, kind: 'delivery' },
  { title: 'Bell 506 Rooftop', subtitle: 'Check the Railtown rooftop helipad', district: 'Railtown · Cedar Creek Junction', x: -390, z: -878, kind: 'delivery' },
  { title: 'White House Perimeter', subtitle: 'Clear trespassers near the White House', district: 'The White House · Washington, D.C.', x: -860, z: -140, kind: 'raid' },
  { title: 'Capitol Runway Run', subtitle: 'Speed to Joint Base Andrews airfield', district: 'Joint Base Andrews · D.C. Military Airfield', x: -1548, z: -80, kind: 'chase' },
  { title: 'Southside Drift King', subtitle: 'Chain fast drifts past Beacon Hill', district: 'Beacon Hill', x: 60, z: 240, kind: 'chase' },
  { title: 'Peterbilt Haul', subtitle: 'Secure freight along Port of Seattle', district: 'Port of Seattle', x: 170, z: 60, kind: 'delivery' },
  { title: 'Sunset Beach Patrol', subtitle: 'Intercept smugglers by Beach Parking', district: 'Emerald Beach', x: 206, z: -240, kind: 'raid' },
  { title: 'Rail Crossing Ambush', subtitle: 'Clear crew north of Cedar Creek Junction', district: 'Railtown · Cedar Creek Junction', x: -390, z: -780, kind: 'raid' },
  { title: 'Enzo Showdown', subtitle: 'Race to Downtown Plaza', district: 'Downtown Seattle', x: 42, z: -16, kind: 'chase' },
  { title: 'Ford GT Express', subtitle: 'Deliver keys to Queen Anne Overlook', district: 'Queen Anne Overlook', x: -152, z: -156, kind: 'delivery' },
  { title: 'Sea King Rescue', subtitle: 'Respond to the Pacific Oil Rig beacon', district: 'Pacific Oil Rig', x: 760, z: -180, kind: 'delivery' },
  { title: 'Grand Emerald Finale', subtitle: 'Return victorious to Seattle Center', district: 'Seattle Center', x: -30, z: -90, kind: 'raid' },
];

EXTRA_MISSION_TEMPLATES.forEach((tpl, i) => {
  const id = 7 + i;
  const actNum = 4 + Math.floor(i / 7);
  const reward = 4000 + i * 1050;
  STORY_MISSIONS.push({
    id,
    code: `Act ${actNum} · Mission ${String(id).padStart(2, '0')}`,
    title: tpl.title,
    subtitle: tpl.subtitle,
    reward,
    district: tpl.district,
    startLocation: { x: tpl.x, z: tpl.z, label: tpl.district },
    briefing: `${tpl.subtitle} in ${tpl.district}. Follow the golden beacon on your map to complete the contract and earn $${reward.toLocaleString()}.`,
    dialogue: [
      { speaker: 'Devon Hale', line: `Contract ${id} is live in ${tpl.district}. ${tpl.subtitle}.` },
      { speaker: 'Devon Hale', line: 'Check the interactive map anytime and drop a custom waypoint pin.' },
    ],
    objectiveSummary:
      tpl.kind === 'raid'
        ? `Clear armed crew in ${tpl.district}`
        : tpl.kind === 'chase'
          ? `Speed to checkpoint in ${tpl.district}`
          : `Reach the drop in ${tpl.district}`,
    unlockNote: `Contract Payout: $${reward.toLocaleString()}`,
  });
});

export interface SavedProgress {
  completedMissions: number[];
  cash: number;
  ownedWeapons: WeaponId[];
  bestTimeSec: number | null;
  graphics: GraphicsSettings;
  options: OptionsSettings;
}

export interface SubtitleState {
  speaker: string;
  line: string;
}

export interface HudSnapshot {
  screen: GameScreen;
  health: number;
  maxHealth: number;
  armor: number;
  maxArmor: number;
  cash: number;
  wantedStars: number;
  wantedBlinking: boolean;
  evadeProgress: number; // 0..1 when escaping
  wantedHeat: number;
  weaponId: WeaponId;
  weaponName: string;
  weaponSlot: number;
  ammoInMag: number;
  reserveAmmo: number;
  reloading: boolean;
  inVehicle: boolean;
  vehicleKind: VehicleKind | null;
  vehicleName: string;
  vehicleHp: number;
  vehicleMaxHp: number;
  speedKmh: number;
  altitudeM: number;
  district: string;
  interactPrompt: string | null;
  activeMissionId: number | null;
  activeMissionTitle: string | null;
  activeMissionObjective: string | null;
  activeMissionProgress: string | null;
  activeMissionDistance: number | null;
  completedMissions: number[];
  freeRoam: boolean;
  subtitle: SubtitleState | null;
  toast: string | null;
  pointerLocked: boolean;
  lastReward: number;
  lastMissionTitle: string;
  lastFailReason: string;
  crimesCommitted: number;
  takedowns: number;
  storyElapsedSec: number;
  playerHeading: number;
  playerX: number;
  playerZ: number;
  damageFlash: number; // 0..1 blood/hit vignette intensity
  wantedStatus: string | null;
  bustProgress: number; // 0..1 police arrest meter
  ownedWeapons: WeaponId[];
  shopOpen: boolean;
  activeShopName: string | null;
  nearShop: boolean;
  waypointX: number | null;
  waypointZ: number | null;
  waypointDistance: number | null;
  nearRestaurant: string | null;
  aiming: boolean;
  sniperScoped: boolean;
  isFixedWing: boolean;
  flightGearDown: boolean;
  flightFlaps: 0 | 1 | 2;
  flightRudder: number;
  flightVerticalSpeed: number;
  flightBraking: boolean;
  flightOnGround: boolean;
  flightTakeoffReady: boolean;
  flightAutoMode: 'takeoff' | 'landing' | null;
  firstPerson: boolean;
  hasParachute: boolean;
  parachuteOpen: boolean;
  canDeployParachute: boolean;
  planeEngineFlooded: boolean;
  planeSinkRemainingSec: number | null;
  jailRemainingSec: number | null;
  raceActive: boolean;
  raceCountdown: number;
  raceLap: number;
  raceTotalLaps: number;
  racePosition: number;
  raceRacersCount: number;
  raceTimeSec: number;
  raceGarageOpen: boolean;
  nearRaceGarage: boolean;
  raceSelectedCar: RaceCarChoice;
  fps: number;
}

export const DEFAULT_GRAPHICS: GraphicsSettings = {
  preset: 'high',
  resolutionScale: 1.0,
  shadows: true,
  fogAtmosphere: true,
  trafficDensity: 0.75,
  drawDistance: 1200,
  timeOfDay: 'day',
  fpsLimit: 60,
};

export const DEFAULT_OPTIONS: OptionsSettings = {
  masterVolume: 0.7,
  sfxVolume: 0.85,
  musicVolume: 0.42,
  mouseSensitivity: 1.0,
  invertY: false,
  cameraDistance: 1.0,
  showMinimap: true,
  showSubtitles: true,
  difficulty: 'standard',
  touchControls: 'auto',
};

export const SAVE_STORAGE_KEY = 'emerald_city_seattle_save_v1';

export const STARTER_WEAPONS: WeaponId[] = ['unarmed', 'bat', 'glock19', 'grenade'];

export function loadSavedProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const validIds = new Set<string>(WEAPON_LIST.map((w) => w.id));
    const savedOwned = Array.isArray(parsed.ownedWeapons)
      ? parsed.ownedWeapons.filter((id): id is WeaponId => validIds.has(id))
      : [];
    const mergedOwned = Array.from(new Set<WeaponId>([...STARTER_WEAPONS, ...savedOwned]));
    return {
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      cash: typeof parsed.cash === 'number' ? Math.max(parsed.cash, 0) : 3500,
      ownedWeapons: mergedOwned,
      bestTimeSec: typeof parsed.bestTimeSec === 'number' ? parsed.bestTimeSec : null,
      graphics: {
        ...DEFAULT_GRAPHICS,
        ...(parsed.graphics ?? {}),
        fpsLimit:
          parsed.graphics && (parsed.graphics.fpsLimit === 0 || parsed.graphics.fpsLimit === 30 || parsed.graphics.fpsLimit === 60 || parsed.graphics.fpsLimit === 120)
            ? parsed.graphics.fpsLimit
            : DEFAULT_GRAPHICS.fpsLimit,
      },
      options: { ...DEFAULT_OPTIONS, ...(parsed.options ?? {}) },
    };
  } catch {
    return {
      completedMissions: [],
      cash: 3500,
      ownedWeapons: [...STARTER_WEAPONS],
      bestTimeSec: null,
      graphics: { ...DEFAULT_GRAPHICS },
      options: { ...DEFAULT_OPTIONS },
    };
  }
}

export function writeSavedProgress(data: SavedProgress): void {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function getDistrictName(x: number, z: number): string {
  if (x >= DC_AIRPORT_BOUNDS.minX && x <= -1415 && z >= DC_AIRPORT_BOUNDS.minZ && z <= DC_AIRPORT_BOUNDS.maxZ) {
    return 'Joint Base Andrews · D.C. Military Airfield';
  }
  if (x > -1415 && x <= DC_AIRPORT_BOUNDS.maxX && z >= DC_AIRPORT_BOUNDS.minZ && z <= DC_AIRPORT_BOUNDS.maxZ) {
    return 'Washington, D.C. International Airport';
  }
  if (x > -925 && x < -795 && z > -218 && z < -112) return 'The White House · Washington, D.C.';
  if (x < -690 && z > -330 && z < 100) return 'Washington, D.C.';
  if (x > -104 && x < -76 && z > 260 && z < 285) return 'SPD Central Police Station';
  if (
    x >= RACE_TRACK_BOUNDS.minX &&
    x <= RACE_TRACK_BOUNDS.maxX &&
    z >= RACE_TRACK_BOUNDS.minZ &&
    z <= RACE_TRACK_BOUNDS.maxZ
  ) {
    return 'Emerald Stadium Race Track';
  }
  if (x > -345 && x < -175 && z > 275 && z < 410) return 'Joint Base Puget · Military Base';
  if (x > 420 && z > 270) return 'Sea-Tac Military Pad';
  if (isOnOilRigSurface(x, z)) return 'Pacific Oil Rig';
  if (x > 215 && x <= 292 && z >= -560 && z <= -110) return 'Emerald Beach';
  if (x > 292 && z < 40) return 'Pacific Ocean';
  if (x > 215 && z > 40) return 'Sea-Tac Airport';
  if (x > 165 && z > 85) return 'Airport Approach';
  if (x > 155) return z < -10 ? 'Elliott Bay Pier' : 'Port of Seattle';
  if (x < -490 && z < -280) return 'Magnolia Bluff';
  if (x < -490) return 'West Ballard Shores';
  if (
    x >= RAILTOWN_MIL_AIRPORT_BOUNDS.minX &&
    x <= RAILTOWN_MIL_AIRPORT_BOUNDS.maxX &&
    z >= RAILTOWN_MIL_AIRPORT_BOUNDS.minZ &&
    z <= RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ
  ) {
    return 'Railtown Military Airfield';
  }
  if (x >= -580 && x <= -210 && z >= -905 && z <= -672) {
    return 'Railtown · Cedar Creek Junction';
  }
  if (z < -480) return x > -180 ? 'Shoreline North' : 'Green Lake North';
  if (x < -370 && z < -320) return 'Sunset Hill';
  if (x < -370) return 'West Ballard';
  if (z < -360) return x > -120 ? 'University District' : 'Capitol Hill North';
  if (z > 180) return 'Beacon Hill';
  if (x < -250 && z < -220) return 'Magnolia Heights';
  if (x < -250) return 'Ballard District';
  if (z < -250) return 'Fremont North';
  if (x < -80 && z < -90) return 'Queen Anne Overlook';
  if (x > -120 && x < 20 && z < -30 && z > -150) return 'Seattle Center';
  if (z > 105) return 'Stadium District';
  if (z < -130) return 'South Lake Union';
  if (x < -140) return 'Belltown West';
  return 'Downtown Seattle';
}

export const WORLD_HALF = 1900;
export const WATER_EDGE_X = 215;
export const BEACH_BOUNDS = { minX: 215, maxX: 288, minZ: -560, maxZ: -110 } as const;
export const BEACH_PARKING_BOUNDS = { minX: 196, maxX: 215, minZ: -406, maxZ: -126 } as const;

// Wide scenic Pacific Ocean shipping lane (long north-south-east voyage, NOT a tight circle)
export const CRUISE_WAYPOINTS: readonly [number, number][] = [
  [425, -490], // Passing north Emerald Beach channel
  [412, -240], // Cruising past central Emerald Beach & Lifeguard Tower
  [468, -28],  // Sweeping east of Elliott Bay cargo ship & piers
  [640, 145],  // Sailing past Sea-Tac Airport east coastline
  [705, 392],  // Curving south past Black Hawk pad into deep water
  [910, 420],  // Turning east into open deep Pacific Ocean
  [955, 65],   // Long north-bound open-ocean leg
  [932, -340], // Far eastern Pacific horizon
  [905, -720], // Reaching far northern Pacific waters
  [685, -860], // Broad northern turn back toward shore
  [470, -760], // Returning gently toward Emerald Beach
];

function evalCatmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function sampleCruisePoint(uRaw: number): { x: number; z: number } {
  const n = CRUISE_WAYPOINTS.length;
  const u = ((uRaw % 1) + 1) % 1;
  const scaled = u * n;
  const i1 = Math.floor(scaled) % n;
  const t = scaled - Math.floor(scaled);
  const p0 = CRUISE_WAYPOINTS[(i1 - 1 + n) % n];
  const p1 = CRUISE_WAYPOINTS[i1];
  const p2 = CRUISE_WAYPOINTS[(i1 + 1) % n];
  const p3 = CRUISE_WAYPOINTS[(i1 + 2) % n];
  return {
    x: evalCatmullRom(p0[0], p1[0], p2[0], p3[0], t),
    z: evalCatmullRom(p0[1], p1[1], p2[1], p3[1], t),
  };
}

export function sampleCruiseLoop(theta: number): { x: number; z: number; yaw: number } {
  const u = theta / (Math.PI * 2);
  const eps = 0.0006;
  const pt = sampleCruisePoint(u);
  const prev = sampleCruisePoint(u - eps);
  const next = sampleCruisePoint(u + eps);
  const dx = next.x - prev.x;
  const dz = next.z - prev.z;
  const yaw = Math.atan2(dx, dz);
  return { x: pt.x, z: pt.z, yaw };
}

export function getCruiseRoutePoints(segments = 80): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < segments; i++) {
    const p = sampleCruisePoint(i / segments);
    pts.push([p.x, p.z]);
  }
  return pts;
}

export const GARAGE_POS = { x: 148, z: -30 };
export const RAILTOWN_HELIPAD_POS = { x: -390, y: 14.1, z: -878 } as const;
