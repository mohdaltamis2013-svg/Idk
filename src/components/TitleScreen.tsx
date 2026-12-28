import { Compass, Monitor, Play, Power, RotateCcw, SlidersHorizontal, BookOpen } from 'lucide-react';
import { STORY_MISSIONS } from '../game/types';

interface TitleScreenProps {
  completedMissions: number[];
  cash: number;
  onPlay: (freeRoam?: boolean) => void;
  onRestartMission: () => void;
  onSelectMission: (missionId: number) => void;
  onOpenOptions: () => void;
  onOpenGraphics: () => void;
  onQuit: () => void;
  showMissionPicker: boolean;
  setShowMissionPicker: (v: boolean) => void;
}

const SEATTLE_REF_IMG = '/assets/aistudio/360_F_2026039901_ZnJO3xNnHfKdfHG6iyUPcgem8Al0hdyO_e6f07330.jpg';

export function TitleScreen({
  completedMissions,
  cash,
  onPlay,
  onRestartMission,
  onSelectMission,
  onOpenOptions,
  onOpenGraphics,
  onQuit,
  showMissionPicker,
  setShowMissionPicker,
}: TitleScreenProps) {
  const hasProgress = completedMissions.length > 0;
  const nextMission = STORY_MISSIONS.find((m) => !completedMissions.includes(m.id)) ?? STORY_MISSIONS[0];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto safe-hud-pad sm:p-10">
      {/* Subtle bottom-left & top scrims for crisp contrast against live 3D Seattle skyline */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'linear-gradient(95deg, rgba(6,16,28,0.84) 0%, rgba(6,16,28,0.44) 42%, rgba(6,16,28,0.08) 78%, rgba(6,16,28,0.18) 100%)',
        }}
      />

      {/* Top metadata line (zero pills, clean typography) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-200/90 hud-text-shadow">
        <div className="flex items-center gap-2">
          <span>Seattle, WA</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">Space Needle · Elliott Bay · Mount Rainier</span>
        </div>
        <div className="flex items-center gap-3 font-mono tabular-nums">
          <span>{completedMissions.length} / {STORY_MISSIONS.length} Missions</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-300">${cash.toLocaleString()}</span>
        </div>
      </div>

      {/* Main Title Menu Lockup */}
      <div className="my-auto flex flex-col items-start justify-between gap-6 py-4 lg:flex-row lg:items-end">
        <div className="pointer-events-auto w-full max-w-sm">
          <div className="mb-1 text-xs font-semibold tracking-wide text-amber-300 hud-text-shadow sm:text-sm">
            Open World Crime Action
          </div>
          <h1
            className="font-display text-5xl font-extrabold leading-[0.9] tracking-tight text-white sm:text-7xl lg:text-8xl title-text-shadow"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            EMERALD CITY
          </h1>
          <div className="mt-1.5 mb-5 text-sm font-medium text-slate-200 hud-text-shadow sm:mt-2 sm:mb-8 sm:text-lg">
            Seattle Story Mode & Open World
          </div>

          {/* Primary Menu Buttons: Play, Options, Graphics, Quit */}
          <nav className="flex w-full max-w-xs flex-col gap-2 sm:gap-2.5" aria-label="Main Menu">
            <button
              type="button"
              onClick={() => onPlay(false)}
              className="group flex min-h-[48px] w-full items-center justify-between rounded-md bg-emerald-600 px-5 py-3 text-left text-base font-bold text-white shadow-lg transition-transform duration-150 hover:translate-x-1 hover:bg-emerald-500 active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span className="flex items-center gap-3">
                <Play className="h-5 w-5 fill-current" />
                {hasProgress ? 'Continue Story' : 'Play'}
              </span>
              <span className="text-xs font-medium text-emerald-100/90">
                {nextMission.id < STORY_MISSIONS.length ? `M${nextMission.id}` : 'Finale'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={() => onPlay(true)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-slate-500/50 bg-[#0c1a2a]/85 px-3 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-amber-400 hover:text-amber-200 active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <Compass className="h-4 w-4 text-amber-300" />
                Free Roam
              </button>
              <button
                type="button"
                onClick={() => setShowMissionPicker(!showMissionPicker)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-slate-500/50 bg-[#0c1a2a]/85 px-3 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-sky-400 hover:text-sky-200 active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4 text-sky-300" />
                Missions
              </button>
            </div>

            <button
              type="button"
              onClick={onRestartMission}
              className="flex min-h-[44px] w-full items-center justify-between rounded-md border border-amber-500/60 bg-amber-600/20 px-4 py-2.5 text-left text-sm font-semibold text-amber-200 transition-colors hover:border-amber-300 hover:bg-amber-600/35 active:scale-[0.98] cursor-pointer whitespace-nowrap sm:px-5"
            >
              <span className="flex items-center gap-2.5">
                <RotateCcw className="h-4 w-4 text-amber-300" />
                Restart Mission
              </span>
              <span className="text-xs font-medium text-amber-300/90">M1</span>
            </button>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-col sm:gap-2.5">
              <button
                type="button"
                onClick={onOpenOptions}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-md border border-slate-600/50 bg-[#0a1522]/85 px-4 py-2.5 text-left text-sm font-semibold text-slate-100 transition-all hover:border-slate-300 hover:bg-[#132438] active:scale-[0.98] cursor-pointer whitespace-nowrap sm:px-5"
              >
                <SlidersHorizontal className="h-4 w-4 text-slate-300" />
                Options
              </button>

              <button
                type="button"
                onClick={onOpenGraphics}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-md border border-slate-600/50 bg-[#0a1522]/85 px-4 py-2.5 text-left text-sm font-semibold text-slate-100 transition-all hover:border-slate-300 hover:bg-[#132438] active:scale-[0.98] cursor-pointer whitespace-nowrap sm:px-5"
              >
                <Monitor className="h-4 w-4 text-slate-300" />
                Graphics
              </button>
            </div>

            <button
              type="button"
              onClick={onQuit}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-md border border-red-900/60 bg-[#1a0f14]/85 px-5 py-2.5 text-left text-sm font-semibold text-red-200 transition-all hover:border-red-500 hover:bg-red-950/90 active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <Power className="h-4 w-4 text-red-400" />
              Quit
            </button>
          </nav>
        </div>

        {/* Right: Mission Chapter Picker (when toggled) */}
        {showMissionPicker && (
          <div className="pointer-events-auto w-full max-w-md rounded-lg border border-slate-600/60 bg-[#0a1624]/92 p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-bold text-white">Story Chapters</div>
              <button
                type="button"
                onClick={() => setShowMissionPicker(false)}
                className="min-h-[36px] px-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="mb-3 overflow-hidden rounded border border-slate-700/70">
              <img
                src={SEATTLE_REF_IMG}
                alt="Seattle skyline with the Space Needle and Mount Rainier"
                referrerPolicy="no-referrer"
                className="h-24 w-full object-cover"
              />
            </div>
            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {STORY_MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectMission(m.id)}
                    className="flex min-h-[48px] w-full items-center justify-between rounded border border-slate-700/70 bg-slate-900/80 px-3 py-2 text-left transition-colors hover:border-amber-400 cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-sm font-semibold text-white">
                        {m.id}. {m.title}
                      </div>
                      <div className="truncate text-xs text-slate-400">{m.district}</div>
                    </div>
                    <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                      <div className={done ? 'text-emerald-400' : 'text-amber-300'}>
                        {done ? 'Cleared' : `$${m.reward.toLocaleString()}`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom compact legend */}
      <div className="hidden flex-wrap items-center justify-between gap-2 text-xs text-slate-200/85 hud-text-shadow sm:flex">
        <div>Vehicles · Helicopters · Twin-Prop Plane · 6 Weapons · 5-Star Police Chase · 6 Story Missions</div>
        <div className="font-mono">WASD Move · F Enter · LMB Fire · Esc Pause</div>
      </div>
    </div>
  );
}
