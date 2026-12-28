import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  LogOut,
  RotateCw,
  Zap,
} from 'lucide-react';
import { VehicleKind, WeaponId } from '../game/types';

interface MobileControlsProps {
  inVehicle: boolean;
  vehicleKind: VehicleKind | null;
  weaponId: WeaponId;
  canEnterVehicle: boolean;
  interactLabel?: string;
  isPortrait?: boolean;
  onMove: (x: number, y: number) => void;
  onLookDelta: (dx: number, dy: number) => void;
  onLookActive: (active: boolean) => void;
  onAction: (
    action: 'fire' | 'jump' | 'sprint' | 'gas' | 'brake' | 'altUp' | 'altDown' | 'turretLeft' | 'turretRight' | 'rudderLeft' | 'rudderRight' | 'wheelBrake',
    active: boolean
  ) => void;
  onInteract: () => void;
  onReload: () => void;
  onCycleWeapon: (dir: 1 | -1) => void;
  aiming: boolean;
  sniperScoped: boolean;
  onToggleAim: () => void;
  onToggleSniperScope: () => void;
  flightGearDown: boolean;
  flightFlaps: 0 | 1 | 2;
  flightAutoMode: 'takeoff' | 'landing' | null;
  onToggleGear: () => void;
  onCycleFlaps: () => void;
  onFlightMode: (mode: 'takeoff' | 'landing') => void;
  firstPerson: boolean;
  parachuteOpen: boolean;
  canDeployParachute: boolean;
  onToggleFirstPerson: () => void;
  onDeployParachute: () => void;
}

const JOY_RADIUS = 48;

export function MobileControls({
  inVehicle,
  vehicleKind,
  weaponId,
  canEnterVehicle,
  interactLabel = 'Enter',
  isPortrait = false,
  onMove,
  onLookDelta,
  onLookActive,
  onAction,
  onInteract,
  onReload,
  onCycleWeapon,
  aiming,
  sniperScoped,
  onToggleAim,
  onToggleSniperScope,
  flightGearDown,
  flightFlaps,
  flightAutoMode,
  onToggleGear,
  onCycleFlaps,
  onFlightMode,
  firstPerson,
  parachuteOpen,
  canDeployParachute,
  onToggleFirstPerson,
  onDeployParachute,
}: MobileControlsProps) {
  const joyRadius = isPortrait ? 38 : JOY_RADIUS;
  const isFixedWing =
    vehicleKind === 'airplane' ||
    vehicleKind === 'b757' ||
    vehicleKind === 'c130' ||
    vehicleKind === 'jet' ||
    vehicleKind === 'f22' ||
    vehicleKind === 'f18';
  const isAircraft =
    vehicleKind === 'helicopter' ||
    vehicleKind === 'bell505_civ' ||
    vehicleKind === 'bell505_police' ||
    vehicleKind === 'bell506' ||
    vehicleKind === 'blackhawk' ||
    vehicleKind === 'sh3_seaking' ||
    isFixedWing;
  const isTank = vehicleKind === 'tank';

  // Virtual joystick state
  const joyPointerId = useRef<number | null>(null);
  const joyOrigin = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Camera drag look state (right side of screen)
  const lookPointerId = useRef<number | null>(null);
  const lookLast = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [sprintToggle, setSprintToggle] = useState(false);

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyPointerId.current !== null) return;
    joyPointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    joyOrigin.current = { x: cx, y: cy };
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    let dx = clientX - joyOrigin.current.x;
    let dy = clientY - joyOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > joyRadius) {
      dx = (dx / dist) * joyRadius;
      dy = (dy / dist) * joyRadius;
    }
    setKnob({ x: dx, y: dy });
    // Invert Y so dragging thumb up moves forward (+1)
    onMove(dx / joyRadius, -dy / joyRadius);
  };

  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return;
    lookPointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    lookLast.current = { x: e.clientX, y: e.clientY };
    onLookActive(true);
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== lookPointerId.current) return;
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current = { x: e.clientX, y: e.clientY };
    onLookDelta(dx, dy);
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== lookPointerId.current) return;
    lookPointerId.current = null;
    onLookActive(false);
  };

  const holdProps = (
    action: 'fire' | 'jump' | 'sprint' | 'gas' | 'brake' | 'altUp' | 'altDown' | 'turretLeft' | 'turretRight' | 'rudderLeft' | 'rudderRight' | 'wheelBrake'
  ) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.stopPropagation();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      onAction(action, true);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.stopPropagation();
      onAction(action, false);
    },
    onPointerCancel: (e: React.PointerEvent) => {
      e.stopPropagation();
      onAction(action, false);
    },
  });

  return (
    <div className="pointer-events-none fixed inset-0 z-30 select-none">
      {/* Right-half invisible touch-drag camera look zone */}
      <div
        className="pointer-events-auto fixed top-14 right-0 bottom-0 left-1/3"
        style={{ touchAction: 'none' }}
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        aria-hidden="true"
      />

      {/* LEFT THUMB: Virtual Analog Joystick */}
      <div
        className={`pointer-events-auto fixed bottom-6 left-4 flex items-center justify-center rounded-full border-2 border-white/25 ${
          isPortrait ? 'h-24 w-24' : 'h-32 w-32'
        }`}
        style={{
          bottom: isPortrait
            ? 'max(1rem, env(safe-area-inset-bottom))'
            : 'max(1.25rem, env(safe-area-inset-bottom))',
          left: isPortrait
            ? 'max(0.75rem, env(safe-area-inset-left))'
            : 'max(1rem, env(safe-area-inset-left))',
          backgroundColor: 'rgba(10, 22, 34, 0.48)',
          touchAction: 'none',
        }}
        onPointerDown={handleJoyDown}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyUp}
        onPointerCancel={handleJoyUp}
        aria-label="Movement joystick"
      >
        <div
          className={`rounded-full border-2 border-emerald-300/80 shadow-lg ${
            isPortrait ? 'h-11 w-11' : 'h-14 w-14'
          }`}
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.55)',
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          }}
        />
      </div>

      {/* RIGHT THUMB: Context-Aware Action Cluster */}
      <div
        className={`pointer-events-auto fixed flex flex-col items-end ${isPortrait ? 'gap-2' : 'gap-2.5'}`}
        style={{
          bottom: isPortrait
            ? 'max(1rem, env(safe-area-inset-bottom))'
            : 'max(1.25rem, env(safe-area-inset-bottom))',
          right: isPortrait
            ? 'max(0.75rem, env(safe-area-inset-right))'
            : 'max(1rem, env(safe-area-inset-right))',
        }}
      >
        {/* Top micro-row: Camera / Exit vehicle / Parachute / Enter / Weapon Switch */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onToggleFirstPerson();
            }}
            className={`flex h-11 items-center rounded-full border px-3 text-[11px] font-bold active:scale-95 ${
              firstPerson ? 'border-sky-300 text-white' : 'border-white/25 text-slate-100'
            }`}
            style={{
              backgroundColor: firstPerson ? 'rgba(2, 132, 199, 0.85)' : 'rgba(12, 24, 38, 0.68)',
            }}
            aria-label="Toggle first-person view"
          >
            {firstPerson ? '1st' : '3rd'}
          </button>
          {canDeployParachute && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onDeployParachute();
              }}
              className="flex h-11 animate-pulse items-center rounded-full border-2 border-sky-200 px-4 text-xs font-extrabold text-white active:scale-95"
              style={{ backgroundColor: 'rgba(2, 132, 199, 0.92)' }}
            >
              CHUTE
            </button>
          )}
          {parachuteOpen && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onInteract();
              }}
              className="flex h-11 items-center rounded-full border border-orange-300/85 px-3.5 text-xs font-bold text-orange-100 active:scale-95"
              style={{ backgroundColor: 'rgba(154, 52, 18, 0.85)' }}
            >
              Cut
            </button>
          )}
          {inVehicle ? (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                onInteract();
              }}
              className="flex h-11 items-center gap-1.5 rounded-full border border-amber-300/70 px-3.5 text-xs font-bold text-amber-100 active:scale-95"
              style={{ backgroundColor: 'rgba(120, 53, 15, 0.72)' }}
            >
              <LogOut className="h-4 w-4" />
              Exit
            </button>
          ) : (
            <>
              {canEnterVehicle && !parachuteOpen && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onInteract();
                  }}
                  className="flex h-11 items-center rounded-full border border-emerald-300/80 px-4 text-xs font-bold text-emerald-100 active:scale-95"
                  style={{ backgroundColor: 'rgba(6, 95, 70, 0.85)' }}
                >
                  {interactLabel}
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onCycleWeapon(-1);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white active:scale-95"
                style={{ backgroundColor: 'rgba(12, 24, 38, 0.68)' }}
                aria-label="Previous weapon"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onCycleWeapon(1);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white active:scale-95"
                style={{ backgroundColor: 'rgba(12, 24, 38, 0.68)' }}
                aria-label="Next weapon"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Main thumb buttons */}
        {!inVehicle ? (
          <div className={`flex items-end ${isPortrait ? 'gap-2' : 'gap-3'}`}>
            <div className={`flex flex-col ${isPortrait ? 'gap-2' : 'gap-2.5'}`}>
              {weaponId === 'sniper' && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onToggleSniperScope();
                  }}
                  className={`flex items-center justify-center rounded-full border text-[10px] font-bold tracking-tight active:scale-95 ${
                    isPortrait ? 'h-10 px-2.5' : 'h-12 px-3'
                  } ${
                    sniperScoped ? 'border-sky-200 text-white' : 'border-sky-400/70 text-sky-200'
                  }`}
                  style={{
                    backgroundColor: sniperScoped ? 'rgba(2, 132, 199, 0.88)' : 'rgba(12, 24, 38, 0.72)',
                  }}
                  aria-label="Sniper scope"
                >
                  {sniperScoped ? '4× ON' : 'Scope'}
                </button>
              )}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onToggleAim();
                }}
                className={`flex items-center justify-center rounded-full border text-[10px] font-bold tracking-tight active:scale-95 ${
                  isPortrait ? 'h-10 px-2.5' : 'h-12 px-3'
                } ${
                  aiming && !sniperScoped ? 'border-emerald-200 text-white' : 'border-emerald-400/60 text-emerald-200'
                }`}
                style={{
                  backgroundColor: aiming && !sniperScoped ? 'rgba(5, 150, 105, 0.86)' : 'rgba(12, 24, 38, 0.72)',
                }}
                aria-label="Aim weapon"
              >
                Aim
              </button>
            </div>
            <div className={`flex flex-col ${isPortrait ? 'gap-2' : 'gap-2.5'}`}>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onReload();
                }}
                className={`flex items-center justify-center rounded-full border border-white/25 text-slate-100 active:scale-95 ${
                  isPortrait ? 'h-10 w-10' : 'h-12 w-12'
                }`}
                style={{ backgroundColor: 'rgba(12, 24, 38, 0.68)' }}
                aria-label="Reload"
              >
                <RotateCw className={isPortrait ? 'h-4 w-4' : 'h-5 w-5'} />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const next = !sprintToggle;
                  setSprintToggle(next);
                  onAction('sprint', next);
                }}
                className={`flex items-center justify-center rounded-full border active:scale-95 ${
                  isPortrait ? 'h-10 w-10' : 'h-12 w-12'
                } ${
                  sprintToggle ? 'border-amber-300 text-amber-200' : 'border-white/25 text-slate-100'
                }`}
                style={{
                  backgroundColor: sprintToggle
                    ? 'rgba(180, 83, 9, 0.72)'
                    : 'rgba(12, 24, 38, 0.68)',
                }}
                aria-label="Toggle sprint"
              >
                <Zap className={isPortrait ? 'h-4 w-4' : 'h-5 w-5'} />
              </button>
            </div>

            <div className={`flex flex-col items-end ${isPortrait ? 'gap-2' : 'gap-2.5'}`}>
              <button
                type="button"
                {...holdProps('jump')}
                className={`flex items-center justify-center rounded-full border border-sky-300/60 text-sky-100 active:scale-95 ${
                  isPortrait ? 'h-10 w-10' : 'h-12 w-12'
                }`}
                style={{ backgroundColor: 'rgba(12, 48, 78, 0.72)' }}
                aria-label="Jump"
              >
                <ArrowUp className={isPortrait ? 'h-4 w-4' : 'h-5 w-5'} />
              </button>
              <button
                type="button"
                {...holdProps('fire')}
                className={`flex items-center justify-center rounded-full border-2 border-red-300/85 text-white shadow-lg active:scale-95 ${
                  isPortrait ? 'h-14 w-14' : 'h-16 w-16'
                }`}
                style={{ backgroundColor: 'rgba(220, 38, 38, 0.78)' }}
                aria-label="Fire weapon"
              >
                <Crosshair className={isPortrait ? 'h-6 w-6' : 'h-7 w-7'} />
              </button>
            </div>
          </div>
        ) : isAircraft ? (
          <div className={`flex flex-col items-end ${isPortrait ? 'gap-1.5' : 'gap-2'}`}>
            {vehicleKind === 'c130' && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onFlightMode('takeoff');
                  }}
                  className={`flex h-9 items-center justify-center rounded border px-3 text-[10px] font-extrabold tracking-wide active:scale-95 ${
                    flightAutoMode === 'takeoff'
                      ? 'border-emerald-200 text-slate-950'
                      : 'border-emerald-300/80 text-emerald-100'
                  }`}
                  style={{
                    backgroundColor:
                      flightAutoMode === 'takeoff'
                        ? 'rgba(52, 211, 153, 0.95)'
                        : 'rgba(6, 95, 70, 0.85)',
                  }}
                  aria-label="C-130 Takeoff"
                >
                  ▲ TAKEOFF
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onFlightMode('landing');
                  }}
                  className={`flex h-9 items-center justify-center rounded border px-3 text-[10px] font-extrabold tracking-wide active:scale-95 ${
                    flightAutoMode === 'landing'
                      ? 'border-amber-200 text-slate-950'
                      : 'border-amber-300/80 text-amber-100'
                  }`}
                  style={{
                    backgroundColor:
                      flightAutoMode === 'landing'
                        ? 'rgba(251, 191, 36, 0.95)'
                        : 'rgba(146, 64, 14, 0.85)',
                  }}
                  aria-label="C-130 Landing"
                >
                  ▼ LAND
                </button>
              </div>
            )}
            {isFixedWing && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  {...holdProps('rudderLeft')}
                  className="flex h-9 items-center justify-center rounded border border-sky-300/70 px-2.5 text-[10px] font-bold text-white active:scale-95"
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)' }}
                  aria-label="Rudder left"
                >
                  ◀ RUD
                </button>
                <button
                  type="button"
                  {...holdProps('rudderRight')}
                  className="flex h-9 items-center justify-center rounded border border-sky-300/70 px-2.5 text-[10px] font-bold text-white active:scale-95"
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)' }}
                  aria-label="Rudder right"
                >
                  RUD ▶
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onToggleGear();
                  }}
                  className={`flex h-9 items-center justify-center rounded border px-2 text-[10px] font-bold active:scale-95 ${
                    flightGearDown ? 'border-emerald-300 text-emerald-100' : 'border-amber-300 text-amber-100'
                  }`}
                  style={{
                    backgroundColor: flightGearDown ? 'rgba(6, 95, 70, 0.85)' : 'rgba(146, 64, 14, 0.85)',
                  }}
                >
                  {flightGearDown ? 'GEAR DN' : 'GEAR UP'}
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onCycleFlaps();
                  }}
                  className="flex h-9 items-center justify-center rounded border border-sky-400/75 px-2 text-[10px] font-bold text-sky-100 active:scale-95"
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)' }}
                >
                  FL {flightFlaps === 0 ? 'UP' : flightFlaps === 1 ? 'TO' : 'LDG'}
                </button>
              </div>
            )}
            <div className={`flex items-end ${isPortrait ? 'gap-2' : 'gap-2.5'}`}>
              {isFixedWing && (
                <button
                  type="button"
                  {...holdProps('wheelBrake')}
                  className={`flex items-center justify-center rounded-full border border-red-300/80 text-[10px] font-bold text-red-100 active:scale-95 ${
                    isPortrait ? 'h-11 w-11' : 'h-13 w-13'
                  }`}
                  style={{ backgroundColor: 'rgba(153, 27, 27, 0.8)' }}
                  aria-label="Wheel brake"
                >
                  BRK
                </button>
              )}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  {...holdProps('altUp')}
                  className={`flex items-center justify-center rounded-full border border-sky-300/70 text-sky-100 active:scale-95 ${
                    isPortrait ? 'h-11 w-11' : 'h-13 w-13'
                  }`}
                  style={{ backgroundColor: 'rgba(3, 105, 161, 0.75)' }}
                  aria-label="Climb"
                >
                  <ArrowUp className={isPortrait ? 'h-5 w-5' : 'h-6 w-6'} />
                </button>
                <button
                  type="button"
                  {...holdProps('altDown')}
                  className={`flex items-center justify-center rounded-full border border-white/30 text-slate-100 active:scale-95 ${
                    isPortrait ? 'h-11 w-11' : 'h-13 w-13'
                  }`}
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)' }}
                  aria-label="Descend"
                >
                  <ArrowDown className={isPortrait ? 'h-5 w-5' : 'h-6 w-6'} />
                </button>
              </div>

              <div className="flex flex-col items-end gap-2">
                <button
                  type="button"
                  {...holdProps('fire')}
                  className={`flex items-center justify-center rounded-full border border-red-300/80 text-white active:scale-95 ${
                    isPortrait ? 'h-11 w-11' : 'h-13 w-13'
                  }`}
                  style={{ backgroundColor: 'rgba(220, 38, 38, 0.78)' }}
                  aria-label="Fire cannon"
                >
                  <Crosshair className={isPortrait ? 'h-5 w-5' : 'h-6 w-6'} />
                </button>
                <button
                  type="button"
                  {...holdProps('gas')}
                  className={`flex items-center justify-center rounded-full border-2 border-emerald-300/85 text-xs font-bold text-white active:scale-95 ${
                    isPortrait ? 'h-12 px-4' : 'h-14 px-5'
                  }`}
                  style={{ backgroundColor: 'rgba(5, 150, 105, 0.8)' }}
                >
                  Thrust
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className={`flex items-end ${isPortrait ? 'gap-2' : 'gap-3'}`}>
            {isTank && (
              <div className="flex items-end gap-1.5">
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onToggleAim();
                    }}
                    className={`flex items-center justify-center rounded-full border text-[10px] font-bold active:scale-95 ${
                      isPortrait ? 'h-9 px-2.5' : 'h-10 px-3'
                    } ${
                      aiming ? 'border-amber-200 text-white' : 'border-emerald-300/70 text-emerald-200'
                    }`}
                    style={{
                      backgroundColor: aiming ? 'rgba(217, 119, 6, 0.9)' : 'rgba(12, 24, 38, 0.78)',
                    }}
                    aria-label="Tank aim"
                  >
                    {aiming ? 'Aim ON' : 'Aim'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      {...holdProps('turretLeft')}
                      className={`flex items-center justify-center rounded-full border border-amber-300/75 text-xs font-bold text-white active:scale-95 ${
                        isPortrait ? 'h-9 w-9' : 'h-10 w-10'
                      }`}
                      style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)' }}
                      aria-label="Turn turret left"
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      {...holdProps('turretRight')}
                      className={`flex items-center justify-center rounded-full border border-amber-300/75 text-xs font-bold text-white active:scale-95 ${
                        isPortrait ? 'h-9 w-9' : 'h-10 w-10'
                      }`}
                      style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)' }}
                      aria-label="Turn turret right"
                    >
                      ▶
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  {...holdProps('fire')}
                  className={`flex items-center justify-center rounded-full border-2 border-red-300/85 text-white shadow-lg active:scale-95 ${
                    isPortrait ? 'h-12 w-12' : 'h-14 w-14'
                  }`}
                  style={{ backgroundColor: 'rgba(220, 38, 38, 0.8)' }}
                  aria-label="Fire tank cannon"
                >
                  <Crosshair className={isPortrait ? 'h-5 w-5' : 'h-6 w-6'} />
                </button>
              </div>
            )}
            <button
              type="button"
              {...holdProps('brake')}
              className={`flex items-center justify-center rounded-lg border-2 border-red-300/75 text-xs font-bold text-white active:scale-95 ${
                isPortrait ? 'h-12 w-13' : 'h-14 w-16'
              }`}
              style={{ backgroundColor: 'rgba(185, 28, 28, 0.76)' }}
            >
              Brake
            </button>
            <button
              type="button"
              {...holdProps('gas')}
              className={`flex items-center justify-center rounded-lg border-2 border-emerald-300/85 text-xs font-bold text-white active:scale-95 ${
                isPortrait ? 'h-15 w-13' : 'h-18 w-16'
              }`}
              style={{ backgroundColor: 'rgba(5, 150, 105, 0.82)' }}
            >
              Gas
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
