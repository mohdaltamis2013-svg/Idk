import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SeattleAudio } from './audio';
import {
  CharacterRig,
  CharacterStyle,
  FreightTrainCar,
  VehicleRig,
  createCashStackModel,
  createCharacterModel,
  createFreightTrainModel,
  createParachuteCanopyModel,
  createParachutePackModel,
  createVehicleModel,
  createWeaponModel,
} from './models';
import { ProceduralTextures, createProceduralTextures } from './textures';
import {
  BEACH_BOUNDS,
  BEACH_PARKING_BOUNDS,
  BLACKHAWK_PAD_POS,
  getCruiseRoutePoints,
  DC_AIRPORT_BOUNDS,
  DC_AIRPORT_POS,
  DC_MIL_AIRPORT_POS,
  DC_POS,
  DEFAULT_GRAPHICS,
  DEFAULT_OPTIONS,
  GARAGE_POS,
  GameScreen,
  GraphicsSettings,
  HudSnapshot,
  JAIL_SENTENCE_SECONDS,
  MILITARY_BASE_POS,
  OIL_RIG_DECK_Y,
  OIL_RIG_HELIPAD_POS,
  OIL_RIG_HELIPAD_RADIUS,
  OIL_RIG_POS,
  PLAYER_HOME_POS,
  isOnOilRigSurface,
  PLAYER_SPAWN_POS,
  POLICE_JAIL_SPAWN,
  POLICE_STATION_POS,
  QUEEN_ANNE_HOUSE_POS,
  RACE_CAR_CHOICES,
  RACE_CORNER_R,
  RACE_GARAGE_POS,
  RACE_GARAGE_TRIGGER,
  RACE_LAP_LENGTH,
  RACE_STRAIGHT_HALF,
  RACE_TOTAL_LAPS,
  RACE_TRACK_BOUNDS,
  RACE_TRACK_POS,
  RaceCarChoice,
  RAILWAY_CENTER_Z,
  projectOntoRaceTrack,
  sampleRaceTrackLoop,
  RAILWAY_CURVE_EAST_X,
  RAILWAY_CURVE_WEST_X,
  RAILWAY_LOOP_LENGTH,
  RAILWAY_NORTH_Z,
  RAILWAY_RADIUS,
  RAILWAY_Z,
  RAILTOWN_AVES,
  RAILTOWN_HELIPAD_POS,
  RAILTOWN_MIL_AIRPORT_BOUNDS,
  RAILTOWN_MIL_AIRPORT_POS,
  RAILTOWN_STS,
  RAIL_CROSSINGS_X,
  RailwaySample,
  sampleCruiseLoop,
  sampleRailwayLoop,
  RESTAURANTS,
  RESTAURANT_MEAL_PRICE,
  SHOP_ARMOR_PRICE,
  SHOP_HEALTH_PRICE,
  STARTER_WEAPONS,
  STORY_MISSIONS,
  SavedProgress,
  SubtitleState,
  VEHICLE_SPECS,
  VehicleKind,
  WEAPON_LIST,
  WEAPON_SHOPS,
  WHITE_HOUSE_POS,
  WeaponId,
  WORLD_HALF,
  WATER_EDGE_X,
  getDistrictName,
  loadSavedProgress,
  writeSavedProgress,
  OptionsSettings,
} from './types';
import { ROAD_LINES, SKY_PRESETS, SeattleWorld, buildSeattleWorld } from './worldBuilder';

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camDesired = new THREE.Vector3();

interface VehicleEntity {
  id: number;
  kind: VehicleKind;
  rig: VehicleRig;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  angVel: number;
  pitch: number;
  roll: number;
  speed: number;
  hp: number;
  maxHp: number;
  destroyed: boolean;
  isTraffic: boolean;
  isDcTraffic?: boolean;
  dcCrossingTo?: 'dc' | 'seattle';
  isRailtownTraffic?: boolean;
  railCrossingTo?: 'railtown' | 'seattle';
  isPolice: boolean;
  isMissionTarget: boolean;
  trafficAxis?: 'x' | 'z';
  trafficDir?: 1 | -1;
  trafficLane?: number;
  fireCooldown: number;
  sirenTimer: number;
  smokeTimer: number;
  burnTimer: number;
  crashCooldown: number;
  crashDeform: number;
  trailerYaw: number;
  color: number;
  angryTimer: number;
  angryCooldown: number;
  pinned?: boolean;
  stolen?: boolean;
  respawnTimer?: number;
  mgHitCount?: number;
  policeHitCount?: number;
  policeExited?: boolean;
  policeStopTimer?: number;
  avoidDir?: number;
  unmannedCrash?: boolean;
  gearDown?: boolean;
  flaps?: 0 | 1 | 2;
  rudderPos?: number;
  airBraking?: boolean;
  waterDip?: number;
  engineFlooded?: boolean;
  sinkTimer?: number;
  sinkWarnStage?: number;
  isInterceptorJet?: boolean;
  engineFailed?: boolean;
  engineFailTime?: number;
  engineFailSpinDir?: 1 | -1;
  isRaceNpc?: boolean;
  isRaceShowcase?: boolean;
  raceU?: number;
  raceLap?: number;
  raceLane?: number;
  raceBaseSpeed?: number;
  jetHitsTaken?: number;
  flightAutoMode?: 'takeoff' | 'landing' | null;
  driftSlip?: number;
  driftSmokeTimer?: number;
}

function isHeliKind(kind: VehicleKind): boolean {
  return (
    kind === 'helicopter' ||
    kind === 'bell505_civ' ||
    kind === 'bell505_police' ||
    kind === 'bell506' ||
    kind === 'blackhawk' ||
    kind === 'sh3_seaking'
  );
}

function isFighterJetKind(kind: VehicleKind): boolean {
  return kind === 'jet' || kind === 'f22' || kind === 'f18';
}

function isAirlinerKind(kind: VehicleKind): boolean {
  return kind === 'b757';
}

function isC130Kind(kind: VehicleKind): boolean {
  return kind === 'c130';
}

function isFixedWingKind(kind: VehicleKind): boolean {
  return kind === 'airplane' || isAirlinerKind(kind) || isC130Kind(kind) || isFighterJetKind(kind);
}

function isMilitaryVehicleKind(kind: VehicleKind): boolean {
  return kind === 'tank' || kind === 'humvee' || kind === 'blackhawk' || isC130Kind(kind) || isFighterJetKind(kind);
}

function isShootDownTargetAircraft(kind: VehicleKind): boolean {
  return kind === 'c130' || kind === 'blackhawk' || kind === 'f22' || kind === 'f18' || kind === 'jet';
}

/** Strict American right-hand lane position & facing yaw (Three.js +X East, +Z South) */
function getTrafficLaneYaw(axis: 'x' | 'z', dir: 1 | -1): number {
  return axis === 'x' ? (dir === 1 ? Math.PI / 2 : -Math.PI / 2) : dir === 1 ? 0 : Math.PI;
}

function getTrafficLanePos(axis: 'x' | 'z', dir: 1 | -1, lane: number, along: number): { x: number; z: number } {
  // Right-hand side of travel vector (forward x up):
  // +X -> +Z, -X -> -Z, +Z -> -X, -Z -> +X
  return axis === 'x'
    ? { x: along, z: lane + dir * 3.8 }
    : { x: lane - dir * 3.8, z: along };
}

const SEATTLE_NORTH_Z = -420; // Top 3 horizontal rows (-570, -510, -450) cut from Seattle
const CITY_TRAFFIC_LINES = ROAD_LINES.filter((r) => r <= 180);
const SEATTLE_EW_LINES = ROAD_LINES.filter((r) => r >= SEATTLE_NORTH_Z && r <= 180);
const DC_NS_AVES = [-1040, -980, -920, -800, -740];
const DC_EW_STS = [-300, -240, -120, -60, 0, 60];
const DC_CONNECTOR_Z = [-240, -120, -60, 0];
const SEATTLE_WEST_EDGE = CITY_TRAFFIC_LINES[0]; // -600
const DC_EAST_EDGE = DC_NS_AVES[DC_NS_AVES.length - 1]; // -740
const OCEAN_Y = -1.65;
const PLANE_SINK_SECONDS = 480; // 8 minutes before a flooded plane sinks below Elliott Bay

function getSidewalkOffset(road: number): number {
  const isHwy = road === -600 || road === -480 || road === -360 || road === -240 || road === 180;
  return isHwy ? 12.2 : 10.6;
}

interface AmbientChopper {
  rig: VehicleRig;
  angle: number;
  speed: number;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  alt: number;
  bobAmp: number;
  bobFreq: number;
  bank: number;
  isPolice?: boolean;
}

interface NpcEntity {
  id: number;
  role: 'civilian' | 'police' | 'swat' | 'syndicate' | 'boss';
  rig: CharacterRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  dead: boolean;
  deadTimer: number;
  countedCrime?: boolean;
  walkPhase: number;
  patrolAngle: number;
  fireCooldown: number;
  missionOwned: boolean;
  sidewalkAxis?: 'x' | 'z';
  sidewalkDir?: 1 | -1;
  sidewalkRoad?: number;
  sidewalkSide?: 1 | -1;
  isDcCivilian?: boolean;
  isRailtownCivilian?: boolean;
  isBeachCivilian?: boolean;
  beachMode?: 'walk_sand' | 'walk_boardwalk' | 'relax';
  beachAnchorX?: number;
  beachAnchorZ?: number;
  fainted?: boolean;
  faintTimer?: number;
  reactTimer?: number;
  reactYaw?: number;
  meleeKo?: number;
}

interface ParticleFx {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scaleGrow: number;
}

interface TracerFx {
  mesh: THREE.Mesh;
  life: number;
}

interface PickupEntity {
  mesh: THREE.Object3D;
  x: number;
  y: number;
  z: number;
  type: 'health' | 'armor' | 'cash' | 'weapon' | 'parachute';
  weaponId?: WeaponId;
  amount?: number;
  collected: boolean;
}

interface GrenadeEntity {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
  blinkMat: THREE.MeshBasicMaterial;
}

let cachedGlBundle: {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext | WebGL2RenderingContext;
  isSoftwareGl: boolean;
  antialias: boolean;
} | null = null;

function createSingleWebGLContext(container?: HTMLElement): {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext | WebGL2RenderingContext;
  isSoftwareGl: boolean;
  antialias: boolean;
} {
  // Reuse the existing live context across HMR/remounts so browsers never exhaust WebGL context slots
  if (cachedGlBundle && !cachedGlBundle.gl.isContextLost()) {
    return cachedGlBundle;
  }
  const isMobile =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const attempts: Array<{ type: 'webgl2' | 'webgl' | 'experimental-webgl'; attrs?: WebGLContextAttributes }> = isMobile
    ? [
        { type: 'webgl2', attrs: { alpha: false, stencil: false, antialias: false, powerPreference: 'default', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false } },
        { type: 'webgl2' },
        { type: 'webgl', attrs: { alpha: false, stencil: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false } },
        { type: 'webgl' },
        { type: 'experimental-webgl' },
      ]
    : [
        { type: 'webgl2', attrs: { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false } },
        { type: 'webgl2', attrs: { alpha: false, stencil: false, antialias: false, powerPreference: 'default', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false } },
        { type: 'webgl2' },
        { type: 'webgl', attrs: { alpha: false, stencil: false, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false } },
        { type: 'webgl' },
        { type: 'experimental-webgl' },
      ];

  let lastReason = '';
  let canvas: HTMLCanvasElement | null = null;
  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  let usedAntialias = false;

  const existingCanvas = container?.querySelector('canvas') as HTMLCanvasElement | null;
  const candidate = existingCanvas ?? document.createElement('canvas');
  const onCreationError = (e: Event) => {
    const msg = (e as WebGLContextEvent).statusMessage;
    if (msg) lastReason = msg;
  };
  candidate.addEventListener('webglcontextcreationerror', onCreationError);

  try {
    for (const { type, attrs } of attempts) {
      try {
        const ctx = (attrs
          ? candidate.getContext(type, attrs)
          : candidate.getContext(type)) as WebGLRenderingContext | WebGL2RenderingContext | null;
        if (ctx && !ctx.isContextLost()) {
          canvas = candidate;
          gl = ctx;
          usedAntialias = !!attrs?.antialias;
          break;
        }
      } catch {
        // Try next lighter fallback context
      }
    }
  } finally {
    candidate.removeEventListener('webglcontextcreationerror', onCreationError);
  }

  if (!canvas || !gl) {
    cachedGlBundle = null;
    const detail = lastReason ? ` (${lastReason})` : '';
    throw new Error(`WebGL context could not be created${detail}. Please close unused tabs or reload the page.`);
  }
  let isSoftwareGl = false;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    isSoftwareGl = false;
  }
  cachedGlBundle = { canvas, gl, isSoftwareGl, antialias: usedAntialias };
  return cachedGlBundle;
}

export class SeattleGameEngine {
  private container: HTMLElement;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private onContextLost?: (lost: boolean) => void;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private handleWebglContextLost = (e: Event): void => {
    e.preventDefault();
    this.contextLost = true;
    this.onContextLost?.(true);
  };
  private handleWebglContextRestored = (): void => {
    this.recoverFromContextLoss();
  };
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextures;
  private world: SeattleWorld;
  private audio = new SeattleAudio();

  private pmremGenerator: THREE.PMREMGenerator;
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private contextLost = false;
  private consecutiveTickErrors = 0;
  private fpsFrames = 0;
  private fpsAccum = 0;
  private currentFps = 60;
  private freightTrainCars: FreightTrainCar[] = [];
  private freightTrainWheels: THREE.Object3D[] = [];
  private trainCarStates: { x: number; z: number; tx: number; tz: number; nx: number; nz: number; halfLength: number }[] = [];
  private trainSampleScratch: RailwaySample = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1, yaw: 0 };
  private trainLength = 104;
  private trainDistance = 730; // starts on the south straight eastbound near x = -220, z = -660
  private trainSpeed = 32;
  private trainSmokeAccum = 0;
  private railCrossingActive: boolean[] = [false, false];
  private jailTimer = 0;
  private jailDoorOpenFrac = 1;
  private cruiseAngle = 0;
  private cruiseX = sampleCruiseLoop(0).x;
  private cruiseZ = sampleCruiseLoop(0).z;
  private cruiseYaw = sampleCruiseLoop(0).yaw;
  private rafId = 0;
  private timeoutId = 0;
  private lastTs = 0;
  private lastRenderTs = 0;
  private disposed = false;
  private hudEmitAccum = 0;
  private worldTime = 0;

  // Saved state & settings
  private progress: SavedProgress;
  private graphics: GraphicsSettings;
  private options: OptionsSettings;
  private screen: GameScreen = 'title';
  private freeRoam = false;

  // Player state (spawns right INSIDE our walkable Craftsman starter house!)
  private playerRig: CharacterRig;
  private px = PLAYER_SPAWN_POS.x;
  private py = 0.24;
  private pz = PLAYER_SPAWN_POS.z;
  private pvy = 0;
  private fallPeakY = 0;
  private pYaw = 0; // facing south (+Z) straight out the open front doorway!
  private camYaw = 0;
  private camPitch = 0.16;
  private grounded = true;
  private swimming = false;
  private swimSplashTimer = 0;
  private walkPhase = 0;
  private firstPerson = false;
  private hasParachute = false;
  private parachuteOpen = false;
  private parachuteMesh!: THREE.Group;
  private parachuteOpenScale = 0;
  private parachuteSway = 0;
  private homeParachutePickup: PickupEntity | null = null;
  private health = 100;
  private maxHealth = 100;
  private armor = 65;
  private maxArmor = 100;
  private cash = 1200;

  // Weapons
  private weaponIdx = 2; // Glock 19 ready in hand!
  private ownedWeapons: Set<WeaponId> = new Set<WeaponId>(STARTER_WEAPONS);
  private shopOpen = false;
  private activeShopName: string | null = null;
  // Emerald Stadium Race Track state
  private raceActive = false;
  private raceGarageOpen = false;
  private raceSelectedCar: RaceCarChoice = 'f1';
  private raceCountdown = 0;
  private raceCountdownLast = 0;
  private raceLap = 1;
  private racePlayerPrevU = 0;
  private racePlayerU = 0;
  private racePlayerTotalProgress = 0;
  private racePosition = 1;
  private raceTimeSec = 0;
  private raceNpcVehicles: VehicleEntity[] = [];
  private racePlayerVehicle: VehicleEntity | null = null;
  private swingAnim = 0;
  private magAmmo: Record<WeaponId, number> = {
    unarmed: 0,
    bat: 0,
    glock19: 15,
    revolver: 6,
    uzi: 32,
    shotgun: 8,
    ak47: 30,
    m4: 30,
    mg: 100,
    grenade: 1,
    rpg: 1,
    bazooka: 1,
    sniper: 5,
  };
  private reserveAmmo: Record<WeaponId, number> = {
    unarmed: 0,
    bat: 0,
    glock19: 120,
    revolver: 42,
    uzi: 192,
    shotgun: 40,
    ak47: 150,
    m4: 150,
    mg: 250,
    grenade: 5,
    rpg: 4,
    bazooka: 4,
    sniper: 35,
  };
  private fireCooldown = 0;
  private reloadTimer = 0;
  private screenShake = 0;
  private damageFlash = 0;
  private aiming = false;
  private sniperScoped = false;

  // Wanted Stars system (shooting gives 0 stars — exact crime counters!)
  private wantedHeat = 0; // 0..500 -> visual progress
  private wantedStars = 0;
  private policeCheckAccum = 0;
  private wantedKills = 0;
  private wantedCarsStolen = 0;
  private wantedCrimes = 0;
  private wantedShots = 0;
  private wantedPunches = 0;
  private wantedCarHits = 0;
  private wantedEscapes = 0;
  private missionMinStars = 0;
  private bustProgress = 0;
  private civRespawnAccum = 0;
  private timeSinceSeen = 0;
  private lastCrimeTime = 0;
  private crimesCommitted = 0;
  private takedowns = 0;

  // Entities
  private nextEntityId = 1;
  private vehicles: VehicleEntity[] = [];
  private currentVehicle: VehicleEntity | null = null;
  private npcs: NpcEntity[] = [];
  private particles: ParticleFx[] = [];
  private bloodDecals: THREE.Mesh[] = [];
  private tracers: TracerFx[] = [];
  private pickups: PickupEntity[] = [];
  private grenades: GrenadeEntity[] = [];

  // Shared particle, decal & bullet tracer geometries/materials
  private fxGeo = new THREE.SphereGeometry(0.45, 7, 7);
  private bloodGeo = new THREE.SphereGeometry(0.16, 6, 6);
  private bloodDecalGeo = new THREE.PlaneGeometry(2.6, 2.6);
  private tracerGeo = (() => {
    const g = new THREE.CylinderGeometry(0.055, 0.055, 1, 5);
    g.rotateX(Math.PI / 2);
    return g;
  })();
  private tracerMats = new Map<number, THREE.MeshBasicMaterial>();
  private particleMats = new Map<number, THREE.MeshBasicMaterial>();
  private bloodDecalMat: THREE.MeshBasicMaterial | null = null;
  private minimapAccum = 0;

  // Ambient live flying helicopter fleet circling Seattle during Title & Playing
  private ambientChoppers: AmbientChopper[] = [];

  // Mission state
  private activeMissionId: number | null = null;
  private missionStage = 0;
  private missionRings: THREE.Mesh[] = [];
  private missionRingPos: THREE.Vector3[] = [];
  private missionBeacon: THREE.Group;
  private missionBeaconTarget: THREE.Vector3 | null = null;
  private missionTargetLabel: string | null = null;
  private waypoint: { x: number; z: number } | null = null;
  private waypointBeacon: THREE.Group;
  private missionTimer = 0;
  private storyElapsedSec = 0;
  private lastReward = 0;
  private lastMissionTitle = '';
  private lastFailReason = '';
  private garageCooldown = 0;

  // Dialogue & toast
  private subtitle: SubtitleState | null = null;
  private subtitleTimer = 0;
  private toast: string | null = null;
  private toastTimer = 0;

  // Input state
  private keys = new Set<string>();
  private mouseDownLeft = false;
  private mouseDownRight = false;
  private pointerLocked = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Mobile touch input state
  private touchMoveX = 0; // -1..1 (right positive)
  private touchMoveY = 0; // -1..1 (forward positive)
  private touchFire = false;
  private touchJump = false;
  private touchSprint = false;
  private touchGas = false;
  private touchBrake = false;
  private touchAltUp = false;
  private touchAltDown = false;
  private touchTurretLeft = false;
  private touchTurretRight = false;
  private touchRudderLeft = false;
  private touchRudderRight = false;
  private touchWheelBrake = false;
  private turretYawOffset = 0;
  private touchLookActive = false;
  private touchActiveMode = false;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snap: HudSnapshot) => void,
    onContextLost?: (lost: boolean) => void
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onContextLost = onContextLost;

    this.progress = loadSavedProgress();
    this.graphics = { ...DEFAULT_GRAPHICS, ...this.progress.graphics };
    this.options = { ...DEFAULT_OPTIONS, ...this.progress.options };
    this.cash = this.progress.cash;
    this.ownedWeapons = new Set<WeaponId>(this.progress.ownedWeapons);
    if (!this.ownedWeapons.has(WEAPON_LIST[this.weaponIdx].id)) {
      this.weaponIdx = 2; // Glock 19
    }

    const { canvas, gl, isSoftwareGl, antialias } = createSingleWebGLContext(container);
    this.isSoftwareGl = isSoftwareGl;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      context: gl,
      antialias: !this.isSoftwareGl && antialias,
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = SKY_PRESETS[this.graphics.timeOfDay].exposure;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.graphics.shadows;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.resizeRenderer();

    container.appendChild(this.renderer.domElement);

    // WebGL context loss & full recovery (prevents permanent black/white screen or black textures!)
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleWebglContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleWebglContextRestored);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      62,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.3,
      this.graphics.drawDistance + 950
    );

    // Mandatory studio environment map for realistic PBR reflections
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.rebuildEnvironmentMap();

    // Procedural textures & Seattle open world
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.world = buildSeattleWorld(this.scene, this.textures, this.isSoftwareGl);
    this.world.applyTimeOfDay(this.graphics.timeOfDay, this.graphics.fogAtmosphere);

    // Player character model (Glock 19 mounted strictly in right hand only!)
    this.playerRig = createCharacterModel(0x1f6b5c, 0x1e293b, 0xdfb18d, false);
    this.playerRig.setHeldWeapon(WEAPON_LIST[this.weaponIdx].id);
    this.py = this.world.groundHeightAt(this.px, this.pz);
    this.playerRig.group.position.set(this.px, this.py, this.pz);
    this.scene.add(this.playerRig.group);

    // Reusable 3D parachute canopy (hidden until deployed during a fall!)
    this.parachuteMesh = createParachuteCanopyModel();
    this.parachuteMesh.visible = false;
    this.scene.add(this.parachuteMesh);

    // Golden 3D mission beacon column
    this.missionBeacon = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.6, 85, 16, 1, true), beamMat);
    beam.position.y = 42.5;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.8, 0.35, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.8;
    this.missionBeacon.add(beam, ring);
    this.missionBeacon.visible = false;
    this.scene.add(this.missionBeacon);

    // Custom clickable map Waypoint Pin 3D cyan sky beacon
    this.waypointBeacon = new THREE.Group();
    const wpBeamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const wpBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.7, 95, 14, 1, true), wpBeamMat);
    wpBeam.position.y = 47.5;
    const wpRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.32, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    );
    wpRing.rotation.x = Math.PI / 2;
    wpRing.position.y = 0.7;
    this.waypointBeacon.add(wpBeam, wpRing);
    this.waypointBeacon.visible = false;
    this.scene.add(this.waypointBeacon);

    // North Freight Railway cargo train (articulated cars loop endlessly around empty north land)
    const trainModel = createFreightTrainModel();
    this.freightTrainCars = trainModel.cars;
    this.freightTrainWheels = trainModel.wheels;
    this.trainLength = trainModel.length;
    this.trainCarStates = trainModel.cars.map((c) => ({
      x: 0,
      z: 0,
      tx: 1,
      tz: 0,
      nx: 0,
      nz: 1,
      halfLength: c.halfLength,
    }));
    for (let i = 0; i < this.freightTrainCars.length; i++) {
      const car = this.freightTrainCars[i];
      sampleRailwayLoop(this.trainDistance - car.centerOffset, this.trainSampleScratch);
      car.group.position.set(this.trainSampleScratch.x, 0.25, this.trainSampleScratch.z);
      car.group.rotation.y = this.trainSampleScratch.yaw;
      this.scene.add(car.group);
    }

    // Ambient live flying helicopter fleet (skyline, police over Queen Anne/house, waterfront, Black Hawk over Sea-Tac)
    const chopperSpecs: Omit<AmbientChopper, 'rig'>[] = [
      { angle: 0.2, speed: 0.14, centerX: -15, centerZ: -45, radiusX: 118, radiusZ: 96, alt: 96, bobAmp: 4, bobFreq: 0.7, bank: 0.08 },
      { angle: 2.1, speed: -0.11, centerX: -330, centerZ: -170, radiusX: 145, radiusZ: 120, alt: 84, bobAmp: 3.5, bobFreq: 0.85, bank: -0.09, isPolice: true },
      { angle: 4.0, speed: 0.09, centerX: 110, centerZ: -190, radiusX: 92, radiusZ: 195, alt: 78, bobAmp: 3, bobFreq: 0.65, bank: 0.07 },
      { angle: 1.0, speed: 0.085, centerX: 295, centerZ: 185, radiusX: 185, radiusZ: 150, alt: 112, bobAmp: 5, bobFreq: 0.55, bank: 0.1 },
    ];
    const chopperDefs: [VehicleKind, number][] = [
      ['bell505_civ', 0x0ea5e9],
      ['bell505_police', 0x0f172a],
      ['bell505_civ', 0xf97316],
      ['blackhawk', 0x3b4439],
    ];
    this.ambientChoppers = chopperSpecs.map((spec, idx) => {
      const [kind, col] = chopperDefs[idx];
      const rig = createVehicleModel(kind, col, this.textures.shadowBlob);
      rig.group.position.set(
        spec.centerX + Math.cos(spec.angle) * spec.radiusX,
        spec.alt,
        spec.centerZ + Math.sin(spec.angle) * spec.radiusZ
      );
      this.scene.add(rig.group);
      return { ...spec, rig };
    });

    // Spawn initial fleet: iconic parked vehicles, helicopters, airplane, traffic, civilians, pickups
    this.spawnInitialWorldEntities();

    // Audio volumes
    this.audio.setVolumes(this.options.masterVolume, this.options.sfxVolume, this.options.musicVolume);

    // Pre-compile shaders on hardware GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    this.bindEvents();

    // Set opening iconic Seattle frame immediately
    this.updateTitleCamera(0);
    this.emitHud();

    // Start loop
    this.lastTs = performance.now();
    this.scheduleNextTick();
  }

  public setMinimapCanvas(canvas: HTMLCanvasElement | null): void {
    this.minimapCanvas = canvas;
  }

  private resizeRenderer(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const baseDpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isTouchDevice ? 1.15 : 1.25);
    const scale = this.isSoftwareGl ? 1 : this.graphics.resolutionScale;
    this.renderer.setPixelRatio(Math.max(0.6, Math.min(1.5, baseDpr * scale)));
    this.renderer.setSize(w, h);
    if (this.camera) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
  }

  private rebuildEnvironmentMap(): void {
    const gl = this.renderer.getContext();
    if (gl && gl.isContextLost()) return;
    if (this.envTarget) {
      this.envTarget.dispose();
      this.envTarget = null;
    }
    const envScene = new RoomEnvironment();
    this.envTarget = this.pmremGenerator.fromScene(envScene, 0.04);
    this.scene.environment = this.envTarget.texture;
    envScene.dispose();
  }

  private recoverFromContextLoss(): void {
    if (this.disposed) return;
    const gl = this.renderer.getContext();
    if (gl && gl.isContextLost()) {
      // Wait for browser to restore the WebGL context before rebuilding GPU resources
      return;
    }
    this.contextLost = false;
    try {
      this.renderer.resetState();
      this.textures.markAllNeedsUpdate();
      this.pmremGenerator.dispose();
      this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      this.rebuildEnvironmentMap();
      // Re-upload every texture & source (including cloned road/canvas textures) so zero surfaces turn black/white
      const refreshed = new Set<THREE.Texture>();
      const bumpTex = (t: THREE.Texture | null | undefined) => {
        if (!t || refreshed.has(t)) return;
        refreshed.add(t);
        t.needsUpdate = true;
        if (t.source) t.source.needsUpdate = true;
      };
      this.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.material) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          const anyMat = m as THREE.MeshStandardMaterial;
          bumpTex(anyMat.map);
          bumpTex(anyMat.bumpMap);
          bumpTex(anyMat.normalMap);
          bumpTex(anyMat.roughnessMap);
          bumpTex(anyMat.emissiveMap);
        }
      });
      this.world.applyTimeOfDay(this.graphics.timeOfDay, this.graphics.fogAtmosphere);
      this.renderer.shadowMap.needsUpdate = true;
      this.resizeRenderer();
    } catch {
      // Ignore transient restore errors; next frame will retry cleanly
    }
    this.onContextLost?.(false);
    this.lastTs = performance.now();
    this.scheduleNextTick();
  }

  public forceRestoreContext(): boolean {
    if (this.disposed) return false;
    const gl = this.renderer.getContext();
    if (gl && !gl.isContextLost()) {
      this.recoverFromContextLoss();
      return true;
    }

    // Old WebGL context is still permanently lost — swap in a fresh live canvas/context
    // while keeping the exact same scene, player, vehicle, cash, weapons, and mission!
    try {
      const oldCanvas = this.renderer.domElement;
      oldCanvas.removeEventListener('webglcontextlost', this.handleWebglContextLost);
      oldCanvas.removeEventListener('webglcontextrestored', this.handleWebglContextRestored);

      // Clear stale cached context so a genuinely new live context is created (never call loseContext!)
      cachedGlBundle = null;
      const { canvas, gl: newGl, isSoftwareGl, antialias } = createSingleWebGLContext();
      this.isSoftwareGl = isSoftwareGl;

      const newRenderer = new THREE.WebGLRenderer({
        canvas,
        context: newGl,
        antialias: !this.isSoftwareGl && antialias,
        alpha: false,
      });
      newRenderer.outputColorSpace = THREE.SRGBColorSpace;
      newRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      newRenderer.toneMappingExposure = SKY_PRESETS[this.graphics.timeOfDay].exposure;
      newRenderer.shadowMap.enabled = !this.isSoftwareGl && this.graphics.shadows;
      newRenderer.shadowMap.type = THREE.PCFShadowMap;

      if (oldCanvas.parentNode === this.container) {
        this.container.replaceChild(canvas, oldCanvas);
      } else {
        this.container.appendChild(canvas);
      }
      this.renderer = newRenderer;
      canvas.addEventListener('webglcontextlost', this.handleWebglContextLost);
      canvas.addEventListener('webglcontextrestored', this.handleWebglContextRestored);

      this.recoverFromContextLoss();
      return !this.contextLost;
    } catch {
      this.contextLost = true;
      this.onContextLost?.(true);
      return false;
    }
  }

  private scheduleNextTick(): void {
    if (this.disposed || this.contextLost) return;
    if (this.isSoftwareGl) {
      try {
        const gl = this.renderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (this.disposed || this.contextLost) return;
            try {
              const state = sync && gl.getSyncParameter ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
              if (state === gl.UNSIGNALED) {
                this.timeoutId = window.setTimeout(poll, 8);
              } else {
                if (sync && gl.deleteSync) gl.deleteSync(sync);
                this.timeoutId = window.setTimeout(() => this.tick(), 65);
              }
            } catch {
              this.timeoutId = window.setTimeout(() => this.tick(), 65);
            }
          };
          this.timeoutId = window.setTimeout(poll, 6);
          return;
        }
      } catch {
        // Fall through to simple timer tick below
      }
      this.timeoutId = window.setTimeout(() => this.tick(), 65);
    } else {
      this.rafId = requestAnimationFrame(() => this.tick());
    }
  }

  private spawnVehicle(
    kind: VehicleKind,
    x: number,
    z: number,
    yaw: number,
    color: number,
    opts?: {
      isTraffic?: boolean;
      isDcTraffic?: boolean;
      isRailtownTraffic?: boolean;
      isPolice?: boolean;
      pinned?: boolean;
      trafficAxis?: 'x' | 'z';
      trafficDir?: 1 | -1;
      trafficLane?: number;
      yOverride?: number;
    }
  ): VehicleEntity {
    const spec = VEHICLE_SPECS[kind];
    const rig = createVehicleModel(kind, color, this.textures.shadowBlob, this.textures.swatBadge);
    if (rig.riderGroup) rig.riderGroup.visible = !!opts?.isTraffic;
    const y = opts?.yOverride ?? this.getSurfaceY(x, z);
    rig.group.position.set(x, y, z);
    rig.group.rotation.y = yaw;
    this.scene.add(rig.group);

    const ent: VehicleEntity = {
      id: this.nextEntityId++,
      kind,
      rig,
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw,
      angVel: 0,
      pitch: 0,
      roll: 0,
      speed: 0,
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      destroyed: false,
      isTraffic: !!opts?.isTraffic,
      isDcTraffic: !!opts?.isDcTraffic,
      isRailtownTraffic: !!opts?.isRailtownTraffic,
      isPolice: !!opts?.isPolice,
      isMissionTarget: false,
      trafficAxis: opts?.trafficAxis,
      trafficDir: opts?.trafficDir,
      trafficLane: opts?.trafficLane,
      fireCooldown: 1.0,
      sirenTimer: 0,
      smokeTimer: 0,
      burnTimer: 0,
      crashCooldown: 0,
      crashDeform: 0,
      trailerYaw: yaw,
      color,
      angryTimer: 0,
      angryCooldown: 0,
      pinned: opts?.pinned,
      mgHitCount: 0,
    };
    this.vehicles.push(ent);
    return ent;
  }

  private spawnNpc(
    role: 'civilian' | 'police' | 'swat' | 'syndicate' | 'boss',
    x: number,
    z: number,
    missionOwned = false,
    yOverride?: number
  ): NpcEntity {
    const idSeed = this.nextEntityId;
    const isFemale = role === 'boss' ? false : role === 'swat' ? false : (idSeed % 2 === 0);
    const heritageRoll = idSeed % 3;
    const heritage: 'nigerian' | 'asian' | 'western' =
      heritageRoll === 0 ? 'nigerian' : heritageRoll === 1 ? 'asian' : 'western';

    const skinColor =
      heritage === 'nigerian'
        ? [0x5c3a21, 0x6b4423, 0x4a2c17, 0x784c29, 0x3f2412][Math.floor(Math.random() * 5)]
        : heritage === 'asian'
          ? [0xf1cfb0, 0xeac29d, 0xe2b891, 0xefd5bb, 0xdcb08a][Math.floor(Math.random() * 5)]
          : [0xf0c9a9, 0xe0b494, 0xd59f79, 0xc9926c][Math.floor(Math.random() * 4)];

    const hairColor =
      heritage === 'nigerian'
        ? [0x141212, 0x1b1614, 0x241c17][Math.floor(Math.random() * 3)]
        : heritage === 'asian'
          ? [0x111317, 0x1c1917, 0x261f1b][Math.floor(Math.random() * 3)]
          : [0x2b211a, 0x5c4028, 0x8b6239, 0xb88f4c, 0x1b1918][Math.floor(Math.random() * 5)];

    let coatPalette: number;
    let pantsColor: number;
    let style: CharacterStyle | undefined;

    if (role === 'swat') {
      coatPalette = 0x161b22;
      pantsColor = 0x11161c;
      style = { gender: 'male', heritage, hairColor };
    } else if (role === 'police') {
      coatPalette = 0x1e3a5f;
      pantsColor = 0x0f172a;
      style = { gender: isFemale ? 'female' : 'male', heritage, hairColor };
    } else if (role === 'boss') {
      coatPalette = 0x7f1d1d;
      pantsColor = 0x18181b;
      style = { gender: 'male', heritage, hairColor: 0x18181b };
    } else if (role === 'syndicate') {
      coatPalette = 0x262626;
      pantsColor = 0x18181b;
      style = { gender: isFemale ? 'female' : 'male', heritage, hairColor, hairStyle: isFemale ? 'ponytail' : 'short' };
    } else if (heritage === 'nigerian') {
      const ngColors = [0x15803d, 0x1d4ed8, 0xb91c1c, 0xd97706, 0x6d28d9, 0x0f766e, 0xea580c];
      const ngAccents = [0xfacc15, 0xf8fafc, 0xfb923c, 0x34d399, 0xef4444];
      const pickTop = ngColors[Math.floor(Math.random() * ngColors.length)];
      const pickAccent = ngAccents[Math.floor(Math.random() * ngAccents.length)];
      const traditional = Math.random() < 0.65;
      coatPalette = pickTop;
      pantsColor = isFemale && traditional ? pickTop : [0xf8fafc, 0x1e293b, 0x334155, 0x422006][Math.floor(Math.random() * 4)];
      const hairStyle: CharacterStyle['hairStyle'] = isFemale
        ? traditional
          ? (['gele', 'braids', 'gele'] as const)[Math.floor(Math.random() * 3)]
          : (['braids', 'afro', 'bun', 'ponytail'] as const)[Math.floor(Math.random() * 4)]
        : traditional
          ? (['fila', 'short', 'fila'] as const)[Math.floor(Math.random() * 3)]
          : (['short', 'afro', 'cap'] as const)[Math.floor(Math.random() * 3)];
      style = {
        gender: isFemale ? 'female' : 'male',
        heritage: 'nigerian',
        hairStyle,
        hairColor,
        dress: isFemale && (traditional || Math.random() < 0.55),
        traditionalTrim: traditional,
        accentColor: pickAccent,
        hasBag: isFemale && Math.random() < 0.55,
      };
    } else if (heritage === 'asian') {
      const asTops = [0xf1f5f9, 0x0284c7, 0xf43f5e, 0x10b981, 0x6366f1, 0xf59e0b, 0x1e293b, 0xfda4af];
      const asPants = [0x1e293b, 0x334155, 0x475569, 0xd6d3d1, 0x991b1b];
      coatPalette = asTops[Math.floor(Math.random() * asTops.length)];
      pantsColor = asPants[Math.floor(Math.random() * asPants.length)];
      const hairStyle: CharacterStyle['hairStyle'] = isFemale
        ? (['long', 'bun', 'ponytail', 'long'] as const)[Math.floor(Math.random() * 4)]
        : (['short', 'cap', 'short'] as const)[Math.floor(Math.random() * 3)];
      style = {
        gender: isFemale ? 'female' : 'male',
        heritage: 'asian',
        hairStyle,
        hairColor,
        dress: isFemale && Math.random() < 0.5,
        accentColor: [0xfacc15, 0xf43f5e, 0x0ea5e9, 0x111827][Math.floor(Math.random() * 4)],
        hasBag: isFemale && Math.random() < 0.65,
      };
    } else {
      const wTops = [0x2563eb, 0xb45309, 0x4b5563, 0x0f766e, 0x9f1239, 0xdb2777, 0x65a30d, 0x7c3aed];
      const wPants = [0x334155, 0x1e293b, 0x475569, 0x3f6212, 0x1d4ed8];
      coatPalette = wTops[Math.floor(Math.random() * wTops.length)];
      pantsColor = wPants[Math.floor(Math.random() * wPants.length)];
      const hairStyle: CharacterStyle['hairStyle'] = isFemale
        ? (['long', 'ponytail', 'bun'] as const)[Math.floor(Math.random() * 3)]
        : (['short', 'cap'] as const)[Math.floor(Math.random() * 2)];
      style = {
        gender: isFemale ? 'female' : 'male',
        heritage: 'western',
        hairStyle,
        hairColor,
        dress: isFemale && Math.random() < 0.45,
        accentColor: [0xfbbf24, 0xf472b6, 0x38bdf8, 0x1f2937][Math.floor(Math.random() * 4)],
        hasBag: isFemale && Math.random() < 0.5,
      };
    }

    const outfit: 'civilian' | 'police' | 'swat' | 'boss' =
      role === 'swat' ? 'swat' : role === 'police' ? 'police' : role === 'boss' ? 'boss' : 'civilian';
    const rig = createCharacterModel(coatPalette, pantsColor, skinColor, outfit, style);
    const y = yOverride ?? this.getSurfaceY(x, z);
    rig.group.position.set(x, y, z);
    if (role !== 'civilian') {
      if (role === 'boss') rig.setHeldWeapon('ak47');
      else if (role === 'syndicate') rig.setHeldWeapon('uzi');
      else if (role === 'swat') rig.setHeldWeapon('m4');
      else rig.setHeldWeapon('glock19');
      rig.rightArm.rotation.x = -1.48;
    }
    this.scene.add(rig.group);

    const maxHp = role === 'boss' ? 280 : role === 'swat' ? 140 : role === 'syndicate' ? 85 : role === 'police' ? 90 : 45;
    const npc: NpcEntity = {
      id: this.nextEntityId++,
      role,
      rig,
      x,
      y,
      z,
      yaw: Math.random() * Math.PI * 2,
      hp: maxHp,
      maxHp,
      dead: false,
      deadTimer: 0,
      walkPhase: Math.random() * 6,
      patrolAngle: Math.random() * Math.PI * 2,
      fireCooldown: 0.7 + Math.random() * 0.8,
      missionOwned,
    };
    this.npcs.push(npc);
    return npc;
  }

  private isOceanPoint(x: number, z: number): boolean {
    if (x <= WATER_EDGE_X) return false;
    // Exclude solid piers, Emerald Beach sand, Sea-Tac parking lot/ramp, Sea-Tac Airport, and far military helipad
    if (x <= BEACH_BOUNDS.maxX && z >= BEACH_BOUNDS.minZ && z <= BEACH_BOUNDS.maxZ) return false;
    if (x < 230 && z > -82 && z < -38) return false;
    if (x < 232 && z > -16 && z < 52) return false;
    if (x <= 228 && z >= 68 && z <= 336) return false;
    if (x > 224 && x < 442 && z > 60 && z < 340) return false;
    if (x > 425 && x < 490 && z > 312 && z < 362) return false;
    if (x > 458 && x < 526 && z > 316 && z < 380) return false;
    if (isOnOilRigSurface(x, z)) return false;
    return true;
  }

  private getAircraftFloatY(kind: VehicleKind): number {
    // Realistic waterline offsets so each aircraft's belly/hull sits slightly IN the ocean (never hovering high above it)
    if (isAirlinerKind(kind)) return OCEAN_Y - 2.35;
    if (isC130Kind(kind)) return OCEAN_Y - 1.95;
    if (kind === 'sh3_seaking') return OCEAN_Y - 0.65;
    if (kind === 'blackhawk') return OCEAN_Y - 0.72;
    if (isHeliKind(kind)) return OCEAN_Y - 0.85;
    if (kind === 'airplane') return OCEAN_Y - 0.85;
    return OCEAN_Y - 1.15; // f22, f18, jet
  }

  private getSurfaceY(x: number, z: number): number {
    // Emerald Beach gentle sandy slope from seawall (0.04) down to ocean edge (-1.45)
    if (x >= BEACH_BOUNDS.minX && x <= BEACH_BOUNDS.maxX && z >= BEACH_BOUNDS.minZ && z <= BEACH_BOUNDS.maxZ) {
      const t = (x - BEACH_BOUNDS.minX) / (BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX);
      return 0.04 - t * 1.44;
    }
    // Pier / Helipad / Port Cranes / Sea-Tac Parking Lot Ramp & Deck / Far Military Black Hawk Pad
    if (x >= 188 && x < 230 && z > -82 && z < -38) return 1.24;
    if (x >= 188 && x < 232 && z > -16 && z < 52) return 1.24;
    if (x >= 188 && x < 198 && z >= 104 && z <= 268) {
      return 0.07 + ((x - 188) / 10) * (1.26 - 0.07);
    }
    if (x >= 198 && x <= 228 && z >= 68 && z <= 336) return 1.26;
    if (x > 224 && x < 442 && z > 60 && z < 340) return 1.26;
    if (x > 425 && x < 490 && z > 312 && z < 362) return 1.26;
    if (x > 458 && x < 526 && z > 316 && z < 380) return 1.26;
    // Pacific Offshore Oil Rig deck & cantilevered Sikorsky SH-3 Sea King Helipad
    if (Math.hypot(x - OIL_RIG_HELIPAD_POS.x, z - OIL_RIG_HELIPAD_POS.z) <= OIL_RIG_HELIPAD_RADIUS) {
      return OIL_RIG_HELIPAD_POS.y;
    }
    if (isOnOilRigSurface(x, z)) return OIL_RIG_DECK_Y;
    // Railtown upper building rooftop helipad (Bell 506), upper landing bridge & east stair ramp
    if (x >= -399.5 && x <= -380.5 && z >= -887.5 && z <= -868.5) return RAILTOWN_HELIPAD_POS.y;
    if (x > -381 && x <= -366.8 && z >= -882 && z <= -874) return RAILTOWN_HELIPAD_POS.y;
    if (x >= -371.2 && x <= -366.8 && z > -874 && z <= -851) {
      const t = (z - -851) / (-874 - -851);
      return 0.08 + THREE.MathUtils.clamp(t, 0, 1) * (RAILTOWN_HELIPAD_POS.y - 0.08);
    }
    // Starter House hardwood interior floor + attached walk-in parking garage concrete floor
    if (
      (x > PLAYER_HOME_POS.x - 10.8 &&
        x < PLAYER_HOME_POS.x + 4.4 &&
        z > PLAYER_HOME_POS.z - 5.5 &&
        z < PLAYER_HOME_POS.z + 6.5) ||
      (x > PLAYER_HOME_POS.x + 4.3 &&
        x < PLAYER_HOME_POS.x + 12.9 &&
        z > PLAYER_HOME_POS.z - 5.4 &&
        z < PLAYER_HOME_POS.z + 4.5)
    ) {
      return 0.24;
    }
    // Queen Anne Safehouse hardwood interior floor
    if (
      x > QUEEN_ANNE_HOUSE_POS.x - 6.3 &&
      x < QUEEN_ANNE_HOUSE_POS.x + 6.3 &&
      z > QUEEN_ANNE_HOUSE_POS.z - 4.8 &&
      z < QUEEN_ANNE_HOUSE_POS.z + 4.8
    ) {
      return 0.24;
    }
    // Walkable SPD Central Police Station & Jail Cell interior floor slab
    if (
      x > POLICE_STATION_POS.x - 11.7 &&
      x < POLICE_STATION_POS.x + 11.7 &&
      z > POLICE_STATION_POS.z - 8.7 &&
      z < POLICE_STATION_POS.z + 8.7
    ) {
      return 0.24;
    }
    if (this.isOceanPoint(x, z)) return OCEAN_Y;
    return this.world.groundHeightAt(x, z);
  }

  private spawnInitialWorldEntities(): void {
    // === STARTER HOUSE DRIVEWAY & OPEN PARKING GARAGE ===
    this.spawnVehicle('bicycle', PLAYER_HOME_POS.x + 8.6, PLAYER_HOME_POS.z - 0.6, 0, 0x0ea5e9, { pinned: true });
    this.spawnVehicle('porsche_911', PLAYER_HOME_POS.x + 8.5, PLAYER_HOME_POS.z + 10.5, 0, 0xdbe2ea, { pinned: true });
    this.spawnVehicle('sports', PLAYER_HOME_POS.x - 10.5, PLAYER_HOME_POS.z + 15.5, 0, 0x059669, { pinned: true });

    // === RARE SUPERCAR SPOTS: Ferrari Enzo (3 rare spots) & Lamborghini Aventador (3 rare spots) ===
    this.spawnVehicle('ferrari_enzo', -10, -74, Math.PI / 2, 0xdc2626, { pinned: true }); // Rosso Corsa near Space Needle
    this.spawnVehicle('ferrari_enzo', 42, -16, Math.PI * 0.5, 0xfacc15, { pinned: true }); // Giallo Modena Downtown Plaza
    this.spawnVehicle('ferrari_enzo', 196, -24, Math.PI, 0xb91c1c, { pinned: true }); // Elliott Bay Waterfront VIP Pier

    // === EMERALD STADIUM RACE GARAGE SHOWCASE (F1, Ferrari Enzo, Ford GT) ===
    const rgx = RACE_GARAGE_POS.x;
    const rgz = RACE_GARAGE_POS.z + 0.8;
    const f1Show = this.spawnVehicle('f1', rgx - 11.2, rgz, 0, 0xdc2626, { pinned: true });
    f1Show.isRaceShowcase = true;
    const enzoShow = this.spawnVehicle('ferrari_enzo', rgx, rgz, 0, 0xfacc15, { pinned: true });
    enzoShow.isRaceShowcase = true;
    const gtShow = this.spawnVehicle('ford_gt', rgx + 11.2, rgz, 0, 0x2563eb, { pinned: true });
    gtShow.isRaceShowcase = true;

    this.spawnVehicle('lamborghini', -162, -142, Math.PI * 0.5, 0x22c55e, { pinned: true }); // Verde Ithaca Kerry Park
    this.spawnVehicle('lamborghini', -134, -44, 0, 0xf97316, { pinned: true }); // Arancio Belltown Plaza
    this.spawnVehicle('lamborghini', 224, 198, -Math.PI * 0.5, 0xf59e0b, { pinned: true }); // Sea-Tac VIP Terminal Curb

    // Signature showcase cars placed off-road in plazas (or cruising live in traffic lanes so zero cars freeze in the road!)
    this.spawnVehicle('yaris', -164, -148, Math.PI * 0.5, 0xef4444, { pinned: true }); // Toyota Yaris hatchback (Kerry Park plaza)
    this.spawnVehicle('taurus', -16, -68, Math.PI * 0.5, 0x1d4ed8, { pinned: true }); // Ford Taurus (Space Needle plaza)
    this.spawnVehicle('f150', 22, -62, 0, 0x0f766e, { pinned: true }); // Ford F-150 pickup (plaza side)
    const activeShowcaseSeeds: {
      kind: VehicleKind;
      axis: 'x' | 'z';
      dir: 1 | -1;
      lane: number;
      along: number;
      color: number;
      isPolice?: boolean;
      speed: number;
    }[] = [
      { kind: 'explorer', axis: 'z', dir: 1, lane: 60, along: -28, color: 0x374151, speed: 14.5 },
      { kind: 'crown_police', axis: 'z', dir: 1, lane: 0, along: 22, color: 0x10161e, isPolice: true, speed: 14.8 },
      { kind: 'explorer_police', axis: 'z', dir: -1, lane: 0, along: 46, color: 0x10161e, isPolice: true, speed: 14.8 },
      { kind: 'swat', axis: 'x', dir: 1, lane: 0, along: 18, color: 0x15191f, isPolice: true, speed: 12.0 },
      { kind: 'swat_van', axis: 'x', dir: -1, lane: 0, along: 48, color: 0x1a2029, isPolice: true, speed: 12.2 },
      { kind: 'crown_taxi', axis: 'z', dir: 1, lane: -60, along: 20, color: 0xeab308, speed: 14.5 },
      { kind: 'van', axis: 'x', dir: 1, lane: 120, along: 38, color: 0xe2e8f0, speed: 13.6 },
      { kind: 'peterbilt', axis: 'x', dir: -1, lane: 60, along: 112, color: 0x991b1b, speed: 11.2 },
      { kind: 'peterbilt_tanker', axis: 'x', dir: 1, lane: 120, along: 128, color: 0x0369a1, speed: 11.2 },
      { kind: 'peterbilt_dump', axis: 'z', dir: 1, lane: -180, along: -82, color: 0xd97706, speed: 11.4 },
    ];
    for (const s of activeShowcaseSeeds) {
      const lp = getTrafficLanePos(s.axis, s.dir, s.lane, s.along);
      const sv = this.spawnVehicle(s.kind, lp.x, lp.z, getTrafficLaneYaw(s.axis, s.dir), s.color, {
        isTraffic: true,
        isPolice: !!s.isPolice,
        trafficAxis: s.axis,
        trafficDir: s.dir,
        trafficLane: s.lane,
      });
      sv.speed = s.speed;
    }

    // Bell 505 Police Helicopter at Waterfront Helipad
    this.spawnVehicle('bell505_police', this.world.helipadPos.x, this.world.helipadPos.z, -Math.PI * 0.5, 0x0f172a, {
      pinned: true,
      isPolice: true,
      yOverride: this.world.helipadPos.y,
    });
    // Tactical Bell 505 Police Rescue Helicopter at Sea-Tac Airport Pad
    this.spawnVehicle('bell505_police', this.world.airportHelipadPos.x, this.world.airportHelipadPos.z, Math.PI, 0x090d12, {
      pinned: true,
      isPolice: true,
      yOverride: this.world.airportHelipadPos.y,
    });
    // Bell 506 Executive Helicopter parked on upper Railtown building rooftop helipad
    this.spawnVehicle(
      'bell506',
      this.world.railtownHelipadPos.x,
      this.world.railtownHelipadPos.z,
      Math.PI,
      0x0284c7,
      {
        pinned: true,
        yOverride: this.world.railtownHelipadPos.y,
      }
    );

    // === RAILTOWN MILITARY BASE AIRPORT FLEET (East meadow inside railway loop, clear of roads & rail!) ===
    // Flyable C-130 Hercules lined up facing East on Runway 09/27 (stealing = instant 5 Stars + jet chase!)
    this.spawnVehicle('c130', -176, -742, Math.PI / 2, 0x6b7785, {
      pinned: true,
      yOverride: 0.08,
    });
    // Second parked C-130 Hercules on the north hangar apron
    this.spawnVehicle('c130', -108, -808, Math.PI / 2, 0x5c6b78, {
      pinned: true,
      yOverride: 0.08,
    });
    // Escort MH-60 Black Hawk on the Railtown Military Airfield helipad
    this.spawnVehicle('blackhawk', -2, -818, -Math.PI / 2, 0x2d382e, {
      pinned: true,
      yOverride: 0.09,
    });
    // Armored M1151 Humvee parked near command tower
    this.spawnVehicle('humvee', -46, -826, 0, 0x4d573d, {
      pinned: true,
      yOverride: 0.08,
    });

    // Flyable Twin-Prop Airplane on Sea-Tac Runway 09/27
    this.spawnVehicle('airplane', this.world.runwayPos.x, this.world.runwayPos.z, Math.PI, 0xe2e8f0, {
      pinned: true,
      yOverride: this.world.runwayPos.y,
    });

    // Flyable Sea-Tac Interceptor Jet on east apron beside Runway 09/27
    this.spawnVehicle('jet', this.world.jetSpawnPos.x, this.world.jetSpawnPos.z, Math.PI, 0x334155, {
      pinned: true,
      yOverride: this.world.jetSpawnPos.y,
    });

    // Flyable Lockheed Martin F-22 Raptor stealth fighter at Sea-Tac Airport!
    this.spawnVehicle('f22', this.world.f22SpawnPos.x, this.world.f22SpawnPos.z, Math.PI, 0x64748b, {
      pinned: true,
      yOverride: this.world.f22SpawnPos.y,
    });

    // Flyable Boeing F/A-18 Hornet naval strike fighter at Sea-Tac Airport!
    this.spawnVehicle('f18', this.world.f18SpawnPos.x, this.world.f18SpawnPos.z, Math.PI, 0xcbd5e1, {
      pinned: true,
      yOverride: this.world.f18SpawnPos.y,
    });

    // Flyable sculpted UH-60 Black Hawk at the FAR southeast military helipad of Sea-Tac Airport!
    this.spawnVehicle('blackhawk', this.world.blackhawkSpawnPos.x, this.world.blackhawkSpawnPos.z, -Math.PI * 0.75, 0x2b342e, {
      pinned: true,
      yOverride: this.world.blackhawkSpawnPos.y,
    });

    // Flyable Sikorsky SH-3 Sea King on dedicated Sea-Tac North Apron Helipad!
    this.spawnVehicle('sh3_seaking', this.world.seaKingSeaTacPadPos.x, this.world.seaKingSeaTacPadPos.z, Math.PI, 0x5c6d7e, {
      pinned: true,
      yOverride: this.world.seaKingSeaTacPadPos.y,
    });

    // Flyable Sikorsky SH-3 Sea King stationed on the Offshore Pacific Oil Rig Helipad!
    this.spawnVehicle('sh3_seaking', this.world.oilRigHelipadPos.x, this.world.oilRigHelipadPos.z, -Math.PI * 0.5, 0x475569, {
      pinned: true,
      yOverride: this.world.oilRigHelipadPos.y,
    });

    // === JOINT BASE PUGET (MILITARY BASE) FLEET: UH-60 Black Hawk, 2 M1A2 Tanks, 3 M1151 Humvees ===
    this.spawnVehicle('blackhawk', this.world.militaryBaseHelipadPos.x, this.world.militaryBaseHelipadPos.z, Math.PI, 0x2d382e, {
      pinned: true,
      yOverride: this.world.militaryBaseHelipadPos.y,
    });
    this.spawnVehicle('tank', MILITARY_BASE_POS.x + 2, MILITARY_BASE_POS.z + 20, Math.PI, 0x4b553b, {
      pinned: true,
      yOverride: 0.14,
    });
    this.spawnVehicle('tank', MILITARY_BASE_POS.x + 16, MILITARY_BASE_POS.z + 20, Math.PI, 0x3f4833, {
      pinned: true,
      yOverride: 0.14,
    });
    for (const hx of [MILITARY_BASE_POS.x - 52, MILITARY_BASE_POS.x - 42, MILITARY_BASE_POS.x - 32]) {
      this.spawnVehicle('humvee', hx, MILITARY_BASE_POS.z - 12, Math.PI, 0x4d573d, {
        pinned: true,
        yOverride: 0.14,
      });
    }

    // === WASHINGTON, D.C. & THE WHITE HOUSE FLEET ===
    // 2 Presidential Limousines ("The Beast") parked cleanly inside the White House parking driveway (stealing = instant 5 Stars!)
    this.spawnVehicle('limousine', WHITE_HOUSE_POS.x - 19, WHITE_HOUSE_POS.z + 33, Math.PI / 2, 0x0c0e14, {
      pinned: true,
      yOverride: 0.14,
    });
    this.spawnVehicle('limousine', WHITE_HOUSE_POS.x + 19, WHITE_HOUSE_POS.z + 33, -Math.PI / 2, 0x0c0e14, {
      pinned: true,
      yOverride: 0.14,
    });

    // === WASHINGTON, D.C. INTERNATIONAL AIRPORT (Commercial Heavy Runways 01R/19L & 01L/19R) ===
    // 2 Flyable Boeing 757-200 Commercial Airliners ready on the massive 560m runways!
    this.spawnVehicle('b757', -1305, 145, Math.PI, 0x1e3a8a, {
      pinned: true,
      yOverride: 0.12,
    });
    this.spawnVehicle('b757', -1375, 15, Math.PI, 0x0369a1, {
      pinned: true,
      yOverride: 0.12,
    });

    // === JOINT BASE ANDREWS — D.C. MILITARY AIRPORT FLEET ===
    // 3 Flyable F-22 Raptor Stealth Fighters (1 on Military Runway 01M + 2 on fighter ramp)
    this.spawnVehicle('f22', -1485, 150, Math.PI, 0x64748b, {
      pinned: true,
      yOverride: 0.12,
    });
    this.spawnVehicle('f22', -1548, -110, Math.PI / 2, 0x475569, {
      pinned: true,
      yOverride: 0.12,
    });
    this.spawnVehicle('f22', -1548, -60, Math.PI / 2, 0x64748b, {
      pinned: true,
      yOverride: 0.12,
    });

    // 3 Flyable F-18 Hornet Strike Fighters (1 on Military Runway 01M + 2 on fighter ramp)
    this.spawnVehicle('f18', -1485, 55, Math.PI, 0xcbd5e1, {
      pinned: true,
      yOverride: 0.12,
    });
    this.spawnVehicle('f18', -1548, -5, Math.PI / 2, 0x94a3b8, {
      pinned: true,
      yOverride: 0.12,
    });
    this.spawnVehicle('f18', -1548, 45, Math.PI / 2, 0xcbd5e1, {
      pinned: true,
      yOverride: 0.12,
    });

    // 1 Flyable F-16 Fighting Falcon on the north scramble pad
    this.spawnVehicle('jet', -1548, -155, Math.PI / 2, 0x334155, {
      pinned: true,
      yOverride: 0.12,
    });

    // 2 Flyable MH-60 Black Hawks on the twin military helipads
    this.spawnVehicle('blackhawk', DC_MIL_AIRPORT_POS.x, -330, Math.PI / 2, 0x2b342e, {
      pinned: true,
      yOverride: 0.12,
    });
    this.spawnVehicle('blackhawk', DC_MIL_AIRPORT_POS.x, 182, Math.PI / 2, 0x2d382e, {
      pinned: true,
      yOverride: 0.12,
    });

    // Flyable Sikorsky SH-3 Sea King on dedicated Washington, D.C. International Airport Helipad!
    this.spawnVehicle('sh3_seaking', this.world.seaKingDcPadPos.x, this.world.seaKingDcPadPos.z, -Math.PI / 2, 0x5c6d7e, {
      pinned: true,
      yOverride: this.world.seaKingDcPadPos.y,
    });

    // 2 M1A2 Tanks & 3 M1151 Humvees guarding the military airport hangars
    this.spawnVehicle('tank', -1586, -245, Math.PI / 2, 0x4b553b, { pinned: true, yOverride: 0.12 });
    this.spawnVehicle('tank', -1586, -225, Math.PI / 2, 0x3f4833, { pinned: true, yOverride: 0.12 });
    for (const hz of [82, 98, 114]) {
      this.spawnVehicle('humvee', -1586, hz, Math.PI / 2, 0x4d573d, { pinned: true, yOverride: 0.12 });
    }

    // === 42 ALWAYS-MOVING NPC TRAFFIC CARS evenly spaced across expanded Washington, D.C. (just like Seattle!) ===
    const dcNsAves = [-1040, -980, -920, -800, -740];
    const dcEwSts = [-300, -240, -120, -60, 0, 60];
    const dcTrafficCount = 42;
    const dcTrafficColors = [0xdc2626, 0x2563eb, 0xe2e8f0, 0x374151, 0x0f766e, 0x475569, 0x991b1b, 0x0284c7, 0x111827, 0xd97706];
    const dcTrafficKinds: VehicleKind[] = [
      'mustang',
      'crown_vic',
      'caprice',
      'bus',
      'taurus',
      'explorer',
      'yaris',
      'gwagon',
      'crown_police',
      'f150',
      'peterbilt_dump',
      'crown_taxi',
      'sedan',
      'suv',
      'explorer_police',
      'van',
      'sports',
      'swat_van',
    ];
    for (let i = 0; i < dcTrafficCount; i++) {
      const kind = dcTrafficKinds[i % dcTrafficKinds.length];
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const lane = axis === 'x' ? dcEwSts[Math.floor(i / 2) % dcEwSts.length] : dcNsAves[Math.floor(i / 2) % dcNsAves.length];
      const along = axis === 'x' ? -1020 + ((i * 67) % 260) : -280 + ((i * 71) % 320);
      const { x, z } = getTrafficLanePos(axis, dir, lane, along);
      const isSwat = kind === 'swat_van';
      const isPol = kind === 'crown_police' || kind === 'explorer_police' || isSwat;
      const busColors = [0x0284c7, 0x0f766e, 0x1d4ed8];
      const veh = this.spawnVehicle(
        kind,
        x,
        z,
        getTrafficLaneYaw(axis, dir),
        isSwat ? 0x15191f : isPol ? 0x10161e : kind === 'bus' ? busColors[i % busColors.length] : dcTrafficColors[i % dcTrafficColors.length],
        {
          isTraffic: true,
          isDcTraffic: true,
          isPolice: isPol,
          trafficAxis: axis,
          trafficDir: dir,
          trafficLane: lane,
        }
      );
      veh.speed = kind === 'bus' || isSwat ? 11.2 : kind === 'mustang' || kind === 'sports' ? 16.0 : 14.0;
    }

    // Parked vehicles beside expanded Washington, D.C. buildings
    const dcParkedSpots: [VehicleKind, number, number, number, number][] = [
      ['gwagon', -932, -162, 0, 0x111827],
      ['explorer_police', -834, -108, Math.PI / 2, 0x10161e],
      ['explorer_police', -886, -108, -Math.PI / 2, 0x10161e],
      ['crown_vic', -788, -158, 0, 0x1f2937],
      ['mustang', -934, -84, 0, 0x991b1b],
      ['sedan', -786, -84, Math.PI, 0xe2e8f0],
      ['gwagon', -994, -180, 0, 0x1e293b],
      ['sports', -994, -28, 0, 0x0284c7],
      ['f150', -934, 24, Math.PI / 2, 0x374151],
      ['explorer', -788, -252, Math.PI / 2, 0x0f766e],
      ['taurus', -934, -252, -Math.PI / 2, 0x475569],
      ['gwagon', -726, -90, 0, 0x0c0e14],
      ['mustang', -726, 26, Math.PI, 0xdc2626],
      ['crown_taxi', -788, 22, 0, 0xeab308],
    ];
    for (const [pk, px, pz, pyaw, pcol] of dcParkedSpots) {
      this.spawnVehicle(pk, px, pz, pyaw, pcol, { isPolice: pk === 'explorer_police' });
    }

    // 36 Sidewalk Civilians strolling around expanded Washington, D.C. & outside the White House gate
    for (let i = 0; i < 36; i++) {
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const side: 1 | -1 = i % 3 === 0 ? -1 : 1;
      const road = axis === 'x' ? dcEwSts[i % dcEwSts.length] : dcNsAves[i % dcNsAves.length];
      const along = axis === 'x' ? -1025 + ((i * 53) % 270) : -285 + ((i * 57) % 330);
      const cx = axis === 'x' ? along : road + side * 10.6;
      const cz = axis === 'x' ? road + side * 10.6 : along;
      const npc = this.spawnNpc('civilian', cx, cz);
      npc.sidewalkAxis = axis;
      npc.sidewalkDir = dir;
      npc.sidewalkRoad = road;
      npc.sidewalkSide = side;
      npc.isDcCivilian = true;
      npc.yaw = getTrafficLaneYaw(axis, dir);
    }

    // === 96 ALWAYS-MOVING TRAFFIC CARS evenly spaced across the 14x14 mainland Seattle road grid ([-600..180]) ===
    const trafficCount = 96;
    const trafficColors = [0xdc2626, 0x2563eb, 0xe2e8f0, 0x374151, 0x0f766e, 0x7c2d12, 0x475569, 0x991b1b, 0x0284c7, 0xd97706];
    const trafficKinds: VehicleKind[] = [
      'mustang',
      'crown_vic',
      'caprice',
      'bus',
      'taurus',
      'yaris',
      'mustang',
      'f150',
      'swat',
      'explorer',
      'bus',
      'crown_taxi',
      'van',
      'caprice',
      'mustang',
      'crown_police',
      'peterbilt',
      'peterbilt_dump',
      'swat_van',
      'bus',
      'taurus',
      'mustang',
      'yaris',
      'f150',
      'firetruck',
      'motorcycle',
      'peterbilt_tanker',
      'peterbilt_dump',
      'ambulance',
      'motorcycle',
      'explorer',
      'ambulance',
      'firetruck',
      'motorcycle',
    ];
    for (let i = 0; i < trafficCount; i++) {
      const kind = trafficKinds[i % trafficKinds.length];
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const lanePool = axis === 'x' ? SEATTLE_EW_LINES : CITY_TRAFFIC_LINES;
      const lane = lanePool[Math.floor(i / 2) % lanePool.length];
      const slot = Math.floor(i / (lanePool.length * 2));
      // Spread cars cleanly across Seattle's trimmed grid (x: -580..160, z: -400..160)
      const along =
        axis === 'x'
          ? -580 + ((slot * 185 + ((i * 59) % 165)) % 740)
          : -400 + ((slot * 165 + ((i * 59) % 145)) % 560);
      const { x, z } = getTrafficLanePos(axis, dir, lane, along);
      const yaw = getTrafficLaneYaw(axis, dir);
      const isSwat = kind === 'swat' || kind === 'swat_van';
      const isBus = kind === 'bus';
      const busColors = [0x0284c7, 0x0f766e, 0x1d4ed8];
      const veh = this.spawnVehicle(
        kind,
        x,
        z,
        yaw,
        isSwat ? 0x15191f : isBus ? busColors[i % busColors.length] : trafficColors[i % trafficColors.length],
        {
          isTraffic: true,
          isPolice: kind === 'crown_police' || isSwat,
          trafficAxis: axis,
          trafficDir: dir,
          trafficLane: lane,
        }
      );
      veh.speed =
        isBus || VEHICLE_SPECS[kind].hasTrailer || isSwat || kind === 'firetruck'
          ? 11.2
          : kind === 'motorcycle'
            ? 17.6
            : kind === 'mustang'
              ? 16.5
              : 14.5;
    }

    // Seed dedicated Firetrucks & Ambulances cruising central Seattle + Police Cruiser outside SPD Station
    const emergencySeeds: [VehicleKind, 'x' | 'z', 1 | -1, number, number][] = [
      ['firetruck', 'x', 1, -120, -180],
      ['firetruck', 'z', -1, 60, -120],
      ['ambulance', 'x', -1, -60, -40],
      ['ambulance', 'z', 1, -120, -240],
    ];
    for (const [ekind, eaxis, edir, elane, ealong] of emergencySeeds) {
      const ep = getTrafficLanePos(eaxis, edir, elane, ealong);
      const ev = this.spawnVehicle(ekind, ep.x, ep.z, getTrafficLaneYaw(eaxis, edir), ekind === 'firetruck' ? 0xb91c1c : 0xf8fafc, {
        isTraffic: true,
        isPolice: false,
        trafficAxis: eaxis,
        trafficDir: edir,
        trafficLane: elane,
      });
      ev.speed = ekind === 'firetruck' ? 13.0 : 15.2;
    }
    this.spawnVehicle('crown_police', POLICE_STATION_POS.x + 10, POLICE_STATION_POS.z - 14, Math.PI, 0x111827, {
      isPolice: true,
    });

    // Seed dedicated street motorcycles cruising Seattle avenues like NPC traffic
    const motoSeeds: ['x' | 'z', 1 | -1, number, number, number][] = [
      ['x', 1, -180, -330, 0xdc2626],
      ['x', -1, -120, -60, 0x0ea5e9],
      ['z', 1, -180, -180, 0xf97316],
      ['z', -1, -60, 0, 0x22c55e],
      ['x', 1, -240, -120, 0xeab308],
      ['z', -1, 0, -240, 0xe2e8f0],
    ];
    for (const [maxis, mdir, mlane, malong, mcolor] of motoSeeds) {
      const mp = getTrafficLanePos(maxis, mdir, mlane, malong);
      const mv = this.spawnVehicle('motorcycle', mp.x, mp.z, getTrafficLaneYaw(maxis, mdir), mcolor, {
        isTraffic: true,
        isPolice: false,
        trafficAxis: maxis,
        trafficDir: mdir,
        trafficLane: mlane,
      });
      mv.speed = 17.4;
    }

    // Seed 4 live NPC cars cruising both ways along the Seattle <-> Washington, D.C. connector highways
    const connectorSeedKinds: VehicleKind[] = ['mustang', 'caprice', 'explorer', 'crown_vic', 'sedan'];
    const connectorSeedColors = [0xdc2626, 0x2563eb, 0xe2e8f0, 0x0f766e];
    for (let ci = 0; ci < DC_CONNECTOR_Z.length; ci++) {
      const cz = DC_CONNECTOR_Z[ci];
      const goingToDc = ci % 2 === 0;
      const dir: 1 | -1 = goingToDc ? -1 : 1;
      const startX = goingToDc ? -645 - ci * 10 : -695 + ci * 8;
      const { x, z } = getTrafficLanePos('x', dir, cz, startX);
      const veh = this.spawnVehicle(
        connectorSeedKinds[ci % connectorSeedKinds.length],
        x,
        z,
        getTrafficLaneYaw('x', dir),
        connectorSeedColors[ci % connectorSeedColors.length],
        {
          isTraffic: true,
          isDcTraffic: !goingToDc,
          trafficAxis: 'x',
          trafficDir: dir,
          trafficLane: cz,
        }
      );
      veh.dcCrossingTo = goingToDc ? 'dc' : 'seattle';
      veh.speed = 15.8;
    }

    // === 90 PARKED CARS tucked cleanly OFF-ROAD at the side of buildings (with Mercedes G-Wagons everywhere!) ===
    const parkedKinds: VehicleKind[] = [
      'gwagon',
      'crown_vic',
      'caprice',
      'mustang',
      'taurus',
      'gwagon',
      'yaris',
      'f150',
      'peterbilt_dump',
      'explorer',
      'sports',
      'gwagon',
      'van',
      'crown_taxi',
      'sedan',
      'suv',
      'crown_police',
    ];
    const isClearSideSpot = (px: number, pz: number): boolean => {
      if (px > WATER_EDGE_X - 24) return false;
      if (Math.hypot(px - PLAYER_HOME_POS.x, pz - PLAYER_HOME_POS.z) < 22) return false;
      if (Math.hypot(px - GARAGE_POS.x, pz - GARAGE_POS.z) < 16) return false;
      if (Math.hypot(px - -30, pz - -90) < 22) return false; // Space Needle
      if (Math.hypot(px - -90, pz - -90) < 24) return false; // Arena
      if (Math.hypot(px - 30, pz - 150) < 28) return false; // Stadium
      for (const s of WEAPON_SHOPS) {
        if (Math.hypot(px - s.x, pz - s.z) < 15) return false;
      }
      for (const r of RESTAURANTS) {
        if (Math.hypot(px - r.x, pz - r.z) < 16) return false;
      }
      return true;
    };

    let parkedSpawned = 0;
    const targetParked = 90;
    const blockOffsets = [-570, -510, -450, -390, -330, -270, -210, -150, -90, -30, 30, 90, 150];
    outerPark: for (let ri = 0; ri < CITY_TRAFFIC_LINES.length; ri++) {
      const road = CITY_TRAFFIC_LINES[ri];
      const isHwy = road === -600 || road === -480 || road === -360 || road === -240 || road === 180;
      const sideOffset = isHwy ? 13.6 : 12.6; // Tucked right along building facades, clear of road asphalt!
      for (let bi = 0; bi < blockOffsets.length; bi++) {
        if (parkedSpawned >= targetParked) break outerPark;
        const along = blockOffsets[bi];
        const sideSign = (ri + bi) % 2 === 0 ? 1 : -1;
        const ew = (ri + bi) % 3 !== 0;
        const px = ew ? along : road + sideSign * sideOffset;
        const pz = ew ? road + sideSign * sideOffset : along;
        if (pz < SEATTLE_NORTH_Z - 6) continue;
        if (!isClearSideSpot(px, pz)) continue;
        // Double-check against actual building colliders so cars sit beside buildings, never inside them
        const insideBuilding = this.world.colliders.some(
          (c) => px > c.minX - 1.2 && px < c.maxX + 1.2 && pz > c.minZ - 1.2 && pz < c.maxZ + 1.2
        );
        if (insideBuilding) continue;
        const pyaw = ew ? (sideSign > 0 ? Math.PI / 2 : -Math.PI / 2) : sideSign > 0 ? 0 : Math.PI;
        const pKind = parkedKinds[parkedSpawned % parkedKinds.length];
        this.spawnVehicle(pKind, px, pz, pyaw, trafficColors[(parkedSpawned * 3) % trafficColors.length], {
          isPolice: pKind === 'crown_police',
        });
        parkedSpawned++;
      }
    }

    // === 210 DIVERSE SIDEWALK-WALKING CIVILIANS (girls, Nigerian, Asian & Western) across Seattle ===
    const totalCivs = 210;
    let civSpawned = 0;
    for (let i = 0; i < totalCivs * 2 && civSpawned < totalCivs; i++) {
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const side: 1 | -1 = i % 3 === 0 ? -1 : 1;
      const roadPool = axis === 'x' ? SEATTLE_EW_LINES : CITY_TRAFFIC_LINES;
      const road = roadPool[(i * 3) % roadPool.length];
      const swOff = getSidewalkOffset(road);
      const along = axis === 'x' ? -575 + ((i * 73) % 730) : -398 + ((i * 61) % 556);
      const cx = axis === 'x' ? along : road + side * swOff;
      const cz = axis === 'x' ? road + side * swOff : along;
      const insideBldg = this.world.colliders.some(
        (c) => cx > c.minX - 0.8 && cx < c.maxX + 0.8 && cz > c.minZ - 0.8 && cz < c.maxZ + 0.8
      );
      if (insideBldg) continue;
      const npc = this.spawnNpc('civilian', cx, cz);
      npc.sidewalkAxis = axis;
      npc.sidewalkDir = dir;
      npc.sidewalkRoad = road;
      npc.sidewalkSide = side;
      npc.yaw = getTrafficLaneYaw(axis, dir);
      civSpawned++;
    }

    // === RAILTOWN (CEDAR CREEK JUNCTION): 12 live railway-crossing cars, 8 parked cars, 24 town NPCs ===
    const rtTrafficKinds: VehicleKind[] = ['f150', 'peterbilt_dump', 'motorcycle', 'caprice', 'explorer', 'sedan', 'crown_vic', 'mustang', 'van', 'motorcycle', 'gwagon', 'yaris', 'taurus', 'crown_taxi', 'suv', 'crown_police'];
    const rtTrafficColors = [0xdc2626, 0x2563eb, 0xf8fafc, 0x0f766e, 0xd97706, 0x334155, 0x15803d, 0x64748b];
    const rtSeeds: { axis: 'x' | 'z'; dir: 1 | -1; lane: number; along: number; crossing?: 'railtown' | 'seattle' }[] = [
      { axis: 'x', dir: 1, lane: -780, along: -455 },
      { axis: 'x', dir: -1, lane: -780, along: -335 },
      { axis: 'x', dir: 1, lane: -720, along: -425 },
      { axis: 'x', dir: -1, lane: -720, along: -350 },
      { axis: 'x', dir: 1, lane: -840, along: -435 },
      { axis: 'x', dir: -1, lane: -840, along: -345 },
      { axis: 'z', dir: 1, lane: -480, along: -760 },
      { axis: 'z', dir: -1, lane: -300, along: -765 },
      { axis: 'z', dir: -1, lane: -480, along: -520, crossing: 'railtown' },
      { axis: 'z', dir: -1, lane: -300, along: -510, crossing: 'railtown' },
      { axis: 'z', dir: 1, lane: -480, along: -692, crossing: 'seattle' },
      { axis: 'z', dir: 1, lane: -300, along: -698, crossing: 'seattle' },
    ];
    rtSeeds.forEach((seed, i) => {
      const kind = rtTrafficKinds[i % rtTrafficKinds.length];
      const pos = getTrafficLanePos(seed.axis, seed.dir, seed.lane, seed.along);
      const veh = this.spawnVehicle(
        kind,
        pos.x,
        pos.z,
        getTrafficLaneYaw(seed.axis, seed.dir),
        rtTrafficColors[i % rtTrafficColors.length],
        {
          isTraffic: true,
          isRailtownTraffic: !seed.crossing,
          isPolice: kind === 'crown_police',
          trafficAxis: seed.axis,
          trafficDir: seed.dir,
          trafficLane: seed.lane,
        }
      );
      if (seed.crossing) veh.railCrossingTo = seed.crossing;
      veh.speed = 11.5;
    });

    // Parked vehicles tucked neatly beside Railtown storefronts & depot (off asphalt!)
    const rtParked: [VehicleKind, number, number, number, number][] = [
      ['f150', -390, -860, Math.PI / 2, 0x1d4ed8],
      ['gwagon', -338, -860, Math.PI / 2, 0x181c22],
      ['explorer', -442, -826, Math.PI / 2, 0x0f766e],
      ['crown_vic', -364, -826, Math.PI / 2, 0xe2e8f0],
      ['mustang', -404, -766, Math.PI / 2, 0xdc2626],
      ['van', -442, -734, Math.PI / 2, 0xf8fafc],
      ['yaris', -516, -780, 0, 0xeab308],
      ['suv', -264, -780, Math.PI, 0x334155],
    ];
    for (const [kind, px, pz, pyaw, pcol] of rtParked) {
      this.spawnVehicle(kind, px, pz, pyaw, pcol, { isPolice: false });
    }

    // 36 diverse Railtown pedestrians strolling strictly along town sidewalks
    for (let i = 0; i < 36; i++) {
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const side: 1 | -1 = i % 3 === 0 ? -1 : 1;
      const road = axis === 'x' ? RAILTOWN_STS[i % RAILTOWN_STS.length] : RAILTOWN_AVES[i % RAILTOWN_AVES.length];
      const swOff = 10.2;
      const along = axis === 'x' ? -462 + ((i * 29) % 144) : -828 + ((i * 23) % 96);
      const rx = axis === 'x' ? along : road + side * swOff;
      const rz = axis === 'x' ? road + side * swOff : along;
      const npc = this.spawnNpc('civilian', rx, rz);
      npc.isRailtownCivilian = true;
      npc.sidewalkAxis = axis;
      npc.sidewalkDir = dir;
      npc.sidewalkRoad = road;
      npc.sidewalkSide = side;
      npc.yaw = getTrafficLaneYaw(axis, dir);
    }

    // === EMERALD BEACH: Parked cars (beach parking bays + upper golden sand) & 34 diverse beach NPCs ===
    const beachParked: [VehicleKind, number, number, number, number][] = [
      // Paved beachfront parking bays facing the boardwalk & ocean (+X)
      ['mustang', 208.5, -396, Math.PI / 2, 0xfacc15],
      ['suv', 208.5, -378, Math.PI / 2, 0x0284c7],
      ['gwagon', 208.5, -360, Math.PI / 2, 0x181c22],
      ['sedan', 208.5, -342, Math.PI / 2, 0xf8fafc],
      ['f150', 208.5, -324, Math.PI / 2, 0xdc2626],
      ['explorer', 208.5, -306, Math.PI / 2, 0x0f766e],
      ['yaris', 208.5, -288, Math.PI / 2, 0xf97316],
      ['van', 208.5, -270, Math.PI / 2, 0xe2e8f0],
      ['crown_vic', 208.5, -252, Math.PI / 2, 0x334155],
      ['mustang', 208.5, -234, Math.PI / 2, 0xec4899],
      ['suv', 208.5, -216, Math.PI / 2, 0x15803d],
      ['f150', 208.5, -198, Math.PI / 2, 0x1d4ed8],
      ['sedan', 208.5, -162, Math.PI / 2, 0xb91c1c],
      ['van', 208.5, -144, Math.PI / 2, 0xfef3c7],
      // Beach SUVs/pickup parked right on the upper golden sand near clear gaps
      ['f150', 231, -366, 0.25, 0xf97316],
      ['suv', 231, -264, -0.18, 0x22c55e],
      ['mustang', 231, -172, 0.08, 0xeab308],
    ];
    for (const [kind, px, pz, pyaw, pcol] of beachParked) {
      this.spawnVehicle(kind, px, pz, pyaw, pcol, { isPolice: false });
    }

    // 34 diverse beachgoers (girls/women, Nigerian, Asian & Western) relaxing & strolling Emerald Beach
    for (let i = 0; i < 34; i++) {
      let bx = 220;
      let bz = -340;
      let mode: 'walk_sand' | 'walk_boardwalk' | 'relax' = 'walk_sand';
      if (i < 10) {
        // Strolling along the wooden coastal boardwalk
        mode = 'walk_boardwalk';
        bx = 218.2 + (i % 3) * 2.1;
        bz = -515 + i * 38;
      } else if (i < 22) {
        // Relaxing near umbrellas, lounge chairs & shoreline watching Costa Concordia
        mode = 'relax';
        const umbIdx = i - 10;
        const ux = 256 + (umbIdx % 3) * 9.5;
        const uz = -525 + umbIdx * 29;
        bx = Math.min(BEACH_BOUNDS.maxX - 6, ux + 2.8 + (i % 2) * 1.4);
        bz = uz + (i % 2 === 0 ? -2.4 : 2.4);
      } else {
        // Strolling freely along the golden sandy beach shoreline
        mode = 'walk_sand';
        bx = 242 + ((i * 7) % 30);
        bz = -520 + (i - 22) * 32;
      }
      const npc = this.spawnNpc('civilian', bx, bz);
      npc.isBeachCivilian = true;
      npc.beachMode = mode;
      npc.beachAnchorX = bx;
      npc.beachAnchorZ = bz;
      npc.sidewalkDir = i % 2 === 0 ? 1 : -1;
      npc.yaw = mode === 'relax' ? Math.PI / 2 + (Math.random() - 0.5) * 0.45 : npc.sidewalkDir > 0 ? 0 : Math.PI;
    }

    // Health, Armor & Cash Stack pickups across Seattle districts + Sea-Tac Airport
    const pickupSpots: [number, number, 'health' | 'armor' | 'cash', number?][] = [
      [-150, -160, 'armor'],
      [-54, -72, 'health'],
      [12, -52, 'armor'],
      [165, -62, 'health'],
      [12, 68, 'health'],
      [68, 134, 'armor'],
      [-10, 0, 'cash', 1200],
      [64, -64, 'cash', 1500],
      [-160, -142, 'cash', 1000],
      [-136, -42, 'cash', 850],
      [-64, -42, 'cash', 1100],
      [12, -12, 'cash', 1400],
      [-24, 68, 'cash', 1300],
      [-132, -242, 'cash', 1600],
      [-242, -12, 'cash', 1250],
      [278, 146, 'armor'],
      [278, 250, 'health'],
      [242, 272, 'cash', 2000],
    ];
    for (const [px, pz, type, amount] of pickupSpots) {
      this.spawnPickup(px, pz, type, undefined, amount);
    }

    // Iconic World Weapon Pickups placed at exact requested landmarks
    const weaponPickups: [number, number, WeaponId][] = [
      [PLAYER_HOME_POS.x - 3.2, PLAYER_HOME_POS.z - 10.5, 'ak47'],     // Back of Player House
      [QUEEN_ANNE_HOUSE_POS.x, QUEEN_ANNE_HOUSE_POS.z + 1.2, 'm4'],    // Inside Queen Anne House
      [MILITARY_BASE_POS.x + 8, MILITARY_BASE_POS.z - 8, 'shotgun'],   // Military Base courtyard
      [WHITE_HOUSE_POS.x, WHITE_HOUSE_POS.z - 4, 'mg'],                // White House · Washington, D.C.
      [248, -324, 'revolver'],                                         // Emerald Beach
      [248, -356, 'uzi'],                                              // Emerald Beach
      [RAILTOWN_HELIPAD_POS.x - 5.2, RAILTOWN_HELIPAD_POS.z + 4.8, 'sniper'], // Bell 506 Helipad in Railtown
      [212, -46, 'rpg'],                                               // Waterfront Pier RPG
      [340, 260, 'bazooka'],                                           // Sea-Tac South Bazooka
      [48, 142, 'rpg'],                                                // Stadium RPG
    ];
    for (const [wx, wz, wid] of weaponPickups) {
      this.spawnPickup(wx, wz, 'weapon', wid);
    }

    // Parachute pack right inside the player's Starter House (clearly visible in the living room by the doorway!)
    this.spawnPickup(PLAYER_HOME_POS.x + 1.5, PLAYER_HOME_POS.z + 3.2, 'parachute');
  }

  private spawnPickup(
    x: number,
    z: number,
    type: 'health' | 'armor' | 'cash' | 'weapon' | 'parachute',
    weaponId?: WeaponId,
    amount?: number
  ): void {
    const y = this.getSurfaceY(x, z) + 1.15;
    let mesh: THREE.Object3D;
    if (type === 'cash') {
      mesh = createCashStackModel();
    } else if (type === 'parachute') {
      mesh = createParachutePackModel();
    } else if (type === 'weapon' && weaponId) {
      const wrap = new THREE.Group();
      const wm = createWeaponModel(weaponId);
      wm.scale.setScalar(1.85);
      wm.position.set(0, 0.1, -0.35);
      wrap.add(wm);
      const spec = WEAPON_LIST.find((w) => w.id === weaponId);
      const col = spec ? new THREE.Color(spec.color).getHex() : 0x34d399;
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.68, 0.88, 18),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -0.95;
      wrap.add(halo);
      mesh = wrap;
    } else {
      const color = type === 'health' ? 0x22c55e : 0x38bdf8;
      mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, roughness: 0.2 })
      );
    }
    mesh.position.set(x, y, z);
    this.scene.add(mesh);
    const pickup: PickupEntity = { mesh, x, y, z, type, weaponId, amount, collected: false };
    this.pickups.push(pickup);
    if (type === 'parachute') {
      this.homeParachutePickup = pickup;
    }
  }

  // === PUBLIC API FOR REACT UI ===

  public startNewGame(startMissionId?: number, asFreeRoam = false, keepAtHome = false): void {
    this.audio.unlock();
    this.audio.playUiTick();
    this.screen = 'playing';
    this.freeRoam = asFreeRoam;
    this.health = this.maxHealth;
    this.armor = 75;
    this.jailTimer = 0;
    this.jailDoorOpenFrac = 1;
    this.clearWanted();
    this.exitVehicleIfIn();
    // Always spawn right INSIDE the walkable Starter House living room facing out the front door!
    this.px = PLAYER_SPAWN_POS.x;
    this.pz = PLAYER_SPAWN_POS.z;
    this.py = this.getSurfaceY(this.px, this.pz);
    this.fallPeakY = this.py;
    this.pvy = 0;
    this.grounded = true;
    this.swimming = false;
    this.pYaw = 0;
    this.camYaw = 0;
    this.camPitch = 0.16;
    this.closeParachute(true);
    this.hasParachute = false;
    this.respawnHomeParachute();
    this.playerRig.group.position.set(this.px, this.py, this.pz);
    this.playerRig.group.rotation.x = 0;
    this.syncPlayerRigVisibility();

    if (!asFreeRoam) {
      const nextId =
        startMissionId ??
        STORY_MISSIONS.find((m) => !this.progress.completedMissions.includes(m.id))?.id ??
        1;
      // Stay inside the Player House when starting normally or restarting
      this.startMission(nextId, keepAtHome || startMissionId === undefined);
    } else {
      this.clearMissionObjects();
      this.activeMissionId = null;
      this.missionBeacon.visible = false;
      this.missionBeaconTarget = null;
      this.showToast('Free Roam — Press M anytime to start a Story Mission');
    }

    this.emitHud();
  }

  public resumeGame(): void {
    if (this.screen === 'paused') {
      this.audio.unlock();
      this.audio.playUiTick();
      this.screen = 'playing';
      this.emitHud();
    }
  }

  public restartGame(): void {
    this.audio.unlock();
    this.audio.playUiTick();
    this.clearAllInputs();
    this.startNewGame(this.activeMissionId ?? undefined, this.freeRoam, true);
    this.showToast('Restarted at Player House');
  }

  public restartMission(): void {
    this.audio.unlock();
    this.audio.playUiTick();
    this.clearAllInputs();
    this.progress.completedMissions = [];
    this.progress.bestTimeSec = null;
    this.storyElapsedSec = 0;
    this.freeRoam = false;
    this.clearMissionObjects();
    this.saveState();
    this.startNewGame(1, false);
    this.showToast('Restarted to Mission 1');
  }

  private clearAllInputs(): void {
    this.mouseDownLeft = false;
    this.mouseDownRight = false;
    this.keys.clear();
    this.touchMoveX = 0;
    this.touchMoveY = 0;
    this.touchFire = false;
    this.touchJump = false;
    this.touchSprint = false;
    this.touchGas = false;
    this.touchBrake = false;
    this.touchAltUp = false;
    this.touchAltDown = false;
    this.touchTurretLeft = false;
    this.touchTurretRight = false;
    this.touchRudderLeft = false;
    this.touchRudderRight = false;
    this.touchWheelBrake = false;
    this.touchLookActive = false;
    this.aiming = false;
    this.sniperScoped = false;
    this.syncPlayerRigVisibility();
  }

  public pauseGame(): void {
    if (this.screen === 'playing') {
      this.screen = 'paused';
      this.clearAllInputs();
      this.exitPointerLock();
      this.audio.updateContinuous(0.016, false, null, 0, 0, { isPlaying: false, isPaused: true });
      this.emitHud();
    }
  }

  public returnToTitle(): void {
    this.audio.playUiTick();
    this.exitPointerLock();
    this.screen = 'title';
    this.clearAllInputs();
    this.audio.updateContinuous(0.016, false, null, 0, 0);
    this.emitHud();
  }

  public quitGame(): void {
    this.audio.playUiTick();
    this.exitPointerLock();
    this.screen = 'quit';
    this.clearAllInputs();
    this.audio.updateContinuous(0.016, false, null, 0, 0);
    this.emitHud();
  }

  public respawnAfterFail(): void {
    this.audio.unlock();
    this.audio.playUiTick();
    this.exitVehicleIfIn();
    const wasBusted = this.screen === 'busted';
    const isMissionRetry = this.screen === 'mission_failed';
    if (!isMissionRetry) {
      // Hospital/Precinct fine
      const fine = Math.min(this.cash, wasBusted ? 400 : 250);
      this.cash = Math.max(0, this.cash - fine);
      this.saveState();
    }
    this.health = this.maxHealth;
    this.armor = 70;
    this.clearWanted();
    this.screen = 'playing';

    if (wasBusted) {
      // Arrested -> spawn inside the SPD Police Station Jail Cell locked for 3 minutes!
      this.jailTimer = JAIL_SENTENCE_SECONDS;
      this.jailDoorOpenFrac = 0;
      this.world.jailDoorCollider.maxY = 6.0;
      this.world.jailDoorGroup.position.x = POLICE_STATION_POS.x;
      this.px = POLICE_JAIL_SPAWN.x;
      this.pz = POLICE_JAIL_SPAWN.z;
      this.py = this.getSurfaceY(this.px, this.pz);
      this.fallPeakY = this.py;
      this.pvy = 0;
      this.grounded = true;
      this.swimming = false;
      this.pYaw = Math.PI; // face North out through steel jail bars toward street
      this.camYaw = Math.PI;
      this.camPitch = 0.08;
      this.closeParachute(true);
      this.playerRig.group.position.set(this.px, this.py, this.pz);
      this.playerRig.group.rotation.x = 0;
      this.syncPlayerRigVisibility();
      this.showToast('Arrested! Locked in SPD Jail for 3:00');
    } else if (isMissionRetry && this.activeMissionId !== null) {
      this.jailTimer = 0;
      this.startMission(this.activeMissionId);
    } else {
      // Restart / Wasted -> spawn inside the Player House
      this.jailTimer = 0;
      this.px = PLAYER_SPAWN_POS.x;
      this.pz = PLAYER_SPAWN_POS.z;
      this.py = this.getSurfaceY(this.px, this.pz);
      this.fallPeakY = this.py;
      this.pvy = 0;
      this.grounded = true;
      this.swimming = false;
      this.pYaw = 0;
      this.camYaw = 0;
      this.closeParachute(true);
      this.respawnHomeParachute();
      this.playerRig.group.position.set(this.px, this.py, this.pz);
      this.playerRig.group.rotation.x = 0;
      this.syncPlayerRigVisibility();
      if (this.activeMissionId !== null) {
        this.startMission(this.activeMissionId, true);
      }
      this.showToast('Respawned at Player House');
    }
    this.emitHud();
  }

  public continueAfterMissionPass(): void {
    this.audio.playUiTick();
    this.screen = 'playing';
    const next = STORY_MISSIONS.find((m) => !this.progress.completedMissions.includes(m.id));
    if (next) {
      this.startMission(next.id);
    } else {
      this.screen = 'story_complete';
    }
    this.emitHud();
  }

  public updateGraphics(next: GraphicsSettings): void {
    this.graphics = { ...next };
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && next.shadows;
    this.world.sunLight.castShadow = !this.isSoftwareGl && next.shadows;
    this.camera.far = next.drawDistance + 950;
    this.camera.updateProjectionMatrix();
    this.renderer.toneMappingExposure = SKY_PRESETS[next.timeOfDay].exposure;
    this.world.applyTimeOfDay(next.timeOfDay, next.fogAtmosphere);
    this.resizeRenderer();
    this.progress.graphics = { ...this.graphics };
    writeSavedProgress(this.progress);
    this.emitHud();
  }

  public updateOptions(next: OptionsSettings): void {
    this.options = { ...next };
    this.audio.setVolumes(next.masterVolume, next.sfxVolume, next.musicVolume);
    this.progress.options = { ...this.options };
    writeSavedProgress(this.progress);
    this.emitHud();
  }

  public resetSaveData(): void {
    this.progress.completedMissions = [];
    this.progress.cash = 3500;
    this.progress.ownedWeapons = [...STARTER_WEAPONS];
    this.progress.bestTimeSec = null;
    this.cash = 3500;
    this.ownedWeapons = new Set<WeaponId>(STARTER_WEAPONS);
    this.weaponIdx = 2; // Glock 19
    this.storyElapsedSec = 0;
    this.activeMissionId = null;
    this.clearMissionObjects();
    writeSavedProgress(this.progress);
    this.showToast('Story progress reset');
    this.emitHud();
  }

  public selectWeapon(slot: number): void {
    const idx = Math.max(0, Math.min(WEAPON_LIST.length - 1, slot - 1));
    const target = WEAPON_LIST[idx];
    if (!this.ownedWeapons.has(target.id)) {
      this.showToast(`${target.name} — Find it or visit Emerald Armory`);
      return;
    }
    this.weaponIdx = idx;
    this.playerRig.setHeldWeapon(target.id);
    this.reloadTimer = 0;
    if (target.id !== 'sniper' && this.sniperScoped) {
      this.sniperScoped = false;
      this.syncPlayerRigVisibility();
    }
    this.audio.playUiTick();
    this.emitHud();
  }

  public setAiming(active: boolean): void {
    if (this.currentVehicle || this.screen !== 'playing') {
      this.aiming = false;
      return;
    }
    this.aiming = active;
    if (!active && this.sniperScoped && WEAPON_LIST[this.weaponIdx].id !== 'sniper') {
      this.sniperScoped = false;
      this.syncPlayerRigVisibility();
    }
    this.emitHud();
  }

  public toggleAim(): void {
    const inTank = this.currentVehicle?.kind === 'tank';
    if ((this.currentVehicle && !inTank) || this.screen !== 'playing') return;
    if (this.sniperScoped) {
      this.sniperScoped = false;
      this.aiming = false;
      this.syncPlayerRigVisibility();
    } else {
      this.aiming = !this.aiming;
    }
    this.audio.playUiTick();
    this.emitHud();
  }

  public toggleSniperScope(): void {
    if (this.currentVehicle || this.screen !== 'playing' || this.shopOpen) return;
    if (WEAPON_LIST[this.weaponIdx].id !== 'sniper') {
      return;
    }
    this.sniperScoped = !this.sniperScoped;
    this.aiming = this.sniperScoped;
    this.syncPlayerRigVisibility();
    this.audio.playUiTick();
    this.emitHud();
  }

  private syncPlayerRigVisibility(): void {
    if (!this.playerRig) return;
    this.playerRig.group.visible = !this.currentVehicle && !this.firstPerson && !this.sniperScoped;
  }

  private respawnHomeParachute(): void {
    if (this.homeParachutePickup && !this.hasParachute) {
      this.homeParachutePickup.collected = false;
      this.homeParachutePickup.mesh.visible = true;
    }
  }

  public toggleFirstPerson(): void {
    if (this.screen !== 'playing') return;
    this.firstPerson = !this.firstPerson;
    this.syncPlayerRigVisibility();
    this.audio.playUiTick();
    this.showToast(this.firstPerson ? 'First-Person View' : 'Third-Person View', 1.8);
    this.emitHud();
  }

  private canDeployParachute(): boolean {
    if (this.currentVehicle || this.grounded || !this.hasParachute || this.parachuteOpen) return false;
    const groundY = this.getSurfaceY(this.px, this.pz);
    return this.py - groundY > 4.5 && this.pvy < 2.5;
  }

  public deployParachute(): boolean {
    if (!this.canDeployParachute()) return false;
    this.parachuteOpen = true;
    this.hasParachute = false;
    this.parachuteOpenScale = 0.14;
    this.parachuteSway = 0;
    this.pvy = Math.max(this.pvy, -5.0);
    this.fallPeakY = this.py;
    this.parachuteMesh.visible = true;
    this.parachuteMesh.scale.setScalar(this.parachuteOpenScale);
    this.parachuteMesh.position.set(this.px, this.py + 1.85, this.pz);
    this.parachuteMesh.rotation.set(0, this.pYaw, 0);
    this.respawnHomeParachute();
    this.audio.playPickup();
    this.showToast('Parachute open! WASD Steer · S Flare · F Cut');
    this.emitHud();
    return true;
  }

  private closeParachute(silent = false): void {
    if (!this.parachuteOpen) return;
    this.parachuteOpen = false;
    this.parachuteMesh.visible = false;
    this.fallPeakY = this.py;
    if (!silent) this.emitHud();
  }

  public cycleWeapon(dir: 1 | -1): void {
    for (let step = 1; step <= WEAPON_LIST.length; step++) {
      const idx = (this.weaponIdx + dir * step + WEAPON_LIST.length * 4) % WEAPON_LIST.length;
      if (this.ownedWeapons.has(WEAPON_LIST[idx].id)) {
        this.selectWeapon(idx + 1);
        return;
      }
    }
  }

  public closeWeaponShop(): void {
    this.shopOpen = false;
    this.activeShopName = null;
    this.audio.playUiTick();
    this.emitHud();
  }

  public buyWeaponFromShop(weaponId: WeaponId): void {
    const w = WEAPON_LIST.find((x) => x.id === weaponId);
    if (!w) return;
    this.audio.unlock();
    if (!this.ownedWeapons.has(w.id)) {
      if (this.cash < w.price) {
        this.showToast(`Need $${w.price.toLocaleString()} for ${w.name}`);
        return;
      }
      this.cash -= w.price;
      this.ownedWeapons.add(w.id);
      if (w.magSize > 0) {
        this.magAmmo[w.id] = w.magSize;
        this.reserveAmmo[w.id] = Math.max(this.reserveAmmo[w.id], w.ammoBundle * 2);
      }
      this.weaponIdx = w.slot - 1;
      this.playerRig.setHeldWeapon(w.id);
      this.audio.playPickup();
      this.showToast(`Purchased ${w.name}!`);
      this.saveState();
      this.emitHud();
    } else if (w.ammoPrice > 0) {
      if (this.cash < w.ammoPrice) {
        this.showToast(`Need $${w.ammoPrice.toLocaleString()} for ${w.name} ammo`);
        return;
      }
      this.cash -= w.ammoPrice;
      this.reserveAmmo[w.id] += w.ammoBundle;
      if (w.magSize > 0 && this.magAmmo[w.id] === 0) {
        this.magAmmo[w.id] = Math.min(w.magSize, this.reserveAmmo[w.id]);
        this.reserveAmmo[w.id] = Math.max(0, this.reserveAmmo[w.id] - this.magAmmo[w.id]);
      }
      this.audio.playPickup();
      this.showToast(`+${w.ammoBundle} ${w.name} Ammo`);
      this.saveState();
      this.emitHud();
    } else {
      this.weaponIdx = w.slot - 1;
      this.playerRig.setHeldWeapon(w.id);
      this.audio.playUiTick();
      this.emitHud();
    }
  }

  public buyShopItem(item: 'armor' | 'health'): void {
    this.audio.unlock();
    if (item === 'armor') {
      if (this.cash < SHOP_ARMOR_PRICE) {
        this.showToast(`Need $${SHOP_ARMOR_PRICE} for Body Armor`);
        return;
      }
      this.cash -= SHOP_ARMOR_PRICE;
      this.armor = this.maxArmor;
      this.audio.playPickup();
      this.showToast('Full Body Armor equipped!');
    } else {
      if (this.cash < SHOP_HEALTH_PRICE) {
        this.showToast(`Need $${SHOP_HEALTH_PRICE} for Medkit`);
        return;
      }
      this.cash -= SHOP_HEALTH_PRICE;
      this.health = this.maxHealth;
      this.audio.playPickup();
      this.showToast('Health restored!');
    }
    this.saveState();
    this.emitHud();
  }

  public reloadCurrentWeapon(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();
    this.startReload();
  }

  public setTouchMove(x: number, y: number): void {
    this.touchMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMoveY = THREE.MathUtils.clamp(y, -1, 1);
    this.touchActiveMode = true;
  }

  public addTouchLook(dx: number, dy: number): void {
    if (this.screen !== 'playing') return;
    this.touchActiveMode = true;
    const zoomScale = this.sniperScoped ? 0.28 : this.aiming ? 0.58 : 1.0;
    const sens = 0.0052 * this.options.mouseSensitivity * zoomScale;
    const inv = this.options.invertY ? -1 : 1;
    this.camYaw -= dx * sens;
    const minPitch = this.firstPerson ? -1.25 : -0.55;
    const maxPitch = this.firstPerson ? 1.15 : 1.05;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * sens * inv, minPitch, maxPitch);
  }

  public setTouchLookActive(active: boolean): void {
    this.touchLookActive = active;
  }

  public setTouchAction(
    action: 'fire' | 'jump' | 'sprint' | 'gas' | 'brake' | 'altUp' | 'altDown' | 'turretLeft' | 'turretRight' | 'rudderLeft' | 'rudderRight' | 'wheelBrake',
    active: boolean
  ): void {
    this.touchActiveMode = true;
    if (active) this.audio.unlock();
    if (action === 'fire') this.touchFire = active;
    else if (action === 'jump') {
      if (active && this.canDeployParachute()) {
        this.deployParachute();
        return;
      }
      this.touchJump = active;
    }
    else if (action === 'sprint') this.touchSprint = active;
    else if (action === 'gas') this.touchGas = active;
    else if (action === 'brake') this.touchBrake = active;
    else if (action === 'altUp') this.touchAltUp = active;
    else if (action === 'altDown') this.touchAltDown = active;
    else if (action === 'turretLeft') this.touchTurretLeft = active;
    else if (action === 'turretRight') this.touchTurretRight = active;
    else if (action === 'rudderLeft') this.touchRudderLeft = active;
    else if (action === 'rudderRight') this.touchRudderRight = active;
    else if (action === 'wheelBrake') this.touchWheelBrake = active;
  }

  public toggleLandingGear(): void {
    const v = this.currentVehicle;
    if (!v || !isFixedWingKind(v.kind)) return;
    const minGround = this.getSurfaceY(v.x, v.z);
    if (v.y <= minGround + 1.4 && (v.gearDown ?? true)) {
      this.showToast('Cannot retract landing gear on the ground!');
      return;
    }
    const next = !(v.gearDown ?? true);
    v.gearDown = next;
    if (v.rig.landingGear) {
      for (const lg of v.rig.landingGear) lg.visible = next;
    }
    this.audio.playPickup();
    this.showToast(next ? 'Landing Gear: DOWN' : 'Landing Gear: UP');
    this.emitHud();
  }

  public cycleFlaps(): void {
    const v = this.currentVehicle;
    if (!v || !isFixedWingKind(v.kind)) return;
    const cur = v.flaps ?? 0;
    const next = ((cur + 1) % 3) as 0 | 1 | 2;
    v.flaps = next;
    this.audio.playPickup();
    const label = next === 0 ? 'UP (Cruise)' : next === 1 ? 'TAKEOFF (Lift Boost)' : 'LANDING (Approach Drag)';
    this.showToast(`Flaps: ${label}`);
    this.emitHud();
  }

  /** Dedicated Takeoff / Landing assist for C-130 (pilot retains full Rudder & steering control!) */
  public triggerFlightMode(mode: 'takeoff' | 'landing'): void {
    const v = this.currentVehicle;
    if (!v || !isFixedWingKind(v.kind) || v.engineFlooded || v.engineFailed) return;
    if (v.flightAutoMode === mode) {
      v.flightAutoMode = null;
      this.showToast(`${mode === 'takeoff' ? 'Takeoff' : 'Landing'} assist cancelled`);
      this.emitHud();
      return;
    }
    const minGround = this.isOceanPoint(v.x, v.z) ? this.getAircraftFloatY(v.kind) : this.getSurfaceY(v.x, v.z);
    const airborne = v.y > minGround + 1.2;
    if (mode === 'takeoff') {
      v.flightAutoMode = 'takeoff';
      v.flaps = 1; // Takeoff flaps
      if (!airborne) {
        v.gearDown = true;
        if (v.rig.landingGear) for (const lg of v.rig.landingGear) lg.visible = true;
      }
      this.audio.playPickup();
      this.showToast('C-130 TAKEOFF: Spooling engines — use Rudder [Q/E] to align!');
    } else {
      v.flightAutoMode = 'landing';
      v.gearDown = true;
      if (v.rig.landingGear) for (const lg of v.rig.landingGear) lg.visible = true;
      v.flaps = 2; // Landing flaps
      this.audio.playPickup();
      this.showToast(
        airborne
          ? 'C-130 LANDING: Gear DOWN, Flaps LDG — descending smoothly!'
          : 'C-130 BRAKING: Gear DOWN, Flaps LDG — stopping on runway!'
      );
    }
    this.emitHud();
  }

  private findNearestShop(maxDist: number): (typeof WEAPON_SHOPS)[number] | null {
    for (const s of WEAPON_SHOPS) {
      if (Math.hypot(this.px - s.x, this.pz - (s.z + 3.8)) < maxDist) return s;
    }
    return null;
  }

  private findNearestRestaurant(maxDist: number): (typeof RESTAURANTS)[number] | null {
    for (const r of RESTAURANTS) {
      if (Math.hypot(this.px - r.x, this.pz - (r.z + 5.2)) < maxDist) return r;
    }
    return null;
  }

  public setWaypoint(x: number, z: number): void {
    const wx = THREE.MathUtils.clamp(x, -WORLD_HALF + 20, WORLD_HALF - 20);
    const wz = THREE.MathUtils.clamp(z, -WORLD_HALF + 20, WORLD_HALF - 20);
    this.waypoint = { x: wx, z: wz };
    const wy = this.getSurfaceY(wx, wz);
    this.waypointBeacon.position.set(wx, wy, wz);
    this.waypointBeacon.visible = true;
    this.audio.playUiTick();
    this.showToast(`Waypoint set — ${Math.round(Math.hypot(wx - this.px, wz - this.pz))}m away`);
    this.emitHud();
  }

  public clearWaypoint(): void {
    this.waypoint = null;
    this.waypointBeacon.visible = false;
    this.audio.playUiTick();
    this.emitHud();
  }

  public getMapData(): {
    buildings: { x: number; z: number; w: number; d: number; color: string }[];
    roadLines: number[];
    playerX: number;
    playerZ: number;
    playerYaw: number;
    missionX: number | null;
    missionZ: number | null;
    missionLabel: string | null;
    waypointX: number | null;
    waypointZ: number | null;
    waterEdgeX: number;
    cruiseX: number;
    cruiseZ: number;
    cruiseYaw: number;
  } {
    return {
      buildings: this.world.minimapBuildings,
      roadLines: ROAD_LINES,
      playerX: this.px,
      playerZ: this.pz,
      playerYaw: this.pYaw,
      missionX: this.missionBeaconTarget?.x ?? null,
      missionZ: this.missionBeaconTarget?.z ?? null,
      missionLabel: this.missionTargetLabel,
      waypointX: this.waypoint?.x ?? null,
      waypointZ: this.waypoint?.z ?? null,
      waterEdgeX: WATER_EDGE_X,
      cruiseX: this.cruiseX,
      cruiseZ: this.cruiseZ,
      cruiseYaw: this.cruiseYaw,
    };
  }

  public triggerInteract(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();
    if (this.shopOpen) {
      this.closeWeaponShop();
      return;
    }
    if (this.currentVehicle) {
      this.exitVehicleIfIn();
      return;
    }
    if (this.parachuteOpen) {
      this.closeParachute();
      this.showToast('Parachute cut away!');
      return;
    }
    if (this.raceGarageOpen) {
      this.closeRaceGarage();
      return;
    }
    const nearShop = this.findNearestShop(6.8);
    if (nearShop) {
      this.shopOpen = true;
      this.activeShopName = nearShop.name;
      this.mouseDownLeft = false;
      this.touchFire = false;
      this.exitPointerLock();
      this.audio.playUiTick();
      this.emitHud();
      return;
    }
    if (this.isNearRaceGarage()) {
      this.openRaceGarage();
      return;
    }
    const nearRest = this.findNearestRestaurant(7.2);
    if (nearRest) {
      if (this.health >= this.maxHealth) {
        this.showToast(`${nearRest.name}: Already at full health!`);
      } else if (this.cash < RESTAURANT_MEAL_PRICE) {
        this.showToast(`Need $${RESTAURANT_MEAL_PRICE} to eat at ${nearRest.name}`);
      } else {
        this.cash -= RESTAURANT_MEAL_PRICE;
        this.health = this.maxHealth;
        this.saveState();
        this.audio.playPickup();
        this.showToast(`Ate at ${nearRest.name} (-$${RESTAURANT_MEAL_PRICE}) · Full Health!`);
      }
      this.emitHud();
      return;
    }
    const near = this.findNearestVehicle(6.8);
    if (near) {
      this.enterVehicle(near);
    }
  }

  public requestPointerLock(): void {
    if (this.screen !== 'playing') return;
    try {
      const maybePromise = this.renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (maybePromise && typeof maybePromise.catch === 'function') {
        maybePromise.catch(() => {});
      }
    } catch {
      // Fallback drag look remains active
    }
  }

  public toggleFreeRoamMission(missionId: number | null): void {
    this.audio.unlock();
    this.audio.playUiTick();
    if (missionId === null) {
      this.freeRoam = true;
      this.activeMissionId = null;
      this.clearMissionObjects();
      this.missionBeacon.visible = false;
      this.missionBeaconTarget = null;
      this.showToast('Switched to Free Roam');
    } else {
      this.freeRoam = false;
      this.startMission(missionId);
    }
    this.screen = 'playing';
    this.emitHud();
  }

  private saveState(): void {
    this.progress.cash = this.cash;
    this.progress.ownedWeapons = Array.from(this.ownedWeapons);
    this.progress.graphics = { ...this.graphics };
    this.progress.options = { ...this.options };
    writeSavedProgress(this.progress);
  }

  private exitPointerLock(): void {
    try {
      if (document.pointerLockElement) document.exitPointerLock?.();
    } catch {
      // ignore
    }
    this.pointerLocked = false;
  }

  private showSubtitle(speaker: string, line: string, duration = 5.5): void {
    if (!this.options.showSubtitles) return;
    this.subtitle = { speaker, line };
    this.subtitleTimer = duration;
  }

  private showToast(msg: string, duration = 3.2): void {
    this.toast = msg;
    this.toastTimer = duration;
  }

  // === STORY MISSIONS ===

  private clearMissionObjects(): void {
    // Remove mission-owned NPCs
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      if (this.npcs[i].missionOwned) {
        this.scene.remove(this.npcs[i].rig.group);
        this.npcs.splice(i, 1);
      }
    }
    // Remove aerial checkpoint rings
    for (const r of this.missionRings) {
      this.scene.remove(r);
    }
    this.missionRings = [];
    this.missionRingPos = [];
    this.missionBeaconTarget = null;
    this.missionBeacon.visible = false;
  }

  public startMission(id: number, skipTeleport = false): void {
    const def = STORY_MISSIONS.find((m) => m.id === id);
    if (!def) return;
    this.clearMissionObjects();
    this.activeMissionId = id;
    this.missionStage = 0;
    this.missionTimer = 0;
    this.freeRoam = false;

    const line = def.dialogue[0];
    if (line) this.showSubtitle(line.speaker, line.line, 6.0);
    this.showToast(`${def.title} started`);

    if (id === 1) {
      // Rainy Arrival: Drive from your Starter House past Space Needle to Pier 66 waterfront drop
      this.px = PLAYER_SPAWN_POS.x;
      this.pz = PLAYER_SPAWN_POS.z;
      this.py = this.getSurfaceY(this.px, this.pz);
      this.pYaw = 0;
      this.camYaw = 0;
      this.exitVehicleIfIn();
      this.setMissionBeacon(196, -54, 'Pier 66 Courier Drop');
    } else if (id === 2) {
      // Pike Market Shakedown: 4 Syndicate guards in Downtown plaza
      this.exitVehicleIfIn();
      if (!skipTeleport) {
        this.px = -10;
        this.pz = -10;
        this.py = this.getSurfaceY(this.px, this.pz);
      }
      this.spawnNpc('syndicate', 16, 4, true);
      this.spawnNpc('syndicate', 22, -16, true);
      this.spawnNpc('syndicate', -2, 22, true);
      this.spawnNpc('syndicate', 34, 14, true);
      this.setMissionBeacon(20, 4, 'Syndicate Crew');
      this.ownedWeapons.add('uzi');
      this.reserveAmmo.uzi = Math.max(this.reserveAmmo.uzi, 192);
    } else if (id === 3) {
      // Emerald Chopper: board helipad chopper & take out 3 guards on Port pier & Cargo Ship
      this.exitVehicleIfIn();
      if (!skipTeleport) {
        this.px = 192;
        this.pz = -62;
        this.py = this.getSurfaceY(this.px, this.pz);
        this.pYaw = Math.PI / 2;
        this.camYaw = Math.PI / 2;
      }
      this.spawnNpc('syndicate', 214, -4, true, 1.24);
      this.spawnNpc('syndicate', 214, 44, true, 1.24);
      this.spawnNpc('syndicate', 268, 18, true, 13.0);
      this.setMissionBeacon(this.world.helipadPos.x, this.world.helipadPos.z, 'KSEA Chopper');
    } else if (id === 4) {
      // Runway Clearance: board Twin-Prop on Sea-Tac Runway 09L & fly through 5 skyline rings around Space Needle
      this.exitVehicleIfIn();
      if (!skipTeleport) {
        this.px = this.world.runwayPos.x - 10;
        this.pz = this.world.runwayPos.z;
        this.py = this.getSurfaceY(this.px, this.pz);
        this.pYaw = Math.PI / 2;
        this.camYaw = Math.PI / 2;
      }
      const plane = this.vehicles.find((v) => v.kind === 'airplane');
      if (plane) {
        plane.x = this.world.runwayPos.x;
        plane.y = this.world.runwayPos.y;
        plane.z = this.world.runwayPos.z;
        plane.yaw = Math.PI;
        plane.pitch = 0;
        plane.roll = 0;
        plane.speed = 0;
        plane.hp = plane.maxHp;
        plane.destroyed = false;
        plane.rig.group.visible = true;
      }
      const ringCoords = [
        new THREE.Vector3(310, 42, 60),
        new THREE.Vector3(160, 62, -60),
        new THREE.Vector3(-30, 138, -50), // right past the Space Needle saucer!
        new THREE.Vector3(-90, 82, 95),
        new THREE.Vector3(120, 62, 185),
      ];
      this.missionRingPos = ringCoords;
      ringCoords.forEach((pos, idx) => {
        const mesh = new THREE.Mesh(
          new THREE.TorusGeometry(13, 1.1, 10, 28),
          new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xfacc15 : 0x38bdf8 })
        );
        mesh.position.copy(pos);
        mesh.rotation.y = idx === 2 ? Math.PI / 4 : 0;
        this.scene.add(mesh);
        this.missionRings.push(mesh);
      });
      this.setMissionBeacon(this.world.runwayPos.x, this.world.runwayPos.z, 'Cascade Twin-Prop');
    } else if (id === 5) {
      // The Needle Drop: Seattle Center showdown + 3-star SWAT chase
      this.exitVehicleIfIn();
      if (!skipTeleport) {
        this.px = -60;
        this.pz = -60;
        this.py = this.getSurfaceY(this.px, this.pz);
      }
      this.ownedWeapons.add('ak47');
      this.ownedWeapons.add('m4');
      this.ownedWeapons.add('shotgun');
      this.reserveAmmo.ak47 = Math.max(this.reserveAmmo.ak47, 150);
      this.reserveAmmo.m4 = Math.max(this.reserveAmmo.m4, 150);
      this.reserveAmmo.shotgun = Math.max(this.reserveAmmo.shotgun, 40);
      const spots: [number, number][] = [
        [-42, -74], [-18, -74], [-48, -96], [-12, -96], [-40, -108], [-22, -108],
      ];
      spots.forEach(([sx, sz]) => this.spawnNpc('syndicate', sx, sz, true));
      this.setMissionBeacon(-30, -90, 'Seattle Center Targets');
    } else if (id === 6) {
      // Rainier Finale: Eliminate Vance + 4 crew at SoDo Stadium Blvd, survive 4-star SWAT lockdown, soar to Rainier beacon!
      this.exitVehicleIfIn();
      if (!skipTeleport) {
        this.px = 0;
        this.pz = 112;
        this.py = this.getSurfaceY(this.px, this.pz);
      }
      this.ownedWeapons.add('rpg');
      this.reserveAmmo.rpg = Math.max(this.reserveAmmo.rpg, 8);
      this.spawnNpc('boss', 30, 120, true);
      this.spawnNpc('syndicate', 16, 118, true);
      this.spawnNpc('syndicate', 44, 118, true);
      this.spawnNpc('syndicate', 22, 108, true);
      this.spawnNpc('syndicate', 38, 108, true);
      this.setMissionBeacon(30, 120, 'Marlo Vance');
    } else {
      // Playable Missions 7..50 across expanded Seattle neighborhoods & Sea-Tac Military Pad
      const tx = def.startLocation.x;
      const tz = def.startLocation.z;
      const isRaid = /clear|eliminate|take down|defend|neutralize/i.test(def.objectiveSummary);
      if (isRaid) {
        const offsets: [number, number][] = [
          [-9, -6], [9, -6], [-7, 9], [7, 9],
        ];
        const surfY = this.getSurfaceY(tx, tz);
        for (const [ox, oz] of offsets) {
          this.spawnNpc('syndicate', tx + ox, tz + oz, true, surfY);
        }
        this.missionStage = 1;
        this.setMissionBeacon(tx, tz, `${def.district} Crew`, surfY);
      } else {
        this.missionStage = 0;
        this.setMissionBeacon(tx, tz, def.startLocation.label);
      }
    }
    this.playerRig.group.position.set(this.px, this.py, this.pz);
  }

  private setMissionBeacon(x: number, z: number, label: string, yOverride?: number): void {
    const y = yOverride ?? this.getSurfaceY(x, z);
    this.missionBeaconTarget = new THREE.Vector3(x, y, z);
    this.missionTargetLabel = label;
    this.missionBeacon.position.set(x, y, z);
    this.missionBeacon.visible = true;
  }

  private completeActiveMission(): void {
    if (this.activeMissionId === null) return;
    const def = STORY_MISSIONS.find((m) => m.id === this.activeMissionId);
    if (!def) return;

    this.clearMissionObjects();
    this.cash += def.reward;
    if (!this.progress.completedMissions.includes(def.id)) {
      this.progress.completedMissions.push(def.id);
    }
    if (def.id === STORY_MISSIONS.length) {
      if (this.progress.bestTimeSec === null || this.storyElapsedSec < this.progress.bestTimeSec) {
        this.progress.bestTimeSec = Math.round(this.storyElapsedSec);
      }
    }
    this.lastReward = def.reward;
    this.lastMissionTitle = def.title;
    this.clearWanted();
    this.saveState();
    this.audio.updateContinuous(0.016, false, null, 0, 0, { isPlaying: false, isPaused: true });
    this.audio.playMissionPassed();
    this.screen = def.id === STORY_MISSIONS.length ? 'story_complete' : 'mission_passed';
    this.exitPointerLock();
    this.emitHud();
  }

  private updateMissionLogic(dt: number): void {
    if (this.activeMissionId === null || this.freeRoam) return;
    this.missionTimer += dt;
    this.storyElapsedSec += dt;

    const aliveTargets = this.npcs.filter((n) => n.missionOwned && !n.dead && !n.fainted);
    const id = this.activeMissionId;

    if (id === 1 && this.missionBeaconTarget) {
      if (this.missionTimer > 5.5 && this.missionTimer < 5.7) {
        const line = STORY_MISSIONS[0].dialogue[1];
        if (line) this.showSubtitle(line.speaker, line.line, 5);
      }
      const dist = Math.hypot(this.px - this.missionBeaconTarget.x, this.pz - this.missionBeaconTarget.z);
      if (dist < 10) this.completeActiveMission();
    } else if (id === 2) {
      if (aliveTargets.length === 0) {
        this.completeActiveMission();
      } else {
        this.setMissionBeacon(aliveTargets[0].x, aliveTargets[0].z, 'Syndicate Guard');
      }
    } else if (id === 3) {
      if (this.missionStage === 0) {
        if (this.currentVehicle && isHeliKind(this.currentVehicle.kind)) {
          this.missionStage = 1;
          const line = STORY_MISSIONS[2].dialogue[1];
          if (line) this.showSubtitle(line.speaker, line.line, 5.5);
          this.showToast('Eliminate the 3 Port & Ship targets');
        }
      } else {
        if (aliveTargets.length === 0) {
          this.completeActiveMission();
        } else {
          this.setMissionBeacon(aliveTargets[0].x, aliveTargets[0].z, 'Port Lookout', aliveTargets[0].y);
        }
      }
    } else if (id === 4) {
      if (this.missionStage === 0) {
        if (this.currentVehicle && isFixedWingKind(this.currentVehicle.kind)) {
          this.missionStage = 1;
          const line = STORY_MISSIONS[3].dialogue[1];
          if (line) this.showSubtitle(line.speaker, line.line, 5.5);
          this.showToast('Fly through all 5 Skyline Rings!');
          if (this.missionRingPos[0]) {
            this.setMissionBeacon(this.missionRingPos[0].x, this.missionRingPos[0].z, 'Ring 1 / 5', this.missionRingPos[0].y);
          }
        }
      } else if (this.missionStage >= 1 && this.missionStage <= 5) {
        const idx = this.missionStage - 1;
        const target = this.missionRingPos[idx];
        if (target) {
          this.missionRings[idx].rotation.z += dt * 1.4;
          const d = Math.hypot(this.px - target.x, this.py - target.y, this.pz - target.z);
          if (d < 22) {
            this.audio.playPickup();
            this.missionRings[idx].visible = false;
            this.missionStage++;
            if (this.missionStage > 5) {
              this.completeActiveMission();
            } else {
              const nextPos = this.missionRingPos[this.missionStage - 1];
              (this.missionRings[this.missionStage - 1].material as THREE.MeshBasicMaterial).color.setHex(0xfacc15);
              this.setMissionBeacon(nextPos.x, nextPos.z, `Ring ${this.missionStage} / 5`, nextPos.y);
              this.showToast(`Checkpoint ${this.missionStage - 1}/5 cleared!`);
            }
          }
        }
      }
    } else if (id === 5) {
      if (this.missionStage === 0) {
        if (aliveTargets.length === 0) {
          this.missionStage = 1;
          this.forceWantedStars(3); // Triggers 3-star chase!
          this.showSubtitle('SPD Dispatch', 'All units respond to Seattle Center! Suspect armed near Space Needle.', 5.5);
          this.showToast('Enter the Queen Anne Safehouse (or lose stars) for Mission Complete!', 4.2);
          this.setMissionBeacon(QUEEN_ANNE_HOUSE_POS.x, QUEEN_ANNE_HOUSE_POS.z, 'Queen Anne Safehouse');
        } else {
          this.setMissionBeacon(aliveTargets[0].x, aliveTargets[0].z, 'Security Guard');
        }
      } else {
        const inQueenAnneHouse =
          this.px > QUEEN_ANNE_HOUSE_POS.x - 6.2 &&
          this.px < QUEEN_ANNE_HOUSE_POS.x + 6.2 &&
          this.pz > QUEEN_ANNE_HOUSE_POS.z - 4.7 &&
          this.pz < QUEEN_ANNE_HOUSE_POS.z + 4.7;
        if (inQueenAnneHouse || this.wantedStars === 0) {
          this.clearWanted();
          this.completeActiveMission();
        }
      }
    } else if (id === 6) {
      if (this.missionStage === 0) {
        if (aliveTargets.length === 0) {
          this.missionStage = 1;
          this.forceWantedStars(4);
          this.showSubtitle('Devon Hale', 'Vance is down! Grab a chopper or plane and climb toward Mount Rainier!', 6);
          this.showToast('Reach the Rainier Sky Beacon in Elliott Bay / South Sky!');
          this.setMissionBeacon(180, 290, 'Rainier Escape Beacon', 72);
        } else {
          this.setMissionBeacon(aliveTargets[0].x, aliveTargets[0].z, aliveTargets[0].role === 'boss' ? 'Marlo Vance' : 'Syndicate Escort');
        }
      } else if (this.missionBeaconTarget) {
        const d = Math.hypot(this.px - this.missionBeaconTarget.x, this.py - this.missionBeaconTarget.y, this.pz - this.missionBeaconTarget.z);
        if (d < 34 || (this.currentVehicle && isFixedWingKind(this.currentVehicle.kind) && this.pz > 240 && this.py > 45)) {
          this.completeActiveMission();
        }
      }
    } else if (id >= 7) {
      if (this.missionStage === 1) {
        if (aliveTargets.length === 0) {
          this.completeActiveMission();
        } else {
          this.setMissionBeacon(aliveTargets[0].x, aliveTargets[0].z, 'Syndicate Target', aliveTargets[0].y);
        }
      } else if (this.missionBeaconTarget) {
        const d = Math.hypot(this.px - this.missionBeaconTarget.x, this.pz - this.missionBeaconTarget.z);
        if (d < 16) {
          this.completeActiveMission();
        }
      }
    }
  }

  // === WANTED STARS & POLICE / SWAT / BLACKHAWK / TANKS ===

  private getWantedStatusText(): string | null {
    if (this.wantedStars === 0) {
      if (this.wantedCrimes === 0 && this.wantedShots === 0 && this.wantedPunches === 0 && this.wantedCarHits === 0) {
        return null;
      }
      if (this.wantedCarHits > 0 && this.wantedShots === 0) {
        return `Crimes ${this.wantedCrimes} · Car Hits ${this.wantedCarHits}/5`;
      }
      return `Crimes ${this.wantedCrimes} · Shots ${this.wantedShots}/4${this.wantedCarHits > 0 ? ` · Car ${this.wantedCarHits}/5` : ''}`;
    }
    if (this.wantedStars === 1) {
      return `★ Crimes ${this.wantedCrimes} · Shots ${this.wantedShots}/7${this.wantedCarHits > 0 ? ` · Car ${this.wantedCarHits}/8` : ''}`;
    }
    if (this.wantedStars === 2) {
      return `★★ Crimes ${this.wantedCrimes} · Shots ${this.wantedShots}/9 · Attacks ${this.wantedPunches}/5${this.wantedCarHits > 0 ? ` · Car ${this.wantedCarHits}/12` : ''}`;
    }
    if (this.wantedStars === 3) {
      return `★★★ Crimes ${this.wantedCrimes} · Escape police${this.wantedCarHits > 0 ? ` or Car ${this.wantedCarHits}/18` : ''} for ★★★★`;
    }
    if (this.wantedStars === 4) {
      return `★★★★ Crimes ${this.wantedCrimes} · Escape again${this.wantedCarHits > 0 ? ` or Car ${this.wantedCarHits}/29` : ''} for ★★★★★`;
    }
    return `★★★★★ MAX · Crimes ${this.wantedCrimes}`;
  }

  private forceWantedStars(stars: number): void {
    this.missionMinStars = Math.max(this.missionMinStars, Math.min(5, stars));
    this.recalcWantedStars();
  }

  private recordCrime(kind: 'kill' | 'steal_car' | 'shot' | 'punch' | 'car_hit' | 'crime', amount = 1): void {
    if (kind === 'kill') {
      this.wantedKills++;
      this.wantedCrimes += amount;
      this.crimesCommitted += amount;
    } else if (kind === 'steal_car') {
      this.wantedCarsStolen++;
      this.wantedCrimes += amount;
      this.crimesCommitted += amount;
    } else if (kind === 'shot') {
      this.wantedShots += amount;
      this.wantedCrimes += amount;
      this.crimesCommitted += amount;
    } else if (kind === 'punch') {
      this.wantedPunches += amount;
      this.wantedCrimes += amount;
      this.crimesCommitted += amount;
    } else if (kind === 'car_hit') {
      this.wantedCarHits += amount;
      this.wantedCrimes += amount;
      this.crimesCommitted += amount;
    } else {
      this.wantedCrimes += amount;
      this.crimesCommitted += amount;
    }
    this.lastCrimeTime = this.worldTime;
    const prev = this.wantedStars;
    this.recalcWantedStars();
    if (this.wantedStars > 0) {
      this.timeSinceSeen = 0;
    }
    if (this.wantedStars === prev) {
      const txt = this.getWantedStatusText();
      if (txt) this.showToast(txt, 2.2);
    }
  }

  private recalcWantedStars(): void {
    const prevStars = this.wantedStars;
    let ns = this.missionMinStars;
    if (this.wantedShots >= 4 || this.wantedCarHits >= 5) ns = Math.max(ns, 1);
    if (this.wantedShots >= 7 || this.wantedCarHits >= 8) ns = Math.max(ns, 2);
    if ((this.wantedShots >= 9 && this.wantedPunches >= 5) || this.wantedCarHits >= 12) ns = Math.max(ns, 3);
    if (this.wantedEscapes >= 1 || this.wantedCarHits >= 18) ns = Math.max(ns, 4);
    if (this.wantedEscapes >= 2 || this.wantedCarHits >= 29) ns = Math.max(ns, 5);

    this.wantedStars = ns;
    this.wantedHeat = Math.min(500, ns * 100);

    if (this.wantedStars > prevStars) {
      this.audio.playWantedUp();
      const label =
        this.wantedStars === 5
          ? '★★★★★ 5 Stars! 6 SWAT, 6 Police, 4 Helicopters & 3 Tanks!'
          : this.wantedStars === 4
            ? '★★★★ 4 Stars! 4 Police Cars & 1 Police Helicopter!'
            : this.wantedStars === 3
              ? '★★★ 3 Stars! Police Units Escalating!'
              : this.wantedStars === 2
                ? '★★ 2 Stars! 3 Police Cars Responding!'
                : '★ 1 Star! 2 Police Cars Responding!';
      this.showToast(label, 4.2);
      this.ensurePoliceResponse();
    } else if (this.wantedStars > 0) {
      this.ensurePoliceResponse();
    }
  }

  private clearWanted(): void {
    this.wantedHeat = 0;
    this.wantedStars = 0;
    this.wantedKills = 0;
    this.wantedCarsStolen = 0;
    this.wantedCrimes = 0;
    this.wantedShots = 0;
    this.wantedPunches = 0;
    this.wantedCarHits = 0;
    this.wantedEscapes = 0;
    this.missionMinStars = 0;
    this.timeSinceSeen = 0;
    this.bustProgress = 0;
    // Deactivate spawned police / SWAT / Blackhawk / Tank chase units
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      if (!v.pinned && !v.isTraffic && v.isPolice && v !== this.currentVehicle) {
        this.scene.remove(v.rig.group);
        this.vehicles.splice(i, 1);
      }
    }
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const n = this.npcs[i];
      if ((n.role === 'swat' || n.role === 'police') && !n.missionOwned) {
        this.scene.remove(n.rig.group);
        this.npcs.splice(i, 1);
      }
    }
  }

  private findClearChaseSpawn(radiusMin: number, radiusMax: number, pad = 3.2): { x: number; z: number } {
    for (let attempt = 0; attempt < 24; attempt++) {
      const ang = (attempt / 24) * Math.PI * 2 + Math.random() * 0.35;
      const dist = radiusMin + Math.random() * (radiusMax - radiusMin);
      const sx = THREE.MathUtils.clamp(this.px + Math.cos(ang) * dist, -1675, 425);
      const sz = THREE.MathUtils.clamp(this.pz + Math.sin(ang) * dist, -590, 390);
      const blocked = this.world.colliders.some(
        (c) => sx > c.minX - pad && sx < c.maxX + pad && sz > c.minZ - pad && sz < c.maxZ + pad
      );
      if (blocked) continue;
      const crowded = this.vehicles.some(
        (v) => v.isPolice && !v.destroyed && !v.isTraffic && Math.hypot(v.x - sx, v.z - sz) < 9
      );
      if (!crowded) return { x: sx, z: sz };
    }
    return {
      x: THREE.MathUtils.clamp(this.px + (Math.random() - 0.5) * 90, -1660, 415),
      z: THREE.MathUtils.clamp(this.pz + (Math.random() < 0.5 ? -44 : 44), -590, 390),
    };
  }

  private ensurePoliceResponse(): void {
    if (this.wantedStars === 0) return;

    // Exact escalation counts:
    // 1 Star  (3 crimes): 2 police cars
    // 2 Stars (6 crimes): 3 police cars
    // 4 Stars (9 crimes): 4 police cars + 1 police helicopter
    // 5 Stars (19 crimes or Limo theft): 6 police cars + 6 SWAT vehicles + 4 police helicopters + 3 tanks
    const activeCruisers = this.vehicles.filter(
      (v) =>
        v.isPolice &&
        !v.destroyed &&
        !v.pinned &&
        !v.isTraffic &&
        (v.kind === 'police' || v.kind === 'crown_police' || v.kind === 'explorer_police')
    ).length;
    const desiredCruisers =
      this.wantedStars >= 5 ? 6 : this.wantedStars >= 4 ? 4 : this.wantedStars >= 2 ? 3 : 2;
    for (let i = activeCruisers; i < desiredCruisers; i++) {
      const { x: sx, z: sz } = this.findClearChaseSpawn(36, this.wantedStars >= 5 ? 82 : 64, 3.0);
      const yaw = Math.atan2(this.px - sx, this.pz - sz);
      const pKind: VehicleKind = i % 2 === 0 ? 'crown_police' : 'explorer_police';
      const cruiser = this.spawnVehicle(pKind, sx, sz, yaw, 0x10161e, { isPolice: true });
      cruiser.speed = 9;
      cruiser.avoidDir = i % 2 === 0 ? 1 : -1;
    }

    // 4 Stars: 1 Police Helicopter · 5 Stars: 4 Police Helicopters
    if (this.wantedStars >= 4) {
      const activeHelis = this.vehicles.filter(
        (v) =>
          v.isPolice &&
          (v.kind === 'helicopter' || v.kind === 'bell505_police') &&
          !v.destroyed &&
          !v.pinned &&
          v !== this.currentVehicle
      ).length;
      const desiredHelis = this.wantedStars >= 5 ? 4 : 1;
      for (let i = activeHelis; i < desiredHelis; i++) {
        const ang = (i / Math.max(1, desiredHelis)) * Math.PI * 2;
        const rad = 58 + i * 7;
        const hc = this.spawnVehicle(
          'bell505_police',
          this.px + Math.cos(ang) * rad,
          this.pz + Math.sin(ang) * rad,
          0,
          0x0f172a,
          { isPolice: true, yOverride: 44 + (i % 4) * 4 }
        );
        if (hc.rig.spotlight) hc.rig.spotlight.visible = true;
      }
    }

    // 5 Stars ONLY: 6 SWAT Vehicles + 3 Armored M1A2 Tanks
    if (this.wantedStars >= 5) {
      const activeSwatVeh = this.vehicles.filter(
        (v) =>
          v.isPolice &&
          (v.kind === 'swat' || v.kind === 'swat_van') &&
          !v.destroyed &&
          !v.pinned &&
          !v.isTraffic
      ).length;
      const desiredSwatVeh = 6;
      for (let i = activeSwatVeh; i < desiredSwatVeh; i++) {
        const { x: sx, z: sz } = this.findClearChaseSpawn(40, 86, 3.6);
        const yaw = Math.atan2(this.px - sx, this.pz - sz);
        const sKind: VehicleKind = i % 2 === 0 ? 'swat' : 'swat_van';
        const sv = this.spawnVehicle(sKind, sx, sz, yaw, 0x15191f, { isPolice: true });
        sv.speed = 8;
        sv.avoidDir = i % 2 === 0 ? -1 : 1;
      }

      const activeTanks = this.vehicles.filter(
        (v) => v.isPolice && v.kind === 'tank' && !v.destroyed && !v.pinned
      ).length;
      const desiredTanks = 3;
      for (let i = activeTanks; i < desiredTanks; i++) {
        const { x: sx, z: sz } = this.findClearChaseSpawn(42, 88, 4.2);
        const yaw = Math.atan2(this.px - sx, this.pz - sz);
        const tk = this.spawnVehicle('tank', sx, sz, yaw, 0x3b4636, { isPolice: true });
        tk.speed = 4;
        tk.avoidDir = i % 2 === 0 ? 1 : -1;
      }
    }

    // Scrambled Interceptor Fighter Jets (max 2) when flying C-130, Blackhawk, F-22, F-18, or F-16 at 4+ stars!
    const cv = this.currentVehicle;
    const playerGroundY = cv ? this.getSurfaceY(cv.x, cv.z) : 0;
    const flyingMilitary =
      cv &&
      isShootDownTargetAircraft(cv.kind) &&
      !cv.engineFailed &&
      !cv.destroyed &&
      cv.y > playerGroundY + 4.5;
    if (flyingMilitary && this.wantedStars >= 4) {
      const activeJets = this.vehicles.filter(
        (v) => v.isInterceptorJet && !v.destroyed && v !== cv
      ).length;
      const desiredJets = 2;
      if (activeJets < desiredJets) {
        for (let i = activeJets; i < desiredJets; i++) {
          const ang = cv.yaw + (i === 0 ? 0.85 : -0.85);
          const spawnDist = 215 + i * 32;
          const jx = THREE.MathUtils.clamp(cv.x + Math.sin(ang) * spawnDist, -1800, 980);
          const jz = THREE.MathUtils.clamp(cv.z + Math.cos(ang) * spawnDist, -890, 890);
          const jy = Math.max(58, cv.y + 12 + i * 6);
          const jKind: VehicleKind = i === 0 ? 'jet' : 'f18';
          const interceptor = this.spawnVehicle(jKind, jx, jz, Math.atan2(cv.x - jx, cv.z - jz), i === 0 ? 0x334155 : 0x94a3b8, {
            isPolice: true,
            yOverride: jy,
          });
          interceptor.isInterceptorJet = true;
          interceptor.speed = 104;
          interceptor.fireCooldown = 1.6 + i * 0.7;
          interceptor.avoidDir = i === 0 ? 1 : -1;
        }
        this.showToast('INTERCEPTOR JETS SCRAMBLED! Incoming hostiles on radar!', 3.8);
      }
    }
  }

  // === MAIN GAME LOOP ===

  private tick(): void {
    if (this.disposed || this.contextLost) return;
    const now = performance.now();
    const fpsLimit = this.graphics.fpsLimit ?? 0;
    if (!this.isSoftwareGl && fpsLimit > 0 && this.lastRenderTs > 0) {
      const minFrameMs = 1000 / fpsLimit;
      if (now - this.lastRenderTs < minFrameMs - 1.5) {
        this.scheduleNextTick();
        return;
      }
    }
    this.lastRenderTs = now;
    const rawDt = (now - this.lastTs) / 1000;
    this.lastTs = now;
    const dt = Math.min(0.05, Math.max(0.004, Number.isFinite(rawDt) ? rawDt : 0.016));
    this.worldTime += dt;

    // Lightweight FPS tracker (updated every 0.5s with zero allocation overhead)
    this.fpsFrames++;
    this.fpsAccum += Number.isFinite(rawDt) && rawDt > 0 ? Math.min(rawDt, 0.5) : dt;
    if (this.fpsAccum >= 0.5) {
      this.currentFps = Math.max(1, Math.min(240, Math.round(this.fpsFrames / this.fpsAccum)));
      this.fpsFrames = 0;
      this.fpsAccum = 0;
    }

    try {
      // Guard against NaN/Infinity coordinates ever poisoning the camera or sun shadow frustum
      if (!Number.isFinite(this.px) || !Number.isFinite(this.py) || !Number.isFinite(this.pz)) {
        this.px = PLAYER_HOME_POS.x;
        this.pz = PLAYER_HOME_POS.z + 18;
        this.py = this.getSurfaceY(this.px, this.pz);
        this.pvy = 0;
      }

      // World ambiance always runs (Title Screen + Playing!)
      this.updateWorldAmbiance(dt);

      if (this.screen === 'title' || this.screen === 'quit') {
        this.updateTraffic(dt);
        this.updateTitleCamera(dt);
      } else if (this.screen === 'playing') {
        this.updatePlaying(dt);
      }

      // Hide far-away vehicles & NPCs beyond visible range (big FPS win across the 2.2km Seattle + D.C. world)
      if (this.screen === 'playing') {
        const flying = Boolean(this.currentVehicle && VEHICLE_SPECS[this.currentVehicle.kind].isAircraft);
        const vehDist = flying ? 900 : Math.min(460, Math.max(300, this.graphics.drawDistance));
        const vehDistSq = vehDist * vehDist;
        const npcDistSq = (flying ? 260 : 165) ** 2;
        const cx = this.camera.position.x;
        const cz = this.camera.position.z;
        const maxTrafficSlot = Math.max(3, Math.round(Math.min(1, Math.max(0.3, this.graphics.trafficDensity)) * 10));
        for (const v of this.vehicles) {
          if (v.destroyed) {
            v.rig.group.visible = false;
            continue;
          }
          if (v === this.currentVehicle) {
            v.rig.group.visible = true;
            continue;
          }
          if (v.isTraffic && !v.isPolice && !v.isRailtownTraffic && (v.id % 10) >= maxTrafficSlot) {
            v.rig.group.visible = false;
            continue;
          }
          const dSq = (v.x - cx) * (v.x - cx) + (v.z - cz) * (v.z - cz);
          const keep = dSq <= vehDistSq || (v.isPolice && this.wantedStars > 0 && dSq < 600 * 600);
          if (keep && !v.rig.group.visible) {
            v.rig.group.position.set(v.x, v.isTraffic ? this.getSurfaceY(v.x, v.z) : v.y, v.z);
            v.rig.group.rotation.set(v.pitch, v.yaw, v.roll);
          }
          v.rig.group.visible = keep;
        }
        for (const n of this.npcs) {
          if (n.dead) {
            n.rig.group.visible = false;
            continue;
          }
          if (n.role === 'civilian' && (n.id % 10) >= maxTrafficSlot) {
            n.rig.group.visible = false;
            continue;
          }
          const dSq = (n.x - cx) * (n.x - cx) + (n.z - cz) * (n.z - cz);
          const keep = dSq <= npcDistSq;
          if (keep && !n.rig.group.visible) {
            n.rig.group.position.set(n.x, n.y, n.z);
          }
          n.rig.group.visible = keep;
        }
      } else {
        for (const v of this.vehicles) {
          if (v.destroyed) {
            v.rig.group.visible = false;
            continue;
          }
          const dSq = (v.x + 80) * (v.x + 80) + (v.z + 80) * (v.z + 80);
          v.rig.group.visible = dSq <= 480 * 480;
        }
        for (const n of this.npcs) {
          n.rig.group.visible = !n.dead && (n.x + 80) * (n.x + 80) + (n.z + 80) * (n.z + 80) <= 220 * 220;
        }
      }

      // Render frame safely (catch transient GL errors without killing the loop)
      if (
        Number.isFinite(this.camera.position.x) &&
        Number.isFinite(this.camera.position.y) &&
        Number.isFinite(this.camera.position.z) &&
        Number.isFinite(this.camera.fov) &&
        this.camera.fov > 0 &&
        Number.isFinite(this.camera.aspect) &&
        this.camera.aspect > 0
      ) {
        this.renderer.render(this.scene, this.camera);
      }

      // Draw crisp minimap radar during play (throttled to ~20 Hz for smooth CPU budget)
      this.minimapAccum += dt;
      if (this.screen === 'playing' && this.options.showMinimap && this.minimapCanvas && this.minimapAccum >= 0.05) {
        this.minimapAccum = 0;
        this.renderMinimap();
      }

      // Throttled HUD state emission (~14 Hz)
      this.hudEmitAccum += dt;
      if (this.hudEmitAccum >= 0.07) {
        this.hudEmitAccum = 0;
        this.emitHud();
      }
      this.consecutiveTickErrors = 0;
    } catch (err) {
      this.consecutiveTickErrors++;
      console.error('Frame tick recovered from error:', err);
      if (this.consecutiveTickErrors > 30) {
        this.contextLost = true;
        this.onContextLost?.(true);
        return;
      }
    }

    this.scheduleNextTick();
  }

  private updateWorldAmbiance(dt: number): void {
    // Animate Elliott Bay water ripples + normal/bump shimmer & drifting Seattle sky clouds
    this.textures.water.offset.x = (this.textures.water.offset.x + dt * 0.015) % 1;
    this.textures.water.offset.y = (this.textures.water.offset.y + dt * 0.01) % 1;
    this.textures.waterBump.offset.x = (this.textures.waterBump.offset.x - dt * 0.021) % 1;
    this.textures.waterBump.offset.y = (this.textures.waterBump.offset.y + dt * 0.014) % 1;
    this.world.skyMat.uniforms.time.value = this.worldTime;

    // Texel-snapped camera-following sun shadow frustum so crisp shadows stay sharp everywhere without shimmering!
    if (!this.isSoftwareGl && this.graphics.shadows) {
      const anchorX = this.screen === 'playing' ? Math.round(this.px / 4) * 4 : -40;
      const anchorZ = this.screen === 'playing' ? Math.round(this.pz / 4) * 4 : -60;
      this.world.sunLight.target.position.set(anchorX, 0, anchorZ);
      this.world.sunLight.position.set(anchorX - 180, 240, anchorZ - 125);
      this.world.sunLight.target.updateMatrixWorld();
    }

    // Space Needle aviation strobe
    const mat = this.world.spaceNeedleBeacon.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = Math.sin(this.worldTime * 3.5) > 0.2 ? 3.2 : 0.4;

    // Sea-Tac & Washington, D.C. Airport ATC radar spin, beacon strobe & runway edge lights pulse
    this.world.atcRadar.rotation.y += dt * 1.45;
    (this.world.atcBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity =
      Math.sin(this.worldTime * 4.5) > 0 ? 3.4 : 0.3;
    this.world.dcAtcRadar.rotation.y += dt * 1.3;
    (this.world.dcAtcBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity =
      Math.sin(this.worldTime * 4.5 + 1.2) > 0 ? 3.4 : 0.3;
    this.world.runwayLights.emissiveIntensity =
      (this.graphics.timeOfDay === 'night' ? 2.4 : 1.1) + Math.sin(this.worldTime * 3.2) * 0.55;

    // Animate live flying helicopter fleet circling across Seattle during Title & Playing
    for (const hc of this.ambientChoppers) {
      hc.angle += dt * hc.speed;
      const hx = hc.centerX + Math.cos(hc.angle) * hc.radiusX;
      const hz = hc.centerZ + Math.sin(hc.angle) * hc.radiusZ;
      const hy = hc.alt + Math.sin(this.worldTime * hc.bobFreq + hc.centerX * 0.01) * hc.bobAmp;
      const vx = -Math.sin(hc.angle) * hc.radiusX * hc.speed;
      const vz = Math.cos(hc.angle) * hc.radiusZ * hc.speed;
      hc.rig.group.position.set(hx, hy, hz);
      hc.rig.group.rotation.y = Math.atan2(vx, vz);
      hc.rig.group.rotation.z = hc.bank;
      hc.rig.group.rotation.x = 0.06;
      if (hc.rig.mainRotor) hc.rig.mainRotor.rotation.y += dt * 26;
      if (hc.rig.tailRotor) hc.rig.tailRotor.rotation.x += dt * 36;
      if (hc.isPolice) {
        const flash = Math.sin(this.worldTime * 11) > 0;
        if (hc.rig.sirenRed) {
          (hc.rig.sirenRed.material as THREE.MeshStandardMaterial).emissiveIntensity = flash ? 3.8 : 0.25;
        }
        if (hc.rig.sirenBlue) {
          (hc.rig.sirenBlue.material as THREE.MeshStandardMaterial).emissiveIntensity = !flash ? 3.8 : 0.25;
        }
      }
    }

    // Move Costa Concordia cruise ship along its wide scenic Pacific Ocean voyage & pulse beach surf foam
    this.cruiseAngle = (this.cruiseAngle + dt * 0.048) % (Math.PI * 2);
    const cruisePose = sampleCruiseLoop(this.cruiseAngle);
    this.cruiseX = cruisePose.x;
    this.cruiseZ = cruisePose.z;
    this.cruiseYaw = cruisePose.yaw;
    this.world.cruiseShip.position.set(
      cruisePose.x,
      -1.5 + Math.sin(this.worldTime * 0.9) * 0.22,
      cruisePose.z
    );
    this.world.cruiseShip.rotation.set(
      Math.sin(this.worldTime * 0.7) * 0.012,
      cruisePose.yaw,
      Math.sin(this.worldTime * 0.55) * 0.018
    );
    this.world.beachFoamMesh.position.x = BEACH_BOUNDS.maxX + 4 + Math.sin(this.worldTime * 1.4) * 3.8;

    // Move Cargo Freight Train along the empty-land northern railway & check lethal collisions
    this.updateFreightTrain(dt);
    // Update active railroad crossing gates & flashing warning lamps for Railtown traffic
    this.updateRailCrossings(dt);
    // Update Police Station jail sentence countdown, sliding barred door, and roof beacons
    this.updateJail(dt);

    // Rotate pickups
    for (const p of this.pickups) {
      if (!p.collected) {
        p.mesh.rotation.y += dt * 1.9;
        p.mesh.position.y = p.y + Math.sin(this.worldTime * 2.5 + p.x) * 0.22;
      }
    }

    // Update thrown grenades (parabolic toss, bounce, blink fuse, detonation)
    for (let i = this.grenades.length - 1; i >= 0; i--) {
      const gr = this.grenades[i];
      gr.fuse -= dt;
      gr.vy -= 21 * dt;
      const nx = gr.x + gr.vx * dt;
      const nz = gr.z + gr.vz * dt;
      const col = this.resolveCollisions(nx, nz, gr.y, 0.28);
      if (col.hit) {
        gr.vx *= -0.45;
        gr.vz *= -0.45;
      }
      gr.x = col.x;
      gr.z = col.z;
      gr.y += gr.vy * dt;
      const gy = this.getSurfaceY(gr.x, gr.z) + 0.14;
      if (gr.y <= gy) {
        gr.y = gy;
        if (Math.abs(gr.vy) > 1.8) {
          gr.vy *= -0.42;
          gr.vx *= 0.68;
          gr.vz *= 0.68;
        } else {
          gr.vy = 0;
          gr.vx *= 0.85;
          gr.vz *= 0.85;
        }
      }
      gr.mesh.position.set(gr.x, gr.y, gr.z);
      gr.mesh.rotation.x += dt * 6.5;
      gr.mesh.rotation.z += dt * 4.5;
      gr.blinkMat.color.setHex(Math.sin(this.worldTime * (gr.fuse < 0.7 ? 28 : 12)) > 0 ? 0xff2222 : 0x331111);
      if (gr.fuse <= 0) {
        this.spawnExplosion(gr.x, gr.y + 0.25, gr.z, 16, 190);
        this.scene.remove(gr.mesh);
        this.grenades.splice(i, 1);
      }
    }

    // Pulse mission & custom waypoint beacons
    if (this.missionBeacon.visible) {
      this.missionBeacon.rotation.y += dt * 1.4;
    }
    if (this.waypointBeacon.visible) {
      this.waypointBeacon.rotation.y -= dt * 1.8;
    }

    // Cap active particle count so giant crashes & sustained firefights stay silky smooth
    while (this.particles.length > 120) {
      const oldest = this.particles.shift();
      if (oldest) {
        this.scene.remove(oldest.mesh);
      }
    }

    // Update FX particles & bullet tracers (uses cached materials — zero GPU churn!)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const fx = this.particles[i];
      fx.life -= dt;
      if (fx.life <= 0) {
        this.scene.remove(fx.mesh);
        this.particles.splice(i, 1);
      } else {
        fx.mesh.position.x += fx.vx * dt;
        fx.mesh.position.y += fx.vy * dt;
        fx.mesh.position.z += fx.vz * dt;
        fx.vy -= 9.5 * dt;
        const frac = Math.max(0, fx.life / fx.maxLife);
        const fadeScale = frac < 0.35 ? frac / 0.35 : 1;
        const s = Math.max(0.05, (1 + (1 - frac) * fx.scaleGrow) * fadeScale);
        fx.mesh.scale.setScalar(s);
      }
    }
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const t = this.tracers[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.scene.remove(t.mesh);
        this.tracers.splice(i, 1);
      }
    }
  }

  private updateTitleCamera(dt: number): void {
    // Iconic Seattle photo composition from Queen Anne Overlook looking SE across Space Needle, Skyline, Port Cranes, Bay & Mount Rainier!
    const sway = Math.sin(this.worldTime * 0.16) * 28;
    const alt = 58 + Math.sin(this.worldTime * 0.11) * 7;
    this.camera.position.set(-195 + sway * 0.45, alt, -215 + Math.cos(this.worldTime * 0.13) * 18);
    this.camera.lookAt(22, 26, 40);
    if (dt === 0) return;
  }

  private updatePlaying(dt: number): void {
    // Timers
    if (this.subtitleTimer > 0) {
      this.subtitleTimer -= dt;
      if (this.subtitleTimer <= 0) this.subtitle = null;
    }
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toast = null;
    }
    if (this.garageCooldown > 0) this.garageCooldown -= dt;
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.reloadTimer > 0) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.finishReload();
      }
    }
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 2.8);
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 1.9);

    // Arrow key camera fallback for laptop trackpads / iframes
    const lookSpeed = 1.9 * this.options.mouseSensitivity;
    if (this.keys.has('ArrowLeft')) this.camYaw += lookSpeed * dt;
    if (this.keys.has('ArrowRight')) this.camYaw -= lookSpeed * dt;
    if (this.keys.has('ArrowUp')) this.camPitch = THREE.MathUtils.clamp(this.camPitch + lookSpeed * 0.6 * dt, -0.35, 1.0);
    if (this.keys.has('ArrowDown')) this.camPitch = THREE.MathUtils.clamp(this.camPitch - lookSpeed * 0.6 * dt, -0.35, 1.0);

    // Player control (on foot vs vehicle vs helicopter/blackhawk vs airplane/jet)
    if (this.currentVehicle) {
      const v = this.currentVehicle;
      if (isHeliKind(v.kind)) {
        this.updatePlayerHelicopter(dt, v);
      } else if (isFixedWingKind(v.kind)) {
        this.updatePlayerAirplane(dt, v);
      } else {
        this.updatePlayerCar(dt, v);
      }
      this.px = v.x;
      this.py = v.y;
      this.pz = v.z;
      this.pYaw = v.yaw;

      // Bayside Garage (repair + clear wanted)
      if (!VEHICLE_SPECS[v.kind].isAircraft && this.garageCooldown <= 0) {
        const dg = Math.hypot(v.x - GARAGE_POS.x, v.z - GARAGE_POS.z);
        if (dg < 9.5 && (this.wantedStars > 0 || v.hp < v.maxHp)) {
          const cost = this.progress.completedMissions.includes(5) ? 250 : 500;
          if (this.cash >= cost || this.activeMissionId !== null) {
            if (this.activeMissionId === null) this.cash -= cost;
            v.hp = v.maxHp;
            this.clearWanted();
            this.garageCooldown = 6;
            this.audio.playPickup();
            this.showToast('Bayside Garage — Repaired & Wanted Stars Cleared!');
            this.saveState();
          } else {
            this.garageCooldown = 3;
            this.showToast(`Need $${cost} for Bayside Garage`);
          }
        }
      }
    } else {
      this.updatePlayerOnFoot(dt);
    }

    // Check pickups (Health, Armor, Cash Stacks, and Weapon Pickups!)
    for (const p of this.pickups) {
      if (p.collected) continue;
      if (p.type === 'parachute' && this.hasParachute) continue;
      if (Math.hypot(this.px - p.x, this.pz - p.z) < 3.4 && Math.abs(this.py - (p.y - 1.15)) < 4.0) {
        p.collected = true;
        p.mesh.visible = false;
        this.audio.playPickup();
        if (p.type === 'parachute') {
          this.hasParachute = true;
          this.showToast('Parachute equipped! Press SPACE while falling to open');
          this.emitHud();
        } else if (p.type === 'health') {
          this.health = Math.min(this.maxHealth, this.health + 45);
          this.showToast('+45 Health');
        } else if (p.type === 'armor') {
          this.armor = Math.min(this.maxArmor, this.armor + 50);
          this.showToast('+50 Armor');
        } else if (p.type === 'weapon' && p.weaponId) {
          const spec = WEAPON_LIST.find((w) => w.id === p.weaponId);
          if (spec) {
            const firstTime = !this.ownedWeapons.has(spec.id);
            this.ownedWeapons.add(spec.id);
            if (spec.magSize > 0) {
              this.magAmmo[spec.id] = spec.magSize;
              this.reserveAmmo[spec.id] += Math.max(spec.ammoBundle, spec.magSize * 2);
            }
            if (firstTime) {
              this.weaponIdx = spec.slot - 1;
              this.playerRig.setHeldWeapon(spec.id);
            }
            this.showToast(firstTime ? `Picked up ${spec.name}!` : `${spec.name} +${spec.ammoBundle} Ammo`);
            this.saveState();
          }
        } else {
          const amt = p.amount ?? 1000;
          this.cash += amt;
          this.showToast(`+$${amt.toLocaleString()} Cash`);
          this.saveState();
        }
      }
    }

    // Firing weapons (blocked while shopping!)
    if (!this.shopOpen && (this.mouseDownLeft || this.touchFire) && this.fireCooldown <= 0 && this.reloadTimer <= 0) {
      if (this.currentVehicle?.kind === 'tank') {
        this.fireTankCannon(this.currentVehicle);
      } else if (this.currentVehicle && VEHICLE_SPECS[this.currentVehicle.kind].isAircraft) {
        this.fireAircraftCannon(this.currentVehicle);
      } else if (!this.currentVehicle && !this.swimming) {
        this.fireCurrentWeapon();
      }
    }

    // Ambient traffic, police AI, abandoned falling aircraft, crash physics decay/smoke/fire, NPC AI
    this.updateTraffic(dt);
    this.updatePoliceAi(dt);
    this.updateAbandonedAircraft(dt);
    this.updateVehicleDamageAndPhysics(dt);
    this.updateStadiumRace(dt);
    this.updateNpcs(dt);
    this.updateWantedDecay(dt);
    this.updateMissionLogic(dt);

    // Smooth camera tracking
    this.updateFollowCamera(dt);

    // Continuous Web Audio (environment, people, vehicles, planes, helicopters, sirens, music)
    let closestPolice = 999;
    let closestTraffic = 999;
    let closestPlane = 999;
    let closestHeli = 999;
    for (const v of this.vehicles) {
      if (v.destroyed || v === this.currentVehicle) continue;
      const d = Math.hypot(v.x - this.px, v.z - this.pz);
      if (this.wantedStars > 0 && v.isPolice) closestPolice = Math.min(closestPolice, d);
      if (Math.abs(v.speed) > 2.5 && !isHeliKind(v.kind) && !VEHICLE_SPECS[v.kind].isAircraft) {
        closestTraffic = Math.min(closestTraffic, d);
      }
      if (VEHICLE_SPECS[v.kind].isAircraft && !isHeliKind(v.kind)) {
        closestPlane = Math.min(closestPlane, d);
      } else if (isHeliKind(v.kind)) {
        closestHeli = Math.min(closestHeli, d);
      }
    }
    for (const hc of this.ambientChoppers) {
      const p = hc.rig.group.position;
      closestHeli = Math.min(closestHeli, Math.hypot(p.x - this.px, p.z - this.pz, (p.y - this.py) * 0.4));
    }
    let nearbyNpcCount = 0;
    for (const n of this.npcs) {
      if (n.dead) continue;
      const dSq = (n.x - this.px) * (n.x - this.px) + (n.z - this.pz) * (n.z - this.pz);
      if (dSq < 38 * 38) nearbyNpcCount++;
    }
    const sirenStr = this.wantedStars > 0 ? THREE.MathUtils.clamp(1 - closestPolice / 145, 0.08, 1) : 0;
    const trafficNearby = THREE.MathUtils.clamp(1 - closestTraffic / 46, 0, 1);
    const peopleNearby = THREE.MathUtils.clamp(nearbyNpcCount / 5, 0, 1);
    const heliNearby = THREE.MathUtils.clamp(1 - closestHeli / 140, 0, 1);
    const planeNearby = THREE.MathUtils.clamp(1 - closestPlane / 160, 0, 1);
    const speedNorm = this.currentVehicle
      ? THREE.MathUtils.clamp(Math.abs(this.currentVehicle.speed) / VEHICLE_SPECS[this.currentVehicle.kind].maxSpeed, 0, 1)
      : 0;
    const playerInFloodedPlane = Boolean(this.currentVehicle && this.currentVehicle.engineFlooded);
    this.audio.updateContinuous(
      dt,
      !!this.currentVehicle && !playerInFloodedPlane,
      playerInFloodedPlane ? null : (this.currentVehicle?.kind ?? null),
      playerInFloodedPlane ? 0 : speedNorm,
      sirenStr,
      {
        isPlaying: this.screen === 'playing',
        isPaused: this.screen === 'paused',
        trafficNearby,
        peopleNearby,
        heliNearby,
        planeNearby,
      }
    );
  }

  private updatePlayerOnFoot(dt: number): void {
    let moveX = 0;
    let moveZ = 0;
    const forwardX = Math.sin(this.camYaw);
    const forwardZ = Math.cos(this.camYaw);
    const rightX = -Math.cos(this.camYaw);
    const rightZ = Math.sin(this.camYaw);

    if (this.keys.has('KeyW')) {
      moveX += forwardX;
      moveZ += forwardZ;
    }
    if (this.keys.has('KeyS')) {
      moveX -= forwardX;
      moveZ -= forwardZ;
    }
    if (this.keys.has('KeyA')) {
      moveX -= rightX;
      moveZ -= rightZ;
    }
    if (this.keys.has('KeyD')) {
      moveX += rightX;
      moveZ += rightZ;
    }
    if (Math.abs(this.touchMoveX) > 0.08 || Math.abs(this.touchMoveY) > 0.08) {
      moveX += forwardX * this.touchMoveY + rightX * this.touchMoveX;
      moveZ += forwardZ * this.touchMoveY + rightZ * this.touchMoveX;
    }

    const moving = moveX * moveX + moveZ * moveZ > 0.01;
    const mag = Math.min(1, Math.hypot(moveX, moveZ));
    const sprint =
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.touchSprint ||
      Math.hypot(this.touchMoveX, this.touchMoveY) > 0.88;
    const speed = moving ? (sprint ? 12.6 : 7.8) * Math.max(0.45, mag) : 0;

    if (this.parachuteOpen) {
      // Smooth steerable parafoil gliding physics!
      this.swimming = false;
      this.parachuteSway += dt * 2.1;
      const steerKey = (this.keys.has('KeyA') ? 1 : 0) - (this.keys.has('KeyD') ? 1 : 0);
      const steer = THREE.MathUtils.clamp(steerKey - this.touchMoveX, -1, 1);
      const pitchKey = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
      const glideIn = THREE.MathUtils.clamp(pitchKey + this.touchMoveY, -1, 1);
      if (Math.abs(steer) > 0.05) {
        this.pYaw += steer * 1.45 * dt;
        this.camYaw = this.dampAngle(this.camYaw, this.pYaw, 3.2, dt);
      } else if (this.firstPerson) {
        this.pYaw = this.dampAngle(this.pYaw, this.camYaw, 3.5, dt);
      }
      const fwdSpd = glideIn > 0.1 ? 13.5 : glideIn < -0.1 ? 3.0 : 7.8;
      const nx = this.px + Math.sin(this.pYaw) * fwdSpd * dt;
      const nz = this.pz + Math.cos(this.pYaw) * fwdSpd * dt;
      const res = this.resolveCollisions(nx, nz, this.py, 0.72);
      this.px = res.x;
      this.pz = res.z;
      const targetSink = glideIn < -0.1 ? -3.2 : glideIn > 0.1 ? -6.4 : -4.8;
      this.pvy = THREE.MathUtils.damp(this.pvy, targetSink, 4.2, dt);
      this.py += this.pvy * dt;
      this.fallPeakY = this.py; // No fall damage while under canopy!
      const groundY = this.getSurfaceY(this.px, this.pz);
      if (this.py <= groundY) {
        const landedOcean = this.isOceanPoint(this.px, this.pz);
        this.py = landedOcean ? OCEAN_Y - 0.9 : groundY;
        this.pvy = 0;
        this.grounded = true;
        this.swimming = landedOcean;
        this.closeParachute(true);
        if (landedOcean) {
          this.spawnSmokePuff(this.px, OCEAN_Y + 0.25, this.pz, 0xe0f2fe);
          this.showToast('Splashed down! WASD Swim · Shift Fast · Space Climb');
        } else {
          this.showToast('Safe landing!');
        }
        this.emitHud();
      } else {
        this.parachuteOpenScale = THREE.MathUtils.damp(this.parachuteOpenScale, 1.0, 7.5, dt);
        this.parachuteMesh.visible = true;
        this.parachuteMesh.scale.setScalar(this.parachuteOpenScale);
        this.parachuteMesh.position.set(this.px, this.py + 1.85, this.pz);
        this.parachuteMesh.rotation.set(
          glideIn * 0.12 + Math.cos(this.parachuteSway * 0.7) * 0.03,
          this.pYaw,
          -steer * 0.24 + Math.sin(this.parachuteSway) * 0.045
        );
      }
    } else if (this.swimming) {
      // Smooth ocean swimming with wave bobbing, splashes, and easy climb onto piers/shore!
      const swimSpd = moving ? (sprint ? 8.8 : 5.4) * Math.max(0.45, mag) : 0;
      if (moving) {
        const len = Math.hypot(moveX, moveZ);
        moveX /= len;
        moveZ /= len;
        const nx = THREE.MathUtils.clamp(this.px + moveX * swimSpd * dt, -WORLD_HALF, 920);
        const nz = THREE.MathUtils.clamp(this.pz + moveZ * swimSpd * dt, -880, 880);
        const targetYaw = Math.atan2(moveX, moveZ);
        this.pYaw = this.dampAngle(this.pYaw, targetYaw, 9, dt);
        this.walkPhase += dt * (sprint ? 10.5 : 7.0);
        this.swimSplashTimer -= dt;
        if (this.swimSplashTimer <= 0) {
          this.swimSplashTimer = sprint ? 0.28 : 0.45;
          this.spawnSmokePuff(this.px, OCEAN_Y + 0.18, this.pz, 0xe0f2fe);
        }
        if (!this.isOceanPoint(nx, nz)) {
          const shoreY = this.getSurfaceY(nx, nz);
          if (shoreY <= 1.38) {
            this.px = nx;
            this.pz = nz;
            this.py = shoreY;
            this.pvy = 0;
            this.grounded = true;
            this.swimming = false;
            this.fallPeakY = shoreY;
            this.emitHud();
          }
        } else {
          this.px = nx;
          this.pz = nz;
        }
      }
      if (this.swimming) {
        this.py = OCEAN_Y - 0.9 + Math.sin(this.worldTime * 2.8) * 0.08;
        this.pvy = 0;
        this.grounded = true;
        this.fallPeakY = OCEAN_Y;
        if (this.keys.has('Space') || this.touchJump) {
          // Hop out onto adjacent seawall / pier / floating plane!
          this.pvy = 8.4;
          this.py = OCEAN_Y + 0.35;
          this.grounded = false;
          this.swimming = false;
          this.fallPeakY = this.py;
        }
      }
    } else {
      if (moving) {
        const len = Math.hypot(moveX, moveZ);
        moveX /= len;
        moveZ /= len;
        const nx = THREE.MathUtils.clamp(this.px + moveX * speed * dt, -WORLD_HALF, 920);
        const nz = THREE.MathUtils.clamp(this.pz + moveZ * speed * dt, -880, 880);
        const res = this.resolveCollisions(nx, nz, this.py, 0.65);
        this.px = res.x;
        this.pz = res.z;
        const targetYaw = Math.atan2(moveX, moveZ);
        this.pYaw = this.dampAngle(this.pYaw, targetYaw, 10, dt);
        this.walkPhase += dt * (sprint ? 13 : 9);
      }

      // Jump, gravity & realistic high-altitude fall damage (safe splashdown in ocean!)
      if ((this.keys.has('Space') || this.touchJump) && this.grounded) {
        this.pvy = 8.4;
        this.grounded = false;
        this.fallPeakY = this.py;
      }
      const inOcean = this.isOceanPoint(this.px, this.pz);
      const groundY = this.getSurfaceY(this.px, this.pz);
      if (!this.grounded && this.py > this.fallPeakY) {
        this.fallPeakY = this.py;
      }
      this.pvy -= 21 * dt;
      this.py += this.pvy * dt;
      if (this.py <= groundY + (inOcean ? 0.15 : 0)) {
        if (inOcean) {
          const wasFalling = !this.grounded;
          this.swimming = true;
          this.py = OCEAN_Y - 0.9;
          this.pvy = 0;
          this.grounded = true;
          this.fallPeakY = OCEAN_Y;
          if (wasFalling) {
            this.spawnSmokePuff(this.px, OCEAN_Y + 0.3, this.pz, 0xe0f2fe);
            this.audio.playCrash(0.22);
            this.showToast('Swimming in Elliott Bay · WASD Move · Shift Fast');
            this.emitHud();
          }
        } else {
          if (!this.grounded) {
            const fallDist = this.fallPeakY - groundY;
            if (fallDist >= 22) {
              this.py = groundY;
              this.pvy = 0;
              this.grounded = true;
              this.fallPeakY = groundY;
              this.audio.playCrash(0.95);
              this.spawnBloodBurst(this.px, this.py + 0.5, this.pz, 22);
              this.damagePlayer(9999);
              if (this.health <= 0) {
                this.lastFailReason = `Fell ${Math.round(fallDist)}m from the sky.`;
                this.emitHud();
              }
              return;
            } else if (fallDist >= 10) {
              const dmg = Math.round((fallDist - 8) * 7.5);
              this.audio.playCrash(0.5);
              this.damagePlayer(dmg);
            }
          }
          this.py = groundY;
          this.pvy = 0;
          this.grounded = true;
          this.fallPeakY = groundY;
        }
      }
    }

    // Animate character rig
    this.playerRig.group.position.set(this.px, this.py, this.pz);
    this.playerRig.group.rotation.order = 'YXZ';
    const curW = WEAPON_LIST[this.weaponIdx];
    this.playerRig.setHeldWeapon(curW.id);
    const holdingWeapon = curW.id !== 'unarmed';
    if (this.parachuteOpen) {
      this.playerRig.group.rotation.set(0, this.pYaw, 0);
      this.playerRig.leftArm.rotation.x = -2.45;
      this.playerRig.rightArm.rotation.x = -2.45;
      this.playerRig.leftLeg.rotation.x = 0.35;
      this.playerRig.rightLeg.rotation.x = 0.55;
      this.playerRig.gunMesh.visible = false;
    } else if (this.swimming) {
      const swimStroke = moving ? Math.sin(this.walkPhase) : Math.sin(this.worldTime * 3.0) * 0.25;
      this.playerRig.group.rotation.set(moving ? 0.85 : 0.18, this.pYaw, 0);
      this.playerRig.leftArm.rotation.x = moving ? -1.4 + swimStroke * 1.15 : -0.6 + swimStroke * 0.6;
      this.playerRig.rightArm.rotation.x = moving ? -1.4 - swimStroke * 1.15 : -0.6 - swimStroke * 0.6;
      this.playerRig.leftLeg.rotation.x = moving ? swimStroke * 0.75 : swimStroke * 0.35;
      this.playerRig.rightLeg.rotation.x = moving ? -swimStroke * 0.75 : -swimStroke * 0.35;
      this.playerRig.gunMesh.visible = false;
    } else {
      this.playerRig.group.rotation.set(0, this.pYaw, 0);
      const swing = moving ? Math.sin(this.walkPhase) * (sprint ? 0.65 : 0.45) : 0;
      this.playerRig.leftLeg.rotation.x = swing;
      this.playerRig.rightLeg.rotation.x = -swing;
      this.playerRig.leftArm.rotation.x = -swing * 0.7;
      this.playerRig.gunMesh.visible = holdingWeapon;
      if (this.swingAnim > 0) {
        this.swingAnim = Math.max(0, this.swingAnim - dt * 5.2);
        this.playerRig.rightArm.rotation.x = -2.05 + Math.sin(this.swingAnim * Math.PI) * 1.1;
      } else if (curW.id === 'bat') {
        this.playerRig.rightArm.rotation.x = -1.78 + swing * 0.25;
      } else if (curW.id === 'grenade') {
        this.playerRig.rightArm.rotation.x = -1.38;
      } else {
        this.playerRig.rightArm.rotation.x = holdingWeapon ? -1.52 : swing * 0.7;
      }
    }
  }

  private updatePlayerCar(dt: number, v: VehicleEntity): void {
    if (this.raceActive && this.raceCountdown > 0) {
      v.speed = 0;
      return;
    }
    const spec = VEHICLE_SPECS[v.kind];
    const keyThrottle = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
    const touchThrottle = (this.touchGas ? 1 : 0) - (this.touchBrake ? 1 : 0) + (Math.abs(this.touchMoveY) > 0.25 ? this.touchMoveY : 0);
    const throttle = THREE.MathUtils.clamp(keyThrottle + touchThrottle, -1, 1);
    const keySteer = (this.keys.has('KeyA') ? 1 : 0) - (this.keys.has('KeyD') ? 1 : 0);
    const steer = THREE.MathUtils.clamp(keySteer - this.touchMoveX, -1, 1);
    const handbrake = this.keys.has('Space') || (this.touchBrake && v.speed > 14);
    const isBraking = (throttle < -0.1 && v.speed > 2) || handbrake;

    if (throttle > 0.1) {
      v.speed = Math.min(spec.maxSpeed, v.speed + spec.accel * throttle * dt);
    } else if (throttle < -0.1) {
      v.speed = Math.max(-spec.maxSpeed * 0.42, v.speed + spec.accel * (v.speed > 0 ? 1.55 : 1.05) * throttle * dt);
    } else {
      v.speed = THREE.MathUtils.damp(v.speed, 0, handbrake ? 5.5 : 1.55, dt);
    }
    if (handbrake) {
      v.speed = THREE.MathUtils.damp(v.speed, 0, 4.2, dt);
    }

    const isTank = v.kind === 'tank';
    const isSupercar =
      v.kind === 'f1' ||
      v.kind === 'ford_gt' ||
      v.kind === 'ferrari_enzo' ||
      v.kind === 'lamborghini' ||
      v.kind === 'porsche_911' ||
      v.kind === 'mustang' ||
      v.kind === 'sports';
    const turnScale = isTank
      ? (v.speed >= -0.05 ? 1 : -1)
      : THREE.MathUtils.clamp(Math.abs(v.speed) / 8.5, 0, 1) * (v.speed >= 0 ? 1 : -1);
    const highSpeedDrifting = isSupercar && v.speed > 22 && (Math.abs(steer) > 0.2 || handbrake);
    const driftBonus = handbrake && !isTank ? 1.48 : highSpeedDrifting ? 1.24 : 1.0;
    v.yaw += steer * spec.turnRate * driftBonus * turnScale * dt;

    // Smooth rear-slip drift physics for supercars at high speed (slides tail out + throttled tire smoke!)
    const targetSlip = highSpeedDrifting ? steer * (handbrake ? 0.44 : 0.34) : 0;
    v.driftSlip = THREE.MathUtils.damp(v.driftSlip ?? 0, targetSlip, highSpeedDrifting ? 5.2 : 6.8, dt);
    if (highSpeedDrifting && Math.abs(v.driftSlip) > 0.12) {
      v.driftSmokeTimer = (v.driftSmokeTimer ?? 0) - dt;
      if (v.driftSmokeTimer <= 0) {
        v.driftSmokeTimer = 0.07;
        const backX = v.x - Math.sin(v.yaw) * (spec.length * 0.36);
        const backZ = v.z - Math.cos(v.yaw) * (spec.length * 0.36);
        const sideX = Math.cos(v.yaw) * (spec.width * 0.42);
        const sideZ = -Math.sin(v.yaw) * (spec.width * 0.42);
        this.spawnSmokePuff(backX + sideX, v.y + 0.18, backZ + sideZ, 0xe2e8f0);
        this.spawnSmokePuff(backX - sideX, v.y + 0.18, backZ - sideZ, 0xe2e8f0);
      }
    }

    // Independent M1A2 Tank turret / hull rotation (Z/C, Arrow keys, or HUD Turn ◀ / ▶ buttons)
    if (isTank) {
      const turLeft = this.keys.has('KeyZ') || this.keys.has('KeyQ') || this.touchTurretLeft ? 1 : 0;
      const turRight = this.keys.has('KeyC') || this.touchTurretRight ? 1 : 0;
      const turDir = turLeft - turRight;
      if (turDir !== 0) {
        this.turretYawOffset += turDir * 1.45 * dt;
      }
      if (v.rig.turret) {
        v.rig.turret.rotation.y = this.turretYawOffset;
      }
    }

    // Combine driving velocity (with supercar drift slip angle!) and residual crash knockback velocity (vx, vz) & spin (angVel)
    const moveYaw = v.yaw - (v.driftSlip ?? 0);
    const driveVx = Math.sin(moveYaw) * v.speed;
    const driveVz = Math.cos(moveYaw) * v.speed;
    const totalVx = driveVx + v.vx;
    const totalVz = driveVz + v.vz;
    v.yaw += v.angVel * dt;
    v.angVel = THREE.MathUtils.damp(v.angVel, 0, 4.2, dt);
    v.vx = THREE.MathUtils.damp(v.vx, 0, 3.8, dt);
    v.vz = THREE.MathUtils.damp(v.vz, 0, 3.8, dt);

    const nx = v.x + totalVx * dt;
    const nz = v.z + totalVz * dt;
    const colRadius = spec.width * 0.88;
    const res = this.resolveCollisions(nx, nz, v.y, colRadius);
    if (res.hit) {
      const impactSpd = Math.hypot(totalVx, totalVz);
      if (impactSpd > 8 && v.crashCooldown <= 0) {
        const intensity = THREE.MathUtils.clamp(impactSpd / 42, 0.2, 1.0);
        this.audio.playCrash(intensity);
        this.screenShake = Math.max(this.screenShake, 0.18 + intensity * 0.52);
        this.spawnCrashEffects(v.x + Math.sin(v.yaw) * (spec.length * 0.42), v.y + 0.9, v.z + Math.cos(v.yaw) * (spec.length * 0.42), Math.round(5 + intensity * 11));
        const selfDmg = (impactSpd - 6) * (v.kind === 'tank' ? 0.15 : 0.95);
        v.hp = Math.max(0, v.hp - selfDmg);
        v.crashDeform = Math.min(1, v.crashDeform + intensity * 0.28);
        if (impactSpd > 18 && v.kind !== 'tank') {
          this.damagePlayer(Math.round((impactSpd - 14) * 0.45));
        }
        v.crashCooldown = 0.24;
        if (v.hp <= 0) this.explodeVehicle(v, true);
      }
      // Realistic wall bounce & scrape energy loss
      v.speed *= -0.26;
      v.vx *= -0.3;
      v.vz *= -0.3;
      v.angVel += (Math.random() - 0.5) * Math.min(2.6, impactSpd * 0.08);
    }
    v.x = res.x;
    v.z = res.z;
    v.y = this.getSurfaceY(v.x, v.z);

    // Clamp from driving straight off seawall/beach shoreline into ocean
    const onBeachZ = v.z >= BEACH_BOUNDS.minZ + 2 && v.z <= BEACH_BOUNDS.maxZ - 2;
    const oceanClampX = onBeachZ ? BEACH_BOUNDS.maxX - 4 : WATER_EDGE_X + 1;
    if (v.x > oceanClampX && (onBeachZ || v.y < 0.2)) {
      v.x = oceanClampX;
      v.speed *= -0.25;
      v.y = this.getSurfaceY(v.x, v.z);
    }

    // Ramming pedestrians (skip invisible culled NPCs!)
    for (const n of this.npcs) {
      if (n.dead || n.fainted || !n.rig.group.visible) continue;
      if (Math.hypot(n.x - v.x, n.z - v.z) < (v.kind === 'tank' ? 3.6 : 2.6) && Math.abs(v.speed) > 6) {
        this.damageNpc(n, Math.abs(v.speed) * (v.kind === 'tank' ? 10 : 4.8), true, false, true);
      }
    }

    // Realistic mass-weighted car-to-car impulse crash physics! (skip invisible culled cars!)
    const mySpeedMag = Math.hypot(totalVx, totalVz);
    for (const other of this.vehicles) {
      if (other === v || other.destroyed || !other.rig.group.visible || VEHICLE_SPECS[other.kind].isAircraft) continue;
      const oSpec = VEHICLE_SPECS[other.kind];
      const minDist = Math.max(2.6, (spec.width + oSpec.width) * 0.72 + (spec.hasTrailer || oSpec.hasTrailer ? 0.65 : 0.25));
      const dx = other.x - v.x;
      const dz = other.z - v.z;
      const dist = Math.hypot(dx, dz);
      if (dist < minDist && dist > 0.01) {
        const nxNorm = dx / dist;
        const nzNorm = dz / dist;
        const overlap = minDist - dist;
        const m1 = spec.mass;
        const m2 = oSpec.mass;
        const totalMass = m1 + m2;

        // Positional separation inversely weighted by mass
        v.x -= nxNorm * overlap * (m2 / totalMass);
        v.z -= nzNorm * overlap * (m2 / totalMass);
        other.x += nxNorm * overlap * (m1 / totalMass);
        other.z += nzNorm * overlap * (m1 / totalMass);

        // Relative impact speed along collision normal
        const otherVx = Math.sin(other.yaw) * other.speed + other.vx;
        const otherVz = Math.cos(other.yaw) * other.speed + other.vz;
        const relVx = totalVx - otherVx;
        const relVz = totalVz - otherVz;
        const relAlong = relVx * nxNorm + relVz * nzNorm;

        if (relAlong > 1.2) {
          const restitution = 0.42;
          const j = (-(1 + restitution) * relAlong) / (1 / m1 + 1 / m2);
          const impX = j * nxNorm;
          const impZ = j * nzNorm;

          // Apply real impulse kick & spin!
          v.vx += impX / m1;
          v.vz += impZ / m1;
          v.speed *= THREE.MathUtils.clamp(1 - (m2 / totalMass) * 0.48, 0.25, 0.92);
          other.vx -= impX / m2;
          other.vz -= impZ / m2;
          other.speed *= 0.45;
          // Angry NPC driver reaction: honk + shout, wobble briefly, THEN keep driving & ignore the player!
          if (other.isTraffic) {
            this.triggerAngryDriver(other, relAlong > 12);
            if (relAlong > 26 && v.kind === 'tank') {
              other.angVel += (Math.random() > 0.5 ? 1 : -1) * 1.6;
            }
          } else if (relAlong > 7) {
            other.angVel += (Math.random() > 0.5 ? 1 : -1) * THREE.MathUtils.clamp((relAlong / 18) * (m1 / m2), 0.8, 4.2);
          }
          v.angVel += (Math.random() - 0.5) * THREE.MathUtils.clamp((relAlong / 24) * (m2 / m1), 0.1, 1.8);

          // Damage, crunch sound, sparks, screen shake & hood deformation
          if (relAlong > 5 && (v.crashCooldown <= 0 || other.crashCooldown <= 0)) {
            const intensity = THREE.MathUtils.clamp(relAlong / 34, 0.22, 1.0);
            this.audio.playCrash(intensity);
            this.screenShake = Math.max(this.screenShake, 0.14 + intensity * 0.45);
            this.spawnCrashEffects((v.x + other.x) * 0.5, v.y + 0.95, (v.z + other.z) * 0.5, Math.round(6 + intensity * 12));

            const dmgToOther = relAlong * (m1 / m2) * (v.kind === 'tank' ? 8.5 : 2.35);
            const dmgToSelf = relAlong * (m2 / m1) * (v.kind === 'tank' ? 0.1 : 0.82);
            other.hp -= dmgToOther;
            other.crashDeform = Math.min(1, other.crashDeform + intensity * 0.35);
            v.hp -= dmgToSelf;
            v.crashDeform = Math.min(1, v.crashDeform + intensity * 0.22);

            if (relAlong > 19 && v.kind !== 'tank') {
              this.damagePlayer(Math.round((relAlong - 15) * 0.35));
            }
            v.crashCooldown = 0.2;
            other.crashCooldown = 0.2;
            if (other.hp <= 0) this.explodeVehicle(other, true);
            if (v.hp <= 0) this.explodeVehicle(v, true);
          }
        } else if (mySpeedMag > 1) {
          v.speed *= 0.96;
        }
      }
    }

    // Dynamic suspension dive/squat + corner body roll (motorcycles & bicycles lean sharply into turns)
    const isTwoWheeler = v.kind === 'motorcycle' || v.kind === 'bicycle';
    const targetPitch = isBraking ? 0.055 : throttle > 0.1 ? -0.032 : 0;
    const targetRoll = steer * (isTwoWheeler ? -0.34 : -0.058) * turnScale;
    v.pitch = THREE.MathUtils.damp(v.pitch, targetPitch, 7, dt);
    v.roll = THREE.MathUtils.damp(v.roll, targetRoll, isTwoWheeler ? 9 : 7, dt);

    // Smooth camera follows car heading (or tank turret aim direction!)
    if (!this.mouseDownRight && !this.pointerLocked && !this.touchLookActive) {
      const followYaw = v.kind === 'tank' ? v.yaw + this.turretYawOffset : v.yaw;
      this.camYaw = this.dampAngle(this.camYaw, followYaw, v.kind === 'tank' ? 6.5 : 2.8, dt);
    }

    // Dynamic brake taillights
    if (v.rig.taillights) {
      const emissive = isBraking ? 3.8 : 0.85;
      for (const tl of v.rig.taillights) {
        (tl.material as THREE.MeshStandardMaterial).emissiveIntensity = emissive;
      }
    }

    // Apply transform, suspension tilt & spin wheels
    v.rig.group.position.set(v.x, v.y, v.z);
    v.rig.group.rotation.set(0, v.yaw, 0);
    if (v.rig.bodyGroup) {
      v.rig.bodyGroup.rotation.set(v.pitch + v.crashDeform * 0.035, 0, v.roll + (v.hp / v.maxHp < 0.4 ? 0.03 : 0));
    } else {
      v.rig.group.rotation.set(v.pitch, v.yaw, v.roll);
    }
    if (v.rig.hoodMesh && v.crashDeform > 0.08) {
      v.rig.hoodMesh.rotation.x = -v.crashDeform * 0.34;
    }
    for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * (v.kind === 'bicycle' ? 2.4 : 1.4);
    if (v.rig.pedalCrank) v.rig.pedalCrank.rotation.x += v.speed * dt * 1.15;
    if (v.rig.trailerWheels) {
      for (const w of v.rig.trailerWheels) w.rotation.x += v.speed * dt * 1.4;
    }
    if (v.rig.trailerPivot) {
      // Realistic articulated fifth-wheel trailer lag (swings on turns & jackknifes on hard spin)
      v.trailerYaw = this.dampAngle(v.trailerYaw, v.yaw, Math.abs(v.speed) > 1.5 ? 2.15 : 0.35, dt);
      let relTrailer = ((v.trailerYaw - v.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      relTrailer = THREE.MathUtils.clamp(relTrailer, -1.08, 1.08);
      v.trailerYaw = v.yaw + relTrailer;
      v.rig.trailerPivot.rotation.y = relTrailer;
    }
    if (v.isPolice && v.rig.sirenRed && v.rig.sirenBlue) {
      this.updatePoliceLightbar(v, dt, this.wantedStars > 0);
    }
  }

  private checkAircraftBuildingHit(x: number, y: number, z: number, radius: number): boolean {
    const groundY = this.getSurfaceY(x, z);
    for (const b of this.world.colliders) {
      if (b.maxY < groundY + 3.2) continue;
      if (y > b.maxY + 0.8) continue;
      const cx = THREE.MathUtils.clamp(x, b.minX, b.maxX);
      const cz = THREE.MathUtils.clamp(z, b.minZ, b.maxZ);
      const dx = x - cx;
      const dz = z - cz;
      if (dx * dx + dz * dz < radius * radius) {
        return true;
      }
    }
    return false;
  }

  private triggerFatalAircraftCrash(v: VehicleEntity, reason: string, burstX = v.x, burstY = v.y, burstZ = v.z): void {
    v.unmannedCrash = false;
    const isAirliner = isAirlinerKind(v.kind);
    this.spawnCrashEffects(burstX, burstY + 1.2, burstZ, isAirliner ? 38 : 26);
    this.spawnExplosion(burstX, burstY + 1.5, burstZ, isAirliner ? 32 : 22, isAirliner ? 240 : 185);
    if (isAirliner) {
      // Massive secondary wing-fuel fireball for the Boeing 757!
      const sx = burstX - Math.sin(v.yaw) * 6.5;
      const sz = burstZ - Math.cos(v.yaw) * 6.5;
      this.spawnExplosion(sx, burstY + 2.8, sz, 26, 210);
      this.spawnSmokePuff(burstX, burstY + 3.0, burstZ, 0x1e293b);
      this.spawnSmokePuff(sx, burstY + 4.0, sz, 0xf97316);
    }
    this.explodeVehicle(v, true);
    this.health = 0;
    this.damagePlayer(9999);
    this.lastFailReason = reason;
    this.emitHud();
  }

  private updateAbandonedAircraft(dt: number): void {
    for (const v of this.vehicles) {
      if (!v.unmannedCrash || v.destroyed || v === this.currentVehicle) continue;

      const isHeli = isHeliKind(v.kind);
      const isJet = isFighterJetKind(v.kind);
      const prevX = v.x;
      const prevY = v.y;
      const prevZ = v.z;

      if (isHeli) {
        v.pitch = THREE.MathUtils.damp(v.pitch, -0.46, 1.5, dt);
        v.roll = THREE.MathUtils.damp(v.roll, v.angVel >= 0 ? 0.38 : -0.38, 1.4, dt);
        v.yaw += (v.angVel >= 0 ? 1.5 : -1.5) * dt;
        v.vy = Math.max(-42, v.vy - 14.5 * dt);
        v.speed = THREE.MathUtils.damp(v.speed, 12, 0.4, dt);
        v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.yaw) * v.speed * dt, -1850, 920);
        v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.yaw) * v.speed * dt, -950, 950);
        v.y += v.vy * dt;
        v.rig.group.rotation.order = 'XYZ';
        v.rig.group.rotation.set(v.pitch, v.yaw, v.roll);
        if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += dt * 16;
        if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += dt * 22;
      } else {
        const spec = VEHICLE_SPECS[v.kind];
        v.pitch = THREE.MathUtils.damp(v.pitch, -0.96, 1.25, dt);
        v.roll = THREE.MathUtils.damp(v.roll, v.angVel >= 0 ? -0.68 : 0.68, 1.35, dt);
        v.yaw += v.angVel * dt;
        v.speed = Math.min(spec.maxSpeed * 1.15, v.speed + (isJet ? 18 : 13) * dt);
        v.vy = Math.sin(v.pitch) * v.speed * 0.94 - 4.5;
        v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.yaw) * v.speed * dt, -1850, 920);
        v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.yaw) * v.speed * dt, -950, 950);
        v.y += v.vy * dt;
        v.rig.group.rotation.order = 'YXZ';
        v.rig.group.rotation.set(-v.pitch, v.yaw, v.roll);
        if (v.rig.propellers) {
          for (const pr of v.rig.propellers) pr.rotation.z += dt * (4 + v.speed * 0.45);
        } else if (v.rig.propeller) {
          v.rig.propeller.rotation.z += dt * (8 + v.speed * 0.9);
        }
      }

      v.rig.group.position.set(v.x, v.y, v.z);

      v.smokeTimer -= dt;
      if (v.smokeTimer <= 0) {
        v.smokeTimer = 0.085;
        this.spawnSmokePuff(v.x, v.y + 0.6, v.z, Math.random() < 0.35 ? 0xf97316 : 0x334155);
      }

      const groundY = this.getSurfaceY(v.x, v.z);
      const hitRadius = isHeli ? 3.2 : isAirlinerKind(v.kind) ? 9.0 : isJet ? 4.2 : 3.6;
      const midX = (prevX + v.x) * 0.5;
      const midY = (prevY + v.y) * 0.5;
      const midZ = (prevZ + v.z) * 0.5;
      const hitBuilding =
        this.checkAircraftBuildingHit(midX, midY, midZ, hitRadius) ||
        this.checkAircraftBuildingHit(v.x, v.y, v.z, hitRadius);

      if (hitBuilding || v.y <= groundY + 0.35) {
        const cx = hitBuilding ? midX : v.x;
        const onWater = !hitBuilding && this.isOceanPoint(cx, v.z);
        if (onWater && v.vy > -18) {
          // Abandoned aircraft dips into the ocean briefly then settles low at its waterline
          v.waterDip = -THREE.MathUtils.clamp(Math.abs(v.vy) * 0.14, 0.75, isAirlinerKind(v.kind) ? 2.1 : 1.35);
          v.y = this.getAircraftFloatY(v.kind);
          v.vy = 0;
          v.speed = isHeli ? Math.min(v.speed, 6) : 0;
          v.pitch = 0;
          v.roll = 0;
          v.unmannedCrash = false;
          if (!isHeli) {
            v.engineFlooded = true;
            v.sinkTimer = v.sinkTimer ?? 0;
            v.sinkWarnStage = 0;
          }
          this.spawnSmokePuff(cx, OCEAN_Y + 0.45, v.z, 0xe0f2fe);
          this.audio.playCrash(0.32);
          this.showToast(isHeli ? 'Helicopter floating on Elliott Bay!' : 'Plane engine flooded! Sinking in 8:00');
        } else {
          const cy = hitBuilding ? midY : Math.max(groundY, v.y);
          const cz = hitBuilding ? midZ : v.z;
          v.y = cy;
          v.unmannedCrash = false;
          this.spawnCrashEffects(cx, cy + 1.4, cz, 26);
          this.spawnExplosion(cx, cy + 1.6, cz, 22, 180, false);
          this.explodeVehicle(v, true);
          this.showToast(isHeli ? 'Helicopter crashed!' : 'Plane crashed!');
        }
      }
    }
  }

  private triggerAircraftEngineFailure(v: VehicleEntity): void {
    if (v.engineFailed || v.destroyed) return;
    v.engineFailed = true;
    v.flightAutoMode = null;
    v.engineFailTime = 0;
    v.engineFailSpinDir = Math.random() < 0.5 ? 1 : -1;
    v.smokeTimer = 0;
    this.audio.playCrash(0.6);
    this.screenShake = Math.max(this.screenShake, 0.58);
    this.spawnCrashEffects(v.x, v.y + 1.4, v.z, 18);
    this.spawnSmokePuff(v.x, v.y + 1.6, v.z, 0xf97316);
    this.spawnSmokePuff(v.x, v.y + 2.2, v.z, 0x1e293b);
    this.showToast(
      `ENGINE FAILURE! ${VEHICLE_SPECS[v.kind].name} shot down by jet — GOING DOWN!`,
      5.0
    );
  }

  private updatePlayerHelicopter(dt: number, v: VehicleEntity): void {
    if (v.engineFailed) {
      v.engineFailTime = (v.engineFailTime ?? 0) + dt;
      const spinDir = v.engineFailSpinDir ?? 1;
      const prevX = v.x;
      const prevY = v.y;
      const prevZ = v.z;
      const onWater = this.isOceanPoint(v.x, v.z);
      const minGround = onWater ? this.getAircraftFloatY(v.kind) : this.getSurfaceY(v.x, v.z);

      v.yaw += spinDir * 2.15 * dt;
      v.pitch = THREE.MathUtils.damp(v.pitch, -0.48, 1.8, dt);
      v.roll = THREE.MathUtils.damp(v.roll, spinDir * 0.52, 1.8, dt);
      v.vy = Math.max(-34, v.vy - 12.5 * dt);
      v.speed = THREE.MathUtils.damp(v.speed, 16, 0.8, dt);
      v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.yaw) * v.speed * dt, -1820, 1040);
      v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.yaw) * v.speed * dt, -880, 880);
      v.y += v.vy * dt;

      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.order = 'XYZ';
      v.rig.group.rotation.set(v.pitch, v.yaw, v.roll);
      const rotorSpd = Math.max(5, 28 - (v.engineFailTime ?? 0) * 4.2);
      if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += dt * rotorSpd;
      if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += dt * rotorSpd * 1.25;

      v.smokeTimer -= dt;
      if (v.smokeTimer <= 0) {
        v.smokeTimer = 0.11;
        this.spawnSmokePuff(v.x, v.y + 1.0, v.z, Math.random() < 0.4 ? 0xf97316 : 0x1e293b);
      }

      const midX = (prevX + v.x) * 0.5;
      const midY = (prevY + v.y) * 0.5;
      const midZ = (prevZ + v.z) * 0.5;
      if (
        v.y <= minGround + 0.35 ||
        this.checkAircraftBuildingHit(midX, midY, midZ, 3.2) ||
        this.checkAircraftBuildingHit(v.x, v.y, v.z, 3.2)
      ) {
        this.triggerFatalAircraftCrash(
          v,
          'Shot down by fighter jet — Engine failure crash!',
          midX,
          Math.max(minGround, midY),
          midZ
        );
      }
      return;
    }

    const fwd = THREE.MathUtils.clamp((this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0) + this.touchMoveY + (this.touchGas ? 1 : 0), -1, 1);
    const yawIn = THREE.MathUtils.clamp((this.keys.has('KeyA') ? 1 : 0) - (this.keys.has('KeyD') ? 1 : 0) - this.touchMoveX, -1, 1);
    const up = (this.keys.has('Space') || this.touchAltUp ? 1 : 0) - (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchAltDown ? 1 : 0);

    const prevX = v.x;
    const prevY = v.y;
    const prevZ = v.z;

    v.yaw += yawIn * 1.55 * dt;
    const onWater = this.isOceanPoint(v.x, v.z);
    const minGround = onWater ? this.getAircraftFloatY(v.kind) : this.getSurfaceY(v.x, v.z);
    const wasAirborne = v.y > minGround + 2.4;
    const prevVy = v.vy;
    const targetVy = up * 19;
    v.vy = THREE.MathUtils.damp(v.vy, targetVy, 3.8, dt);
    v.y = THREE.MathUtils.clamp(v.y + v.vy * dt, minGround, 215);
    if (wasAirborne && v.y <= minGround + 0.12) {
      if (prevVy < (onWater ? -19 : -12.5)) {
        this.triggerFatalAircraftCrash(v, onWater ? 'Slammed helicopter into the ocean!' : 'Crashed your helicopter into the ground.');
        return;
      }
      if (onWater) {
        v.waterDip = -THREE.MathUtils.clamp(Math.abs(prevVy) * 0.12, 0.55, 1.35);
        this.spawnSmokePuff(v.x, OCEAN_Y + 0.35, v.z, 0xe0f2fe);
        this.audio.playCrash(0.24);
        this.showToast(v.kind === 'sh3_seaking' ? 'SH-3 Sea King floating on water! Space to lift off' : 'Floating on Elliott Bay! Space to lift off');
      }
    }

    const floating = onWater && v.y <= minGround + 0.55;
    const airborne = v.y > minGround + 1.0;
    v.waterDip = floating ? THREE.MathUtils.damp(v.waterDip ?? 0, 0, 2.2, dt) : THREE.MathUtils.damp(v.waterDip ?? 0, 0, 6.0, dt);
    const targetSpeed = airborne ? fwd * 44 : floating ? fwd * 12 : 0;
    v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, floating ? 2.0 : 2.4, dt);

    v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.yaw) * v.speed * dt, -1820, 1040);
    v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.yaw) * v.speed * dt, -880, 880);

    if (airborne && Math.abs(v.speed) > 9) {
      const midX = (prevX + v.x) * 0.5;
      const midY = (prevY + v.y) * 0.5;
      const midZ = (prevZ + v.z) * 0.5;
      if (
        this.checkAircraftBuildingHit(midX, midY, midZ, 3.0) ||
        this.checkAircraftBuildingHit(v.x, v.y, v.z, 3.0)
      ) {
        this.triggerFatalAircraftCrash(v, 'Crashed your helicopter into a building.');
        return;
      }
    }

    const waveBob = floating ? Math.sin(this.worldTime * 2.2 + v.id) * 0.12 : 0;
    const waveRoll = floating ? Math.sin(this.worldTime * 1.5 + v.id) * 0.035 : 0;
    v.pitch = THREE.MathUtils.damp(v.pitch, fwd * 0.22 * (airborne ? 1 : 0), 5, dt);
    v.roll = THREE.MathUtils.damp(v.roll, -yawIn * 0.28 * (airborne ? 1 : 0) + waveRoll, 5, dt);

    v.rig.group.position.set(v.x, v.y + waveBob + (v.waterDip ?? 0), v.z);
    v.rig.group.rotation.order = 'XYZ';
    v.rig.group.rotation.set(v.pitch, v.yaw, v.roll);
    if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += dt * (airborne ? 32 : 12);
    if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += dt * (airborne ? 44 : 16);

    if (!this.mouseDownRight && !this.pointerLocked && !this.touchLookActive) {
      this.camYaw = this.dampAngle(this.camYaw, v.yaw, 2.5, dt);
    }
  }

  private formatSinkTime(sec: number): string {
    const s = Math.max(0, Math.ceil(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${String(rem).padStart(2, '0')}`;
  }

  private sinkPlane(v: VehicleEntity): void {
    if (v.destroyed) return;
    this.spawnSmokePuff(v.x, OCEAN_Y + 0.4, v.z, 0xe0f2fe);
    this.spawnSmokePuff(v.x + 2, OCEAN_Y + 0.2, v.z - 1.5, 0xbae6fd);
    this.audio.playCrash(0.28);
    if (v === this.currentVehicle) {
      this.exitVehicleIfIn();
      this.showToast('Your plane sank into Elliott Bay!', 4.2);
    } else if (Math.hypot(v.x - this.px, v.z - this.pz) < 150) {
      this.showToast(`${VEHICLE_SPECS[v.kind].name} sank into Elliott Bay!`, 3.5);
    }
    v.destroyed = true;
    v.speed = 0;
    v.rig.group.visible = false;
  }

  private updateFloodedPlaneSink(v: VehicleEntity, dt: number): { sinkOffset: number; sinkPitch: number } {
    v.sinkTimer = (v.sinkTimer ?? 0) + dt;
    const remaining = Math.max(0, PLANE_SINK_SECONDS - v.sinkTimer);
    const progress = THREE.MathUtils.clamp(v.sinkTimer / PLANE_SINK_SECONDS, 0, 1);

    const warnStage = v.sinkWarnStage ?? 0;
    const nearPlayer = v === this.currentVehicle || Math.hypot(v.x - this.px, v.z - this.pz) < 140;
    if (nearPlayer) {
      if (warnStage < 1 && remaining <= 240) {
        v.sinkWarnStage = 1;
        this.showToast(`Plane sinking in ${this.formatSinkTime(remaining)}!`, 3.2);
      } else if (warnStage < 2 && remaining <= 60) {
        v.sinkWarnStage = 2;
        this.showToast('Plane sinking in 1:00! Exit now!', 3.6);
      } else if (warnStage < 3 && remaining <= 15) {
        v.sinkWarnStage = 3;
        this.showToast('Plane going under in 15 seconds!', 3.5);
      }
    }

    if (Math.random() < dt * (0.35 + progress * 1.1) && Math.hypot(v.x - this.px, v.z - this.pz) < 160) {
      this.spawnSmokePuff(
        v.x + (Math.random() - 0.5) * 4,
        OCEAN_Y + 0.15,
        v.z + (Math.random() - 0.5) * 4,
        0xe0f2fe
      );
    }

    const sinkDepth = isAirlinerKind(v.kind) ? 9.5 : 5.5;
    const sinkOffset = -Math.pow(progress, 2.2) * sinkDepth;
    const sinkPitch = -progress * 0.26;

    if (v.sinkTimer >= PLANE_SINK_SECONDS) {
      this.sinkPlane(v);
    }
    return { sinkOffset, sinkPitch };
  }

  private updatePlayerAirplane(dt: number, v: VehicleEntity): void {
    const spec = VEHICLE_SPECS[v.kind];
    const isJet = isFighterJetKind(v.kind);
    const isAirliner = isAirlinerKind(v.kind);
    const isC130 = isC130Kind(v.kind);

    // Engine failure after jet shoot-down: uncontrollable spiraling descent & guaranteed fiery crash on impact!
    if (v.engineFailed) {
      v.engineFailTime = (v.engineFailTime ?? 0) + dt;
      const spinDir = v.engineFailSpinDir ?? 1;
      const prevX = v.x;
      const prevY = v.y;
      const prevZ = v.z;
      const onWater = this.isOceanPoint(v.x, v.z);
      const minGround = onWater ? this.getAircraftFloatY(v.kind) : this.getSurfaceY(v.x, v.z);

      v.pitch = THREE.MathUtils.damp(v.pitch, -0.78, 1.35, dt);
      v.roll = THREE.MathUtils.damp(v.roll, spinDir * 0.86, 1.6, dt);
      v.yaw += spinDir * (isJet ? 0.8 : 0.52) * dt;
      v.speed = Math.min(spec.maxSpeed * 1.08, Math.max(36, v.speed + 8 * dt));
      v.vy = Math.sin(v.pitch) * v.speed * 0.92 - 6.0;
      v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.yaw) * v.speed * dt, -1840, 1020);
      v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.yaw) * v.speed * dt, -920, 920);
      v.y += v.vy * dt;

      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.order = 'YXZ';
      v.rig.group.rotation.set(-v.pitch, v.yaw, v.roll);
      const propSpd = Math.max(2, 14 - (v.engineFailTime ?? 0) * 2.5);
      if (v.rig.propellers) {
        for (const pr of v.rig.propellers) pr.rotation.z += dt * propSpd;
      } else if (v.rig.propeller) {
        v.rig.propeller.rotation.z += dt * propSpd;
      }

      v.smokeTimer -= dt;
      if (v.smokeTimer <= 0) {
        v.smokeTimer = 0.11;
        this.spawnSmokePuff(v.x, v.y + (isC130 ? 2.4 : 0.8), v.z, Math.random() < 0.42 ? 0xf97316 : 0x1e293b);
      }

      const hitRadius = isC130 ? 7.4 : isAirliner ? 9.5 : isJet ? 4.2 : 3.6;
      const midX = (prevX + v.x) * 0.5;
      const midY = (prevY + v.y) * 0.5;
      const midZ = (prevZ + v.z) * 0.5;
      if (
        v.y <= minGround + 0.4 ||
        this.checkAircraftBuildingHit(midX, midY, midZ, hitRadius) ||
        this.checkAircraftBuildingHit(v.x, v.y, v.z, hitRadius)
      ) {
        this.triggerFatalAircraftCrash(
          v,
          'Shot down by fighter jet — Engine failure crash!',
          midX,
          Math.max(minGround, midY),
          midZ
        );
      }
      return;
    }

    // Flooded plane in ocean: engine stops — player cannot move or take off, sinks in 8 minutes
    if (v.engineFlooded) {
      const floatY = this.getAircraftFloatY(v.kind);
      v.speed = THREE.MathUtils.damp(v.speed, 0, 3.2, dt);
      v.vy = 0;
      v.waterDip = THREE.MathUtils.damp(v.waterDip ?? 0, 0, 2.2, dt);
      const { sinkOffset, sinkPitch } = this.updateFloodedPlaneSink(v, dt);
      if (v.destroyed) return;
      v.y = floatY + sinkOffset;
      v.pitch = sinkPitch;
      v.roll = 0;
      const waveBob = Math.sin(this.worldTime * 2.1 + v.id) * 0.14;
      const waveRoll = Math.sin(this.worldTime * 1.4 + v.id) * 0.032;
      v.rig.group.position.set(v.x, v.y + waveBob + (v.waterDip ?? 0), v.z);
      v.rig.group.rotation.order = 'YXZ';
      v.rig.group.rotation.set(-v.pitch, v.yaw, v.roll + waveRoll);
      return;
    }

    const gearDown = v.gearDown ?? true;
    const flaps = v.flaps ?? 0;

    const rawThrottleIn = THREE.MathUtils.clamp(
      (this.keys.has('KeyW') ? 1 : 0) -
        (this.keys.has('KeyS') ? 1 : 0) +
        (this.touchGas ? 1 : 0) -
        (this.touchBrake ? 1 : 0) +
        (Math.abs(this.touchMoveY) > 0.25 ? this.touchMoveY : 0),
      -1,
      1
    );
    const bankIn = THREE.MathUtils.clamp(
      (this.keys.has('KeyA') ? 1 : 0) - (this.keys.has('KeyD') ? 1 : 0) - this.touchMoveX,
      -1,
      1
    );
    const rudderIn = THREE.MathUtils.clamp(
      (this.keys.has('KeyQ') || this.touchRudderLeft ? 1 : 0) -
        (this.keys.has('KeyE') || this.touchRudderRight ? 1 : 0),
      -1,
      1
    );
    const rawPitchIn =
      (this.keys.has('Space') || this.touchAltUp ? 1 : 0) -
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchAltDown ? 1 : 0);
    const manualBrake = this.keys.has('KeyB') || this.touchWheelBrake;

    const prevX = v.x;
    const prevY = v.y;
    const prevZ = v.z;
    const onWater = this.isOceanPoint(v.x, v.z);
    const minGround = onWater ? this.getAircraftFloatY(v.kind) : this.getSurfaceY(v.x, v.z);
    const airborne = v.y > minGround + 0.85;
    const floating = onWater && !airborne;

    // Cancel auto-takeoff/landing cleanly if the pilot manually overrides brake or pitch sharply
    let autoMode = v.flightAutoMode ?? null;
    if (autoMode && manualBrake) {
      autoMode = null;
      v.flightAutoMode = null;
    }
    if (autoMode === 'takeoff' && rawPitchIn < 0) {
      autoMode = null;
      v.flightAutoMode = null;
    }
    if (autoMode === 'landing' && rawPitchIn > 0) {
      autoMode = null;
      v.flightAutoMode = null;
    }

    const throttleIn = autoMode === 'takeoff' ? 1 : rawThrottleIn;
    const braking = manualBrake || (autoMode === 'landing' && !airborne);
    v.airBraking = braking;

    // Aerodynamic drag & speed modulation from gear + flaps + wheel/air brakes
    const gearDrag = !gearDown && airborne ? 0 : airborne ? 0.04 : 0;
    const flapsDrag = flaps === 2 ? 0.24 : flaps === 1 ? 0.08 : 0;
    const effectiveMax = spec.maxSpeed * (!gearDown ? 1.08 : 1.0) * (flaps === 2 ? 0.72 : flaps === 1 ? 0.88 : 1.0);

    if (autoMode === 'landing' && airborne) {
      const approachSpd = v.y - minGround < 14 ? 26 : 36;
      v.speed = THREE.MathUtils.damp(v.speed, approachSpd, 1.8, dt);
    } else if (braking) {
      const decel = airborne ? spec.accel * 0.85 : Math.max(26, spec.accel * 1.45);
      v.speed = Math.max(0, v.speed - decel * dt);
      if (autoMode === 'landing' && !airborne && v.speed < 0.8) {
        v.speed = 0;
        v.flightAutoMode = null;
        autoMode = null;
        this.showToast('C-130 stopped on runway!');
      }
    } else if (throttleIn > 0.1) {
      v.speed = Math.min(effectiveMax, v.speed + spec.accel * throttleIn * dt);
    } else if (throttleIn < -0.1) {
      v.speed = Math.max(0, v.speed + spec.accel * 1.15 * throttleIn * dt);
    } else {
      const floorSpd = v.y > minGround + 2 ? (isJet ? 44 : isAirliner ? 36 : 26) * (flaps === 2 ? 0.72 : 1.0) : 0;
      const dampRate = floating ? 1.85 : 0.7 + gearDrag * 3 + flapsDrag * 2.5 + (!airborne ? 0.3 : 0);
      v.speed = THREE.MathUtils.damp(v.speed, Math.max(floorSpd, v.speed * (floating ? 0.96 : 0.992)), dampRate, dt);
    }

    // Takeoff rotation & stall speeds reduced cleanly by Takeoff / Landing flaps!
    const baseRotate = isJet ? 28 : isAirliner ? 26 : isC130 ? 24 : 20;
    const flapLiftFactor = flaps === 2 ? 0.7 : flaps === 1 ? 0.78 : 1.0;
    const vRotate = baseRotate * flapLiftFactor;
    const canFly = v.speed >= vRotate;

    // Auto-takeoff rotation & automatic gear retraction once cleanly airborne!
    let pitchIn = rawPitchIn;
    if (autoMode === 'takeoff') {
      if (canFly) pitchIn = 1;
      if (v.y >= minGround + 18) {
        v.flightAutoMode = null;
        autoMode = null;
        v.gearDown = false;
        if (v.rig.landingGear) for (const lg of v.rig.landingGear) lg.visible = false;
        v.flaps = 0;
        this.showToast('C-130 Airborne! Gear retracted — full control active');
      }
    }

    // Aileron bank/turn + independent RUDDER yaw steering (Q / E — works for runway taxi AND coordinated air turns!)
    const aileronYawRate = airborne ? (isJet ? 1.35 : isAirliner ? 0.76 : isC130 ? 0.92 : 1.1) : isAirliner || isC130 ? 0.5 : 0.65;
    const rudderYawRate = airborne ? (isJet ? 0.95 : isAirliner ? 0.65 : isC130 ? 0.76 : 0.85) : isAirliner || isC130 ? 0.9 : 1.05;
    v.yaw += (bankIn * aileronYawRate + rudderIn * rudderYawRate) * dt;
    v.roll = THREE.MathUtils.damp(v.roll, airborne ? -bankIn * (isJet ? 0.72 : isAirliner ? 0.42 : isC130 ? 0.46 : 0.55) : 0, 4.5, dt);

    // Smooth rudder animation & visual control surfaces (rudders, flaps, landing gear!)
    v.rudderPos = THREE.MathUtils.damp(v.rudderPos ?? 0, rudderIn, 8.5, dt);
    if (v.rig.rudders) {
      for (const r of v.rig.rudders) {
        r.rotation.y = -v.rudderPos * 0.52;
      }
    }
    if (v.rig.flaps) {
      const targetFlapAngle = flaps === 2 ? 0.56 : flaps === 1 ? 0.28 : 0;
      for (const fl of v.rig.flaps) {
        fl.rotation.x = THREE.MathUtils.damp(fl.rotation.x, targetFlapAngle, 4.5, dt);
      }
    }
    if (v.rig.landingGear) {
      for (const lg of v.rig.landingGear) lg.visible = gearDown;
    }

    // Elevator pitch (allows steep nose-down dive crashes on ALL planes including B757!)
    let targetPitch = 0;
    if (autoMode === 'landing' && airborne) {
      targetPitch = v.y - minGround < 8 ? 0.03 : -0.1;
    } else if (autoMode === 'takeoff' && canFly) {
      targetPitch = isC130 ? 0.34 : 0.36;
    } else if (pitchIn < 0 && (airborne || canFly)) {
      targetPitch = isJet ? -0.98 : isAirliner ? -0.92 : -0.88;
    } else if (pitchIn > 0 && canFly) {
      targetPitch = (isJet ? 0.55 : isAirliner ? 0.4 : 0.48) * (flaps === 1 ? 1.12 : 1.0);
    }
    v.pitch = THREE.MathUtils.damp(v.pitch, targetPitch, pitchIn < 0 ? 3.8 : 3.2, dt);

    // Gravity accelerates forward speed during a nose-down dive
    if (airborne && v.pitch < -0.05 && autoMode !== 'landing') {
      v.speed = Math.min(spec.maxSpeed * 1.28, v.speed + Math.max(0, -Math.sin(v.pitch)) * (isAirliner ? 32 : 28) * dt);
    }

    // Heavy smoke trail warning during steep dive (all planes including Boeing 757)
    if (airborne && v.pitch < -0.4) {
      v.smokeTimer -= dt;
      if (v.smokeTimer <= 0) {
        v.smokeTimer = isAirliner ? 0.065 : 0.09;
        this.spawnSmokePuff(v.x, v.y + (isAirliner ? 1.8 : 0.5), v.z, Math.random() < 0.25 ? 0xf97316 : 0x334155);
      }
    }

    const stallDrop = airborne && !canFly && autoMode !== 'landing' ? (flaps === 2 ? -5.8 : -9.8) : 0;
    const flapGlideBonus = flaps === 2 && airborne && v.pitch >= -0.15 ? 2.4 : 0;
    let vy =
      airborne || (canFly && pitchIn > 0)
        ? Math.sin(v.pitch) * Math.max(v.speed, 10) * 0.96 + stallDrop + (pitchIn < 0 ? 0 : flapGlideBonus)
        : 0;
    if (autoMode === 'landing' && airborne) {
      vy = v.y - minGround < 8 ? -3.4 : -5.6;
    }
    v.vy = vy;
    const wasHigh = v.y > minGround + 1.8;
    const nextY = v.y + vy * dt;

    v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.yaw) * v.speed * dt, -1840, 1020);
    v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.yaw) * v.speed * dt, -920, 920);

    // Landing vs Water Floating vs Crash check on touchdown!
    if (wasHigh && nextY <= minGround + 0.35) {
      v.y = minGround;
      if (onWater) {
        // Gentle splashdown floats safely on Elliott Bay (even gear-up ditching!)
        if (vy < -18 || v.pitch < -0.58) {
          this.triggerFatalAircraftCrash(
            v,
            isAirliner ? 'Boeing 757 slammed into the ocean!' : 'Slammed your aircraft into the ocean!'
          );
          return;
        }
        v.waterDip = -THREE.MathUtils.clamp(Math.abs(vy) * 0.14, 0.75, isAirliner ? 2.2 : 1.45);
        v.engineFlooded = true;
        v.sinkTimer = v.sinkTimer ?? 0;
        v.sinkWarnStage = 0;
        v.pitch = 0;
        v.roll = 0;
        v.vy = 0;
        v.speed = Math.min(v.speed, 6);
        this.spawnSmokePuff(v.x, OCEAN_Y + 0.45, v.z, 0xe0f2fe);
        this.spawnSmokePuff(v.x + 2, OCEAN_Y + 0.35, v.z - 2, 0xbae6fd);
        this.audio.playCrash(0.28);
        this.showToast('Engine flooded! Plane will sink in 8:00 · Press F to exit', 4.5);
      } else {
        if (!gearDown) {
          this.triggerFatalAircraftCrash(v, 'Crashed — landing gear was UP!');
          return;
        }
        const maxSafeSink = isAirliner ? -11.0 : -11.5;
        if (vy < maxSafeSink || v.pitch < -0.24) {
          this.triggerFatalAircraftCrash(
            v,
            isAirliner ? 'Boeing 757 crashed into the ground!' : 'Pulled the yoke down and crashed your plane.'
          );
          return;
        }
        // Clean smooth touchdown!
        v.pitch = 0;
        v.roll = 0;
        v.vy = 0;
        this.spawnSmokePuff(v.x, minGround + 0.4, v.z, 0xe2e8f0);
        this.audio.playPickup();
        this.showToast('Smooth Touchdown! Hold B for wheel brakes');
      }
    }

    v.y = THREE.MathUtils.clamp(nextY, minGround, isJet ? 310 : isAirliner ? 295 : 260);
    if (v.y <= minGround + 0.12 && v.pitch < 0) v.pitch = 0;

    // Building collision crash (with midpoint check so fast jets / B757 cannot tunnel through walls)
    if (airborne || v.speed > 14) {
      const hitRadius = isAirliner ? 9.5 : isC130 ? 7.6 : isJet ? 4.2 : 3.6;
      const midX = (prevX + v.x) * 0.5;
      const midY = (prevY + v.y) * 0.5;
      const midZ = (prevZ + v.z) * 0.5;
      if (
        this.checkAircraftBuildingHit(midX, midY, midZ, hitRadius) ||
        this.checkAircraftBuildingHit(v.x, v.y, v.z, hitRadius)
      ) {
        this.triggerFatalAircraftCrash(
          v,
          isAirliner ? 'Boeing 757 crashed into a building!' : 'Crashed your aircraft into a building.',
          midX,
          midY,
          midZ
        );
        return;
      }
    }

    v.waterDip = floating ? THREE.MathUtils.damp(v.waterDip ?? 0, 0, 2.2, dt) : THREE.MathUtils.damp(v.waterDip ?? 0, 0, 6.0, dt);
    const waveBob = floating ? Math.sin(this.worldTime * 2.1 + v.id) * 0.14 : 0;
    const waveRoll = floating ? Math.sin(this.worldTime * 1.4 + v.id) * 0.032 : 0;
    if (floating && v.speed > 6 && Math.random() < dt * 8) {
      this.spawnSmokePuff(v.x, OCEAN_Y + 0.25, v.z, 0xe0f2fe);
    }
    v.rig.group.position.set(v.x, v.y + waveBob + (v.waterDip ?? 0), v.z);
    v.rig.group.rotation.order = 'YXZ';
    v.rig.group.rotation.set(-v.pitch, v.yaw, v.roll + waveRoll);
    if (!v.engineFlooded) {
      if (v.rig.propellers) {
        for (const pr of v.rig.propellers) pr.rotation.z += dt * (8 + v.speed * 0.9);
      } else if (v.rig.propeller) {
        v.rig.propeller.rotation.z += dt * (8 + v.speed * 0.9);
      }
    }
    for (const w of v.rig.wheels) w.rotation.x += v.speed * dt;

    if (!this.mouseDownRight && !this.pointerLocked && !this.touchLookActive) {
      this.camYaw = this.dampAngle(this.camYaw, v.yaw, 3.0, dt);
    }
  }

  private updateVehicleDamageAndPhysics(dt: number): void {
    for (const v of this.vehicles) {
      if (v.destroyed) continue;
      if (v.crashCooldown > 0) v.crashCooldown -= dt;
      if (v.angryTimer > 0) v.angryTimer = Math.max(0, v.angryTimer - dt);
      if (v.angryCooldown > 0) v.angryCooldown = Math.max(0, v.angryCooldown - dt);

      // Keep parked/abandoned aircraft floating gently on Elliott Bay waves (flooded fixed-wing planes sink in 8 min!)
      if (
        v !== this.currentVehicle &&
        !v.unmannedCrash &&
        VEHICLE_SPECS[v.kind].isAircraft &&
        this.isOceanPoint(v.x, v.z)
      ) {
        const floatY = this.getAircraftFloatY(v.kind);
        if (v.engineFlooded || v.y <= floatY + 0.85) {
          v.waterDip = THREE.MathUtils.damp(v.waterDip ?? 0, 0, 2.2, dt);
          const waveBob = Math.sin(this.worldTime * 2.1 + v.id) * 0.14;
          const waveRoll = Math.sin(this.worldTime * 1.4 + v.id) * 0.032;
          let sinkOffset = 0;
          let sinkPitch = 0;
          if (isFixedWingKind(v.kind)) {
            if (!v.engineFlooded) {
              v.engineFlooded = true;
              v.sinkTimer = v.sinkTimer ?? 0;
              v.sinkWarnStage = 0;
              v.speed = 0;
            }
            const sinkState = this.updateFloodedPlaneSink(v, dt);
            if (v.destroyed) continue;
            sinkOffset = sinkState.sinkOffset;
            sinkPitch = sinkState.sinkPitch;
          }
          v.y = floatY + sinkOffset;
          v.pitch = sinkPitch;
          if (v.rig.group.visible) {
            v.rig.group.position.set(v.x, v.y + waveBob + (v.waterDip ?? 0), v.z);
            v.rig.group.rotation.order = 'YXZ';
            v.rig.group.rotation.set(-v.pitch, v.yaw, waveRoll);
          }
        }
      }

      // Apply residual crash knockback/spin to non-player vehicles
      if (v !== this.currentVehicle && !VEHICLE_SPECS[v.kind].isAircraft) {
        if (Math.abs(v.vx) > 0.08 || Math.abs(v.vz) > 0.08 || Math.abs(v.angVel) > 0.04) {
          const nx = v.x + v.vx * dt;
          const nz = v.z + v.vz * dt;
          const res = this.resolveCollisions(nx, nz, v.y, VEHICLE_SPECS[v.kind].width * 0.85);
          if (res.hit) {
            v.vx *= -0.3;
            v.vz *= -0.3;
          }
          v.x = res.x;
          v.z = res.z;
          v.y = this.getSurfaceY(v.x, v.z);
          v.yaw += v.angVel * dt;
          v.vx = THREE.MathUtils.damp(v.vx, 0, 3.6, dt);
          v.vz = THREE.MathUtils.damp(v.vz, 0, 3.6, dt);
          v.angVel = THREE.MathUtils.damp(v.angVel, 0, 3.8, dt);
          v.rig.group.position.set(v.x, v.y, v.z);
          v.rig.group.rotation.y = v.yaw;
          if (v.rig.hoodMesh && v.crashDeform > 0.08) {
            v.rig.hoodMesh.rotation.x = -v.crashDeform * 0.34;
          }
          if (v.rig.trailerPivot) {
            v.trailerYaw = this.dampAngle(v.trailerYaw, v.yaw, 2.0, dt);
            v.rig.trailerPivot.rotation.y = THREE.MathUtils.clamp(
              ((v.trailerYaw - v.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI,
              -1.1,
              1.1
            );
          }
        }
      }

      // Progressive engine steam (<60%), thick black smoke (<35%), burning fire (<18%)!
      const ratio = v.hp / v.maxHp;
      if (ratio < 0.6 && !VEHICLE_SPECS[v.kind].isAircraft) {
        v.smokeTimer -= dt;
        const hoodX = v.x + Math.sin(v.yaw) * 1.9;
        const hoodZ = v.z + Math.cos(v.yaw) * 1.9;
        if (v.smokeTimer <= 0) {
          v.smokeTimer = ratio < 0.18 ? 0.12 : ratio < 0.35 ? 0.2 : 0.34;
          const color = ratio < 0.18 ? (Math.random() > 0.4 ? 0xff6b22 : 0x1e293b) : ratio < 0.35 ? 0x1f2937 : 0xd1d5db;
          this.spawnSmokePuff(hoodX, v.y + 1.45, hoodZ, color);
        }
        if (ratio < 0.18) {
          v.burnTimer += dt;
          if (v.burnTimer > 4.2) {
            this.explodeVehicle(v, true);
          }
        }
      }
    }
  }

  private triggerAngryDriver(v: VehicleEntity, hardHit: boolean): void {
    if (!v.isTraffic || v.destroyed || v.angryCooldown > 0) return;
    v.angryTimer = hardHit ? 1.55 : 1.05;
    v.angryCooldown = 3.8;
    const isTruck = !!VEHICLE_SPECS[v.kind].hasTrailer || v.kind === 'swat_van' || v.kind === 'swat';
    this.audio.playAngryHorn(isTruck);
    this.audio.playPersonVoice('angry');
    const lines = [
      'Hey! Watch the bumper, idiot!',
      'Are you crazy?! Learn to drive!',
      'What the hell is wrong with you?!',
      'Watch it! I just waxed this ride!',
      'Man, I got places to be—forget you!',
    ];
    this.showSubtitle('Driver', lines[Math.floor(Math.random() * lines.length)], 2.4);
  }

  private updateTraffic(dt: number): void {
    for (const v of this.vehicles) {
      if (!v.isTraffic || v === this.currentVehicle || v.destroyed) continue;
      const spec = VEHICLE_SPECS[v.kind];
      const axis = v.trafficAxis ?? 'x';
      const dir = v.trafficDir ?? 1;
      const lane = v.trafficLane ?? 0;
      const targetCruise = spec.hasTrailer ? 11.5 : 15.8;

      const distToCamSq = (v.x - this.px) * (v.x - this.px) + (v.z - this.pz) * (v.z - this.pz);
      const isFar = this.screen === 'playing' && distToCamSq > 190 * 190;

      // Exact forward unit vector for this car's lane direction
      const fx = axis === 'x' ? dir : 0;
      const fz = axis === 'z' ? dir : 0;

      // Smooth traffic flow (only stop for closed railroad crossings!)
      let slowDown = false;
      let matchSpd = targetCruise;
      const ignoringPlayer = v.angryCooldown > 0 && v.angryTimer <= 0;
      const anyRailCrossingActive = this.railCrossingActive[0] || this.railCrossingActive[1];
      if (!isFar) {
        for (const other of this.vehicles) {
          if (other === v || !other.isTraffic || other.destroyed || !other.rig.group.visible) continue;
          if (other.trafficAxis !== axis || other.trafficDir !== dir) continue;
          if (Math.abs((other.trafficLane ?? 999) - lane) > 2) continue;
          const dx = other.x - v.x;
          const dz = other.z - v.z;
          const ahead = dx * fx + dz * fz;
          const lateral = Math.abs(dx * -fz + dz * fx);
          const safeGap = (spec.length + VEHICLE_SPECS[other.kind].length) * 0.5 + 3.0;
          if (ahead > 0.5 && ahead < safeGap + 5.5 && lateral < 1.8) {
            slowDown = true;
            const otherNearClosedCrossing =
              anyRailCrossingActive &&
              axis === 'z' &&
              Math.abs(other.z - RAILWAY_Z) < 65 &&
              RAIL_CROSSINGS_X.some((rx) => Math.abs(lane - rx) <= 2);
            if (otherNearClosedCrossing && other.speed < 2.2 && ahead < safeGap + 2.0) {
              matchSpd = 0;
            } else if (other.speed < 4.0) {
              matchSpd = Math.min(matchSpd, otherNearClosedCrossing ? 2.0 : 4.2);
            } else {
              matchSpd = Math.min(matchSpd, Math.max(5.5, other.speed * (ahead < safeGap ? 0.78 : 0.94)));
            }
          }
        }
      }

      // Active railroad crossing stop-and-go
      let mustStopForTrain = false;
      if (axis === 'z') {
        for (let ci = 0; ci < RAIL_CROSSINGS_X.length; ci++) {
          if (Math.abs(lane - RAIL_CROSSINGS_X[ci]) > 2) continue;
          if (!this.railCrossingActive[ci]) continue;
          if (dir === -1 && v.z >= RAILWAY_Z + 14.5 && v.z < RAILWAY_Z + 48) {
            const distToStop = v.z - (RAILWAY_Z + 16);
            if (distToStop <= 2.2) {
              mustStopForTrain = true;
              slowDown = true;
              matchSpd = 0;
            } else {
              slowDown = true;
              matchSpd = Math.min(matchSpd, Math.max(0, (distToStop - 1.8) * 0.95));
            }
          } else if (dir === 1 && v.z <= RAILWAY_Z - 14.5 && v.z > RAILWAY_Z - 48) {
            const distToStop = (RAILWAY_Z - 16) - v.z;
            if (distToStop <= 2.2) {
              mustStopForTrain = true;
              slowDown = true;
              matchSpd = 0;
            } else {
              slowDown = true;
              matchSpd = Math.min(matchSpd, Math.max(0, (distToStop - 1.8) * 0.95));
            }
          }
        }
      }

      const angryBoost = v.angryTimer > 0 ? 0.68 : ignoringPlayer ? 1.25 : 1.0;
      const railTownCruise = v.isRailtownTraffic ? 12.2 : targetCruise;
      const queuedAtCrossing = mustStopForTrain || (slowDown && matchSpd === 0);
      const desiredSpd = queuedAtCrossing ? 0 : slowDown ? matchSpd : railTownCruise * angryBoost;
      v.speed =
        queuedAtCrossing && v.speed < 0.8
          ? 0
          : THREE.MathUtils.damp(v.speed, desiredSpd, queuedAtCrossing ? 7.5 : 4.2, dt);
      if (!queuedAtCrossing && v.speed < 2.5) {
        v.speed = Math.min(railTownCruise, v.speed + 9.0 * dt + 0.15);
      }

      const prevAlong = axis === 'x' ? v.x : v.z;
      const nextAlong = prevAlong + dir * v.speed * dt;
      const lanePos = getTrafficLanePos(axis, dir, lane, nextAlong);
      v.x = lanePos.x;
      v.z = lanePos.z;

      // Turn gracefully onto perpendicular avenues (Seattle grid, Railtown crossing, Washington D.C. grid, or connector highways)
      let turned = false;
      if (v.railCrossingTo) {
        const targetDir: 1 | -1 = v.railCrossingTo === 'railtown' ? -1 : 1;
        if (axis !== 'z' || dir !== targetDir) {
          v.trafficAxis = 'z';
          v.trafficDir = targetDir;
        }
        const arrivedRt = v.railCrossingTo === 'railtown' && nextAlong <= RAILTOWN_STS[RAILTOWN_STS.length - 1]; // -720
        const arrivedSeattle = v.railCrossingTo === 'seattle' && nextAlong >= SEATTLE_NORTH_Z; // -420
        if (arrivedRt || arrivedSeattle) {
          v.railCrossingTo = undefined;
          v.isRailtownTraffic = arrivedRt;
          if (arrivedRt) {
            const entryZ = RAILTOWN_STS[RAILTOWN_STS.length - 1];
            if (Math.random() < 0.45) {
              const newDir: 1 | -1 = lane <= -480 ? 1 : -1;
              v.trafficAxis = 'x';
              v.trafficDir = newDir;
              v.trafficLane = entryZ;
              const snapped = getTrafficLanePos('x', newDir, entryZ, lane + newDir * 2.4);
              v.x = snapped.x;
              v.z = snapped.z;
              turned = true;
            } else {
              const snapped = getTrafficLanePos('z', -1, lane, entryZ - 1.5);
              v.x = snapped.x;
              v.z = snapped.z;
            }
          } else {
            const entryZ = SEATTLE_NORTH_Z;
            if (Math.random() < 0.35) {
              const newDir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
              v.trafficAxis = 'x';
              v.trafficDir = newDir;
              v.trafficLane = entryZ;
              const snapped = getTrafficLanePos('x', newDir, entryZ, lane + newDir * 2.4);
              v.x = snapped.x;
              v.z = snapped.z;
              turned = true;
            } else {
              const snapped = getTrafficLanePos('z', 1, lane, entryZ + 1.5);
              v.x = snapped.x;
              v.z = snapped.z;
            }
          }
        }
      } else if (v.isRailtownTraffic) {
        const activeLines = axis === 'x' ? RAILTOWN_AVES : RAILTOWN_STS;
        const minBound = activeLines[0];
        const maxBound = activeLines[activeLines.length - 1];
        const perpLines = axis === 'x' ? RAILTOWN_STS : RAILTOWN_AVES;
        const perpMin = perpLines[0];
        const perpMax = perpLines[perpLines.length - 1];
        const pastEdge = (dir === 1 && nextAlong >= maxBound) || (dir === -1 && nextAlong <= minBound);
        for (const cross of activeLines) {
          const crossed = (prevAlong < cross && nextAlong >= cross) || (prevAlong > cross && nextAlong <= cross);
          if (!crossed && !(pastEdge && cross === (dir === 1 ? maxBound : minBound))) continue;
          const atEdge = (dir === 1 && cross >= maxBound) || (dir === -1 && cross <= minBound);

          // Southbound straight exit back to Seattle over the railroad crossing
          if (axis === 'z' && atEdge && dir === 1 && cross === RAILTOWN_STS[RAILTOWN_STS.length - 1] && Math.random() < 0.55) {
            v.railCrossingTo = 'seattle';
            v.isRailtownTraffic = false;
            const snapped = getTrafficLanePos('z', 1, lane, cross + 1.5);
            v.x = snapped.x;
            v.z = snapped.z;
            break;
          }

          if (atEdge || Math.random() < 0.38) {
            if (axis === 'x' && lane === RAILTOWN_STS[RAILTOWN_STS.length - 1] && Math.random() < 0.38) {
              v.railCrossingTo = 'seattle';
              v.isRailtownTraffic = false;
              v.trafficAxis = 'z';
              v.trafficDir = 1;
              v.trafficLane = cross;
              const snapped = getTrafficLanePos('z', 1, cross, lane + 2.4);
              v.x = snapped.x;
              v.z = snapped.z;
              turned = true;
              break;
            }
            const newAxis: 'x' | 'z' = axis === 'x' ? 'z' : 'x';
            const curPerp = newAxis === 'x' ? v.x : v.z;
            const canPos = curPerp < perpMax - 12;
            const canNeg = curPerp > perpMin + 12;
            const newDir: 1 | -1 = canPos && canNeg ? (Math.random() < 0.5 ? 1 : -1) : canPos ? 1 : -1;
            v.trafficAxis = newAxis;
            v.trafficDir = newDir;
            v.trafficLane = cross;
            const clampedAlong = THREE.MathUtils.clamp(curPerp + newDir * 2.4, perpMin + 4, perpMax - 4);
            const snapped = getTrafficLanePos(newAxis, newDir, cross, clampedAlong);
            v.x = snapped.x;
            v.z = snapped.z;
            turned = true;
            break;
          }
        }
      } else if (v.dcCrossingTo) {
        // Stay locked cleanly in the right-hand lane across the connector highway until entering the destination city
        const targetDir: 1 | -1 = v.dcCrossingTo === 'dc' ? -1 : 1;
        if (axis !== 'x' || dir !== targetDir) {
          v.trafficAxis = 'x';
          v.trafficDir = targetDir;
        }
        const arrivedDc = v.dcCrossingTo === 'dc' && nextAlong <= DC_EAST_EDGE;
        const arrivedSeattle = v.dcCrossingTo === 'seattle' && nextAlong >= SEATTLE_WEST_EDGE;
        if (arrivedDc || arrivedSeattle) {
          v.dcCrossingTo = undefined;
          v.isDcTraffic = arrivedDc;
          const entryX = arrivedDc ? DC_EAST_EDGE : SEATTLE_WEST_EDGE;
          // 65% continue straight into the city; 35% turn north/south onto its border avenue
          if (Math.random() < 0.35) {
            const pMin = arrivedDc ? DC_EW_STS[0] : SEATTLE_NORTH_Z;
            const pMax = arrivedDc ? DC_EW_STS[DC_EW_STS.length - 1] : CITY_TRAFFIC_LINES[CITY_TRAFFIC_LINES.length - 1];
            const canPos = v.z < pMax - 12;
            const canNeg = v.z > pMin + 12;
            const newDir: 1 | -1 = canPos && canNeg ? (Math.random() < 0.5 ? 1 : -1) : canPos ? 1 : -1;
            v.trafficAxis = 'z';
            v.trafficDir = newDir;
            v.trafficLane = entryX;
            const clampedAlong = THREE.MathUtils.clamp(v.z + newDir * 2.4, pMin + 4, pMax - 4);
            const snapped = getTrafficLanePos('z', newDir, entryX, clampedAlong);
            v.x = snapped.x;
            v.z = snapped.z;
            turned = true;
          } else {
            const insideX = arrivedDc ? entryX - 1.5 : entryX + 1.5;
            const snapped = getTrafficLanePos('x', targetDir, lane, insideX);
            v.x = snapped.x;
            v.z = snapped.z;
          }
        }
      } else {
        const isDc = !!v.isDcTraffic;
        const activeLines = isDc
          ? axis === 'x'
            ? DC_NS_AVES
            : DC_EW_STS
          : axis === 'x'
            ? CITY_TRAFFIC_LINES
            : SEATTLE_EW_LINES;
        const minBound = isDc
          ? axis === 'x'
            ? DC_NS_AVES[0]
            : DC_EW_STS[0]
          : axis === 'x'
            ? CITY_TRAFFIC_LINES[0]
            : SEATTLE_NORTH_Z;
        const maxBound = isDc
          ? axis === 'x'
            ? DC_EAST_EDGE
            : DC_EW_STS[DC_EW_STS.length - 1]
          : CITY_TRAFFIC_LINES[CITY_TRAFFIC_LINES.length - 1];
        const perpMin = isDc
          ? axis === 'x'
            ? DC_EW_STS[0]
            : DC_NS_AVES[0]
          : axis === 'x'
            ? SEATTLE_NORTH_Z
            : CITY_TRAFFIC_LINES[0];
        const perpMax = isDc
          ? axis === 'x'
            ? DC_EW_STS[DC_EW_STS.length - 1]
            : DC_EAST_EDGE
          : CITY_TRAFFIC_LINES[CITY_TRAFFIC_LINES.length - 1];
        const pastEdge = (dir === 1 && nextAlong >= maxBound) || (dir === -1 && nextAlong <= minBound);
        for (const cross of activeLines) {
          const crossed = (prevAlong < cross && nextAlong >= cross) || (prevAlong > cross && nextAlong <= cross);
          if (!crossed && !(pastEdge && cross === (dir === 1 ? maxBound : minBound))) continue;
          const atEdge = (dir === 1 && cross >= maxBound) || (dir === -1 && cross <= minBound);

          // Straight-through highway trip: Seattle -> Railtown across the railroad grade crossings!
          if (!isDc && axis === 'z' && atEdge && dir === -1 && (RAILTOWN_AVES as readonly number[]).includes(lane)) {
            if (Math.random() < 0.62) {
              v.railCrossingTo = 'railtown';
              const snapped = getTrafficLanePos('z', -1, lane, SEATTLE_NORTH_Z - 1.5);
              v.x = snapped.x;
              v.z = snapped.z;
              break;
            }
          }

          // Straight-through highway trip: Seattle <-> Washington, D.C. on connector boulevards (-240, -120, -60, 0)
          if (axis === 'x' && atEdge && DC_CONNECTOR_Z.includes(lane)) {
            const canCrossToDc = !isDc && dir === -1 && cross === SEATTLE_WEST_EDGE;
            const canCrossToSeattle = isDc && dir === 1 && cross === DC_EAST_EDGE;
            if ((canCrossToDc || canCrossToSeattle) && Math.random() < 0.32) {
              v.dcCrossingTo = canCrossToDc ? 'dc' : 'seattle';
              const stepX = canCrossToDc ? SEATTLE_WEST_EDGE - 1.5 : DC_EAST_EDGE + 1.5;
              const snapped = getTrafficLanePos('x', dir, lane, stepX);
              v.x = snapped.x;
              v.z = snapped.z;
              break;
            }
          }

          if (atEdge || Math.random() < (isDc ? 0.35 : 0.14)) {
            // Turn North from Seattle's north border road (z = -420) across the railway into Railtown!
            if (!isDc && axis === 'x' && lane === SEATTLE_NORTH_Z && (RAILTOWN_AVES as readonly number[]).includes(cross) && Math.random() < 0.5) {
              v.trafficAxis = 'z';
              v.trafficDir = -1;
              v.trafficLane = cross;
              v.railCrossingTo = 'railtown';
              const snapped = getTrafficLanePos('z', -1, cross, lane - 2.4);
              v.x = snapped.x;
              v.z = snapped.z;
              turned = true;
              break;
            }
            // Border avenue turn onto a connector highway heading into the other city
            if (axis === 'z' && DC_CONNECTOR_Z.includes(cross)) {
              const onSeattleWestAve = !isDc && Math.abs(lane - SEATTLE_WEST_EDGE) < 2;
              const onDcEastAve = isDc && Math.abs(lane - DC_EAST_EDGE) < 2;
              if ((onSeattleWestAve || onDcEastAve) && Math.random() < 0.28) {
                const newDir: 1 | -1 = onSeattleWestAve ? -1 : 1;
                v.trafficAxis = 'x';
                v.trafficDir = newDir;
                v.trafficLane = cross;
                v.dcCrossingTo = onSeattleWestAve ? 'dc' : 'seattle';
                const startAlong = onSeattleWestAve ? SEATTLE_WEST_EDGE - 2.4 : DC_EAST_EDGE + 2.4;
                const snapped = getTrafficLanePos('x', newDir, cross, startAlong);
                v.x = snapped.x;
                v.z = snapped.z;
                turned = true;
                break;
              }
            }

            const newAxis: 'x' | 'z' = axis === 'x' ? 'z' : 'x';
            const curPerp = newAxis === 'x' ? v.x : v.z;
            const canPos = curPerp < perpMax - 12;
            const canNeg = curPerp > perpMin + 12;
            const newDir: 1 | -1 = canPos && canNeg ? (Math.random() < 0.5 ? 1 : -1) : canPos ? 1 : -1;
            v.trafficAxis = newAxis;
            v.trafficDir = newDir;
            v.trafficLane = cross;
            const clampedAlong = THREE.MathUtils.clamp(curPerp + newDir * 2.4, perpMin + 4, perpMax - 4);
            const snapped = getTrafficLanePos(newAxis, newDir, cross, clampedAlong);
            v.x = snapped.x;
            v.z = snapped.z;
            turned = true;
            break;
          }
        }
      }

      // Smoothly align facing yaw strictly with proper right-hand travel direction
      const targetYaw = getTrafficLaneYaw(v.trafficAxis ?? axis, v.trafficDir ?? dir);
      v.yaw = turned ? this.dampAngle(v.yaw, targetYaw, 10, dt) : this.dampAngle(v.yaw, targetYaw, 8, dt);

      // Skip costly scene transform, ground-height lookup, brake-light & wheel-spin work when far/hidden
      if (v.rig.group.visible) {
        v.rig.group.position.set(v.x, this.getSurfaceY(v.x, v.z), v.z);
        v.rig.group.rotation.set(0, v.yaw, 0);
        if (this.screen !== 'playing' || distToCamSq < 130 * 130) {
          if (v.rig.taillights) {
            const emissive = slowDown ? 2.8 : 0.7;
            for (const tl of v.rig.taillights) {
              (tl.material as THREE.MeshStandardMaterial).emissiveIntensity = emissive;
            }
          }
          for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 1.3;
          if (v.rig.trailerWheels) {
            for (const w of v.rig.trailerWheels) w.rotation.x += v.speed * dt * 1.3;
          }
        }
      }
      if (v.rig.trailerPivot) {
        v.trailerYaw = this.dampAngle(v.trailerYaw, v.yaw, 2.2, dt);
        v.rig.trailerPivot.rotation.y = THREE.MathUtils.clamp(
          ((v.trailerYaw - v.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI,
          -0.95,
          0.95
        );
      }
      if (v.isPolice && v.rig.sirenRed && v.rig.sirenBlue) {
        this.updatePoliceLightbar(v, dt, this.wantedStars > 0);
      } else if ((v.kind === 'firetruck' || v.kind === 'ambulance') && v.rig.sirenRed && v.rig.sirenBlue) {
        this.updatePoliceLightbar(v, dt, true);
      }
    }
  }

  private updatePoliceAi(dt: number): void {
    let anyPoliceSees = false;
    let policeArresting = false;
    for (const v of this.vehicles) {
      if (!v.isPolice || v === this.currentVehicle || v.destroyed || v.isTraffic) continue;

      if (v.rig.sirenRed && v.rig.sirenBlue) {
        this.updatePoliceLightbar(v, dt, this.wantedStars > 0);
      }

      if (this.wantedStars === 0) continue;

      const dx = this.px - v.x;
      const dz = this.pz - v.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 110) anyPoliceSees = true;

      // Scrambled pursuing Interceptor Fighter Jets (chase & shoot down C-130 / Blackhawk / F-22 / F-18 / F-16!)
      if (v.isInterceptorJet) {
        const cv = this.currentVehicle;
        const targetX = cv ? cv.x : this.px;
        const targetY = cv ? cv.y : this.py;
        const targetZ = cv ? cv.z : this.pz;
        const orbitAng = this.worldTime * 0.55 + v.id * 2.1;
        const weaveRad = 78 + (v.id % 2) * 26;
        const aimX = targetX + Math.cos(orbitAng) * weaveRad;
        const aimZ = targetZ + Math.sin(orbitAng) * weaveRad;
        const groundBelow = this.getSurfaceY(v.x, v.z);
        const aimY = Math.max(groundBelow + 28, targetY + 8 + Math.sin(orbitAng * 1.3) * 8);

        const desiredYaw = Math.atan2(aimX - v.x, aimZ - v.z);
        let yawDiff = desiredYaw - v.yaw;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        v.yaw += THREE.MathUtils.clamp(yawDiff, -2.0 * dt, 2.0 * dt);
        v.roll = THREE.MathUtils.damp(v.roll, THREE.MathUtils.clamp(-yawDiff * 1.25, -0.82, 0.82), 3.6, dt);
        const desiredPitch = THREE.MathUtils.clamp((aimY - v.y) * 0.018, -0.45, 0.45);
        v.pitch = THREE.MathUtils.damp(v.pitch, desiredPitch, 2.8, dt);

        const cruiseSpd = cv && isFighterJetKind(cv.kind) ? 128 : 98;
        v.speed = THREE.MathUtils.damp(v.speed, cruiseSpd, 1.4, dt);
        v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.yaw) * v.speed * dt, -1840, 1020);
        v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.yaw) * v.speed * dt, -920, 920);
        v.y = THREE.MathUtils.clamp(v.y + Math.sin(v.pitch) * v.speed * dt, Math.max(32, groundBelow + 24), 310);

        v.rig.group.position.set(v.x, v.y, v.z);
        v.rig.group.rotation.order = 'YXZ';
        v.rig.group.rotation.set(-v.pitch, v.yaw, v.roll);

        const d3 = Math.hypot(targetX - v.x, targetY - v.y, targetZ - v.z);
        if (d3 < 260) anyPoliceSees = true;

        v.fireCooldown -= dt;
        if (
          v.fireCooldown <= 0 &&
          d3 < 225 &&
          cv &&
          isShootDownTargetAircraft(cv.kind) &&
          !cv.engineFailed &&
          cv.y > this.getSurfaceY(cv.x, cv.z) + 4.0
        ) {
          v.fireCooldown = 1.45 + Math.random() * 0.55;
          const startPt = new THREE.Vector3(v.x, v.y, v.z);
          const endPt = new THREE.Vector3(
            targetX + (Math.random() - 0.5) * 4,
            targetY + (Math.random() - 0.5) * 2.5,
            targetZ + (Math.random() - 0.5) * 4
          );
          this.spawnTracer(startPt, endPt, 0xff6b22);
          if (Math.random() < 0.78) {
            cv.jetHitsTaken = (cv.jetHitsTaken ?? 0) + 1;
            const maxHits = isC130Kind(cv.kind) ? 5 : cv.kind === 'f22' ? 4 : 3;
            this.screenShake = Math.max(this.screenShake, 0.28);
            this.audio.playCrash(0.28);
            this.spawnSmokePuff(targetX, targetY + 1.4, targetZ, Math.random() < 0.5 ? 0xf97316 : 0x334155);
            if (cv.jetHitsTaken >= maxHits) {
              this.triggerAircraftEngineFailure(cv);
            } else {
              this.showToast(
                `Hit by fighter jet! (${cv.jetHitsTaken}/${maxHits}) — Evade!`,
                1.8
              );
            }
          }
        }
        continue;
      }

      if (isHeliKind(v.kind)) {
        const isBh = v.kind === 'blackhawk';
        const orbitAngle = this.worldTime * (isBh ? 0.72 : 0.56) + v.id * 1.57;
        const orbitRadius = (isBh ? 44 : 38) + (v.id % 4) * 7;
        const tx = this.px + Math.cos(orbitAngle) * orbitRadius;
        const tz = this.pz + Math.sin(orbitAngle) * orbitRadius;
        const ty = Math.max((isBh ? 52 : 42) + (v.id % 4) * 4, this.py + 36);
        v.x = THREE.MathUtils.damp(v.x, tx, isBh ? 1.8 : 1.4, dt);
        v.z = THREE.MathUtils.damp(v.z, tz, isBh ? 1.8 : 1.4, dt);
        v.y = THREE.MathUtils.damp(v.y, ty, 1.6, dt);
        v.yaw = Math.atan2(this.px - v.x, this.pz - v.z);
        v.rig.group.position.set(v.x, v.y, v.z);
        v.rig.group.rotation.y = v.yaw;
        if (v.rig.mainRotor) v.rig.mainRotor.rotation.y += dt * (isBh ? 36 : 32);
        if (v.rig.tailRotor) v.rig.tailRotor.rotation.x += dt * 44;
        v.fireCooldown -= dt;
        if (v.fireCooldown <= 0 && dist < 120) {
          v.fireCooldown = isBh ? 0.42 : 1.1;
          const targetPt = new THREE.Vector3(
            this.px + (Math.random() - 0.5) * (isBh ? 5 : 4),
            this.py + 1,
            this.pz + (Math.random() - 0.5) * (isBh ? 5 : 4)
          );
          this.spawnTracer(new THREE.Vector3(v.x, v.y - 1, v.z), targetPt, isBh ? 0xf97316 : 0xfbbf24);
          if (isBh && Math.random() < 0.16) {
            this.spawnExplosion(targetPt.x, targetPt.y, targetPt.z, 7, 12);
          } else if (Math.random() < (isBh ? 0.52 : 0.42)) {
            this.applyPoliceShotToTarget(isBh ? 8 : 5 + this.wantedStars);
          }
        }
        continue;
      }

      if (v.pinned) continue;

      const isTank = v.kind === 'tank';
      const isSwatVeh = v.kind === 'swat' || v.kind === 'swat_van';
      const targetYaw = Math.atan2(dx, dz);

      // Gentle separation vector away from fellow police vehicles so they don't clip into one another
      let sepX = 0;
      let sepZ = 0;
      for (const other of this.vehicles) {
        if (other === v || !other.isPolice || other.destroyed || other.isTraffic) continue;
        const odx = v.x - other.x;
        const odz = v.z - other.z;
        const od = Math.hypot(odx, odz);
        if (od > 0.05 && od < (isTank ? 11 : 8.5)) {
          const push = (1 - od / (isTank ? 11 : 8.5)) * 1.4;
          sepX += (odx / od) * push;
          sepZ += (odz / od) * push;
        }
      }

      // Compute realistic stopping & braking behavior
      const stopRadius = isTank ? 24 : isSwatVeh ? 16 : 13.5;
      const brakeRadius = isTank ? 36 : 26;
      const playerMovingFast = this.currentVehicle && Math.abs(this.currentVehicle.speed) > 12;

      // Once officers/SWAT have stepped out of a stopped car, keep it parked unless the player drives far away
      if (!isTank && v.policeExited) {
        v.speed = THREE.MathUtils.damp(v.speed, 0, 5.5, dt);
        v.pitch = THREE.MathUtils.damp(v.pitch, 0, 6.0, dt);
        v.roll = THREE.MathUtils.damp(v.roll, 0, 6.0, dt);
        v.rig.group.rotation.set(v.pitch, v.yaw, v.roll);
        if (v.rig.taillights) {
          for (const tl of v.rig.taillights) {
            (tl.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6;
          }
        }
        // Only re-pursue if the player flees far away in a vehicle
        if (dist > 48 && playerMovingFast) {
          v.policeExited = false;
          v.policeStopTimer = 0;
        }
        const canArrestParked = !this.currentVehicle || (!VEHICLE_SPECS[this.currentVehicle.kind].isAircraft && Math.abs(this.currentVehicle.speed) < 12);
        if (canArrestParked && dist < (this.currentVehicle ? 13 : 11) && this.wantedStars >= 1) {
          policeArresting = true;
        }
        continue;
      }

      // Smooth steering toward player + slight angled intercept stop when braking
      const desiredMoveYaw = Math.atan2(dx + sepX * 6, dz + sepZ * 6);
      const turnRate = isTank ? 0.95 : 2.35;
      const prevYaw = v.yaw;
      const prevSpeed = v.speed;
      v.yaw = this.dampAngle(v.yaw, desiredMoveYaw, turnRate, dt);
      const yawDelta = (((v.yaw - prevYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI) / Math.max(dt, 0.008);

      // Realistic speed profile: accelerate smoothly, slow to brake cleanly at stopRadius
      const maxCruise = isTank ? 9.5 : isSwatVeh ? 19.5 : 21.5 + Math.min(this.wantedStars, 5) * 1.4;
      let targetSpeed = maxCruise;
      if (dist <= stopRadius && !playerMovingFast) {
        targetSpeed = 0;
      } else if (dist < brakeRadius && !playerMovingFast) {
        const t = Math.max(0, (dist - stopRadius) / Math.max(1, brakeRadius - stopRadius));
        targetSpeed = maxCruise * t;
      } else if (Math.abs(yawDelta) > 1.2) {
        targetSpeed *= 0.68; // Slow down smoothly when cornering hard
      }

      const braking = targetSpeed < v.speed - 0.8;
      v.speed = THREE.MathUtils.damp(v.speed, targetSpeed, braking ? 3.8 : 2.0, dt);

      const nx = v.x + Math.sin(v.yaw) * v.speed * dt;
      const nz = v.z + Math.cos(v.yaw) * v.speed * dt;
      const res = this.resolveCollisions(nx, nz, v.y, isTank ? 2.8 : 1.9);
      if (res.hit && v.speed > 1.5) {
        // Obstacle avoidance: smoothly steer around buildings instead of ramming straight into walls
        v.yaw += (v.avoidDir ?? 1) * 1.45 * dt;
        v.speed *= 0.82;
      }
      v.x = res.x;
      v.z = res.z;
      v.y = this.getSurfaceY(v.x, v.z);

      // Realistic chassis nose-dive on braking & body roll when turning
      const accel = (v.speed - prevSpeed) / Math.max(dt, 0.008);
      const targetPitch = THREE.MathUtils.clamp(-accel * 0.0032, -0.06, 0.065);
      const targetRoll = THREE.MathUtils.clamp(yawDelta * v.speed * 0.0038, -0.08, 0.08);
      v.pitch = THREE.MathUtils.damp(v.pitch, isTank ? targetPitch * 0.4 : targetPitch, 6.0, dt);
      v.roll = THREE.MathUtils.damp(v.roll, isTank ? 0 : targetRoll, 6.0, dt);

      v.rig.group.position.set(v.x, v.y, v.z);
      v.rig.group.rotation.set(v.pitch, v.yaw, v.roll);
      for (const w of v.rig.wheels) w.rotation.x += v.speed * dt * 1.15;

      if (v.rig.taillights) {
        const tlEm = braking || v.speed < 0.8 ? 2.9 : 0.75;
        for (const tl of v.rig.taillights) {
          (tl.material as THREE.MeshStandardMaterial).emissiveIntensity = tlEm;
        }
      }

      if (isTank && v.rig.turret) {
        const relTarget = targetYaw - v.yaw;
        v.rig.turret.rotation.y = this.dampAngle(v.rig.turret.rotation.y, relTarget, 2.0, dt);
      }

      // === REALISTIC POLICE / SWAT DEPLOYMENT: Step out of car when stopped near player! ===
      if (!isTank && !v.policeExited && v.speed < 1.8 && dist < stopRadius + 10) {
        v.policeStopTimer = (v.policeStopTimer ?? 0) + dt;
        if (v.policeStopTimer >= 0.45) {
          v.policeExited = true;
          v.speed = 0;
          const doorSideX = -Math.cos(v.yaw) * 2.15;
          const doorSideZ = Math.sin(v.yaw) * 2.15;
          if (isSwatVeh) {
            const activeSwat = this.npcs.filter((n) => n.role === 'swat' && !n.dead).length;
            if (activeSwat < 6) {
              const s1 = this.spawnNpc('swat', v.x + doorSideX, v.z + doorSideZ);
              s1.yaw = targetYaw;
              if (activeSwat + 1 < 6) {
                const s2 = this.spawnNpc('swat', v.x - doorSideX, v.z - doorSideZ);
                s2.yaw = targetYaw;
              }
              this.showToast('SWAT officers exited tactical truck!', 2.2);
            }
          } else {
            const activeCops = this.npcs.filter((n) => n.role === 'police' && !n.dead).length;
            if (activeCops < 6) {
              const cop = this.spawnNpc('police', v.x + doorSideX, v.z + doorSideZ);
              cop.yaw = targetYaw;
              this.showToast('Police officer stepped out of car!', 2.0);
            }
          }
        }
      } else {
        v.policeStopTimer = 0;
      }

      // Police / SWAT / Tank firing & close-range arrest!
      v.fireCooldown -= dt;
      if (isTank) {
        if (dist < 85 && v.fireCooldown <= 0) {
          v.fireCooldown = 3.2;
          const aimX = this.px + (Math.random() - 0.5) * 6;
          const aimZ = this.pz + (Math.random() - 0.5) * 6;
          const aimY = this.getSurfaceY(aimX, aimZ);
          this.spawnTracer(new THREE.Vector3(v.x, v.y + 2.1, v.z), new THREE.Vector3(aimX, aimY + 1, aimZ), 0xff6b22);
          this.spawnExplosion(aimX, aimY, aimZ, 8.5, 22);
          if (Math.hypot(this.px - aimX, this.pz - aimZ) < 9) this.applyPoliceShotToTarget(16);
        }
      } else {
        if (dist < 44 && v.fireCooldown <= 0 && this.wantedStars >= 1 && !v.policeExited) {
          v.fireCooldown = Math.max(0.65, 1.6 - this.wantedStars * 0.16);
          this.spawnTracer(new THREE.Vector3(v.x, v.y + 1.5, v.z), new THREE.Vector3(this.px, this.py + 1.2, this.pz), 0x60a5fa);
          if (Math.random() < 0.42) this.applyPoliceShotToTarget(4 + this.wantedStars);
        }
        const canArrest = !this.currentVehicle || (!VEHICLE_SPECS[this.currentVehicle.kind].isAircraft && Math.abs(this.currentVehicle.speed) < 12);
        if (canArrest && dist < (this.currentVehicle ? 13 : 11) && this.wantedStars >= 1) {
          policeArresting = true;
        }
      }
    }

    // Foot Police & SWAT officers can also corner and arrest you!
    if (this.wantedStars >= 1) {
      const canArrest = !this.currentVehicle || (!VEHICLE_SPECS[this.currentVehicle.kind].isAircraft && Math.abs(this.currentVehicle.speed) < 12);
      for (const n of this.npcs) {
        if (n.dead || n.fainted || (n.role !== 'police' && n.role !== 'swat')) continue;
        const d = Math.hypot(this.px - n.x, this.pz - n.z);
        if (d < 85) anyPoliceSees = true;
        if (canArrest && d < 10.5) policeArresting = true;
      }
    }

    if (policeArresting) {
      const rate = this.currentVehicle ? 0.34 : 0.45;
      this.bustProgress = Math.min(1, this.bustProgress + rate * dt);
      if (this.bustProgress >= 1) {
        this.bustProgress = 0;
        this.triggerBusted();
        return;
      }
    } else {
      this.bustProgress = Math.max(0, this.bustProgress - 0.65 * dt);
    }

    if (anyPoliceSees) {
      this.timeSinceSeen = 0;
    } else if (this.wantedStars > 0) {
      this.timeSinceSeen += dt;
    }
  }

  private updatePoliceLightbar(v: VehicleEntity, dt: number, active: boolean): void {
    if (!v.rig.sirenRed || !v.rig.sirenBlue) return;
    v.sirenTimer += dt * 10;
    const redOn = active && Math.sin(v.sirenTimer) > 0;
    const blueOn = active && !redOn;
    (v.rig.sirenRed.material as THREE.MeshStandardMaterial).emissiveIntensity = redOn ? 3.5 : 0.25;
    (v.rig.sirenBlue.material as THREE.MeshStandardMaterial).emissiveIntensity = blueOn ? 3.5 : 0.25;
  }

  private updateWantedDecay(dt: number): void {
    if (this.wantedStars === 0) return;
    this.policeCheckAccum += dt;
    if (this.policeCheckAccum >= 3.5) {
      this.policeCheckAccum = 0;
      this.ensurePoliceResponse();
    }
    if (this.timeSinceSeen > 16.5) {
      this.timeSinceSeen = 0;
      if (this.missionMinStars >= 5) {
        this.ensurePoliceResponse();
        return;
      }
      if (this.wantedEscapes === 0) {
        this.wantedEscapes = 1;
        this.recalcWantedStars();
        this.showToast('Ran away from police! Escalated to ★★★★ 4 Stars!', 4.2);
      } else if (this.wantedEscapes === 1) {
        this.wantedEscapes = 2;
        this.recalcWantedStars();
        this.showToast('Ran away again! Escalated to ★★★★★ 5 Stars!', 4.5);
      } else {
        this.showToast('Evaded full pursuit — Wanted level cleared!');
        this.clearWanted();
      }
    }
  }

  private updateNpcs(dt: number): void {
    // Keep a lively sidewalk crowd (150 pedestrians) across the expanded Seattle grid
    this.civRespawnAccum += dt;
    if (this.civRespawnAccum > 1.8) {
      this.civRespawnAccum = 0;
      const aliveCivs = this.npcs.filter(
        (n) => n.role === 'civilian' && !n.dead && !n.isDcCivilian && !n.isRailtownCivilian && !n.isBeachCivilian
      ).length;
      if (aliveCivs < 210) {
        const axis: 'x' | 'z' = Math.random() < 0.5 ? 'x' : 'z';
        const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
        const side: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
        // Pick nearest city avenue near player so fresh pedestrians always stroll right past nearby buildings
        const roadPool = axis === 'x' ? SEATTLE_EW_LINES : CITY_TRAFFIC_LINES;
        let road = roadPool[0];
        let bestD = Infinity;
        const refCoord = axis === 'x' ? this.pz : this.px;
        for (const r of roadPool) {
          const d = Math.abs(r - refCoord);
          if (d < bestD && Math.random() < 0.85) {
            bestD = d;
            road = r;
          }
        }
        const swOff = getSidewalkOffset(road);
        const along = THREE.MathUtils.clamp(
          (axis === 'x' ? this.px : this.pz) + (Math.random() < 0.5 ? 1 : -1) * (48 + Math.random() * 45),
          axis === 'x' ? -590 : SEATTLE_NORTH_Z + 12,
          170
        );
        const rx = axis === 'x' ? along : road + side * swOff;
        const rz = axis === 'x' ? road + side * swOff : along;
        const npc = this.spawnNpc('civilian', rx, rz);
        npc.sidewalkAxis = axis;
        npc.sidewalkDir = dir;
        npc.sidewalkRoad = road;
        npc.sidewalkSide = side;
        npc.yaw = getTrafficLaneYaw(axis, dir);
      }
    }

    for (const n of this.npcs) {
      if (n.dead) {
        n.deadTimer += dt;
        n.rig.group.rotation.x = THREE.MathUtils.damp(n.rig.group.rotation.x, Math.PI / 2, 6, dt);
        continue;
      }

      if (n.fainted) {
        n.faintTimer = (n.faintTimer ?? 0) + dt;
        n.rig.group.rotation.x = THREE.MathUtils.damp(n.rig.group.rotation.x, Math.PI / 2, 5.5, dt);
        n.rig.leftArm.rotation.x = THREE.MathUtils.damp(n.rig.leftArm.rotation.x, 0.2, 5, dt);
        n.rig.rightArm.rotation.x = THREE.MathUtils.damp(n.rig.rightArm.rotation.x, 0.2, 5, dt);
        n.rig.leftLeg.rotation.x = THREE.MathUtils.damp(n.rig.leftLeg.rotation.x, 0.05, 5, dt);
        n.rig.rightLeg.rotation.x = THREE.MathUtils.damp(n.rig.rightLeg.rotation.x, -0.05, 5, dt);
        // Non-lethal knockouts stay unconscious for 60s before gently waking up
        if (n.faintTimer >= 60 && !n.missionOwned) {
          n.fainted = false;
          n.faintTimer = 0;
          n.meleeKo = 0;
          n.reactTimer = 0;
          n.countedCrime = false;
        }
        continue;
      }

      if ((n.reactTimer ?? 0) > 0) {
        n.reactTimer = Math.max(0, (n.reactTimer ?? 0) - dt);
        n.rig.group.rotation.x = THREE.MathUtils.damp(n.rig.group.rotation.x, -0.22, 8, dt);
        n.rig.group.rotation.y = n.reactYaw ?? n.yaw;
        n.rig.group.position.set(n.x, this.getSurfaceY(n.x, n.z), n.z);
        const wobble = Math.sin(this.worldTime * 22 + n.id) * 0.14;
        n.rig.leftArm.rotation.x = -2.1 + wobble;
        n.rig.rightArm.rotation.x = -2.1 - wobble;
        n.rig.leftLeg.rotation.x = THREE.MathUtils.damp(n.rig.leftLeg.rotation.x, 0.18, 8, dt);
        n.rig.rightLeg.rotation.x = THREE.MathUtils.damp(n.rig.rightLeg.rotation.x, -0.18, 8, dt);
        continue;
      }

      // Restore upright posture & arm pose after recovering from a punch/bat reaction or faint
      n.rig.group.rotation.x = THREE.MathUtils.damp(n.rig.group.rotation.x, 0, 6, dt);
      if (n.role === 'civilian') {
        n.rig.leftArm.rotation.x = THREE.MathUtils.damp(n.rig.leftArm.rotation.x, 0, 6, dt);
        n.rig.rightArm.rotation.x = THREE.MathUtils.damp(n.rig.rightArm.rotation.x, 0, 6, dt);
      } else {
        n.rig.leftArm.rotation.x = THREE.MathUtils.damp(n.rig.leftArm.rotation.x, 0, 6, dt);
        n.rig.rightArm.rotation.x = THREE.MathUtils.damp(n.rig.rightArm.rotation.x, -1.48, 6, dt);
      }

      const dx = this.px - n.x;
      const dz = this.pz - n.z;
      const dist = Math.hypot(dx, dz);

      if (n.role === 'syndicate' || n.role === 'boss' || n.role === 'swat' || n.role === 'police') {
        const isSwat = n.role === 'swat';
        const isPolice = n.role === 'police';
        if ((isSwat || isPolice) && this.wantedStars === 0) continue;
        n.yaw = Math.atan2(dx, dz);
        const stopDist = isPolice ? 3.2 : isSwat ? 5.5 : 11;
        if (dist < (isSwat || isPolice ? 105 : 75) && dist > stopDist) {
          const spd = n.role === 'boss' ? 5.2 : isSwat ? 6.0 : isPolice ? 5.4 : 4.2;
          const res = this.resolveCollisions(n.x + Math.sin(n.yaw) * spd * dt, n.z + Math.cos(n.yaw) * spd * dt, n.y, 0.6);
          n.x = res.x;
          n.z = res.z;
          n.y = this.getSurfaceY(n.x, n.z);
          n.walkPhase += dt * (isSwat || isPolice ? 9.5 : 7);
          const swing = Math.sin(n.walkPhase) * 0.42;
          n.rig.leftLeg.rotation.x = swing;
          n.rig.rightLeg.rotation.x = -swing;
        }
        n.fireCooldown -= dt;
        const maxShootDist = isPolice ? 52 : isSwat ? 76 : 62;
        if (dist < maxShootDist && n.fireCooldown <= 0 && !(isPolice && dist < 8.5)) {
          n.fireCooldown = n.role === 'boss' ? 0.6 : isSwat ? 0.48 + Math.random() * 0.25 : isPolice ? 0.85 + Math.random() * 0.35 : 1.05 + Math.random() * 0.4;
          const from = new THREE.Vector3(n.x, n.y + 1.4, n.z);
          const to = new THREE.Vector3(this.px + (Math.random() - 0.5) * 1.8, this.py + 1.2, this.pz + (Math.random() - 0.5) * 1.8);
          this.spawnTracer(from, to, isSwat || isPolice ? 0x93c5fd : 0xff5a36);
          const diffScale = this.options.difficulty === 'hard' ? 1.35 : this.options.difficulty === 'story' ? 0.6 : 1.0;
          if (Math.random() < (isSwat ? 0.52 : isPolice ? 0.38 : 0.48)) {
            const dmg = (n.role === 'boss' ? 10 : isSwat ? 7 : isPolice ? 4 : 6) * diffScale;
            if (isSwat || isPolice) this.applyPoliceShotToTarget(dmg);
            else this.damagePlayer(dmg);
          }
        }
        n.rig.group.position.set(n.x, n.y, n.z);
        n.rig.group.rotation.y = n.yaw;
      } else {
        // Beachgoers stay on Emerald Beach (relaxing facing the ocean or strolling boardwalk/sand)
        if (n.isBeachCivilian) {
          if (n.beachMode === 'relax') {
            // Gentle sway gazing out toward Costa Concordia on the ocean
            n.yaw = Math.PI / 2 + Math.sin(this.worldTime * 0.5 + n.id) * 0.22;
            n.rig.group.position.set(n.x, this.getSurfaceY(n.x, n.z), n.z);
            n.rig.group.rotation.y = n.yaw;
            n.rig.leftLeg.rotation.x = 0;
            n.rig.rightLeg.rotation.x = 0;
          } else {
            const bDir = n.sidewalkDir ?? 1;
            const bSpeed = n.beachMode === 'walk_boardwalk' ? 1.65 : 1.35;
            let nextZ = n.z + bDir * bSpeed * dt;
            if (nextZ >= BEACH_BOUNDS.maxZ - 18) {
              nextZ = BEACH_BOUNDS.maxZ - 18;
              n.sidewalkDir = -1;
            } else if (nextZ <= BEACH_BOUNDS.minZ + 18) {
              nextZ = BEACH_BOUNDS.minZ + 18;
              n.sidewalkDir = 1;
            }
            const res = this.resolveCollisions(n.x, nextZ, this.getSurfaceY(n.x, nextZ), 0.45);
            if (!res.hit) {
              n.z = nextZ;
            } else {
              n.sidewalkDir = (bDir * -1) as 1 | -1;
            }
            n.yaw = (n.sidewalkDir ?? 1) > 0 ? 0 : Math.PI;
            n.rig.group.position.set(n.x, this.getSurfaceY(n.x, n.z), n.z);
            n.rig.group.rotation.y = n.yaw;
            if (dist < 160) {
              n.walkPhase += dt * 4.8;
              const swing = Math.sin(n.walkPhase) * 0.32;
              n.rig.leftLeg.rotation.x = swing;
              n.rig.rightLeg.rotation.x = -swing;
            }
          }
          continue;
        }
        // Civilians calmly walk straight along building sidewalks, turning smoothly at block corners
        const speed = 1.75;
        if (n.sidewalkAxis && n.sidewalkDir && n.sidewalkRoad !== undefined && n.sidewalkSide) {
          const axis = n.sidewalkAxis;
          const dir = n.sidewalkDir;
          const road = n.sidewalkRoad;
          const side = n.sidewalkSide;
          const swOff = n.isRailtownCivilian ? 10.2 : getSidewalkOffset(road);
          const prevAlong = axis === 'x' ? n.x : n.z;
          const nextAlong = prevAlong + dir * speed * dt;
          const nx = axis === 'x' ? nextAlong : road + side * swOff;
          const nz = axis === 'x' ? road + side * swOff : nextAlong;

          // Keep strictly inside city bounds (Seattle trimmed grid, Railtown grid, OR Washington, D.C. grid)
          const minSw = n.isRailtownCivilian
            ? axis === 'x'
              ? RAILTOWN_AVES[0]
              : RAILTOWN_STS[0]
            : n.isDcCivilian
              ? axis === 'x'
                ? -1040
                : -300
              : axis === 'x'
                ? CITY_TRAFFIC_LINES[0]
                : SEATTLE_NORTH_Z;
          const maxSw = n.isRailtownCivilian
            ? axis === 'x'
              ? RAILTOWN_AVES[RAILTOWN_AVES.length - 1]
              : RAILTOWN_STS[RAILTOWN_STS.length - 1]
            : n.isDcCivilian
              ? axis === 'x'
                ? -740
                : 60
              : CITY_TRAFFIC_LINES[CITY_TRAFFIC_LINES.length - 1];
          const crossLines = n.isRailtownCivilian
            ? axis === 'x'
              ? RAILTOWN_AVES
              : RAILTOWN_STS
            : n.isDcCivilian
              ? axis === 'x'
                ? [-1040, -980, -920, -800, -740]
                : [-300, -240, -120, -60, 0, 60]
              : axis === 'x'
                ? CITY_TRAFFIC_LINES
                : SEATTLE_EW_LINES;
          const atEdge = (dir === 1 && nextAlong >= maxSw - swOff) || (dir === -1 && nextAlong <= minSw + swOff);
          if (atEdge) {
            n.sidewalkDir = (dir * -1) as 1 | -1;
          } else {
            const res = this.resolveCollisions(nx, nz, n.y, 0.45);
            if (!res.hit) {
              n.x = nx;
              n.z = nz;
            } else {
              n.sidewalkDir = (dir * -1) as 1 | -1;
            }
            for (const cross of crossLines) {
              const crossed = (prevAlong < cross && nextAlong >= cross) || (prevAlong > cross && nextAlong <= cross);
              if (crossed && Math.random() < (n.isDcCivilian || n.isRailtownCivilian ? 0.32 : 0.16)) {
                const newAxis: 'x' | 'z' = axis === 'x' ? 'z' : 'x';
                const newSide: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
                const newOff = n.isRailtownCivilian ? 10.2 : getSidewalkOffset(cross);
                const newMin = n.isRailtownCivilian
                  ? newAxis === 'x'
                    ? RAILTOWN_AVES[0]
                    : RAILTOWN_STS[0]
                  : n.isDcCivilian
                    ? newAxis === 'x'
                      ? -1040
                      : -300
                    : newAxis === 'x'
                      ? CITY_TRAFFIC_LINES[0]
                      : SEATTLE_NORTH_Z;
                const newMax = n.isRailtownCivilian
                  ? newAxis === 'x'
                    ? RAILTOWN_AVES[RAILTOWN_AVES.length - 1]
                    : RAILTOWN_STS[RAILTOWN_STS.length - 1]
                  : n.isDcCivilian
                    ? newAxis === 'x'
                      ? -740
                      : 60
                    : maxSw;
                n.sidewalkAxis = newAxis;
                n.sidewalkRoad = cross;
                n.sidewalkSide = newSide;
                n.sidewalkDir = (cross >= newMax ? -1 : cross <= newMin ? 1 : Math.random() < 0.5 ? 1 : -1) as 1 | -1;
                if (newAxis === 'x') n.z = cross + newSide * newOff;
                else n.x = cross + newSide * newOff;
                break;
              }
            }
          }
          n.yaw = getTrafficLaneYaw(n.sidewalkAxis, n.sidewalkDir);
        } else {
          n.patrolAngle += dt * 0.25;
          const res = this.resolveCollisions(
            n.x + Math.cos(n.patrolAngle) * speed * dt,
            n.z + Math.sin(n.patrolAngle) * speed * dt,
            n.y,
            0.5
          );
          if (!res.hit) {
            n.x = res.x;
            n.z = res.z;
          } else {
            n.patrolAngle += Math.PI * 0.7;
          }
          n.yaw = Math.atan2(Math.cos(n.patrolAngle), Math.sin(n.patrolAngle));
        }

        n.rig.group.position.set(n.x, this.getSurfaceY(n.x, n.z), n.z);
        n.rig.group.rotation.y = n.yaw;
        // Skip limb-swing math for distant pedestrians (>160m) to keep framerate silky smooth
        if (dist < 160) {
          n.walkPhase += dt * 5.4;
          const swing = Math.sin(n.walkPhase) * 0.36;
          n.rig.leftLeg.rotation.x = swing;
          n.rig.rightLeg.rotation.x = -swing;
        }
      }
    }
  }

  // === COMBAT ===

  private fireCurrentWeapon(): void {
    if (this.jailTimer > 0) return;
    const w = WEAPON_LIST[this.weaponIdx];
    const isMelee = w.id === 'unarmed' || w.id === 'bat';
    if (!isMelee && this.magAmmo[w.id] <= 0) {
      this.startReload();
      return;
    }
    this.audio.unlock();
    this.audio.playGunshot(w.id);
    this.fireCooldown = 1 / w.fireRate;
    if (isMelee) {
      this.swingAnim = 1.0;
    } else {
      this.magAmmo[w.id]--;
      this.screenShake = Math.max(
        this.screenShake,
        w.id === 'rpg' || w.id === 'bazooka' ? 0.62 : w.id === 'shotgun' || w.id === 'revolver' ? 0.28 : w.id === 'mg' ? 0.14 : 0.1
      );
      if (this.magAmmo[w.id] === 0 && this.reserveAmmo[w.id] > 0) this.startReload();
    }

    // Aim direction straight from camera forward
    _forward.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const origin = _v1.set(this.px, this.py + 1.45, this.pz);

    // Throwable Frag Grenade arc!
    if (w.id === 'grenade') {
      const mesh = createWeaponModel('grenade');
      mesh.scale.setScalar(1.45);
      const blinkMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
      const blinkDot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), blinkMat);
      blinkDot.position.set(0, 0.18, 0.08);
      mesh.add(blinkDot);
      mesh.position.set(origin.x + _forward.x * 0.9, origin.y + 0.35, origin.z + _forward.z * 0.9);
      this.scene.add(mesh);
      this.grenades.push({
        mesh,
        x: mesh.position.x,
        y: mesh.position.y,
        z: mesh.position.z,
        vx: _forward.x * 23,
        vy: Math.max(4.5, _forward.y * 18 + 6.5),
        vz: _forward.z * 23,
        fuse: 2.05,
        blinkMat,
      });
      return;
    }

    // Aim direction straight from camera forward (zero-offset optical ray when Sniper Scoped!)
    const sniperShot = w.id === 'sniper' && this.sniperScoped;
    const spreadScale = sniperShot ? 0.0 : this.aiming ? 0.35 : 1.0;
    if (sniperShot || this.firstPerson) {
      origin.copy(this.camera.position);
    }

    // Shooting alone does NOT trigger wanted stars (kills/car thefts/crimes do)
    for (let p = 0; p < w.pellets; p++) {
      const dir = _v2.copy(_forward);
      dir.x += (Math.random() - 0.5) * w.spread * spreadScale;
      dir.y += (Math.random() - 0.5) * w.spread * spreadScale;
      dir.z += (Math.random() - 0.5) * w.spread * spreadScale;
      dir.normalize();

      const endPoint = _v3.copy(origin).addScaledVector(dir, w.range);
      let hitNpc: NpcEntity | null = null;
      let hitVeh: VehicleEntity | null = null;
      let bestDist = w.range;

      // Test NPCs (slightly wider assist on mobile touch)
      const npcHitRadius = w.id === 'rpg' || w.id === 'bazooka' ? 3.0 : w.id === 'bat' ? 2.1 : sniperShot ? 1.35 : this.touchActiveMode ? 1.9 : 1.15;
      for (const n of this.npcs) {
        if (n.dead || n.fainted || !n.rig.group.visible) continue;
        const toN = new THREE.Vector3(n.x - origin.x, n.y + 1.0 - origin.y, n.z - origin.z);
        const proj = toN.dot(dir);
        if (proj > 0 && proj < bestDist) {
          const perp = toN.addScaledVector(dir, -proj).length();
          if (perp < npcHitRadius) {
            bestDist = proj;
            hitNpc = n;
            hitVeh = null;
          }
        }
      }

      // Test vehicles
      for (const v of this.vehicles) {
        if (v.destroyed || !v.rig.group.visible) continue;
        const toV = new THREE.Vector3(v.x - origin.x, v.y + 1.3 - origin.y, v.z - origin.z);
        const proj = toV.dot(dir);
        if (proj > 0 && proj < bestDist) {
          const perp = toV.addScaledVector(dir, -proj).length();
          if (perp < 2.6) {
            bestDist = proj;
            hitVeh = v;
            hitNpc = null;
          }
        }
      }

      endPoint.copy(origin).addScaledVector(dir, bestDist);

      if (!isMelee) {
        this.spawnTracer(
          origin.clone().addScaledVector(_forward, 0.8),
          endPoint.clone(),
          w.id === 'rpg' || w.id === 'bazooka' ? 0xf97316 : 0xfde68a
        );
      }

      if (w.explosiveRadius) {
        this.spawnExplosion(endPoint.x, endPoint.y, endPoint.z, w.explosiveRadius, w.damage);
      } else if (hitNpc) {
        if (isMelee) {
          this.meleeHitNpc(hitNpc, w.id === 'bat');
        } else {
          this.damageNpc(hitNpc, w.damage, true, true);
          this.spawnBloodBurst(endPoint.x, endPoint.y, endPoint.z, 12);
        }
      } else if (hitVeh) {
        if (hitVeh.isTraffic) {
          this.triggerAngryDriver(hitVeh, false);
        }
        const noCarDamage =
          w.id === 'unarmed' ||
          w.id === 'bat' ||
          w.id === 'glock19' ||
          w.id === 'uzi' ||
          w.id === 'ak47' ||
          w.id === 'm4' ||
          w.id === 'sniper' ||
          w.id === 'revolver';
        if (w.id === 'mg') {
          hitVeh.mgHitCount = (hitVeh.mgHitCount ?? 0) + 1;
          if (hitVeh.mgHitCount % 10 === 0) {
            hitVeh.hp -= 120;
            this.spawnBurst(endPoint.x, endPoint.y, endPoint.z, 0xf97316, 10);
            if (hitVeh.hp <= 0) this.explodeVehicle(hitVeh);
          } else {
            this.spawnBurst(endPoint.x, endPoint.y, endPoint.z, 0xfbbf24, 4);
          }
        } else if (noCarDamage) {
          if (w.id === 'unarmed' || w.id === 'bat') {
            this.audio.playMetalThud(w.id === 'bat');
          }
          this.spawnBurst(endPoint.x, endPoint.y, endPoint.z, 0xe2e8f0, 3);
        } else {
          hitVeh.hp -= w.damage;
          this.spawnBurst(endPoint.x, endPoint.y, endPoint.z, 0xfbbf24, 6);
          if (hitVeh.hp <= 0) this.explodeVehicle(hitVeh);
        }
      }
    }
  }

  private fireAircraftCannon(v: VehicleEntity): void {
    if (v.engineFlooded) return;
    this.audio.unlock();
    this.audio.playGunshot('mg');
    this.fireCooldown = 0.14;
    const fwd = new THREE.Vector3(Math.sin(v.yaw), -Math.sin(v.pitch || 0) - 0.18, Math.cos(v.yaw)).normalize();
    const start = new THREE.Vector3(v.x, v.y + 1.2, v.z).addScaledVector(fwd, 5);
    const end = start.clone().addScaledVector(fwd, 130);
    this.spawnTracer(start, end, 0xfacc15);

    for (const n of this.npcs) {
      if (n.dead || n.fainted) continue;
      const toN = new THREE.Vector3(n.x - start.x, n.y + 1 - start.y, n.z - start.z);
      const proj = toN.dot(fwd);
      if (proj > 0 && proj < 130) {
        const perp = toN.addScaledVector(fwd, -proj).length();
        if (perp < 5.5) {
          this.damageNpc(n, 48, true, true);
          this.spawnBurst(n.x, n.y + 1, n.z, 0xf97316, 10);
        }
      }
    }
    // Allow player aircraft cannons to shoot down pursuing interceptor jets!
    for (const other of this.vehicles) {
      if (!other.isInterceptorJet || other.destroyed || other === v) continue;
      const toJ = new THREE.Vector3(other.x - start.x, other.y - start.y, other.z - start.z);
      const proj = toJ.dot(fwd);
      if (proj > 0 && proj < 180) {
        const perp = toJ.addScaledVector(fwd, -proj).length();
        if (perp < 8.5) {
          other.hp -= 120;
          this.spawnBurst(other.x, other.y, other.z, 0xf97316, 10);
          if (other.hp <= 0) {
            this.explodeVehicle(other, true);
            this.showToast('Interceptor Jet Destroyed!', 2.6);
          }
        }
      }
    }
  }

  private fireTankCannon(v: VehicleEntity): void {
    this.audio.unlock();
    this.audio.playExplosion();
    this.fireCooldown = 1.05;
    this.screenShake = Math.max(this.screenShake, 0.52);

    const aimYaw = v.yaw + this.turretYawOffset;
    const fwd = new THREE.Vector3(Math.sin(aimYaw), 0, Math.cos(aimYaw)).normalize();
    const start = new THREE.Vector3(v.x, v.y + 2.1, v.z).addScaledVector(fwd, 5.4);

    // Ray-check vehicles and NPCs along exact turret line up to 115m
    let bestDist = 115;
    let directVeh: VehicleEntity | null = null;
    for (const other of this.vehicles) {
      if (other === v || other.destroyed) continue;
      const toO = new THREE.Vector3(other.x - start.x, 0, other.z - start.z);
      const proj = toO.dot(fwd);
      if (proj > 0 && proj < bestDist) {
        const perp = Math.hypot(toO.x - fwd.x * proj, toO.z - fwd.z * proj);
        const hitRad = Math.max(2.6, VEHICLE_SPECS[other.kind].width * 1.15);
        if (perp < hitRad) {
          bestDist = proj;
          directVeh = other;
        }
      }
    }
    for (const n of this.npcs) {
      if (n.dead || n.fainted) continue;
      const toN = new THREE.Vector3(n.x - start.x, 0, n.z - start.z);
      const proj = toN.dot(fwd);
      if (proj > 0 && proj < bestDist) {
        const perp = Math.hypot(toN.x - fwd.x * proj, toN.z - fwd.z * proj);
        if (perp < 1.8) {
          bestDist = proj;
          directVeh = null;
        }
      }
    }

    const end = start.clone().addScaledVector(fwd, bestDist);
    this.spawnTracer(start, end, 0xff7b22);
    const hitY = this.getSurfaceY(end.x, end.z);
    this.spawnExplosion(end.x, hitY + 0.5, end.z, 14, 999);

    // Guarantee any directly struck vehicle or vehicle inside the blast zone is destroyed!
    if (directVeh && !directVeh.destroyed) {
      directVeh.hp = 0;
      this.explodeVehicle(directVeh);
    }
    for (const other of this.vehicles) {
      if (other === v || other.destroyed) continue;
      if (Math.hypot(other.x - end.x, other.z - end.z) < 12.5) {
        other.hp = 0;
        this.explodeVehicle(other);
      }
    }
  }

  private startReload(): void {
    const w = WEAPON_LIST[this.weaponIdx];
    if (w.id === 'unarmed' || this.reserveAmmo[w.id] <= 0 || this.magAmmo[w.id] >= w.magSize) return;
    this.reloadTimer = w.reloadTime;
    this.showToast(`Reloading ${w.name}...`, w.reloadTime);
  }

  private finishReload(): void {
    const w = WEAPON_LIST[this.weaponIdx];
    const needed = w.magSize - this.magAmmo[w.id];
    const take = Math.min(needed, this.reserveAmmo[w.id]);
    this.magAmmo[w.id] += take;
    this.reserveAmmo[w.id] -= take;
  }

  /** Non-lethal fist & bat hits: people react/stagger first, and faint after repeated hits without dying */
  private meleeHitNpc(n: NpcEntity, isBat: boolean): void {
    if (n.dead || n.fainted) return;
    const prevKo = n.meleeKo ?? 0;
    const nextKo = prevKo + (isBat ? 28 : 20); // 5 punches or 4 bat hits to faint!
    n.meleeKo = nextKo;

    // Slight stagger knockback away from the player
    const pushX = n.x - this.px;
    const pushZ = n.z - this.pz;
    const pushLen = Math.hypot(pushX, pushZ) || 1;
    const res = this.resolveCollisions(
      n.x + (pushX / pushLen) * (isBat ? 0.95 : 0.65),
      n.z + (pushZ / pushLen) * (isBat ? 0.95 : 0.65),
      n.y,
      0.5
    );
    n.x = res.x;
    n.z = res.z;
    n.y = this.getSurfaceY(n.x, n.z);
    n.reactYaw = Math.atan2(this.px - n.x, this.pz - n.z);
    n.fireCooldown = Math.max(n.fireCooldown, 1.25);

    this.spawnBurst(n.x, n.y + 1.2, n.z, 0xfef3c7, isBat ? 6 : 4);
    this.audio.playMetalThud(isBat);

    if (n.role === 'civilian' || n.role === 'police' || n.role === 'swat') {
      this.recordCrime('punch', 1);
    }

    if (nextKo >= 100) {
      n.fainted = true;
      n.faintTimer = 0;
      n.reactTimer = 0;
      this.audio.playPersonVoice('hurt');
      this.spawnSmokePuff(n.x, n.y + 0.35, n.z, 0xe2e8f0);
      if (n.role === 'syndicate' || n.role === 'boss') {
        this.takedowns++;
        const dropCash = n.role === 'boss' ? 3000 : 350;
        this.spawnPickup(n.x + (Math.random() - 0.5) * 1.2, n.z + (Math.random() - 0.5) * 1.2, 'cash', undefined, dropCash);
      }
      this.showToast(isBat ? 'Knocked out with bat! (Fainted)' : 'Knocked out! (Fainted)', 2.4);
    } else {
      n.reactTimer = 1.65;
      this.audio.playPersonVoice('shout');
      if (prevKo === 0) {
        this.showToast(isBat ? 'They reacted! Swing more to knock out' : 'They reacted! Punch more to knock out', 2.0);
      }
    }
  }

  private damageNpc(n: NpcEntity, dmg: number, byPlayer: boolean, isShot = false, isCarHit = false): void {
    if (n.dead) return;
    n.hp -= dmg;
    this.audio.playPersonVoice(n.hp <= 0 ? 'hurt' : 'shout');
    this.spawnBloodBurst(n.x, n.y + 1.15, n.z, n.hp <= 0 ? 14 : 6);
    if (byPlayer && (n.role === 'civilian' || n.role === 'police' || n.role === 'swat')) {
      if (isShot) {
        this.recordCrime('shot', 1);
      } else if (isCarHit && !n.countedCrime) {
        n.countedCrime = true;
        this.recordCrime('car_hit', 1);
      } else if (!isCarHit && !n.countedCrime) {
        n.countedCrime = true;
        this.recordCrime('crime', 1);
      }
    }
    if (n.hp <= 0) {
      n.dead = true;
      this.spawnBloodDecal(n.x, this.getSurfaceY(n.x, n.z), n.z);
      if (byPlayer) {
        this.takedowns++;
        const dropCash = n.role === 'boss' ? 3000 : n.role === 'swat' ? 450 : n.role === 'syndicate' ? 350 : 180;
        this.spawnPickup(n.x + (Math.random() - 0.5) * 1.2, n.z + (Math.random() - 0.5) * 1.2, 'cash', undefined, dropCash);
        if (n.role === 'syndicate' || n.role === 'boss') {
          this.cash += n.role === 'boss' ? 2500 : 250;
          this.saveState();
        }
      }
    }
  }

  /** When inside a vehicle, police/SWAT shots only damage the vehicle on every 95th hit (no heavy player bleed!) */
  private applyPoliceShotToTarget(dmgOnFoot: number): void {
    if (this.screen !== 'playing') return;
    if (this.currentVehicle) {
      const v = this.currentVehicle;
      v.policeHitCount = (v.policeHitCount ?? 0) + 1;
      this.screenShake = Math.max(this.screenShake, 0.04);
      if (v.policeHitCount >= 95) {
        v.policeHitCount = 0;
        const dmg = Math.max(45, Math.ceil(v.maxHp * 0.25));
        v.hp = Math.max(0, v.hp - dmg);
        this.showToast(`${VEHICLE_SPECS[v.kind].name} hit 95 times! (-${dmg} HP)`, 2.4);
        if (v.hp <= 0) this.explodeVehicle(v, true);
      }
      return;
    }
    this.damagePlayer(dmgOnFoot);
  }

  private damagePlayer(amount: number): void {
    if (this.screen !== 'playing') return;
    let rem = amount;
    if (this.armor > 0) {
      const absorb = Math.min(this.armor, rem * 0.65);
      this.armor -= absorb;
      rem -= absorb;
    }
    this.health -= rem;
    this.screenShake = Math.max(this.screenShake, 0.22);
    this.damageFlash = Math.min(1, this.damageFlash + Math.max(0.28, amount * 0.032));
    if (this.health <= 0) {
      this.health = 0;
      this.screen = 'wasted';
      this.lastFailReason = 'Neutralized in the streets of Seattle.';
      this.exitPointerLock();
      this.emitHud();
    }
  }

  private triggerBusted(): void {
    this.screen = 'busted';
    this.lastFailReason = 'Apprehended by Seattle Police Department.';
    this.exitPointerLock();
    this.emitHud();
  }

  private explodeVehicle(v: VehicleEntity, isAccident = false): void {
    if (v.destroyed) return;
    v.destroyed = true;
    const isTanker = v.kind === 'peterbilt_tanker';
    this.spawnExplosion(v.x, v.y + 1.4, v.z, isTanker ? 26 : 14, isTanker ? 240 : 150, !isAccident);
    if (isTanker) {
      this.spawnExplosion(v.x - Math.sin(v.yaw) * 6.5, v.y + 2.2, v.z - Math.cos(v.yaw) * 6.5, 22, 200, !isAccident);
      this.showToast('FUEL TANKER DETONATED!');
    }
    if (v === this.currentVehicle) {
      this.exitVehicleIfIn();
      this.damagePlayer(isTanker ? 75 : 45);
    }
    v.rig.group.visible = false;
  }

  private spawnExplosion(x: number, y: number, z: number, radius: number, maxDmg: number, countCrime = true): void {
    this.audio.playExplosion();
    this.screenShake = Math.max(this.screenShake, 0.65);
    this.spawnBurst(x, y, z, 0xff6b22, 18);
    this.spawnBurst(x, y + 1, z, 0xfde047, 12);

    for (const n of this.npcs) {
      if (n.dead || n.fainted) continue;
      const d = Math.hypot(n.x - x, n.z - z);
      if (d < radius) this.damageNpc(n, maxDmg * (1 - d / radius), countCrime, false);
    }
    for (const v of this.vehicles) {
      if (v.destroyed) continue;
      const d = Math.hypot(v.x - x, v.z - z);
      if (d < radius && d > 0.5) {
        v.hp -= maxDmg * (1 - d / radius);
        if (v.hp <= 0) this.explodeVehicle(v, !countCrime);
      }
    }
  }

  private getParticleMat(color: number, opacity = 0.88): THREE.MeshBasicMaterial {
    let mat = this.particleMats.get(color);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
      this.particleMats.set(color, mat);
    }
    return mat;
  }

  private spawnBurst(x: number, y: number, z: number, color: number, count: number): void {
    const mat = this.getParticleMat(color, 0.92);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.fxGeo, mat);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 14,
        vy: 3 + Math.random() * 11,
        vz: (Math.random() - 0.5) * 14,
        life: 0.4 + Math.random() * 0.45,
        maxLife: 0.85,
        scaleGrow: 1.8,
      });
    }
  }

  /** Metallic crash sparks + dark bumper debris chunks */
  private spawnCrashEffects(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const isSpark = i % 3 !== 0;
      const color = isSpark ? (i % 2 === 0 ? 0xfef08a : 0xf97316) : 0x334155;
      const mesh = new THREE.Mesh(isSpark ? this.bloodGeo : this.fxGeo, this.getParticleMat(color, 0.94));
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(isSpark ? 0.65 : 0.42);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 12,
        vy: 2 + Math.random() * 7.5,
        vz: (Math.random() - 0.5) * 12,
        life: isSpark ? 0.25 + Math.random() * 0.22 : 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        scaleGrow: isSpark ? -0.4 : 0.1,
      });
    }
  }

  private spawnSmokePuff(x: number, y: number, z: number, color: number): void {
    const mesh = new THREE.Mesh(this.fxGeo, this.getParticleMat(color, 0.62));
    mesh.position.set(x + (Math.random() - 0.5) * 0.6, y, z + (Math.random() - 0.5) * 0.6);
    mesh.scale.setScalar(0.55 + Math.random() * 0.45);
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 2.2 + Math.random() * 2.1,
      vz: (Math.random() - 0.5) * 1.4,
      life: 0.75 + Math.random() * 0.45,
      maxLife: 1.2,
      scaleGrow: 2.4,
    });
  }

  private spawnBloodBurst(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const shade = i % 3 === 0 ? 0x7f1d1d : i % 2 === 0 ? 0xb91c1c : 0xdc2626;
      const mesh = new THREE.Mesh(this.bloodGeo, this.getParticleMat(shade, 0.92));
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(0.65 + Math.random() * 1.15);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 9.5,
        vy: 1.8 + Math.random() * 6.5,
        vz: (Math.random() - 0.5) * 9.5,
        life: 0.42 + Math.random() * 0.38,
        maxLife: 0.8,
        scaleGrow: 0.45,
      });
    }
  }

  private spawnBloodDecal(x: number, y: number, z: number): void {
    if (!this.bloodDecalMat) {
      this.bloodDecalMat = new THREE.MeshBasicMaterial({
        map: this.textures.bloodSplatter,
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
    }
    const decal = new THREE.Mesh(this.bloodDecalGeo, this.bloodDecalMat);
    decal.rotation.x = -Math.PI / 2;
    decal.rotation.z = Math.random() * Math.PI * 2;
    const s = 0.85 + Math.random() * 0.75;
    decal.scale.set(s, s, 1);
    decal.position.set(x + (Math.random() - 0.5) * 0.5, y + 0.085, z + (Math.random() - 0.5) * 0.5);
    this.scene.add(decal);
    this.bloodDecals.push(decal);
    if (this.bloodDecals.length > 80) {
      const oldest = this.bloodDecals.shift();
      if (oldest) {
        this.scene.remove(oldest);
      }
    }
  }

  private spawnTracer(from: THREE.Vector3, to: THREE.Vector3, color: number): void {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = to.z - from.z;
    const len = Math.hypot(dx, dy, dz);
    if (!Number.isFinite(len) || len < 0.05) return;
    let mat = this.tracerMats.get(color);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false });
      this.tracerMats.set(color, mat);
    }
    const mesh = new THREE.Mesh(this.tracerGeo, mat);
    mesh.position.set(from.x + dx * 0.5, from.y + dy * 0.5, from.z + dz * 0.5);
    mesh.lookAt(to);
    mesh.scale.set(1, 1, len);
    this.scene.add(mesh);
    this.tracers.push({ mesh, life: 0.085 });
  }

  // === VEHICLES ENTER / EXIT ===

  private findNearestVehicle(maxDist: number): VehicleEntity | null {
    let best: VehicleEntity | null = null;
    let bestD = maxDist;
    for (const v of this.vehicles) {
      if (v.destroyed || !v.rig.group.visible) continue;
      const d = Math.hypot(v.x - this.px, v.z - this.pz);
      if (d < bestD && Math.abs(v.y - this.py) < 6) {
        bestD = d;
        best = v;
      }
    }
    return best;
  }

  private enterVehicle(v: VehicleEntity): void {
    this.currentVehicle = v;
    v.isTraffic = false;
    this.aiming = false;
    this.sniperScoped = false;
    this.turretYawOffset = 0;
    this.touchTurretLeft = false;
    this.touchTurretRight = false;
    this.closeParachute(true);
    this.swimming = false;
    this.playerRig.group.rotation.x = 0;
    if (v.rig.riderGroup) v.rig.riderGroup.visible = true;
    this.syncPlayerRigVisibility();
    if (!v.stolen) {
      v.stolen = true;
      if (v.kind === 'limousine') {
        this.missionMinStars = 5;
        this.wantedStars = 5;
        this.wantedCrimes = Math.max(this.wantedCrimes, 19);
        this.wantedHeat = 500;
        this.timeSinceSeen = 0;
        this.audio.playWantedUp();
        this.ensurePoliceResponse();
        this.showToast('★★★★★ 5 STARS! Presidential Car Stolen — 6 SWAT, 6 Police, 4 Helis & 3 Tanks!', 4.8);
        this.emitHud();
        return;
      }
      if (isMilitaryVehicleKind(v.kind)) {
        this.missionMinStars = 5;
        this.wantedStars = 5;
        this.wantedCrimes = Math.max(this.wantedCrimes, 19);
        this.wantedHeat = 500;
        this.timeSinceSeen = 0;
        this.audio.playWantedUp();
        this.ensurePoliceResponse();
        this.showToast(
          v.kind === 'c130'
            ? '★★★★★ 5 STARS! C-130 Stolen — Fighter Jets will scramble when airborne!'
            : `★★★★★ 5 STARS! Stolen ${VEHICLE_SPECS[v.kind].name} — Full Response!`,
          4.8
        );
        this.emitHud();
        return;
      }
    }
    this.showToast(`Entered ${VEHICLE_SPECS[v.kind].name}`);
    this.emitHud();
  }

  private exitVehicleIfIn(): void {
    if (!this.currentVehicle) return;
    const v = this.currentVehicle;
    v.flightAutoMode = null;
    this.currentVehicle = null;
    if (v.rig.riderGroup) v.rig.riderGroup.visible = false;
    const exitSideDist = v.kind === 'motorcycle' || v.kind === 'bicycle' ? 1.55 : 2.8;
    this.px = v.x - Math.cos(v.yaw) * exitSideDist;
    this.pz = v.z + Math.sin(v.yaw) * exitSideDist;
    const groundY = this.getSurfaceY(this.px, this.pz);
    const isAir = VEHICLE_SPECS[v.kind].isAircraft;
    const isFloating = isAir && this.isOceanPoint(v.x, v.z) && (Boolean(v.engineFlooded) || v.y <= this.getAircraftFloatY(v.kind) + 0.75);
    if (isAir && !isFloating && v.y > groundY + 1.5) {
      this.py = v.y;
      this.pvy = -1.5;
      this.grounded = false;
      this.swimming = false;
      this.fallPeakY = v.y;
      if (!v.destroyed && v.y > groundY + 2.0) {
        v.unmannedCrash = true;
        v.speed = Math.max(v.speed, isHeliKind(v.kind) ? 10 : 28);
        v.vy = Math.min(v.vy, isHeliKind(v.kind) ? -2.5 : Math.min(-3, Math.sin(v.pitch) * v.speed * 0.7));
        v.smokeTimer = 0;
        v.angVel = (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.25);
        this.showToast(
          this.hasParachute
            ? `${isHeliKind(v.kind) ? 'Bailed out!' : 'Ejected!'} Press SPACE to open Parachute!`
            : isHeliKind(v.kind)
              ? 'Helicopter abandoned — no parachute (grab at Home)!'
              : 'Plane abandoned — no parachute (grab at Home)!'
        );
      }
    } else if (this.isOceanPoint(this.px, this.pz)) {
      this.py = OCEAN_Y - 0.9;
      this.pvy = 0;
      this.grounded = true;
      this.swimming = true;
      this.fallPeakY = OCEAN_Y;
      this.showToast('Swimming in Elliott Bay · Press F near aircraft to board');
    } else {
      this.py = Math.max(groundY, v.y);
      this.pvy = 0;
      this.grounded = true;
      this.swimming = false;
      this.fallPeakY = this.py;
    }
    this.playerRig.group.position.set(this.px, this.py, this.pz);
    this.syncPlayerRigVisibility();
    this.emitHud();
  }

  // === COLLISIONS & CAMERA ===

  private resolveCollisions(nx: number, nz: number, y: number, radius: number): { x: number; z: number; hit: boolean } {
    let x = THREE.MathUtils.clamp(nx, -WORLD_HALF, WORLD_HALF);
    let z = THREE.MathUtils.clamp(nz, -WORLD_HALF, WORLD_HALF);
    let hit = false;

    for (const b of this.world.colliders) {
      if (y > b.maxY) continue;
      const cx = THREE.MathUtils.clamp(x, b.minX, b.maxX);
      const cz = THREE.MathUtils.clamp(z, b.minZ, b.maxZ);
      const dx = x - cx;
      const dz = z - cz;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        hit = true;
        if (dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          x = cx + (dx / d) * radius;
          z = cz + (dz / d) * radius;
        } else {
          // Inside box push out shortest side
          const left = Math.abs(x - b.minX);
          const right = Math.abs(b.maxX - x);
          const top = Math.abs(z - b.minZ);
          const bot = Math.abs(b.maxZ - z);
          const m = Math.min(left, right, top, bot);
          if (m === left) x = b.minX - radius;
          else if (m === right) x = b.maxX + radius;
          else if (m === top) z = b.minZ - radius;
          else z = b.maxZ + radius;
        }
      }
    }
    return { x, z, hit };
  }

  private updateFollowCamera(dt: number): void {
    const dScale = this.options.cameraDistance;
    let dist = 7.4 * dScale;
    let height = 2.6;
    let targetFov = 62;

    if (this.currentVehicle) {
      if (isAirlinerKind(this.currentVehicle.kind)) {
        dist = 36 * dScale;
        height = 9.8;
        targetFov = 70 + (this.currentVehicle.speed / 124) * 16;
      } else if (isC130Kind(this.currentVehicle.kind)) {
        dist = 32 * dScale;
        height = 8.6;
        targetFov = 68 + (this.currentVehicle.speed / 108) * 14;
      } else if (isFighterJetKind(this.currentVehicle.kind)) {
        dist = 23 * dScale;
        height = 5.8;
        targetFov = 68 + (this.currentVehicle.speed / 140) * 18;
      } else if (this.currentVehicle.kind === 'airplane') {
        dist = 18 * dScale;
        height = 5.4;
        targetFov = 66 + (this.currentVehicle.speed / 76) * 14;
      } else if (isHeliKind(this.currentVehicle.kind)) {
        const isHeavyHeli =
          this.currentVehicle.kind === 'blackhawk' || this.currentVehicle.kind === 'sh3_seaking';
        dist = this.currentVehicle.kind === 'sh3_seaking' ? 20.5 * dScale : isHeavyHeli ? 18.5 * dScale : 15.5 * dScale;
        height = this.currentVehicle.kind === 'sh3_seaking' ? 6.8 : isHeavyHeli ? 6.2 : 5.8;
        targetFov = isHeavyHeli ? 66 : 65;
      } else if (VEHICLE_SPECS[this.currentVehicle.kind].hasTrailer) {
        dist = 18.8 * dScale;
        height = 5.6;
        targetFov = 64 + (Math.abs(this.currentVehicle.speed) / 34) * 10;
      } else if (this.currentVehicle.kind === 'tank') {
        if (this.aiming) {
          dist = 7.8 * dScale;
          height = 3.15;
          targetFov = 38;
        } else {
          dist = 12.2 * dScale;
          height = 4.2;
          targetFov = 63 + (Math.abs(this.currentVehicle.speed) / 26) * 8;
        }
      } else {
        dist = 9.8 * dScale;
        height = 3.4;
        targetFov = 62 + (Math.abs(this.currentVehicle.speed) / 48) * 14;
      }
    }

    // Portrait mobile screen compensation (like GTA San Andreas mobile portrait view)
    if (this.camera.aspect < 1) {
      targetFov += Math.min(20, (1 - this.camera.aspect) * 28);
      dist *= 1.18;
    }

    // Pull camera cleanly inside when player stands inside their Starter House living room
    const inStarterHouse =
      !this.currentVehicle &&
      this.px > PLAYER_HOME_POS.x - 10.8 &&
      this.px < PLAYER_HOME_POS.x + 4.4 &&
      this.pz > PLAYER_HOME_POS.z - 5.5 &&
      this.pz < PLAYER_HOME_POS.z + 6.5;
    const inStarterGarage =
      !this.currentVehicle &&
      this.px > PLAYER_HOME_POS.x + 4.3 &&
      this.px < PLAYER_HOME_POS.x + 12.9 &&
      this.pz > PLAYER_HOME_POS.z - 5.4 &&
      this.pz < PLAYER_HOME_POS.z + 4.5;
    const inQueenAnneHouse =
      !this.currentVehicle &&
      this.px > QUEEN_ANNE_HOUSE_POS.x - 6.3 &&
      this.px < QUEEN_ANNE_HOUSE_POS.x + 6.3 &&
      this.pz > QUEEN_ANNE_HOUSE_POS.z - 4.8 &&
      this.pz < QUEEN_ANNE_HOUSE_POS.z + 4.8;
    const inPoliceStation =
      !this.currentVehicle &&
      this.px > POLICE_STATION_POS.x - 11.7 &&
      this.px < POLICE_STATION_POS.x + 11.7 &&
      this.pz > POLICE_STATION_POS.z - 8.7 &&
      this.pz < POLICE_STATION_POS.z + 8.7;

    // First-person telescopic Sniper Scope zoom (4x crisp optic straight downrange!)
    if (!this.currentVehicle && this.sniperScoped && WEAPON_LIST[this.weaponIdx].id === 'sniper') {
      const eyeY = this.py + 1.66;
      const fx = Math.sin(this.camYaw) * Math.cos(this.camPitch);
      const fy = -Math.sin(this.camPitch);
      const fz = Math.cos(this.camYaw) * Math.cos(this.camPitch);
      this.camera.position.set(this.px, eyeY, this.pz);
      _camTarget.set(this.px + fx * 60, eyeY + fy * 60, this.pz + fz * 60);
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 15, 16, dt);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_camTarget);
      this.pYaw = this.camYaw;
      return;
    }

    // First-person camera view (on foot, skydiving/parachuting, or cockpit/hood view in any vehicle!)
    if (this.firstPerson) {
      if (!this.currentVehicle) {
        const eyeY = this.py + 1.66;
        const fx = Math.sin(this.camYaw) * Math.cos(this.camPitch);
        const fy = -Math.sin(this.camPitch);
        const fz = Math.cos(this.camYaw) * Math.cos(this.camPitch);
        this.camera.position.set(this.px, eyeY, this.pz);
        _camTarget.set(this.px + fx * 60, eyeY + fy * 60, this.pz + fz * 60);
        if (this.screenShake > 0.01) {
          this.camera.position.x += (Math.random() - 0.5) * this.screenShake * 0.45;
          this.camera.position.y += (Math.random() - 0.5) * this.screenShake * 0.45;
        }
        const fpFov = this.aiming ? 46 : this.parachuteOpen ? 78 : 70;
        this.camera.fov = THREE.MathUtils.damp(this.camera.fov, fpFov, 14, dt);
        this.camera.updateProjectionMatrix();
        this.camera.lookAt(_camTarget);
        if (!this.parachuteOpen) this.pYaw = this.camYaw;
        return;
      }
      const v = this.currentVehicle;
      const spec = VEHICLE_SPECS[v.kind];
      const yaw = v.kind === 'tank' ? v.yaw + this.turretYawOffset : v.yaw;
      let fwdOff = spec.length * 0.26;
      let upOff = spec.height * 0.94 + 0.14;
      let fpFov = 68;
      if (isAirlinerKind(v.kind)) {
        fwdOff = 12.2;
        upOff = 3.2;
        fpFov = 76 + (v.speed / 124) * 14;
      } else if (isC130Kind(v.kind)) {
        fwdOff = 8.4;
        upOff = 3.55;
        fpFov = 74 + (v.speed / 108) * 12;
      } else if (isFighterJetKind(v.kind)) {
        fwdOff = 3.2;
        upOff = 2.05;
        fpFov = 76 + (v.speed / 140) * 16;
      } else if (v.kind === 'airplane') {
        fwdOff = 1.9;
        upOff = 1.95;
        fpFov = 72 + (v.speed / 76) * 12;
      } else if (isHeliKind(v.kind)) {
        fwdOff = v.kind === 'sh3_seaking' ? 4.8 : v.kind === 'blackhawk' ? 4.0 : 3.2;
        upOff = v.kind === 'sh3_seaking' ? 2.15 : 1.9;
        fpFov = 74;
      } else if (v.kind === 'tank') {
        fwdOff = 1.8;
        upOff = 2.85;
        fpFov = this.aiming ? 36 : 68;
      } else {
        fpFov = 68 + (Math.abs(v.speed) / 55) * 12;
      }
      const isPlane = isFixedWingKind(v.kind);
      const isHeli = isHeliKind(v.kind);
      const fy = isPlane ? Math.sin(v.pitch) : isHeli ? -Math.sin(v.pitch) : 0;
      const flat = isPlane || isHeli ? Math.cos(v.pitch) : 1;
      const fx = Math.sin(yaw) * flat;
      const fz = Math.cos(yaw) * flat;
      const camBaseY = isPlane || isHeli ? v.rig.group.position.y : v.y;
      this.camera.position.set(v.x + fx * fwdOff, camBaseY + upOff + fy * fwdOff * 0.25, v.z + fz * fwdOff);
      _camTarget.set(
        this.camera.position.x + fx * 60,
        this.camera.position.y + fy * 60 - Math.sin(this.camPitch * 0.35) * 20,
        this.camera.position.z + fz * 60
      );
      if (this.screenShake > 0.01) {
        this.camera.position.x += (Math.random() - 0.5) * this.screenShake * 0.45;
        this.camera.position.y += (Math.random() - 0.5) * this.screenShake * 0.45;
      }
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, fpFov, 10, dt);
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(_camTarget);
      return;
    }

    let sideOffset = 0;
    if (!this.currentVehicle && this.aiming) {
      dist = Math.min(dist, 3.25);
      height = 2.02;
      sideOffset = 0.62;
      targetFov = 42;
      this.pYaw = this.camYaw;
    }

    if (inStarterHouse || inQueenAnneHouse) {
      dist = Math.min(dist, 4.9);
      height = Math.min(height, 2.55);
    }

    const rX = -Math.cos(this.camYaw) * sideOffset;
    const rZ = Math.sin(this.camYaw) * sideOffset;
    _camTarget.set(this.px + rX * 1.4, this.py + (this.currentVehicle ? 1.8 : 1.75), this.pz + rZ * 1.4);
    _camDesired.set(
      this.px + rX - Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist,
      Math.max(this.getSurfaceY(this.px, this.pz) + 1.2, this.py + height + Math.sin(this.camPitch) * dist * 0.72),
      this.pz + rZ - Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist
    );
    if (inStarterHouse) {
      _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, PLAYER_HOME_POS.x - 10.0, PLAYER_HOME_POS.x + 3.6);
      _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, PLAYER_HOME_POS.z - 4.7, PLAYER_HOME_POS.z + 5.7);
      _camDesired.y = Math.min(_camDesired.y, 6.2);
    } else if (inStarterGarage) {
      _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, PLAYER_HOME_POS.x + 5.0, PLAYER_HOME_POS.x + 12.0);
      _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, PLAYER_HOME_POS.z - 4.6, PLAYER_HOME_POS.z + 6.2);
      _camDesired.y = Math.min(_camDesired.y, 4.4);
    } else if (inQueenAnneHouse) {
      _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, QUEEN_ANNE_HOUSE_POS.x - 5.7, QUEEN_ANNE_HOUSE_POS.x + 5.7);
      _camDesired.z = THREE.MathUtils.clamp(_camDesired.z, QUEEN_ANNE_HOUSE_POS.z - 4.2, QUEEN_ANNE_HOUSE_POS.z + 4.2);
      _camDesired.y = Math.min(_camDesired.y, 5.6);
    } else if (inPoliceStation) {
      _camDesired.x = THREE.MathUtils.clamp(_camDesired.x, POLICE_STATION_POS.x - 11.2, POLICE_STATION_POS.x + 11.2);
      _camDesired.z = THREE.MathUtils.clamp(
        _camDesired.z,
        this.jailTimer > 0 ? POLICE_STATION_POS.z + 1.4 : POLICE_STATION_POS.z - 8.2,
        POLICE_STATION_POS.z + 8.2
      );
      _camDesired.y = Math.min(_camDesired.y, 5.8);
    }

    const k = this.currentVehicle ? 10 : this.aiming ? 18 : 14;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camDesired.x, k, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camDesired.y, k, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camDesired.z, k, dt);

    if (this.screenShake > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * this.screenShake;
      this.camera.position.y += (Math.random() - 0.5) * this.screenShake;
    }

    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, this.aiming ? 12 : 6, dt);
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(_camTarget);
  }

  private dampAngle(current: number, target: number, lambda: number, dt: number): number {
    let diff = ((target - current + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return current + diff * (1 - Math.exp(-lambda * dt));
  }

  // === MINIMAP RADAR ===

  private renderMinimap(): void {
    const c = this.minimapCanvas!;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = c.width;
    const h = c.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 0.22;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.48, 0, Math.PI * 2);
    ctx.clip();

    // Base land & Elliott Bay water
    ctx.fillStyle = '#1b2c25';
    ctx.fillRect(0, 0, w, h);

    const worldToMap = (wx: number, wz: number): [number, number] => [
      cx + (wx - this.px) * scale,
      cy + (wz - this.pz) * scale,
    ];

    // Water east of seawall
    const [waterX] = worldToMap(WATER_EDGE_X, 0);
    ctx.fillStyle = '#14426b';
    ctx.fillRect(waterX, 0, w, h);

    // Emerald Beach parking lot + golden sand strip + smooth ocean cruise route
    const [bpX, bpY] = worldToMap(BEACH_PARKING_BOUNDS.minX, BEACH_PARKING_BOUNDS.minZ);
    ctx.fillStyle = '#3b4252';
    ctx.fillRect(
      bpX,
      bpY,
      (BEACH_PARKING_BOUNDS.maxX - BEACH_PARKING_BOUNDS.minX) * scale,
      (BEACH_PARKING_BOUNDS.maxZ - BEACH_PARKING_BOUNDS.minZ) * scale
    );
    const [bX, bY] = worldToMap(BEACH_BOUNDS.minX, BEACH_BOUNDS.minZ);
    ctx.fillStyle = '#d9b574';
    ctx.fillRect(bX, bY, (BEACH_BOUNDS.maxX - BEACH_BOUNDS.minX) * scale, (BEACH_BOUNDS.maxZ - BEACH_BOUNDS.minZ) * scale);

    const routePts = getCruiseRoutePoints(64);
    ctx.save();
    ctx.strokeStyle = 'rgba(125,211,252,0.6)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    routePts.forEach(([rx, rz], idx) => {
      const [px, py] = worldToMap(rx, rz);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Waterfront heli pier & container port pier (flush along east edge of x=180 side road)
    ctx.fillStyle = '#475569';
    const [hpX, hpY] = worldToMap(188, -81);
    ctx.fillRect(hpX, hpY, 40 * scale, 42 * scale);
    const [cpX, cpY] = worldToMap(188, -16);
    ctx.fillRect(cpX, cpY, 42 * scale, 68 * scale);

    // Sea-Tac Airport parking lot ground & roadway approach from x=180 side road
    ctx.fillStyle = '#334155';
    const [pkX, pkY] = worldToMap(198, 68);
    ctx.fillRect(pkX, pkY, 30 * scale, 268 * scale);
    ctx.fillStyle = '#2b313a';
    const [rmpX, rmpY] = worldToMap(188, 104);
    ctx.fillRect(rmpX, rmpY, 39 * scale, 164 * scale);
    ctx.fillStyle = '#475569';
    for (const [rz, rw] of [[120, 16], [180, 22], [240, 22]] as [number, number][]) {
      const [erX, erY] = worldToMap(188, rz - rw * 0.5);
      ctx.fillRect(erX, erY, 40 * scale, rw * scale);
    }

    // Sea-Tac International Airport peninsula & far southeast Black Hawk Military Pad
    const [apX, apY] = worldToMap(226, 64);
    ctx.fillStyle = '#334155';
    ctx.fillRect(apX, apY, 212 * scale, 272 * scale);
    const [mcX, mcY] = worldToMap(427, 313);
    ctx.fillRect(mcX, mcY, 58 * scale, 46 * scale);
    const [mhX, mhY] = worldToMap(BLACKHAWK_PAD_POS.x - 30, BLACKHAWK_PAD_POS.z - 30);
    ctx.fillRect(mhX, mhY, 60 * scale, 60 * scale);
    // Single main runway (09/27)
    ctx.fillStyle = '#1e293b';
    const [rwX, rwY] = worldToMap(342, 80);
    ctx.fillRect(rwX, rwY, 32 * scale, 240 * scale);

    // Joint Base Puget (Military Base) tarmac footprint + access road
    const [mbL, mbT] = worldToMap(MILITARY_BASE_POS.x - 72, MILITARY_BASE_POS.z - 56);
    ctx.fillStyle = '#3f4a3c';
    ctx.fillRect(mbL, mbT, 144 * scale, 112 * scale);
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 1;
    ctx.strokeRect(mbL, mbT, 144 * scale, 112 * scale);
    const [mbRdX, mbRdY] = worldToMap(MILITARY_BASE_POS.x - 9, 240);
    ctx.fillStyle = '#475569';
    ctx.fillRect(mbRdX, mbRdY, 18 * scale, (MILITARY_BASE_POS.z - 56 - 240) * scale);

    // Expanded Washington, D.C. streets, connector highways, White House lawn & National Mall
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3.5;
    for (const cz of [-300, -240, -120, -60, 0, 60]) {
      const [cL, cY] = worldToMap(-1048, cz);
      const [cR] = worldToMap(cz === -300 || cz === 60 ? -732 : -600, cz);
      ctx.beginPath();
      ctx.moveTo(cL, cY);
      ctx.lineTo(cR, cY);
      ctx.stroke();
    }
    for (const ax of [-1040, -980, -920, -800, -740]) {
      const [axPx, ayT] = worldToMap(ax, -308);
      const [, ayB] = worldToMap(ax, 68);
      ctx.beginPath();
      ctx.moveTo(axPx, ayT);
      ctx.lineTo(axPx, ayB);
      ctx.stroke();
    }
    const [whLawnX, whLawnY] = worldToMap(WHITE_HOUSE_POS.x - 50, WHITE_HOUSE_POS.z - 54);
    ctx.fillStyle = '#3f6d2c';
    ctx.fillRect(whLawnX, whLawnY, 100 * scale, 90 * scale);
    const [mallX, mallY] = worldToMap(DC_POS.x - 50, -51);
    ctx.fillRect(mallX, mallY, 100 * scale, 42 * scale);

    // Giant Washington, D.C. International Airport & Joint Base Andrews Military Airfield
    const [dcaComX, dcaComY] = worldToMap(-1415, DC_AIRPORT_BOUNDS.minZ);
    ctx.fillStyle = '#334155';
    ctx.fillRect(dcaComX, dcaComY, 305 * scale, (DC_AIRPORT_BOUNDS.maxZ - DC_AIRPORT_BOUNDS.minZ) * scale);
    const [dcaMilX, dcaMilY] = worldToMap(DC_AIRPORT_BOUNDS.minX, DC_AIRPORT_BOUNDS.minZ);
    ctx.fillStyle = '#3f4a3c';
    ctx.fillRect(dcaMilX, dcaMilY, 275 * scale, (DC_AIRPORT_BOUNDS.maxZ - DC_AIRPORT_BOUNDS.minZ) * scale);
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 1;
    ctx.strokeRect(dcaMilX, dcaMilY, 275 * scale, (DC_AIRPORT_BOUNDS.maxZ - DC_AIRPORT_BOUNDS.minZ) * scale);
    ctx.fillStyle = '#0f172a';
    for (const rx of [-1305, -1375, -1485]) {
      const [rwX, rwY] = worldToMap(rx - 18, -360);
      ctx.fillRect(rwX, rwY, 36 * scale, 560 * scale);
    }

    // Trimmed Seattle Road Grid (top 3 northern rows removed; clipped cleanly at z = -420 & west of Elliott Bay)
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3.5;
    for (const r of ROAD_LINES) {
      if (r < WATER_EDGE_X) {
        const [rx, ryTop] = worldToMap(r, -420);
        const [, ryBot] = worldToMap(r, 258);
        ctx.beginPath();
        ctx.moveTo(rx, ryTop);
        ctx.lineTo(rx, ryBot);
        ctx.stroke();
      }

      if (r >= -420) {
        const [rxL, rz] = worldToMap(-616, r);
        const [rxR] = worldToMap(196, r);
        ctx.beginPath();
        ctx.moveTo(rxL, rz);
        ctx.lineTo(rxR, rz);
        ctx.stroke();
      }
    }

    // Railtown (Cedar Creek Junction) crossing avenues & town streets inside the curved loop
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3.2;
    for (const ax of RAILTOWN_AVES) {
      const [axPx, ayTop] = worldToMap(ax, RAILTOWN_STS[0]);
      const [, ayBot] = worldToMap(ax, -420);
      ctx.beginPath();
      ctx.moveTo(axPx, ayTop);
      ctx.lineTo(axPx, ayBot);
      ctx.stroke();
    }
    for (const sz of RAILTOWN_STS) {
      const [sxL, sy] = worldToMap(RAILTOWN_AVES[0] - 8, sz);
      const [sxR] = worldToMap(RAILTOWN_AVES[RAILTOWN_AVES.length - 1] + 8, sz);
      ctx.beginPath();
      ctx.moveTo(sxL, sy);
      ctx.lineTo(sxR, sy);
      ctx.stroke();
    }

    // Railtown Military Base Airport tarmac & E-W Runway 09/27 on minimap
    const [rmaX, rmaY] = worldToMap(RAILTOWN_MIL_AIRPORT_BOUNDS.minX, RAILTOWN_MIL_AIRPORT_BOUNDS.minZ);
    ctx.fillStyle = '#3f4a3c';
    ctx.fillRect(
      rmaX,
      rmaY,
      (RAILTOWN_MIL_AIRPORT_BOUNDS.maxX - RAILTOWN_MIL_AIRPORT_BOUNDS.minX) * scale,
      (RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ - RAILTOWN_MIL_AIRPORT_BOUNDS.minZ) * scale
    );
    ctx.strokeStyle = '#a3e635';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      rmaX,
      rmaY,
      (RAILTOWN_MIL_AIRPORT_BOUNDS.maxX - RAILTOWN_MIL_AIRPORT_BOUNDS.minX) * scale,
      (RAILTOWN_MIL_AIRPORT_BOUNDS.maxZ - RAILTOWN_MIL_AIRPORT_BOUNDS.minZ) * scale
    );
    ctx.fillStyle = '#0f172a';
    const [rmaRwX, rmaRwY] = worldToMap(RAILTOWN_MIL_AIRPORT_POS.x - 118, -755);
    ctx.fillRect(rmaRwX, rmaRwY, 236 * scale, 26 * scale);

    // Emerald Stadium Race Track oval on minimap
    const [rtCx, rtCy] = worldToMap(RACE_TRACK_POS.x, RACE_TRACK_POS.z);
    const rtHs = RACE_STRAIGHT_HALF * scale;
    const rtR = RACE_CORNER_R * scale;
    ctx.fillStyle = '#256c32';
    const [rtBx, rtBy] = worldToMap(RACE_TRACK_BOUNDS.minX, RACE_TRACK_BOUNDS.minZ);
    ctx.fillRect(
      rtBx,
      rtBy,
      (RACE_TRACK_BOUNDS.maxX - RACE_TRACK_BOUNDS.minX) * scale,
      (RACE_TRACK_BOUNDS.maxZ - RACE_TRACK_BOUNDS.minZ) * scale
    );
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = Math.max(2, 18 * scale);
    ctx.beginPath();
    ctx.moveTo(rtCx - rtHs, rtCy + rtR);
    ctx.lineTo(rtCx + rtHs, rtCy + rtR);
    ctx.arc(rtCx + rtHs, rtCy, rtR, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(rtCx - rtHs, rtCy - rtR);
    ctx.arc(rtCx - rtHs, rtCy, rtR, -Math.PI / 2, Math.PI / 2, true);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(1.2, 12 * scale);
    ctx.stroke();

    // Endless curved North Freight Railway loop (on empty land north of roads, clear of ocean) + live moving train
    const [railWestX, railSouthY] = worldToMap(RAILWAY_CURVE_WEST_X, RAILWAY_Z);
    const [railEastX, railNorthY] = worldToMap(RAILWAY_CURVE_EAST_X, RAILWAY_NORTH_Z);
    const [, railCenterY] = worldToMap(RAILWAY_CURVE_WEST_X, RAILWAY_CENTER_Z);
    const railRadiusPx = RAILWAY_RADIUS * scale;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(railWestX, railSouthY);
    ctx.lineTo(railEastX, railSouthY);
    ctx.arc(railEastX, railCenterY, railRadiusPx, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(railWestX, railNorthY);
    ctx.arc(railWestX, railCenterY, railRadiusPx, -Math.PI / 2, Math.PI / 2, true);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const s = this.trainDistance - (i / segs) * this.trainLength;
      sampleRailwayLoop(s, this.trainSampleScratch);
      const [tx, ty] = worldToMap(this.trainSampleScratch.x, this.trainSampleScratch.z);
      if (i === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.stroke();

    // Buildings
    for (const b of this.world.minimapBuildings) {
      const [bx, bz] = worldToMap(b.x, b.z);
      ctx.fillStyle = b.color;
      ctx.fillRect(bx - (b.w * scale) / 2, bz - (b.d * scale) / 2, b.w * scale, b.d * scale);
    }

    // Bayside Garage marker
    const [gx, gz] = worldToMap(GARAGE_POS.x, GARAGE_POS.z);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(gx - 3, gz - 3, 6, 6);

    // Military Base badge (MB)
    const [mbx, mbz] = worldToMap(MILITARY_BASE_POS.x, MILITARY_BASE_POS.z);
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(mbx - 6, mbz - 6, 12, 12);
    ctx.strokeStyle = '#ecfccb';
    ctx.lineWidth = 1;
    ctx.strokeRect(mbx - 6, mbz - 6, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 6px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MB', mbx, mbz + 0.5);

    // White House badge (WH)
    const [whbx, whbz] = worldToMap(WHITE_HOUSE_POS.x, WHITE_HOUSE_POS.z - 20);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(whbx - 6.5, whbz - 6.5, 13, 13);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(whbx - 6.5, whbz - 6.5, 13, 13);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 5.8px sans-serif';
    ctx.fillText('WH', whbx, whbz + 0.5);

    // D.C. Airport (DCA) & Military Airfield (JBA) badges
    const [dcax, dcaz] = worldToMap(DC_AIRPORT_POS.x + 120, DC_AIRPORT_POS.z);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(dcax - 8, dcaz - 6, 16, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 5.5px sans-serif';
    ctx.fillText('DCA', dcax, dcaz + 0.5);

    const [jbax, jbaz] = worldToMap(DC_MIL_AIRPORT_POS.x, DC_MIL_AIRPORT_POS.z);
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(jbax - 8, jbaz - 6, 16, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('JBA', jbax, jbaz + 0.5);

    // Starter House badge (H)
    const [hx, hz] = worldToMap(PLAYER_HOME_POS.x, PLAYER_HOME_POS.z);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(hx - 5.5, hz - 5.5, 11, 11);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(hx - 5.5, hz - 5.5, 11, 11);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('H', hx, hz + 0.5);

    // Queen Anne Safehouse badge (Q)
    const [qx, qz] = worldToMap(QUEEN_ANNE_HOUSE_POS.x, QUEEN_ANNE_HOUSE_POS.z);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(qx - 5.5, qz - 5.5, 11, 11);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(qx - 5.5, qz - 5.5, 11, 11);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Q', qx, qz + 0.5);

    // SPD Central Police Station badge (PD)
    const [pdx, pdz] = worldToMap(POLICE_STATION_POS.x, POLICE_STATION_POS.z);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(pdx - 6.5, pdz - 5.5, 13, 11);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(pdx - 6.5, pdz - 5.5, 13, 11);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 6.5px sans-serif';
    ctx.fillText('PD', pdx, pdz + 0.5);

    // 6 Restaurant badges (R)
    for (const rest of RESTAURANTS) {
      const [rx, rz] = worldToMap(rest.x, rest.z);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(rx, rz, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 6px sans-serif';
      ctx.fillText('R', rx, rz + 0.5);
    }

    // Emerald Armory (Weapon Shop) badges (W)
    for (const shop of WEAPON_SHOPS) {
      const [sx, sz] = worldToMap(shop.x, shop.z);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(sx - 5, sz - 5, 10, 10);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx - 5, sz - 5, 10, 10);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 7px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('W', sx, sz + 0.5);
    }

    // Far airport UH-60 Black Hawk pad badge (BH)
    const [bhx, bhz] = worldToMap(BLACKHAWK_PAD_POS.x, BLACKHAWK_PAD_POS.z);
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.arc(bhx, bhz, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 5.5px sans-serif';
    ctx.fillText('BH', bhx, bhz + 0.5);

    // Railtown upper building Bell 506 Rooftop Helipad badge
    const [b5x, b5z] = worldToMap(RAILTOWN_HELIPAD_POS.x, RAILTOWN_HELIPAD_POS.z);
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(b5x, b5z, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 5px sans-serif';
    ctx.fillText('506', b5x, b5z + 0.5);

    // Railtown Military Airfield badge (RMA)
    const [rmax, rmaz] = worldToMap(RAILTOWN_MIL_AIRPORT_POS.x, RAILTOWN_MIL_AIRPORT_POS.z);
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(rmax - 7, rmaz - 5.5, 14, 11);
    ctx.strokeStyle = '#ecfccb';
    ctx.lineWidth = 0.9;
    ctx.strokeRect(rmax - 7, rmaz - 5.5, 14, 11);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 5px sans-serif';
    ctx.fillText('RMA', rmax, rmaz + 0.5);

    // Emerald Stadium Race Track badge (RT)
    const [rtx, rtz] = worldToMap(RACE_TRACK_POS.x, RACE_TRACK_POS.z);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(rtx, rtz, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 5px sans-serif';
    ctx.fillText('RT', rtx, rtz + 0.5);

    // Pacific Offshore Oil Rig & SH-3 Sea King helipad badge (OR)
    const [orx, orz] = worldToMap(OIL_RIG_POS.x, OIL_RIG_POS.z);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(orx - 6, orz - 5, 12, 10);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1;
    ctx.strokeRect(orx - 6, orz - 5, 12, 10);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 5px sans-serif';
    ctx.fillText('OR', orx, orz + 0.5);

    // Live Costa Concordia Cruise Ship marker on minimap
    const [csx, csz] = worldToMap(this.cruiseX, this.cruiseZ);
    ctx.save();
    ctx.translate(csx, csz);
    ctx.rotate(-this.cruiseYaw);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0f2a5c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(3.2, -5);
    ctx.lineTo(-3.2, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-1.8, -2, 3.6, 3.2);
    ctx.restore();

    // Nearby Cash & Weapon Pickup dots
    for (const p of this.pickups) {
      if (p.collected) continue;
      if (Math.hypot(p.x - this.px, p.z - this.pz) > 165) continue;
      const [pxm, pzm] = worldToMap(p.x, p.z);
      if (p.type === 'cash') {
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(pxm - 1.5, pzm - 1.5, 3, 3);
      } else if (p.type === 'weapon') {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(pxm, pzm, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'parachute') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(pxm, pzm, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 5.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('P', pxm, pzm + 0.5);
      }
    }

    // Aircraft, Tank & SWAT markers
    for (const v of this.vehicles) {
      if (v.destroyed) continue;
      if (VEHICLE_SPECS[v.kind].isAircraft) {
        const [vx, vz] = worldToMap(v.x, v.z);
        if (v.isInterceptorJet) {
          ctx.save();
          ctx.translate(vx, vz);
          ctx.rotate(-v.yaw);
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(0, 6);
          ctx.lineTo(4.2, -4.5);
          ctx.lineTo(-4.2, -4.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          continue;
        }
        ctx.fillStyle =
          v.kind === 'blackhawk'
            ? '#f43f5e'
            : v.kind === 'sh3_seaking'
              ? '#fb923c'
              : isC130Kind(v.kind)
                ? '#a3e635'
                : isAirlinerKind(v.kind)
                  ? '#38bdf8'
                  : isFighterJetKind(v.kind)
                    ? '#f97316'
                    : v.kind === 'airplane'
                      ? '#e2e8f0'
                      : '#38bdf8';
        ctx.beginPath();
        ctx.arc(
          vx,
          vz,
          isAirlinerKind(v.kind) || isC130Kind(v.kind)
            ? 5.0
            : v.kind === 'blackhawk' || v.kind === 'sh3_seaking'
              ? 4.4
              : 3.5,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (v.isPolice && this.wantedStars > 0) {
        const [vx, vz] = worldToMap(v.x, v.z);
        if (v.kind === 'tank') {
          ctx.fillStyle = '#84cc16';
          ctx.fillRect(vx - 4, vz - 4, 8, 8);
        } else {
          ctx.fillStyle = Math.sin(this.worldTime * 12) > 0 ? '#ef4444' : '#3b82f6';
          ctx.beginPath();
          ctx.arc(vx, vz, v.kind === 'swat' || v.kind === 'swat_van' ? 4.4 : 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Enemy & SWAT dots
    for (const n of this.npcs) {
      if (n.dead || n.fainted || n.role === 'civilian') continue;
      const [nx, nz] = worldToMap(n.x, n.z);
      ctx.fillStyle = n.role === 'boss' ? '#f97316' : n.role === 'swat' ? '#60a5fa' : '#ef4444';
      ctx.beginPath();
      ctx.arc(nx, nz, n.role === 'boss' ? 4 : 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Custom Map Waypoint Pin + dashed cyan route line
    if (this.waypoint) {
      const [wx, wz] = worldToMap(this.waypoint.x, this.waypoint.z);
      ctx.strokeStyle = 'rgba(56,189,248,0.82)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(wx, wz);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(wx, wz, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Mission golden route + waypoint
    if (this.missionBeaconTarget) {
      const [tx, tz] = worldToMap(this.missionBeaconTarget.x, this.missionBeaconTarget.z);
      ctx.strokeStyle = 'rgba(250,204,21,0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, tz);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(tx, tz, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player arrow
    ctx.translate(cx, cy);
    ctx.rotate(-this.pYaw + Math.PI);
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 2);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // === EVENTS ===

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Escape') {
      if (this.shopOpen) this.closeWeaponShop();
      else if (this.raceGarageOpen) this.closeRaceGarage();
      else if (this.screen === 'playing') this.pauseGame();
      else if (this.screen === 'paused') this.resumeGame();
      return;
    }
    this.keys.add(e.code);

    if (this.screen !== 'playing') return;

    const inFixedWing = !!(this.currentVehicle && isFixedWingKind(this.currentVehicle.kind));

    if (e.code === 'Space' && this.canDeployParachute()) {
      this.deployParachute();
    } else if (e.code === 'F5' || (e.code === 'KeyC' && !inFixedWing)) {
      e.preventDefault();
      this.toggleFirstPerson();
    } else if (e.code === 'KeyF' || (e.code === 'KeyE' && !inFixedWing)) this.triggerInteract();
    else if (this.shopOpen || this.raceGarageOpen) return;
    else if (inFixedWing && e.code === 'KeyG') this.toggleLandingGear();
    else if (inFixedWing && e.code === 'KeyC') this.cycleFlaps();
    else if (e.code === 'KeyR') this.startReload();
    else if (e.code === 'KeyH' && this.currentVehicle) {
      const isTruck = VEHICLE_SPECS[this.currentVehicle.kind].hasTrailer || this.currentVehicle.kind === 'swat';
      this.audio.playHorn(!!isTruck);
    }
    else if (e.code === 'Digit1') this.selectWeapon(1);
    else if (e.code === 'Digit2') this.selectWeapon(2);
    else if (e.code === 'Digit3') this.selectWeapon(3);
    else if (e.code === 'Digit4') this.selectWeapon(4);
    else if (e.code === 'Digit5') this.selectWeapon(5);
    else if (e.code === 'Digit6') this.selectWeapon(6);
    else if (e.code === 'Digit7') this.selectWeapon(7);
    else if (e.code === 'Digit8') this.selectWeapon(8);
    else if (e.code === 'Digit9') this.selectWeapon(9);
    else if (e.code === 'Digit0') this.selectWeapon(10);
    else if (e.code === 'Minus') this.selectWeapon(11);
    else if (e.code === 'Equal') this.selectWeapon(12);
    else if (e.code === 'KeyQ' && !inFixedWing) this.toggleSniperScope();
    else if (e.code === 'KeyV') this.toggleAim();
    else if (e.code === 'KeyM') this.pauseGame();
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handleMouseDown = (e: MouseEvent) => {
    if (this.screen !== 'playing') return;
    if (e.target !== this.renderer.domElement) return;
    this.audio.unlock();
    if (e.button === 0) {
      this.mouseDownLeft = true;
      if (!this.pointerLocked) {
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;
      }
    } else if (e.button === 2) {
      this.mouseDownRight = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }
  };

  private handleMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.mouseDownLeft = false;
    if (e.button === 2) this.mouseDownRight = false;
  };

  private handleMouseMove = (e: MouseEvent) => {
    if (this.screen !== 'playing') return;
    const zoomScale = this.sniperScoped ? 0.28 : this.aiming ? 0.58 : 1.0;
    const sens = 0.0032 * this.options.mouseSensitivity * zoomScale;
    const inv = this.options.invertY ? -1 : 1;

    const minPitch = this.firstPerson ? -1.25 : -0.55;
    const maxPitch = this.firstPerson ? 1.15 : 1.05;
    if (this.pointerLocked) {
      this.camYaw -= e.movementX * sens;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + e.movementY * sens * inv, minPitch, maxPitch);
    } else if (this.mouseDownRight) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.camYaw -= dx * sens * 1.4;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * sens * 1.2 * inv, minPitch, maxPitch);
    }
  };

  private handleWheel = (e: WheelEvent) => {
    if (this.screen !== 'playing' || this.currentVehicle || this.shopOpen) return;
    this.cycleWeapon(e.deltaY > 0 ? 1 : -1);
  };

  private handlePointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud();
  };

  private handleResize = () => {
    this.resizeRenderer();
  };

  private handleContextMenu = (e: MouseEvent) => {
    if (e.target === this.renderer.domElement) e.preventDefault();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('wheel', this.handleWheel, { passive: true });
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('contextmenu', this.handleContextMenu);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  private emitHud(): void {
    const w = WEAPON_LIST[this.weaponIdx];
    const nearVeh = !this.currentVehicle ? this.findNearestVehicle(6.8) : null;
    const mission = this.activeMissionId ? STORY_MISSIONS.find((m) => m.id === this.activeMissionId) : null;
    const aliveTargets = this.npcs.filter((n) => n.missionOwned && !n.dead && !n.fainted).length;

    let missionProgress: string | null = null;
    if (mission) {
      if (mission.id === 2 || mission.id === 3) {
        if (mission.id === 3 && this.missionStage === 0) missionProgress = 'Board KSEA Chopper';
        else missionProgress = `${aliveTargets} target${aliveTargets !== 1 ? 's' : ''} left`;
      } else if (mission.id === 4) {
        missionProgress = this.missionStage === 0 ? 'Board Twin-Prop' : `Ring ${this.missionStage} / 5`;
      } else if (mission.id === 5) {
        missionProgress = this.missionStage === 0 ? `${aliveTargets} guards left` : 'Lose SPD / Reach Safehouse';
      } else if (mission.id === 6) {
        missionProgress = this.missionStage === 0 ? `${aliveTargets} crew left` : 'Reach Rainier Beacon';
      } else if (mission.id >= 7) {
        missionProgress =
          this.missionStage === 1
            ? `${aliveTargets} target${aliveTargets !== 1 ? 's' : ''} left`
            : 'Reach Golden Beacon';
      }
    }

    const dist =
      this.missionBeaconTarget != null
        ? Math.round(Math.hypot(this.px - this.missionBeaconTarget.x, this.pz - this.missionBeaconTarget.z))
        : null;

    const waypointDistance =
      this.waypoint != null
        ? Math.round(Math.hypot(this.px - this.waypoint.x, this.pz - this.waypoint.z))
        : null;

    const nearShop = !this.currentVehicle ? this.findNearestShop(6.8) : null;
    const nearRest = !this.currentVehicle ? this.findNearestRestaurant(7.2) : null;
    const nearRaceGarage = this.isNearRaceGarage();
    const interactPrompt = nearShop
      ? `Press E — ${nearShop.name}`
      : nearRaceGarage && !this.raceActive
        ? `Press E — Race Garage (F1 · Enzo · Ford GT)`
        : nearRest
          ? `Press E — Eat at ${nearRest.name} ($${RESTAURANT_MEAL_PRICE})`
          : nearVeh
            ? `Press F — Enter ${VEHICLE_SPECS[nearVeh.kind].name}`
            : null;

    this.onHudUpdate({
      screen: this.screen,
      health: Math.round(this.health),
      maxHealth: this.maxHealth,
      armor: Math.round(this.armor),
      maxArmor: this.maxArmor,
      cash: Math.round(this.cash),
      wantedStars: this.wantedStars,
      wantedBlinking: this.wantedStars > 0 && this.timeSinceSeen > 4.5,
      evadeProgress: this.wantedStars > 0 && this.timeSinceSeen > 4.5 ? Math.min(1, (this.timeSinceSeen - 4.5) / 8) : 0,
      wantedHeat: Math.round(this.wantedHeat),
      weaponId: w.id,
      weaponName: w.name,
      weaponSlot: w.slot,
      ammoInMag: this.magAmmo[w.id],
      reserveAmmo: this.reserveAmmo[w.id],
      reloading: this.reloadTimer > 0,
      inVehicle: !!this.currentVehicle,
      vehicleKind: this.currentVehicle?.kind ?? null,
      vehicleName: this.currentVehicle ? VEHICLE_SPECS[this.currentVehicle.kind].name : '',
      vehicleHp: Math.round(this.currentVehicle?.hp ?? 0),
      vehicleMaxHp: this.currentVehicle?.maxHp ?? 1,
      speedKmh: this.currentVehicle ? Math.round(Math.abs(this.currentVehicle.speed) * 3.4) : 0,
      altitudeM: this.currentVehicle && VEHICLE_SPECS[this.currentVehicle.kind].isAircraft
        ? Math.max(0, Math.round(this.currentVehicle.y - 1))
        : 0,
      district: getDistrictName(this.px, this.pz),
      interactPrompt,
      activeMissionId: mission?.id ?? null,
      activeMissionTitle: mission?.title ?? null,
      activeMissionObjective: this.missionTargetLabel ?? mission?.objectiveSummary ?? null,
      activeMissionProgress: missionProgress,
      activeMissionDistance: dist,
      completedMissions: [...this.progress.completedMissions],
      freeRoam: this.freeRoam,
      subtitle: this.subtitle,
      toast: this.toast,
      pointerLocked: this.pointerLocked,
      lastReward: this.lastReward,
      lastMissionTitle: this.lastMissionTitle,
      lastFailReason: this.lastFailReason,
      crimesCommitted: this.crimesCommitted,
      takedowns: this.takedowns,
      storyElapsedSec: Math.round(this.storyElapsedSec),
      playerHeading: this.pYaw,
      playerX: this.px,
      playerZ: this.pz,
      damageFlash: this.damageFlash,
      wantedStatus: this.getWantedStatusText(),
      bustProgress: this.bustProgress,
      ownedWeapons: Array.from(this.ownedWeapons),
      shopOpen: this.shopOpen,
      activeShopName: this.activeShopName,
      nearShop: !!nearShop,
      waypointX: this.waypoint?.x ?? null,
      waypointZ: this.waypoint?.z ?? null,
      waypointDistance,
      nearRestaurant: nearRest?.name ?? null,
      aiming: this.aiming,
      sniperScoped: this.sniperScoped,
      isFixedWing: !!(this.currentVehicle && isFixedWingKind(this.currentVehicle.kind)),
      flightGearDown: this.currentVehicle ? (this.currentVehicle.gearDown ?? true) : true,
      flightFlaps: (this.currentVehicle?.flaps ?? 0) as 0 | 1 | 2,
      flightRudder: this.currentVehicle?.rudderPos ?? 0,
      flightVerticalSpeed: Math.round((this.currentVehicle?.vy ?? 0) * 10) / 10,
      flightBraking: !!this.currentVehicle?.airBraking,
      flightOnGround: this.currentVehicle
        ? this.currentVehicle.y <= this.getSurfaceY(this.currentVehicle.x, this.currentVehicle.z) + 1.0
        : true,
      flightTakeoffReady: this.currentVehicle && isFixedWingKind(this.currentVehicle.kind)
        ? (() => {
            const v = this.currentVehicle;
            const fl = v.flaps ?? 0;
            const base = isFighterJetKind(v.kind) ? 28 : isAirlinerKind(v.kind) ? 26 : isC130Kind(v.kind) ? 24 : 20;
            const vRot = base * (fl === 2 ? 0.7 : fl === 1 ? 0.78 : 1.0);
            const onGnd = v.y <= this.getSurfaceY(v.x, v.z) + 1.0;
            return onGnd && v.speed >= vRot;
          })()
        : false,
      flightAutoMode: this.currentVehicle?.flightAutoMode ?? null,
      firstPerson: this.firstPerson,
      hasParachute: this.hasParachute,
      parachuteOpen: this.parachuteOpen,
      canDeployParachute: this.canDeployParachute(),
      planeEngineFlooded: Boolean(this.currentVehicle && this.currentVehicle.engineFlooded),
      planeSinkRemainingSec:
        this.currentVehicle && this.currentVehicle.engineFlooded
          ? Math.max(0, PLANE_SINK_SECONDS - (this.currentVehicle.sinkTimer ?? 0))
          : null,
      jailRemainingSec: this.jailTimer > 0 ? Math.ceil(this.jailTimer) : null,
      raceActive: this.raceActive,
      raceCountdown: this.raceCountdown > 0 ? Math.ceil(this.raceCountdown) : 0,
      raceLap: Math.min(this.raceLap, RACE_TOTAL_LAPS),
      raceTotalLaps: RACE_TOTAL_LAPS,
      racePosition: this.racePosition,
      raceRacersCount: this.raceActive ? 1 + this.raceNpcVehicles.length : 7,
      raceTimeSec: this.raceTimeSec,
      raceGarageOpen: this.raceGarageOpen,
      nearRaceGarage,
      raceSelectedCar: this.raceSelectedCar,
      fps: this.currentFps,
    });
  }

  private isNearRaceGarage(): boolean {
    if (this.raceActive) return false;
    return Math.hypot(this.px - RACE_GARAGE_TRIGGER.x, this.pz - RACE_GARAGE_TRIGGER.z) < 10.5;
  }

  public openRaceGarage(): void {
    this.raceGarageOpen = true;
    this.mouseDownLeft = false;
    this.touchFire = false;
    this.exitPointerLock();
    this.audio.playUiTick();
    this.emitHud();
  }

  public closeRaceGarage(): void {
    this.raceGarageOpen = false;
    this.audio.playUiTick();
    this.emitHud();
  }

  public selectRaceCarAndStart(choice: RaceCarChoice): void {
    if (!RACE_CAR_CHOICES.includes(choice)) return;
    this.raceSelectedCar = choice;
    this.raceGarageOpen = false;
    this.clearRaceNpcs();

    // Remove previous temporary race player car if it wasn't the current active one
    if (this.racePlayerVehicle && this.racePlayerVehicle !== this.currentVehicle) {
      const idx = this.vehicles.indexOf(this.racePlayerVehicle);
      if (idx >= 0) this.vehicles.splice(idx, 1);
      this.scene.remove(this.racePlayerVehicle.rig.group);
    }

    // Spawn player's chosen car cleanly on start grid slot 7 (staggered behind 6 NPC racers facing East)
    const startU = 0.95;
    const gridPos = sampleRaceTrackLoop(startU, 0);
    const playerColor = choice === 'f1' ? 0xdc2626 : choice === 'ferrari_enzo' ? 0xfacc15 : 0x2563eb;
    const playerCar = this.spawnVehicle(choice, gridPos.x, gridPos.z, gridPos.yaw, playerColor, { pinned: false });
    this.racePlayerVehicle = playerCar;
    this.enterVehicle(playerCar);
    playerCar.speed = 0;

    // Spawn 6 competitive NPC racing cars with brisk, fair pace scaled to match the player's car class
    const pSpec = VEHICLE_SPECS[choice];
    const npcConfigs: { kind: VehicleKind; color: number; u: number; lane: number; speedMult: number }[] = [
      { kind: 'f1', color: 0x06b6d4, u: 0.992, lane: -4.6, speedMult: 0.95 },
      { kind: 'f1', color: 0x10b981, u: 0.992, lane: 4.6, speedMult: 0.92 },
      { kind: 'ferrari_enzo', color: 0xf97316, u: 0.978, lane: -4.6, speedMult: 0.89 },
      { kind: 'ford_gt', color: 0xe2e8f0, u: 0.978, lane: 4.6, speedMult: 0.86 },
      { kind: 'lamborghini', color: 0xa855f7, u: 0.964, lane: -4.6, speedMult: 0.83 },
      { kind: 'f1', color: 0xfacc15, u: 0.964, lane: 4.6, speedMult: 0.8 },
    ];
    for (const cfg of npcConfigs) {
      const pt = sampleRaceTrackLoop(cfg.u, cfg.lane);
      const npc = this.spawnVehicle(cfg.kind, pt.x, pt.z, pt.yaw, cfg.color, { pinned: false });
      npc.isRaceNpc = true;
      npc.raceU = cfg.u;
      npc.raceLap = 0; // Starts behind line -> crosses 0.0 -> becomes lap 1
      npc.raceLane = cfg.lane;
      npc.raceBaseSpeed = pSpec.maxSpeed * cfg.speedMult;
      npc.hp = npc.maxHp;
      this.raceNpcVehicles.push(npc);
    }

    this.raceActive = true;
    this.raceCountdown = 3.2;
    this.raceCountdownLast = 4;
    this.raceLap = 1;
    this.racePlayerPrevU = startU;
    this.racePlayerU = startU;
    this.racePlayerTotalProgress = 0;
    this.racePosition = 1 + npcConfigs.length;
    this.raceTimeSec = 0;
    this.audio.playPickup();
    this.showToast(`Stadium Race (${RACE_TOTAL_LAPS} Laps): ${VEHICLE_SPECS[choice].name} — Get Ready!`);
    this.emitHud();
  }

  public leaveRace(): void {
    if (!this.raceActive) return;
    this.raceActive = false;
    this.raceCountdown = 0;
    this.clearRaceNpcs();
    this.showToast('Left Stadium Race');
    this.emitHud();
  }

  private clearRaceNpcs(): void {
    for (const npc of this.raceNpcVehicles) {
      const idx = this.vehicles.indexOf(npc);
      if (idx >= 0) this.vehicles.splice(idx, 1);
      this.scene.remove(npc.rig.group);
    }
    this.raceNpcVehicles = [];
  }

  private updateStadiumRace(dt: number): void {
    if (!this.raceActive) return;

    // Handle 3-2-1-GO countdown
    if (this.raceCountdown > 0) {
      this.raceCountdown = Math.max(0, this.raceCountdown - dt);
      const sec = Math.ceil(this.raceCountdown);
      if (sec !== this.raceCountdownLast && sec >= 1 && sec <= 3) {
        this.raceCountdownLast = sec;
        this.audio.playUiTick();
        this.showToast(`Race starts in ${sec}...`);
      }
      if (this.raceCountdown === 0) {
        this.audio.playPickup();
        this.showToast(`GO! ${RACE_TOTAL_LAPS} Laps — Emerald Stadium!`);
      }
      return;
    }

    this.raceTimeSec += dt;

    // If player exits their vehicle far away or dies, gracefully keep NPCs racing until exit
    const px = this.currentVehicle ? this.currentVehicle.x : this.px;
    const pz = this.currentVehicle ? this.currentVehicle.z : this.pz;
    const proj = projectOntoRaceTrack(px, pz);
    const currU = proj.u;

    // Detect lap completion (crossing u = 0 forward while on/near the asphalt oval)
    if (proj.dist < 22) {
      if (this.racePlayerPrevU > 0.78 && currU < 0.22) {
        // Ignore the initial launch crossing from u=0.982 -> u=0.005!
        if (this.raceTimeSec > 4.0) {
          this.raceLap += 1;
          if (this.raceLap > RACE_TOTAL_LAPS) {
            const prize =
              this.racePosition === 1
                ? 15000
                : this.racePosition === 2
                  ? 8000
                  : this.racePosition === 3
                    ? 4000
                    : 1500;
            this.cash += prize;
            this.saveState();
            this.audio.playMissionPassed();
            this.showToast(
              `Finished ${this.racePosition}${this.racePosition === 1 ? 'st' : this.racePosition === 2 ? 'nd' : this.racePosition === 3 ? 'rd' : 'th'}! Won $${prize.toLocaleString()}!`,
            );
            this.raceActive = false;
            this.clearRaceNpcs();
            this.emitHud();
            return;
          } else {
            this.audio.playUiTick();
            this.showToast(`Lap ${this.raceLap} / ${RACE_TOTAL_LAPS}`);
          }
        }
      }
    }
    this.racePlayerPrevU = currU;
    this.racePlayerU = currU;
    // Continuous progress score (handle pre-launch u > 0.8 before crossing start line in first second)
    const adjU = this.raceLap === 1 && this.raceTimeSec < 4.0 && currU > 0.8 ? currU - 1 : currU;
    this.racePlayerTotalProgress = (this.raceLap - 1) + adjU;

    // Move NPC racing cars smoothly along closed oval with subtle rubber-banding
    let rank = 1;
    for (const npc of this.raceNpcVehicles) {
      if (npc.destroyed) continue;
      const npcU = npc.raceU ?? 0;
      const npcLap = npc.raceLap ?? 0;
      const adjNpcU = npcLap === 0 && npcU > 0.8 ? npcU - 1 : npcU;
      const npcTotal = Math.max(0, (npcLap - 1) + adjNpcU);
      const diff = this.racePlayerTotalProgress - npcTotal;
      const rubber = THREE.MathUtils.clamp(1 + diff * 0.22, 0.88, 1.14);
      const spd = (npc.raceBaseSpeed ?? 64) * rubber;
      npc.speed = spd;
      const du = (spd * dt) / RACE_LAP_LENGTH;
      let nextU = npcU + du;
      if (nextU >= 1) {
        nextU -= 1;
        npc.raceLap = npcLap + 1;
      }
      npc.raceU = nextU;
      const pt = sampleRaceTrackLoop(nextU, npc.raceLane ?? 0);
      npc.x = pt.x;
      npc.z = pt.z;
      npc.yaw = pt.yaw;
      npc.rig.group.position.set(npc.x, 0.06, npc.z);
      npc.rig.group.rotation.set(0, npc.yaw, 0);
      for (const w of npc.rig.wheels) {
        w.rotation.x += spd * dt * 2.2;
      }
      const nextTotal = Math.max(0, ((npc.raceLap ?? 0) - 1) + (nextU > 0.8 && (npc.raceLap ?? 0) === 0 ? nextU - 1 : nextU));
      if (nextTotal > this.racePlayerTotalProgress) rank++;
    }
    this.racePosition = rank;
  }

  private updateFreightTrain(dt: number): void {
    this.trainDistance = (this.trainDistance + this.trainSpeed * dt) % RAILWAY_LOOP_LENGTH;
    const s = this.trainSampleScratch;
    let locoX = 0;
    let locoZ = 0;
    let locoTx = 1;
    let locoTz = 0;

    for (let i = 0; i < this.freightTrainCars.length; i++) {
      const car = this.freightTrainCars[i];
      sampleRailwayLoop(this.trainDistance - car.centerOffset, s);
      car.group.position.set(s.x, 0.25, s.z);
      car.group.rotation.y = s.yaw;
      const st = this.trainCarStates[i];
      st.x = s.x;
      st.z = s.z;
      st.tx = s.tx;
      st.tz = s.tz;
      st.nx = s.nx;
      st.nz = s.nz;
      if (car.isLoco) {
        locoX = s.x;
        locoZ = s.z;
        locoTx = s.tx;
        locoTz = s.tz;
      }
    }

    const distToCam = Math.hypot(locoX - this.camera.position.x, locoZ - this.camera.position.z);
    if (distToCam < 400) {
      const wRot = this.trainSpeed * dt * 1.75;
      for (const w of this.freightTrainWheels) {
        w.rotation.z -= wRot;
      }
    }
    if (distToCam < 280) {
      this.trainSmokeAccum += dt;
      if (this.trainSmokeAccum >= 0.2) {
        this.trainSmokeAccum = 0;
        this.spawnSmokePuff(locoX - locoTx * 1.6, 5.4, locoZ - locoTz * 1.6, 0x334155);
      }
    }

    if (this.screen !== 'playing') return;

    const hitsAnyCar = (px: number, pz: number, padLen: number, padSide: number): boolean => {
      if (pz > -648 || pz < -932 || px > 198 || px < -1093) return false;
      for (let i = 0; i < this.trainCarStates.length; i++) {
        const c = this.trainCarStates[i];
        const dx = px - c.x;
        const dz = pz - c.z;
        if (dx * dx + dz * dz > 484) continue;
        const localFwd = Math.abs(dx * c.tx + dz * c.tz);
        const localSide = Math.abs(dx * c.nx + dz * c.nz);
        if (localFwd < c.halfLength + padLen && localSide < 2.25 + padSide) return true;
      }
      return false;
    };

    // If the freight train hits the player's car -> car crashes/explodes & player dies!
    if (this.currentVehicle) {
      const v = this.currentVehicle;
      const spec = VEHICLE_SPECS[v.kind];
      if (!v.destroyed && v.y < 5.6 && hitsAnyCar(v.x, v.z, spec.length * 0.35, spec.width * 0.5)) {
        v.hp = 0;
        v.destroyed = true;
        v.speed = 0;
        v.rig.group.visible = false;
        this.spawnCrashEffects(v.x, v.y + 1.6, v.z, 26);
        this.spawnExplosion(v.x, v.y + 1.4, v.z, 18, 220);
        this.audio.playExplosion();
        this.screenShake = Math.max(this.screenShake, 0.9);
        this.currentVehicle = null;
        this.health = 0;
        this.armor = 0;
        this.screen = 'wasted';
        this.lastFailReason = 'Hit by a freight train!';
        this.exitPointerLock();
        this.emitHud();
        return;
      }
    } else if (this.py < 5.2 && hitsAnyCar(this.px, this.pz, 0.4, 0.6)) {
      // Struck directly on foot by the freight train
      this.spawnCrashEffects(this.px, this.py + 1.2, this.pz, 18);
      this.audio.playCrash(0.8);
      this.screenShake = Math.max(this.screenShake, 0.8);
      this.health = 0;
      this.armor = 0;
      this.screen = 'wasted';
      this.lastFailReason = 'Struck by a freight train!';
      this.exitPointerLock();
      this.emitHud();
      return;
    }

    // Any other car caught on the curved tracks gets smashed & destroyed!
    for (const v of this.vehicles) {
      if (v === this.currentVehicle || v.destroyed || v.y >= 5.6) continue;
      if (hitsAnyCar(v.x, v.z, 1.4, 1.1)) {
        v.hp = 0;
        this.explodeVehicle(v, true);
      }
    }
    // Any NPC on the curved tracks gets knocked down by the train
    for (const n of this.npcs) {
      if (n.dead || n.fainted || n.y >= 5.0) continue;
      if (hitsAnyCar(n.x, n.z, 0.3, 0.5)) {
        this.damageNpc(n, 999, false);
      }
    }
  }

  private updateRailCrossings(dt: number): void {
    const crossings = this.world.railCrossings;
    if (!crossings || crossings.length === 0) return;
    const blinkA = Math.sin(this.worldTime * 9.5) > 0;
    for (let i = 0; i < crossings.length; i++) {
      const cr = crossings[i];
      let trainNear = false;
      for (let ci = 0; ci < this.trainCarStates.length; ci++) {
        const c = this.trainCarStates[ci];
        if (Math.abs(c.z - RAILWAY_Z) < 18 && c.x > cr.x - 150 && c.x < cr.x + 28) {
          trainNear = true;
          break;
        }
      }
      this.railCrossingActive[i] = trainNear;
      const targetClose = trainNear ? 1 : 0;
      cr.gateClose = THREE.MathUtils.damp(cr.gateClose, targetClose, trainNear ? 3.8 : 2.6, dt);
      const liftAngle = (1 - cr.gateClose) * Math.PI * 0.48;
      cr.armNorth.rotation.z = -liftAngle;
      cr.armSouth.rotation.z = liftAngle;
      if (trainNear) {
        cr.lampA.emissiveIntensity = blinkA ? 4.2 : 0.25;
        cr.lampB.emissiveIntensity = !blinkA ? 4.2 : 0.25;
      } else {
        cr.lampA.emissiveIntensity = 0.15;
        cr.lampB.emissiveIntensity = 0.15;
      }
    }
  }

  private updateJail(dt: number): void {
    // Pulse Police Station rooftop beacons
    const pulse = Math.sin(this.worldTime * 4.8) > 0;
    this.world.jailBeaconRed.emissiveIntensity = pulse ? 3.2 : 0.35;
    this.world.jailBeaconBlue.emissiveIntensity = !pulse ? 3.2 : 0.35;

    if (this.jailTimer > 0 && this.screen === 'playing') {
      this.jailTimer = Math.max(0, this.jailTimer - dt);
      if (this.jailTimer <= 0) {
        this.world.jailDoorCollider.maxY = -10;
        this.audio.playUiTick();
        this.showToast('You are free! Walk out the Police Station.');
      } else {
        this.world.jailDoorCollider.maxY = 6.0;
      }
    } else if (this.jailTimer <= 0) {
      this.world.jailDoorCollider.maxY = -10;
    }

    const targetOpen = this.jailTimer <= 0 ? 1 : 0;
    this.jailDoorOpenFrac = THREE.MathUtils.damp(this.jailDoorOpenFrac, targetOpen, 3.2, dt);
    this.world.jailDoorGroup.position.x = POLICE_STATION_POS.x + this.jailDoorOpenFrac * 4.1;
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    clearTimeout(this.timeoutId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('contextmenu', this.handleContextMenu);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleWebglContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleWebglContextRestored);
    this.tracerGeo.dispose();
    for (const m of this.tracerMats.values()) m.dispose();
    this.tracerMats.clear();
    for (const m of this.particleMats.values()) m.dispose();
    this.particleMats.clear();
    if (this.bloodDecalMat) {
      this.bloodDecalMat.dispose();
      this.bloodDecalMat = null;
    }
    if (this.envTarget) {
      this.envTarget.dispose();
      this.envTarget = null;
    }
    this.audio.dispose();
    this.textures.dispose();
    this.pmremGenerator.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
