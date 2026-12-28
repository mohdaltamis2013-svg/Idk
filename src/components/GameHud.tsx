import { useEffect, useRef } from 'react';
import { Crosshair, Shield, Heart, Star, Plane, Car, Navigation, Pause } from 'lucide-react';
import { HudSnapshot, STORY_MISSIONS, WEAPON_LIST } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  showMinimap: boolean;
  touchMode: boolean;
  isPortrait?: boolean;
  onBindMinimap: (canvas: HTMLCanvasElement | null) => void;
  onSelectWeapon: (slot: number) => void;
  onInteract: () => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onRestartMission: () => void;
  onOpenOptions: () => void;
  onOpenGraphics: () => void;
  onSelectMission: (id: number | null) => void;
  onReturnTitle: () => void;
  onQuit: () => void;
  onRespawn: () => void;
  onContinueMission: () => void;
  onLockPointer: () => void;
  onOpenMap: () => void;
  onToggleAim: () => void;
  onToggleSniperScope: () => void;
  onTankTurretAction: (action: 'turretLeft' | 'turretRight', active: boolean) => void;
  onFlightControlAction: (action: 'rudderLeft' | 'rudderRight' | 'wheelBrake', active: boolean) => void;
  onToggleGear: () => void;
  onCycleFlaps: () => void;
  onFlightMode: (mode: 'takeoff' | 'landing') => void;
  onToggleFirstPerson: () => void;
  onDeployParachute: () => void;
  onLeaveRace?: () => void;
}

export function GameHud({
  hud,
  showMinimap,
  touchMode,
  isPortrait = false,
  onBindMinimap,
  onSelectWeapon,
  onInteract,
  onPause,
  onResume,
  onRestart,
  onRestartMission,
  onOpenOptions,
  onOpenGraphics,
  onSelectMission,
  onReturnTitle,
  onQuit,
  onRespawn,
  onContinueMission,
  onLockPointer,
  onOpenMap,
  onToggleAim,
  onToggleSniperScope,
  onTankTurretAction,
  onFlightControlAction,
  onToggleGear,
  onCycleFlaps,
  onFlightMode,
  onToggleFirstPerson,
  onDeployParachute,
  onLeaveRace,
}: GameHudProps) {
  const mapRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    onBindMinimap(showMinimap && hud.screen === 'playing' ? mapRef.current : null);
    return () => onBindMinimap(null);
  }, [onBindMinimap, showMinimap, hud.screen, touchMode]);

  const isAircraft =
    hud.vehicleKind === 'helicopter' ||
    hud.vehicleKind === 'bell505_civ' ||
    hud.vehicleKind === 'bell505_police' ||
    hud.vehicleKind === 'bell506' ||
    hud.vehicleKind === 'blackhawk' ||
    hud.vehicleKind === 'sh3_seaking' ||
    hud.vehicleKind === 'airplane' ||
    hud.vehicleKind === 'b757' ||
    hud.vehicleKind === 'jet' ||
    hud.vehicleKind === 'f22' ||
    hud.vehicleKind === 'f18';
  const isTank = hud.vehicleKind === 'tank';

  if (hud.screen === 'playing') {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between safe-hud-pad sm:p-5">
        {/* Blood damage edge vignette flash when player takes damage */}
        {hud.damageFlash > 0.01 && (
          <div
            className="pointer-events-none fixed inset-0 z-10 transition-opacity duration-75"
            style={{
              opacity: hud.damageFlash * 0.85,
              background: 'radial-gradient(ellipse at center, rgba(160,12,18,0) 42%, rgba(155,10,16,0.72) 100%)',
            }}
            aria-hidden="true"
          />
        )}
        {/* TOP ROW: Pause + Radar (mobile) + Mission (left) | Wanted Stars, Cash, Weapon (right) */}
        <div className="flex items-start justify-between gap-2 sm:gap-4">
          <div className="flex items-start gap-2.5">
            {/* Pause button for mobile & quick click */}
            <button
              type="button"
              onClick={onPause}
              className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-slate-500/60 text-white active:scale-95 cursor-pointer"
              style={{ backgroundColor: 'rgba(10, 22, 35, 0.8)' }}
              aria-label="Pause game"
            >
              <Pause className="h-5 w-5" />
            </button>

            {/* In touch mode, park compact clickable radar & vitals top-left beside pause so bottom-left stays free for joystick */}
            {touchMode && showMinimap && (
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="pointer-events-auto relative h-20 w-20 overflow-hidden rounded-full border-2 border-slate-400/85 bg-[#0d1824] shadow-lg active:scale-95 cursor-pointer"
                  aria-label="Open interactive map"
                >
                  <canvas ref={mapRef} width={144} height={144} className="h-full w-full" />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0.5 text-center text-[9px] font-bold tracking-wider uppercase text-white hud-text-shadow">
                    Map
                  </span>
                </button>
                <div className="w-20 space-y-1">
                  <div className="h-1.5 overflow-hidden rounded-sm bg-slate-900/90">
                    <div
                      className="h-full bg-emerald-500"
                      style={{ width: `${Math.max(0, (hud.health / hud.maxHealth) * 100)}%` }}
                    />
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-sm bg-slate-900/90">
                    <div
                      className="h-full bg-sky-500"
                      style={{ width: `${Math.max(0, (hud.armor / hud.maxArmor) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Active Mission / District (inline in landscape/desktop, stacked below top row in portrait) */}
            {!(touchMode && isPortrait) && (
              <div className="max-w-[165px] space-y-0.5 sm:max-w-xs sm:space-y-1">
                <div className="truncate text-[11px] font-semibold tracking-wide text-slate-200 hud-text-shadow sm:text-xs">
                  {hud.district}
                </div>
                {hud.activeMissionTitle ? (
                  <div className="rounded-md border border-amber-400/40 bg-[#0b1623]/84 px-2.5 py-1.5 shadow-lg sm:px-3.5 sm:py-2">
                    <div className="truncate text-[11px] font-semibold text-amber-300 sm:text-xs">
                      {hud.activeMissionTitle}
                    </div>
                    <div className="truncate text-xs font-medium text-white sm:text-sm">
                      {hud.activeMissionObjective}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-slate-300 tabular-nums sm:text-xs">
                      {hud.activeMissionProgress && <span className="truncate">{hud.activeMissionProgress}</span>}
                      {hud.activeMissionDistance !== null && (
                        <>
                          {hud.activeMissionProgress && <span aria-hidden="true">·</span>}
                          <span className="flex shrink-0 items-center gap-0.5 text-amber-200">
                            <Navigation className="h-3 w-3" />
                            {hud.activeMissionDistance}m
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-300 hud-text-shadow sm:text-xs">
                    {touchMode ? 'Free Roam' : 'Free Roam · M Missions · N Map'}
                  </div>
                )}
                {hud.waypointDistance !== null && (
                  <div className="inline-flex items-center gap-1 rounded border border-sky-400/50 bg-[#0a1c2d]/88 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300 tabular-nums">
                    <Navigation className="h-3 w-3" />
                    Pin {hud.waypointDistance}m
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right HUD Stack: Wanted Stars, Cash, Weapon, Speed (mobile) */}
          <div className="flex shrink-0 flex-col items-end gap-1 sm:gap-2">
            {/* Wanted Stars (1–5) */}
            <div
              className={`flex items-center gap-0.5 sm:gap-1 ${hud.wantedBlinking ? 'opacity-60' : 'opacity-100'}`}
              aria-label={`Wanted level ${hud.wantedStars} of 5`}
            >
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 sm:h-6 sm:w-6 ${
                    s <= hud.wantedStars
                      ? hud.wantedBlinking
                        ? 'fill-sky-400 text-sky-300'
                        : 'fill-amber-400 text-amber-300'
                      : 'fill-slate-900/60 text-slate-600/80'
                  }`}
                />
              ))}
            </div>
            {hud.wantedBlinking && (
              <div className="h-1 w-20 overflow-hidden rounded bg-slate-900/80 sm:w-28">
                <div
                  className="h-full bg-sky-400 transition-all duration-100"
                  style={{ width: `${Math.round(hud.evadeProgress * 100)}%` }}
                />
              </div>
            )}
            {hud.wantedStatus && (
              <div className="font-mono text-[10px] font-semibold text-slate-200 hud-text-shadow tabular-nums sm:text-[11px]">
                {hud.wantedStatus}
              </div>
            )}

            {/* Cash */}
            <div
              className="font-display text-2xl font-extrabold tracking-tight text-emerald-400 hud-text-shadow tabular-nums sm:text-3xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              ${hud.cash.toLocaleString()}
            </div>

            {/* Compact FPS counter */}
            <div
              className={`rounded border border-slate-700/70 bg-[#0b1623]/78 px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums shadow-sm ${
                hud.fps >= 45 ? 'text-emerald-300' : hud.fps >= 25 ? 'text-amber-300' : 'text-red-400'
              }`}
              aria-label={`Frames per second: ${hud.fps}`}
            >
              {hud.fps} FPS
            </div>
            {hud.jailRemainingSec !== null && hud.jailRemainingSec > 0 && (
              <div
                className="rounded border border-sky-400/70 bg-[#0b1c38]/90 px-2.5 py-1 font-mono text-[11px] font-bold text-sky-200 tabular-nums shadow-md"
                aria-label={`Jail time remaining: ${hud.jailRemainingSec} seconds`}
              >
                IN JAIL · {Math.floor(hud.jailRemainingSec / 60)}:{String(hud.jailRemainingSec % 60).padStart(2, '0')}
              </div>
            )}
            {hud.raceActive && (
              <div className="flex flex-col items-end gap-1 rounded-md border border-amber-400/80 bg-[#0b1623]/92 px-3 py-1.5 shadow-lg">
                <div className="flex items-center gap-2 font-mono text-xs font-extrabold text-amber-300 tabular-nums">
                  <span>
                    {hud.racePosition}
                    {hud.racePosition === 1 ? 'ST' : hud.racePosition === 2 ? 'ND' : hud.racePosition === 3 ? 'RD' : 'TH'}
                    /{hud.raceRacersCount}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-white">
                    LAP {hud.raceLap}/{hud.raceTotalLaps}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-emerald-300 tabular-nums">
                    {hud.raceCountdown > 0 ? `START IN ${hud.raceCountdown}` : `${hud.raceTimeSec.toFixed(1)}s`}
                  </span>
                  {onLeaveRace && (
                    <button
                      onClick={onLeaveRace}
                      className="rounded bg-red-600/85 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-red-500"
                    >
                      EXIT
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Active Weapon & Ammo */}
            {!hud.inVehicle ? (
              <div className="flex flex-col items-end gap-1">
                <div className="rounded-md border border-slate-700/70 bg-[#0b1623]/84 px-2.5 py-1 text-right sm:px-3 sm:py-1.5">
                  <div className="text-[11px] font-semibold text-slate-200 sm:text-xs">{hud.weaponName}</div>
                  <div className="font-mono text-xs font-bold text-amber-300 tabular-nums sm:text-sm">
                    {hud.weaponId === 'unarmed' || hud.weaponId === 'bat'
                      ? 'Melee'
                      : hud.reloading
                        ? 'Reload'
                        : `${hud.ammoInMag}/${hud.reserveAmmo}`}
                  </div>
                </div>
                {(hud.hasParachute || hud.parachuteOpen) && (
                  <div
                    className={`rounded border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                      hud.parachuteOpen
                        ? 'border-orange-300/85 bg-orange-600/85 text-white'
                        : 'border-sky-400/75 bg-[#0b2338]/88 text-sky-200'
                    }`}
                  >
                    {hud.parachuteOpen ? 'Chute Open' : 'Parachute'}
                  </div>
                )}
              </div>
            ) : (
              touchMode && (
                <div className="rounded-md border border-slate-700/70 bg-[#0b1623]/84 px-2.5 py-1 text-right">
                  <div className="font-mono text-sm font-bold text-white tabular-nums">
                    {hud.speedKmh} <span className="text-[10px] font-normal text-slate-400">km/h</span>
                  </div>
                  {isAircraft && (
                    <div className="font-mono text-xs font-semibold text-sky-300 tabular-nums">
                      {hud.altitudeM}m alt
                    </div>
                  )}
                  <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-sm bg-slate-900/90">
                    <div
                      className={`h-full transition-all duration-150 ${
                        hud.vehicleHp / hud.vehicleMaxHp < 0.25
                          ? 'bg-red-500'
                          : hud.vehicleHp / hud.vehicleMaxHp < 0.6
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                      }`}
                      style={{ width: `${Math.max(0, Math.min(100, (hud.vehicleHp / hud.vehicleMaxHp) * 100))}%` }}
                    />
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        {/* Portrait Mobile: Cleanly stacked District & Active Mission bar below top row */}
        {touchMode && isPortrait && (
          <div className="mt-2 mb-auto flex flex-col items-start gap-1">
            <div className="text-[11px] font-semibold tracking-wide text-slate-200 hud-text-shadow">
              {hud.district}
              {!hud.activeMissionTitle && <span className="ml-1.5 font-normal text-slate-300">· Free Roam</span>}
            </div>
            {hud.activeMissionTitle && (
              <div className="w-full max-w-[92vw] rounded-md border border-amber-400/40 bg-[#0b1623]/84 px-2.5 py-1.5 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-semibold text-amber-300">
                    {hud.activeMissionTitle}
                  </span>
                  {hud.activeMissionDistance !== null && (
                    <span className="flex shrink-0 items-center gap-0.5 font-mono text-[11px] text-amber-200 tabular-nums">
                      <Navigation className="h-3 w-3" />
                      {hud.activeMissionDistance}m
                    </span>
                  )}
                </div>
                <div className="truncate text-xs font-medium text-white">
                  {hud.activeMissionObjective}
                </div>
                {hud.activeMissionProgress && (
                  <div className="font-mono text-[11px] text-slate-300 tabular-nums">
                    {hud.activeMissionProgress}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Full-screen Telescopic Sniper Scope Overlay (4x crisp mil-dot optic) */}
        {!hud.inVehicle && hud.sniperScoped && hud.weaponId === 'sniper' && (
          <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center overflow-hidden" aria-hidden="true">
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at center, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 31%, rgba(2,6,12,0.92) 34%, rgba(2,6,12,0.98) 100%)',
              }}
            />
            {/* Scope lens ring */}
            <div className="relative h-[64vmin] w-[64vmin] rounded-full border-2 border-slate-500/80 shadow-[0_0_0_2px_rgba(0,0,0,0.9)]">
              {/* Thin horizontal & vertical crosshairs */}
              <div className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-black/90" />
              <div className="absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-black/90" />
              {/* Mil-dot stadia marks */}
              {[-32, -22, -12, 12, 22, 32].map((pct) => (
                <div
                  key={`h-${pct}`}
                  className="absolute top-1/2 h-2.5 w-[1.5px] -translate-y-1/2 bg-black/85"
                  style={{ left: `${50 + pct}%` }}
                />
              ))}
              {[-32, -22, -12, 12, 22, 32].map((pct) => (
                <div
                  key={`v-${pct}`}
                  className="absolute left-1/2 h-[1.5px] w-2.5 -translate-x-1/2 bg-black/85"
                  style={{ top: `${50 + pct}%` }}
                />
              ))}
              {/* Center illuminated dot */}
              <div className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500 shadow-[0_0_6px_#ef4444]" />
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 font-mono text-[11px] font-bold tracking-widest text-sky-300/90">
                4× SNIPER
              </div>
            </div>
          </div>
        )}

        {/* Center Crosshair when on foot, flying, or driving tank */}
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
          {isTank ? (
            <div className={`relative flex items-center justify-center ${hud.aiming ? 'scale-125' : 'scale-100'} transition-transform duration-150`}>
              <div
                className={`h-10 w-10 rounded-full border-2 ${
                  hud.aiming ? 'border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.65)]' : 'border-emerald-300/80'
                }`}
              />
              <div className={`absolute h-[2px] w-16 ${hud.aiming ? 'bg-amber-300' : 'bg-emerald-300/80'}`} />
              <div className={`absolute h-16 w-[2px] ${hud.aiming ? 'bg-amber-300' : 'bg-emerald-300/80'}`} />
              <div className="absolute h-1.5 w-1.5 rounded-full bg-red-500" />
            </div>
          ) : (!hud.inVehicle || isAircraft) && !hud.sniperScoped && (
            <Crosshair
              className={`hud-text-shadow transition-all duration-100 ${
                hud.aiming ? 'h-4 w-4 text-emerald-300' : 'h-6 w-6 text-white/75'
              }`}
              strokeWidth={hud.aiming ? 2.2 : 1.6}
            />
          )}
        </div>

        {/* Toast & desktop interact prompt */}
        <div className="pointer-events-none fixed top-16 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 sm:top-20">
          {hud.bustProgress > 0.01 && (
            <div className="w-60 rounded-md border-2 border-red-400/85 bg-[#0a1220]/95 px-3.5 py-2 shadow-xl">
              <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold tracking-widest uppercase">
                <span className="text-red-400">Arrested</span>
                <span className="font-mono text-sky-300 tabular-nums">{Math.round(hud.bustProgress * 100)}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-sm bg-slate-900 border border-white/15">
                <div
                  className="h-full bg-gradient-to-r from-red-500 via-sky-400 to-blue-600 transition-all duration-75"
                  style={{ width: `${Math.min(100, Math.round(hud.bustProgress * 100))}%` }}
                />
              </div>
            </div>
          )}
          {hud.toast && (
            <div className="rounded-md border border-slate-600/60 bg-[#0a1522]/90 px-3.5 py-1 text-xs font-semibold text-amber-200 shadow-lg whitespace-nowrap">
              {hud.toast}
            </div>
          )}
          {hud.canDeployParachute && !touchMode && (
            <button
              type="button"
              onClick={onDeployParachute}
              className="pointer-events-auto animate-pulse rounded-md border-2 border-sky-300 bg-sky-600/90 px-4 py-2 text-sm font-extrabold tracking-wide text-white shadow-xl cursor-pointer hover:bg-sky-500"
            >
              Press SPACE — Open Parachute
            </button>
          )}
          {hud.interactPrompt && !touchMode && !hud.parachuteOpen && (
            <button
              type="button"
              onClick={onInteract}
              className="pointer-events-auto rounded-md border border-emerald-400/70 bg-[#0b1c17]/92 px-4 py-2 text-sm font-bold text-emerald-200 shadow-lg cursor-pointer hover:bg-emerald-900/90"
            >
              {hud.interactPrompt}
            </button>
          )}
        </div>

        {/* Subtitle Dialogue */}
        {hud.subtitle && (
          <div
            className={`pointer-events-none fixed left-1/2 w-[88vw] max-w-xl -translate-x-1/2 rounded-md border border-slate-700/60 bg-[#08101a]/88 px-3.5 py-2 text-center shadow-lg ${
              touchMode
                ? isPortrait
                  ? 'top-44'
                  : 'top-28 sm:bottom-24 sm:top-auto'
                : 'bottom-24'
            }`}
          >
            <span className="mr-1.5 text-xs font-bold text-amber-300">{hud.subtitle.speaker}:</span>
            <span className="text-xs text-slate-100 sm:text-sm">{hud.subtitle.line}</span>
          </div>
        )}

        {/* DESKTOP BOTTOM ROW (hidden on mobile touchMode where thumb controls live) */}
        {!touchMode && (
          <div className="flex items-end justify-between gap-4">
            {/* Minimap Radar + Health/Armor Bars */}
            <div className="flex flex-col gap-2">
              {showMinimap && (
                <button
                  type="button"
                  onClick={onOpenMap}
                  title="Click to open interactive Seattle map (N)"
                  className="pointer-events-auto group relative h-36 w-36 overflow-hidden rounded-full border-2 border-slate-400/85 bg-[#0d1824] shadow-xl hover:border-sky-400 cursor-pointer"
                  aria-label="Open interactive map"
                >
                  <canvas ref={mapRef} width={144} height={144} className="h-full w-full" />
                  <span className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[10px] font-bold tracking-wider uppercase text-sky-200 hud-text-shadow">
                    Map [N]
                  </span>
                </button>
              )}
              <div className="w-36 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <div className="h-2.5 flex-1 overflow-hidden rounded-sm border border-slate-700/60 bg-slate-900/90">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-100"
                      style={{ width: `${Math.max(0, (hud.health / hud.maxHealth) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <div className="h-2.5 flex-1 overflow-hidden rounded-sm border border-slate-700/60 bg-slate-900/90">
                    <div
                      className="h-full bg-sky-500 transition-all duration-100"
                      style={{ width: `${Math.max(0, (hud.armor / hud.maxArmor) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Bottom: Vehicle Speedometer / Altitude OR Quick Weapon Slots */}
            {hud.inVehicle ? (
              <div className="rounded-md border border-slate-700/70 bg-[#0b1623]/88 px-4 py-2.5 text-right shadow-lg">
                <div className="flex items-center justify-end gap-2 text-xs font-semibold text-slate-300">
                  {isAircraft ? <Plane className="h-3.5 w-3.5 text-sky-300" /> : <Car className="h-3.5 w-3.5 text-emerald-300" />}
                  <span>{hud.vehicleName}</span>
                </div>
                <div className="flex items-baseline justify-end gap-3">
                  <div className="font-mono text-2xl font-bold text-white tabular-nums">
                    {hud.speedKmh} <span className="text-xs font-normal text-slate-400">km/h</span>
                  </div>
                  {isAircraft && (
                    <div className="font-mono text-lg font-semibold text-sky-300 tabular-nums">
                      {hud.altitudeM}m <span className="text-xs font-normal text-slate-400">alt</span>
                    </div>
                  )}
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-900/90">
                  <div
                    className={`h-full transition-all duration-150 ${
                      hud.vehicleHp / hud.vehicleMaxHp < 0.25
                        ? 'bg-red-500'
                        : hud.vehicleHp / hud.vehicleMaxHp < 0.6
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, (hud.vehicleHp / hud.vehicleMaxHp) * 100))}%` }}
                  />
                </div>
                {isTank && (
                  <div className="pointer-events-auto mt-2 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        onTankTurretAction('turretLeft', true);
                      }}
                      onPointerUp={() => onTankTurretAction('turretLeft', false)}
                      onPointerCancel={() => onTankTurretAction('turretLeft', false)}
                      onPointerLeave={() => onTankTurretAction('turretLeft', false)}
                      className="rounded border border-slate-500/80 bg-slate-900/90 px-2.5 py-1 text-xs font-bold text-slate-100 hover:border-amber-400 active:scale-95 cursor-pointer"
                    >
                      ◀ Turn
                    </button>
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        onTankTurretAction('turretRight', true);
                      }}
                      onPointerUp={() => onTankTurretAction('turretRight', false)}
                      onPointerCancel={() => onTankTurretAction('turretRight', false)}
                      onPointerLeave={() => onTankTurretAction('turretRight', false)}
                      className="rounded border border-slate-500/80 bg-slate-900/90 px-2.5 py-1 text-xs font-bold text-slate-100 hover:border-amber-400 active:scale-95 cursor-pointer"
                    >
                      Turn ▶
                    </button>
                    <button
                      type="button"
                      onClick={onToggleAim}
                      className={`rounded border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                        hud.aiming
                          ? 'border-amber-300 bg-amber-600/90 text-white'
                          : 'border-emerald-400/70 bg-slate-900/90 text-emerald-200 hover:border-emerald-300'
                      }`}
                    >
                      {hud.aiming ? 'Aim ON' : 'Aim [V]'}
                    </button>
                  </div>
                )}
                {hud.isFixedWing && (
                  <div className="pointer-events-auto mt-2 space-y-1.5 border-t border-slate-700/70 pt-2">
                    <div className="flex items-center justify-end gap-2 font-mono text-[11px] tabular-nums">
                      {hud.planeEngineFlooded && hud.planeSinkRemainingSec !== null ? (
                        <span className="rounded bg-red-600/95 px-2 py-0.5 font-extrabold text-white animate-pulse">
                          ENGINE OFF · SINKS IN {Math.floor(hud.planeSinkRemainingSec / 60)}:
                          {String(Math.floor(hud.planeSinkRemainingSec % 60)).padStart(2, '0')}
                        </span>
                      ) : (
                        <>
                          {hud.flightTakeoffReady && (
                            <span className="rounded bg-amber-500/90 px-1.5 py-0.5 font-extrabold text-slate-950 animate-pulse">
                              ROTATE!
                            </span>
                          )}
                          {!hud.flightOnGround && !hud.flightGearDown && hud.altitudeM < 28 && (
                            <span className="rounded bg-red-600/90 px-1.5 py-0.5 font-extrabold text-white animate-pulse">
                              GEAR UP!
                            </span>
                          )}
                        </>
                      )}
                      <span className={hud.flightVerticalSpeed < -9.5 ? 'text-red-400 font-bold' : 'text-sky-300'}>
                        VS {hud.flightVerticalSpeed > 0 ? `+${hud.flightVerticalSpeed}` : hud.flightVerticalSpeed} m/s
                      </span>
                      <span className={hud.flightGearDown ? 'text-emerald-300' : 'text-amber-300'}>
                        GEAR {hud.flightGearDown ? 'DN' : 'UP'}
                      </span>
                      <span className="text-slate-200">
                        FLAPS {hud.flightFlaps === 0 ? 'UP' : hud.flightFlaps === 1 ? 'TO' : 'LDG'}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase">Rud</span>
                      <div className="relative h-2 w-16 rounded-sm bg-slate-900 border border-slate-700 overflow-hidden">
                        <div className="absolute inset-y-0 left-1/2 w-[1px] bg-slate-600" />
                        <div
                          className="absolute top-0 bottom-0 w-2 rounded-sm bg-sky-400 transition-all duration-75"
                          style={{ left: `calc(50% + ${Math.round(-hud.flightRudder * 42)}% - 4px)` }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onFlightControlAction('rudderLeft', true);
                        }}
                        onPointerUp={() => onFlightControlAction('rudderLeft', false)}
                        onPointerCancel={() => onFlightControlAction('rudderLeft', false)}
                        onPointerLeave={() => onFlightControlAction('rudderLeft', false)}
                        className="rounded border border-slate-500/80 bg-slate-900/90 px-2 py-1 text-[11px] font-bold text-slate-100 hover:border-sky-400 active:scale-95 cursor-pointer"
                      >
                        ◀ Rud [Q]
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onFlightControlAction('rudderRight', true);
                        }}
                        onPointerUp={() => onFlightControlAction('rudderRight', false)}
                        onPointerCancel={() => onFlightControlAction('rudderRight', false)}
                        onPointerLeave={() => onFlightControlAction('rudderRight', false)}
                        className="rounded border border-slate-500/80 bg-slate-900/90 px-2 py-1 text-[11px] font-bold text-slate-100 hover:border-sky-400 active:scale-95 cursor-pointer"
                      >
                        Rud ▶ [E]
                      </button>
                      {hud.vehicleKind === 'c130' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onFlightMode('takeoff')}
                            className={`rounded border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                              hud.flightAutoMode === 'takeoff'
                                ? 'border-emerald-200 bg-emerald-400 text-slate-950'
                                : 'border-emerald-400/80 bg-emerald-900/80 text-emerald-100 hover:bg-emerald-800/80'
                            }`}
                          >
                            ▲ Takeoff
                          </button>
                          <button
                            type="button"
                            onClick={() => onFlightMode('landing')}
                            className={`rounded border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                              hud.flightAutoMode === 'landing'
                                ? 'border-amber-200 bg-amber-400 text-slate-950'
                                : 'border-amber-400/80 bg-amber-900/80 text-amber-100 hover:bg-amber-800/80'
                            }`}
                          >
                            ▼ Land
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={onToggleGear}
                        className={`rounded border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                          hud.flightGearDown
                            ? 'border-emerald-400/80 bg-emerald-900/70 text-emerald-100'
                            : 'border-amber-400/80 bg-amber-900/70 text-amber-100'
                        }`}
                      >
                        Gear [G]
                      </button>
                      <button
                        type="button"
                        onClick={onCycleFlaps}
                        className="rounded border border-sky-400/75 bg-slate-900/90 px-2 py-1 text-[11px] font-bold text-sky-200 hover:border-sky-300 cursor-pointer"
                      >
                        Flaps [C]
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          onFlightControlAction('wheelBrake', true);
                        }}
                        onPointerUp={() => onFlightControlAction('wheelBrake', false)}
                        onPointerCancel={() => onFlightControlAction('wheelBrake', false)}
                        onPointerLeave={() => onFlightControlAction('wheelBrake', false)}
                        className={`rounded border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                          hud.flightBraking
                            ? 'border-red-300 bg-red-600/90 text-white'
                            : 'border-red-400/70 bg-slate-900/90 text-red-200 hover:border-red-300'
                        }`}
                      >
                        Brake [B]
                      </button>
                    </div>
                  </div>
                )}
                <div className="mt-1 flex items-center justify-end gap-2 text-xs text-slate-400">
                  <button
                    type="button"
                    onClick={onToggleFirstPerson}
                    className={`pointer-events-auto rounded border px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                      hud.firstPerson
                        ? 'border-sky-300 bg-sky-600/90 text-white'
                        : 'border-slate-600/75 bg-slate-900/85 text-slate-200 hover:border-sky-400'
                    }`}
                  >
                    {hud.firstPerson ? '3rd Person' : '1st Person'} [{hud.isFixedWing ? 'F5' : 'C'}]
                  </button>
                  <span>
                    {hud.isFixedWing
                      ? 'W/S Thrust · A/D Bank · Q/E Rudder · Space/Shift Pitch · G Gear · C Flaps · B Brake · F Exit'
                      : isAircraft
                        ? 'W/S Thrust · Space/Shift Alt · LMB Fire · F Exit'
                      : isTank
                        ? 'WASD Drive · Z/C Turret · V Aim · LMB Cannon'
                        : 'WASD Drive · Space Drift · H Horn · F Exit'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="pointer-events-auto flex flex-col items-end gap-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleFirstPerson}
                    className={`rounded border px-2.5 py-1 text-xs font-bold tracking-wide cursor-pointer ${
                      hud.firstPerson
                        ? 'border-sky-300 bg-sky-600/90 text-white'
                        : 'border-slate-600/70 bg-[#0b1623]/84 text-slate-200 hover:border-sky-400'
                    }`}
                  >
                    {hud.firstPerson ? '1st Person ON' : '1st Person [C]'}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleAim}
                    className={`rounded border px-2.5 py-1 text-xs font-bold tracking-wide cursor-pointer ${
                      hud.aiming && !hud.sniperScoped
                        ? 'border-emerald-300 bg-emerald-600/90 text-white'
                        : 'border-slate-600/70 bg-[#0b1623]/84 text-slate-200 hover:border-emerald-400'
                    }`}
                  >
                    Aim [V]
                  </button>
                  {hud.weaponId === 'sniper' && (
                    <button
                      type="button"
                      onClick={onToggleSniperScope}
                      className={`rounded border px-2.5 py-1 text-xs font-bold tracking-wide cursor-pointer ${
                        hud.sniperScoped
                          ? 'border-sky-300 bg-sky-600/95 text-white'
                          : 'border-sky-500/60 bg-[#0b1623]/84 text-sky-200 hover:border-sky-300'
                      }`}
                    >
                      Sniper Scope [Q]
                    </button>
                  )}
                  {!hud.pointerLocked && (
                    <button
                      type="button"
                      onClick={onLockPointer}
                      className="rounded border border-slate-600/60 bg-[#0b1623]/82 px-2.5 py-1 text-xs text-slate-200 hover:border-amber-400 cursor-pointer"
                    >
                      Lock Mouse Aim
                    </button>
                  )}
                </div>
                <div className="flex max-w-[60vw] flex-wrap justify-end gap-1 rounded-md border border-slate-700/70 bg-[#0b1623]/86 p-1">
                  {WEAPON_LIST.filter((w) => hud.ownedWeapons.includes(w.id)).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onSelectWeapon(w.slot)}
                      className={`rounded px-2 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        hud.weaponSlot === w.slot
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                      title={w.name}
                    >
                      {w.hotkey} {w.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // PAUSED MENU (with Mission Selector!)
  if (hud.screen === 'paused') {
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto p-4"
        style={{ backgroundColor: 'rgba(6, 13, 22, 0.8)' }}
      >
        <div className="my-auto grid max-h-[92vh] w-full max-w-3xl gap-5 overflow-y-auto rounded-lg border border-slate-700 bg-[#0c1724] p-5 text-white shadow-2xl md:grid-cols-5 sm:p-6">
          <div className="space-y-2.5 md:col-span-2">
            <h2 className="font-display text-4xl font-extrabold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
              Paused
            </h2>
            <div className="pb-2 text-xs text-slate-400">
              {hud.district} · ${hud.cash.toLocaleString()}
            </div>
            <button
              type="button"
              onClick={onResume}
              className="w-full rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Resume Game
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="w-full rounded-md border border-amber-500/60 bg-amber-600/20 px-4 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-600/35 cursor-pointer"
            >
              Restart Game
            </button>
            <button
              type="button"
              onClick={onRestartMission}
              className="w-full rounded-md border border-amber-400/70 bg-amber-500/15 px-4 py-2.5 text-sm font-semibold text-amber-100 hover:bg-amber-500/30 cursor-pointer"
            >
              Restart Mission (M1)
            </button>
            <button
              type="button"
              onClick={() => onSelectMission(null)}
              className="w-full rounded-md border border-slate-600 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:border-amber-400 cursor-pointer"
            >
              Switch to Free Roam
            </button>
            <button
              type="button"
              onClick={onOpenOptions}
              className="w-full rounded-md border border-slate-600 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:border-slate-300 cursor-pointer"
            >
              Options
            </button>
            <button
              type="button"
              onClick={onOpenGraphics}
              className="w-full rounded-md border border-slate-600 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:border-slate-300 cursor-pointer"
            >
              Graphics
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              Main Menu
            </button>
            <button
              type="button"
              onClick={onQuit}
              className="w-full rounded-md border border-red-900/70 bg-red-950/60 px-4 py-2 text-sm font-semibold text-red-200 hover:bg-red-900/70 cursor-pointer"
            >
              Quit
            </button>
          </div>

          <div className="md:col-span-3">
            <div className="mb-3 text-sm font-bold text-amber-300">
              Story Missions ({hud.completedMissions.length}/{STORY_MISSIONS.length})
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {STORY_MISSIONS.map((m) => {
                const done = hud.completedMissions.includes(m.id);
                const active = hud.activeMissionId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMission(m.id)}
                    className={`w-full rounded-md border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/15'
                        : 'border-slate-700/80 bg-slate-900/70 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white">
                        {m.id}. {m.title}
                      </span>
                      <span className={`font-mono text-xs tabular-nums ${done ? 'text-emerald-400' : 'text-amber-300'}`}>
                        {done ? 'Cleared' : `$${m.reward.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-400">{m.briefing}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // WASTED / BUSTED
  if (hud.screen === 'wasted' || hud.screen === 'busted') {
    const isBusted = hud.screen === 'busted';
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-6"
        style={{ backgroundColor: 'rgba(12, 6, 8, 0.78)' }}
      >
        <div className="max-w-md text-center">
          <h2
            className={`font-display text-7xl font-extrabold tracking-tight ${
              isBusted ? 'text-sky-400' : 'text-red-500'
            }`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isBusted ? 'BUSTED' : 'WASTED'}
          </h2>
          <p className="mt-2 text-sm text-slate-200">{hud.lastFailReason}</p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRespawn}
              className="rounded-md bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Respawn
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="rounded-md border border-slate-600 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:border-slate-300 cursor-pointer"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MISSION PASSED (GTA San Andreas style)
  if (hud.screen === 'mission_passed') {
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-6"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(16, 48, 28, 0.45) 0%, rgba(4, 12, 10, 0.82) 100%)',
        }}
      >
        <div className="sa-passed-anim flex max-w-xl flex-col items-center text-center">
          <div
            className="sa-passed-title font-display text-6xl font-extrabold uppercase leading-[0.95] tracking-wider sm:text-8xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            MISSION PASSED!
          </div>
          <div
            className="sa-passed-sub mt-2 font-display text-3xl font-extrabold uppercase tracking-widest text-white sm:text-4xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            RESPECT <span className="text-emerald-400">+</span>
          </div>
          <div
            className="sa-passed-sub mt-3 font-mono text-3xl font-bold text-emerald-400 tabular-nums sm:text-4xl"
          >
            +${hud.lastReward.toLocaleString()}
          </div>
          <div className="mt-3 text-sm font-semibold tracking-wide text-amber-200/95 hud-text-shadow sm:text-base">
            {hud.lastMissionTitle}
          </div>
          <div className="mt-0.5 text-xs text-slate-200/80 hud-text-shadow">
            {hud.completedMissions.length} / {STORY_MISSIONS.length} Missions Completed
          </div>
          <div className="mt-7 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onContinueMission}
              className="rounded-md border border-amber-300/70 bg-emerald-600 px-7 py-2.5 text-sm font-bold text-white shadow-lg hover:bg-emerald-500 active:scale-95 cursor-pointer"
            >
              Next Mission
            </button>
            <button
              type="button"
              onClick={() => onSelectMission(null)}
              className="rounded-md border border-slate-400/70 bg-slate-900/90 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:border-amber-400 active:scale-95 cursor-pointer"
            >
              Free Roam
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STORY COMPLETE
  if (hud.screen === 'story_complete') {
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-6"
        style={{ backgroundColor: 'rgba(6, 16, 26, 0.84)' }}
      >
        <div className="max-w-lg rounded-lg border border-amber-400/50 bg-[#0b1826] p-8 text-center shadow-2xl">
          <div className="text-xs font-semibold text-amber-300">Emerald City Story Mode Complete</div>
          <h2
            className="mt-1 font-display text-6xl font-extrabold tracking-tight text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Seattle Is Yours
          </h2>
          <p className="mt-3 text-sm text-slate-300">
            Marlo Vance is finished and the skyline belongs to you. Keep flying over Elliott Bay and Mount Rainier in Free Roam or replay any mission.
          </p>
          <div className="mt-5 flex items-center justify-center gap-6 font-mono text-sm tabular-nums">
            <span className="text-emerald-400">Cash: ${hud.cash.toLocaleString()}</span>
            <span className="text-amber-300">Takedowns: {hud.takedowns}</span>
          </div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSelectMission(null)}
              className="rounded-md bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Explore Free Roam
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="rounded-md border border-slate-600 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:border-slate-300 cursor-pointer"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
