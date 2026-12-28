import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { MapModal } from './components/MapModal';
import { MobileControls } from './components/MobileControls';
import { SettingsModal } from './components/SettingsModal';
import { TitleScreen } from './components/TitleScreen';
import { WeaponShopModal } from './components/WeaponShopModal';
import { SeattleGameEngine } from './game/engine';
import {
  DEFAULT_GRAPHICS,
  DEFAULT_OPTIONS,
  GraphicsSettings,
  HudSnapshot,
  OptionsSettings,
  STARTER_WEAPONS,
  loadSavedProgress,
} from './game/types';

function detectTouchLayout(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const narrow = window.innerWidth < 900;
  return coarse || narrow || 'ontouchstart' in window;
}

function detectPortrait(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth;
}

const INITIAL_HUD: HudSnapshot = {
  screen: 'title',
  health: 100,
  maxHealth: 100,
  armor: 65,
  maxArmor: 100,
  cash: 3500,
  wantedStars: 0,
  wantedBlinking: false,
  evadeProgress: 0,
  wantedHeat: 0,
  weaponId: 'glock19',
  weaponName: 'Glock 19',
  weaponSlot: 3,
  ammoInMag: 15,
  reserveAmmo: 120,
  reloading: false,
  inVehicle: false,
  vehicleKind: null,
  vehicleName: '',
  vehicleHp: 100,
  vehicleMaxHp: 100,
  speedKmh: 0,
  altitudeM: 0,
  district: 'Queen Anne Overlook',
  interactPrompt: null,
  activeMissionId: null,
  activeMissionTitle: null,
  activeMissionObjective: null,
  activeMissionProgress: null,
  activeMissionDistance: null,
  completedMissions: [],
  freeRoam: false,
  subtitle: null,
  toast: null,
  pointerLocked: false,
  lastReward: 0,
  lastMissionTitle: '',
  lastFailReason: '',
  crimesCommitted: 0,
  takedowns: 0,
  storyElapsedSec: 0,
  playerHeading: 0,
  playerX: 0,
  playerZ: 0,
  damageFlash: 0,
  wantedStatus: null,
  bustProgress: 0,
  ownedWeapons: [...STARTER_WEAPONS],
  shopOpen: false,
  activeShopName: null,
  nearShop: false,
  waypointX: null,
  waypointZ: null,
  waypointDistance: null,
  nearRestaurant: null,
  aiming: false,
  sniperScoped: false,
  isFixedWing: false,
  flightGearDown: true,
  flightFlaps: 0,
  flightRudder: 0,
  flightVerticalSpeed: 0,
  flightBraking: false,
  flightOnGround: true,
  flightTakeoffReady: false,
  flightAutoMode: null,
  firstPerson: false,
  hasParachute: false,
  parachuteOpen: false,
  canDeployParachute: false,
  planeEngineFlooded: false,
  planeSinkRemainingSec: null,
  jailRemainingSec: null,
  raceActive: false,
  raceCountdown: 0,
  raceLap: 1,
  raceTotalLaps: 5,
  racePosition: 1,
  raceRacersCount: 7,
  raceTimeSec: 0,
  raceGarageOpen: false,
  nearRaceGarage: false,
  raceSelectedCar: 'f1',
  fps: 60,
};

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class GameErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('GameErrorBoundary caught error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#0a1522] p-6 text-slate-100">
          <div className="w-full max-w-md rounded-lg border border-slate-700 bg-[#0d1826] p-6 text-center shadow-2xl">
            <h2
              className="text-3xl font-extrabold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Graphics Interrupted
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Emerald City ran into a display error. Reload to continue right where you left off.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-[46px] w-full rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <GameErrorBoundary>
      <EmeraldCityApp />
    </GameErrorBoundary>
  );
}

function EmeraldCityApp() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SeattleGameEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [settingsMode, setSettingsMode] = useState<'options' | 'graphics' | null>(null);
  const [showMissionPicker, setShowMissionPicker] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [autoTouch, setAutoTouch] = useState<boolean>(() => detectTouchLayout());
  const [isPortrait, setIsPortrait] = useState<boolean>(() => detectPortrait());
  const [bootError, setBootError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const [graphics, setGraphics] = useState<GraphicsSettings>(() => ({
    ...DEFAULT_GRAPHICS,
    ...loadSavedProgress().graphics,
  }));
  const [options, setOptions] = useState<OptionsSettings>(() => ({
    ...DEFAULT_OPTIONS,
    ...loadSavedProgress().options,
  }));

  useEffect(() => {
    const onResize = () => {
      setAutoTouch(detectTouchLayout());
      setIsPortrait(detectPortrait());
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyN' && hud.screen === 'playing' && !hud.shopOpen && !settingsMode) {
        e.preventDefault();
        setMapOpen((prev) => !prev);
      } else if (e.code === 'Escape' && mapOpen) {
        setMapOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hud.screen, hud.shopOpen, settingsMode, mapOpen]);

  const [bootAttempt, setBootAttempt] = useState(0);
  const [restoreHint, setRestoreHint] = useState<string | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    let engine: SeattleGameEngine | null = null;
    let retryTimer: number | null = null;
    let cancelled = false;

    const tryInit = (retriesLeft: number) => {
      if (cancelled) return;
      try {
        engine = new SeattleGameEngine(
          el,
          (snap) => {
            setHud(snap);
          },
          (lost) => {
            setContextLost(lost);
            if (!lost) setRestoreHint(null);
          }
        );
        engineRef.current = engine;
        setBootError(null);
      } catch (err) {
        if (retriesLeft > 0 && !cancelled) {
          const delay = retriesLeft === 2 ? 450 : 1100;
          retryTimer = window.setTimeout(() => tryInit(retriesLeft - 1), delay);
          return;
        }
        console.warn('WebGL graphics temporarily unavailable:', err);
        setBootError(err instanceof Error ? err.message : 'Unable to start 3D graphics');
      }
    };

    tryInit(2);
    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      engine?.dispose();
      engineRef.current = null;
    };
  }, [bootAttempt]);

  const handleBindMinimap = useCallback((canvas: HTMLCanvasElement | null) => {
    engineRef.current?.setMinimapCanvas(canvas);
  }, []);

  const handleChangeGraphics = useCallback((next: GraphicsSettings) => {
    setGraphics(next);
    engineRef.current?.updateGraphics(next);
  }, []);

  const handleChangeOptions = useCallback((next: OptionsSettings) => {
    setOptions(next);
    engineRef.current?.updateOptions(next);
  }, []);

  const touchMode =
    options.touchControls === 'on'
      ? true
      : options.touchControls === 'off'
        ? false
        : autoTouch;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0a1522]">
      {/* Dedicated isolated WebGL canvas container */}
      <div ref={mountRef} className="fixed inset-0 h-full w-full" style={{ touchAction: 'none' }} />

      {/* Title Screen */}
      {hud.screen === 'title' && !settingsMode && (
        <TitleScreen
          completedMissions={hud.completedMissions}
          cash={hud.cash}
          onPlay={(freeRoam) => {
            setShowMissionPicker(false);
            engineRef.current?.startNewGame(undefined, !!freeRoam);
          }}
          onRestartMission={() => {
            setShowMissionPicker(false);
            engineRef.current?.restartMission();
          }}
          onSelectMission={(id) => {
            setShowMissionPicker(false);
            engineRef.current?.startNewGame(id, false);
          }}
          onOpenOptions={() => setSettingsMode('options')}
          onOpenGraphics={() => setSettingsMode('graphics')}
          onQuit={() => engineRef.current?.quitGame()}
          showMissionPicker={showMissionPicker}
          setShowMissionPicker={setShowMissionPicker}
        />
      )}

      {/* Quit Screen (browser-safe clean exit view) */}
      {hud.screen === 'quit' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ backgroundColor: 'rgba(6, 12, 20, 0.9)' }}
        >
          <div className="max-w-md rounded-lg border border-slate-700 bg-[#0d1826] p-7 text-center shadow-2xl">
            <h2
              className="font-display text-5xl font-extrabold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Session Ended
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Your Seattle progress and settings have been saved locally.
            </p>
            <div className="mt-5 overflow-hidden rounded border border-slate-700/80">
              <img
                src="/assets/aistudio/360_F_2026039901_ZnJO3xNnHfKdfHG6iyUPcgem8Al0hdyO_e6f07330.jpg"
                alt="Seattle skyline overlooking Elliott Bay and Mount Rainier"
                referrerPolicy="no-referrer"
                className="h-32 w-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => engineRef.current?.returnToTitle()}
              className="mt-6 min-h-[48px] w-full rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Relaunch Emerald City
            </button>
          </div>
        </div>
      )}

      {/* Mobile On-Screen Touch Controls */}
      {hud.screen === 'playing' && touchMode && !settingsMode && !hud.shopOpen && !hud.raceGarageOpen && !mapOpen && (
        <MobileControls
          inVehicle={hud.inVehicle}
          vehicleKind={hud.vehicleKind}
          weaponId={hud.weaponId}
          canEnterVehicle={!!hud.interactPrompt}
          interactLabel={
            hud.nearShop
              ? 'Shop'
              : hud.nearRaceGarage
                ? 'Race Garage'
                : hud.nearRestaurant
                  ? 'Eat $40'
                  : 'Enter'
          }
          isPortrait={isPortrait}
          onMove={(x, y) => engineRef.current?.setTouchMove(x, y)}
          onLookDelta={(dx, dy) => engineRef.current?.addTouchLook(dx, dy)}
          onLookActive={(active) => engineRef.current?.setTouchLookActive(active)}
          onAction={(action, active) => engineRef.current?.setTouchAction(action, active)}
          onInteract={() => engineRef.current?.triggerInteract()}
          onReload={() => engineRef.current?.reloadCurrentWeapon()}
          onCycleWeapon={(dir) => engineRef.current?.cycleWeapon(dir)}
          aiming={hud.aiming}
          sniperScoped={hud.sniperScoped}
          onToggleAim={() => engineRef.current?.toggleAim()}
          onToggleSniperScope={() => engineRef.current?.toggleSniperScope()}
          flightGearDown={hud.flightGearDown}
          flightFlaps={hud.flightFlaps}
          flightAutoMode={hud.flightAutoMode}
          onToggleGear={() => engineRef.current?.toggleLandingGear()}
          onCycleFlaps={() => engineRef.current?.cycleFlaps()}
          onFlightMode={(mode) => engineRef.current?.triggerFlightMode(mode)}
          firstPerson={hud.firstPerson}
          parachuteOpen={hud.parachuteOpen}
          canDeployParachute={hud.canDeployParachute}
          onToggleFirstPerson={() => engineRef.current?.toggleFirstPerson()}
          onDeployParachute={() => engineRef.current?.deployParachute()}
        />
      )}

      {/* In-Game HUD & State Overlays */}
      {hud.screen !== 'title' && hud.screen !== 'quit' && (
        <GameHud
          hud={hud}
          showMinimap={options.showMinimap}
          touchMode={touchMode}
          isPortrait={isPortrait}
          onBindMinimap={handleBindMinimap}
          onSelectWeapon={(slot) => engineRef.current?.selectWeapon(slot)}
          onInteract={() => engineRef.current?.triggerInteract()}
          onPause={() => engineRef.current?.pauseGame()}
          onResume={() => engineRef.current?.resumeGame()}
          onRestart={() => engineRef.current?.restartGame()}
          onRestartMission={() => engineRef.current?.restartMission()}
          onOpenOptions={() => setSettingsMode('options')}
          onOpenGraphics={() => setSettingsMode('graphics')}
          onSelectMission={(id) => engineRef.current?.toggleFreeRoamMission(id)}
          onReturnTitle={() => engineRef.current?.returnToTitle()}
          onQuit={() => engineRef.current?.quitGame()}
          onRespawn={() => engineRef.current?.respawnAfterFail()}
          onContinueMission={() => engineRef.current?.continueAfterMissionPass()}
          onLockPointer={() => engineRef.current?.requestPointerLock()}
          onOpenMap={() => setMapOpen(true)}
          onToggleAim={() => engineRef.current?.toggleAim()}
          onToggleSniperScope={() => engineRef.current?.toggleSniperScope()}
          onTankTurretAction={(action, active) => engineRef.current?.setTouchAction(action, active)}
          onFlightControlAction={(action, active) => engineRef.current?.setTouchAction(action, active)}
          onToggleGear={() => engineRef.current?.toggleLandingGear()}
          onCycleFlaps={() => engineRef.current?.cycleFlaps()}
          onFlightMode={(mode) => engineRef.current?.triggerFlightMode(mode)}
          onToggleFirstPerson={() => engineRef.current?.toggleFirstPerson()}
          onDeployParachute={() => engineRef.current?.deployParachute()}
          onLeaveRace={() => engineRef.current?.leaveRace()}
        />
      )}

      {/* Race Garage Car Selector (F1 · Ferrari Enzo · Ford GT) */}
      {hud.screen === 'playing' && hud.raceGarageOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-4">
          <div className="w-full max-w-md rounded-xl border border-amber-400/60 bg-[#0b1623] p-5 shadow-2xl">
            <div className="mb-1 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold tracking-wide text-amber-300">
                  EMERALD STADIUM RACE GARAGE
                </h2>
                <p className="text-xs text-slate-300">
                  Pick your car for the 5-lap circuit vs 6 race cars (Win up to $15,000)
                </p>
              </div>
              <button
                onClick={() => engineRef.current?.closeRaceGarage()}
                className="rounded-md border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-slate-700"
              >
                Close
              </button>
            </div>
            <div className="mt-4 grid gap-2.5">
              {(
                [
                  {
                    id: 'f1' as const,
                    name: 'Formula 1 Race Car',
                    tag: 'OPEN-WHEEL · RED',
                    speed: '286 km/h',
                    accel: 'Extreme',
                    accent: 'border-red-500/70 hover:bg-red-950/50',
                  },
                  {
                    id: 'ferrari_enzo' as const,
                    name: 'Ferrari Enzo',
                    tag: 'V12 HYPERCAR · YELLOW',
                    speed: '238 km/h',
                    accel: 'Very High',
                    accent: 'border-amber-400/70 hover:bg-amber-950/50',
                  },
                  {
                    id: 'ford_gt' as const,
                    name: 'Ford GT',
                    tag: 'TWIN-TURBO · BLUE',
                    speed: '252 km/h',
                    accel: 'Very High',
                    accent: 'border-sky-500/70 hover:bg-sky-950/50',
                  },
                ]
              ).map((car) => (
                <button
                  key={car.id}
                  onClick={() => engineRef.current?.selectRaceCarAndStart(car.id)}
                  className={`flex items-center justify-between rounded-lg border bg-[#112236] px-4 py-3 text-left transition ${car.accent}`}
                >
                  <div>
                    <div className="text-sm font-extrabold text-white">{car.name}</div>
                    <div className="text-[11px] font-semibold tracking-wider text-slate-400">{car.tag}</div>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <div className="font-bold text-emerald-300">{car.speed}</div>
                    <div className="text-[10px] text-slate-400">Accel: {car.accel}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Clickable Full-Screen Seattle Map */}
      {hud.screen === 'playing' && mapOpen && engineRef.current && (
        <MapModal
          data={engineRef.current.getMapData()}
          waypointDistance={hud.waypointDistance}
          onSetWaypoint={(wx, wz) => engineRef.current?.setWaypoint(wx, wz)}
          onClearWaypoint={() => engineRef.current?.clearWaypoint()}
          onClose={() => setMapOpen(false)}
        />
      )}

      {/* Weapon Shop Modal */}
      {hud.screen === 'playing' && hud.shopOpen && hud.activeShopName && (
        <WeaponShopModal
          shopName={hud.activeShopName}
          cash={hud.cash}
          ownedWeapons={hud.ownedWeapons}
          activeWeaponId={hud.weaponId}
          onBuyWeapon={(id) => engineRef.current?.buyWeaponFromShop(id)}
          onBuyItem={(item) => engineRef.current?.buyShopItem(item)}
          onClose={() => engineRef.current?.closeWeaponShop()}
        />
      )}

      {/* Options / Graphics Modal */}
      {settingsMode && (
        <SettingsModal
          mode={settingsMode}
          graphics={graphics}
          options={options}
          onChangeGraphics={handleChangeGraphics}
          onChangeOptions={handleChangeOptions}
          onResetSave={() => engineRef.current?.resetSaveData()}
          onSwitchMode={(m) => setSettingsMode(m)}
          onClose={() => setSettingsMode(null)}
        />
      )}
      {/* Boot error / WebGL context-lost dark recovery overlay (never cuts to white screen) */}
      {(bootError || contextLost) && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-6"
          style={{ backgroundColor: 'rgba(8, 16, 26, 0.94)' }}
        >
          <div className="w-full max-w-md rounded-lg border border-slate-700 bg-[#0d1826] p-6 text-center shadow-2xl">
            <h2
              className="text-3xl font-extrabold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {bootError ? 'Graphics Failed to Start' : 'Restoring 3D View'}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {bootError
                ? 'Your browser paused WebGL graphics. Tap reload to launch Emerald City again.'
                : restoreHint || 'Your browser temporarily paused the graphics context while playing.'}
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              {bootError ? (
                <button
                  type="button"
                  onClick={() => {
                    setBootError(null);
                    setBootAttempt((n) => n + 1);
                  }}
                  className="min-h-[44px] flex-1 rounded-md bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  Retry Graphics
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const ok = engineRef.current?.forceRestoreContext() ?? false;
                    if (!ok) {
                      setRestoreHint(
                        'Your browser GPU is still paused. Try closing unused tabs, then tap Restore View again or Reload Game.',
                      );
                    } else {
                      setRestoreHint(null);
                    }
                  }}
                  className="min-h-[44px] flex-1 rounded-md bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  Restore View
                </button>
              )}
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] flex-1 rounded-md border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-bold text-slate-100 hover:bg-slate-700 cursor-pointer"
              >
                Reload Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
