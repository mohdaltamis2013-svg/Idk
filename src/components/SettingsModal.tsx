import { X } from 'lucide-react';
import {
  DifficultyLevel,
  GraphicsPreset,
  GraphicsSettings,
  OptionsSettings,
  TimeOfDay,
  TouchControlMode,
} from '../game/types';

interface SettingsModalProps {
  mode: 'options' | 'graphics';
  graphics: GraphicsSettings;
  options: OptionsSettings;
  onChangeGraphics: (next: GraphicsSettings) => void;
  onChangeOptions: (next: OptionsSettings) => void;
  onResetSave: () => void;
  onSwitchMode: (mode: 'options' | 'graphics') => void;
  onClose: () => void;
}

const PRESET_CONFIGS: Record<GraphicsPreset, Partial<GraphicsSettings>> = {
  low: { preset: 'low', resolutionScale: 0.7, shadows: false, fogAtmosphere: true, trafficDensity: 0.35, drawDistance: 650, fpsLimit: 30 },
  medium: { preset: 'medium', resolutionScale: 0.85, shadows: true, fogAtmosphere: true, trafficDensity: 0.55, drawDistance: 950, fpsLimit: 60 },
  high: { preset: 'high', resolutionScale: 1.0, shadows: true, fogAtmosphere: true, trafficDensity: 0.75, drawDistance: 1200, fpsLimit: 60 },
  ultra: { preset: 'ultra', resolutionScale: 1.15, shadows: true, fogAtmosphere: true, trafficDensity: 1.0, drawDistance: 1500, fpsLimit: 0 },
};

const FPS_OPTIONS: { value: 0 | 30 | 60 | 120; label: string }[] = [
  { value: 30, label: '30 FPS' },
  { value: 60, label: '60 FPS' },
  { value: 120, label: '120 FPS' },
  { value: 0, label: 'Unlimited' },
];

const TIME_OPTIONS: { id: TimeOfDay; label: string }[] = [
  { id: 'day', label: 'Clear Day' },
  { id: 'sunset', label: 'Golden Hour' },
  { id: 'mist', label: 'Pacific Mist' },
  { id: 'night', label: 'Night City' },
];

const DIFFICULTIES: { id: DifficultyLevel; label: string }[] = [
  { id: 'story', label: 'Story' },
  { id: 'standard', label: 'Standard' },
  { id: 'hard', label: 'Hard' },
];

const TOUCH_MODES: { id: TouchControlMode; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'on', label: 'Always On' },
  { id: 'off', label: 'Off' },
];

export function SettingsModal({
  mode,
  graphics,
  options,
  onChangeGraphics,
  onChangeOptions,
  onResetSave,
  onSwitchMode,
  onClose,
}: SettingsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(6, 13, 22, 0.82)' }}
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'graphics' ? 'Graphics Settings' : 'Game Options'}
    >
      <div className="w-full max-w-2xl rounded-lg border border-slate-700/80 bg-[#0d1824] text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSwitchMode('options')}
              className={`rounded-md px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'options'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              Options
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('graphics')}
              className={`rounded-md px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'graphics'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              Graphics
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
          {mode === 'graphics' ? (
            <div className="space-y-5">
              <div>
                <div className="mb-2 text-xs font-medium text-slate-400">Quality Preset</div>
                <div className="grid grid-cols-4 gap-2">
                  {(['low', 'medium', 'high', 'ultra'] as GraphicsPreset[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => onChangeGraphics({ ...graphics, ...PRESET_CONFIGS[p] })}
                      className={`rounded-md border px-3 py-2 text-sm font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                        graphics.preset === p
                          ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-slate-400">Time of Day & Weather</div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TIME_OPTIONS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangeGraphics({ ...graphics, timeOfDay: t.id })}
                      className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        graphics.timeOfDay === t.id
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-400">
                  <span>FPS Limit</span>
                  <span className="text-[11px] text-slate-500">Lower cap reduces lag</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {FPS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChangeGraphics({ ...graphics, fpsLimit: opt.value })}
                      className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        (graphics.fpsLimit ?? 60) === opt.value
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Resolution Scale</span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {Math.round(graphics.resolutionScale * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={1.25}
                    step={0.05}
                    value={graphics.resolutionScale}
                    onChange={(e) =>
                      onChangeGraphics({ ...graphics, resolutionScale: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </label>

                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Draw Distance</span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {graphics.drawDistance}m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={1500}
                    step={50}
                    value={graphics.drawDistance}
                    onChange={(e) =>
                      onChangeGraphics({ ...graphics, drawDistance: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </label>

                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Traffic Density</span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {Math.round(graphics.trafficDensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={1.0}
                    step={0.05}
                    value={graphics.trafficDensity}
                    onChange={(e) =>
                      onChangeGraphics({ ...graphics, trafficDensity: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </label>

                <div className="flex flex-col justify-center gap-3">
                  <label className="flex cursor-pointer items-center justify-between text-sm">
                    <span className="text-slate-300">Dynamic Shadows</span>
                    <input
                      type="checkbox"
                      checked={graphics.shadows}
                      onChange={(e) => onChangeGraphics({ ...graphics, shadows: e.target.checked })}
                      className="h-4 w-4 accent-emerald-500"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between text-sm">
                    <span className="text-slate-300">Atmospheric Fog</span>
                    <input
                      type="checkbox"
                      checked={graphics.fogAtmosphere}
                      onChange={(e) =>
                        onChangeGraphics({ ...graphics, fogAtmosphere: e.target.checked })
                      }
                      className="h-4 w-4 accent-emerald-500"
                    />
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Master Volume</span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {Math.round(options.masterVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={options.masterVolume}
                    onChange={(e) =>
                      onChangeOptions({ ...options, masterVolume: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </label>

                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Sound Effects</span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {Math.round(options.sfxVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={options.sfxVolume}
                    onChange={(e) =>
                      onChangeOptions({ ...options, sfxVolume: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </label>

                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Music Volume</span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {Math.round((options.musicVolume ?? 0.42) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={options.musicVolume ?? 0.42}
                    onChange={(e) =>
                      onChangeOptions({ ...options, musicVolume: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </label>

                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Look Sensitivity</span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {options.mouseSensitivity.toFixed(1)}×
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.0}
                    step={0.1}
                    value={options.mouseSensitivity}
                    onChange={(e) =>
                      onChangeOptions({ ...options, mouseSensitivity: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </label>

                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">Camera Distance</span>
                    <span className="font-mono text-xs text-amber-300 tabular-nums">
                      {Math.round(options.cameraDistance * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.8}
                    max={1.4}
                    step={0.05}
                    value={options.cameraDistance}
                    onChange={(e) =>
                      onChangeOptions({ ...options, cameraDistance: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-500"
                  />
                </label>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-slate-400">Difficulty</div>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onChangeOptions({ ...options, difficulty: d.id })}
                      className={`min-h-[44px] rounded-md border px-3 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        options.difficulty === d.id
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-slate-400">Mobile Touch Controls</div>
                <div className="grid grid-cols-3 gap-2">
                  {TOUCH_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangeOptions({ ...options, touchControls: m.id })}
                      className={`min-h-[44px] rounded-md border px-3 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        options.touchControls === m.id
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 border-t border-slate-800 pt-4 sm:grid-cols-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={options.invertY}
                    onChange={(e) => onChangeOptions({ ...options, invertY: e.target.checked })}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  Invert Y Look
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={options.showMinimap}
                    onChange={(e) => onChangeOptions({ ...options, showMinimap: e.target.checked })}
                    className="h-4 w-4 accent-emerald-500"
                  />
                  Show Radar
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={options.showSubtitles}
                    onChange={(e) =>
                      onChangeOptions({ ...options, showSubtitles: e.target.checked })
                    }
                    className="h-4 w-4 accent-emerald-500"
                  />
                  Dialogue Text
                </label>
              </div>

              {/* Controls reference */}
              <div className="rounded-md border border-slate-800 bg-slate-900/70 p-4 text-xs text-slate-300">
                <div className="mb-2 font-semibold text-slate-100">Controls</div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-3">
                  <div><span className="font-mono text-amber-300">WASD</span> Move / Drive</div>
                  <div><span className="font-mono text-amber-300">F / E</span> Enter / Exit Vehicle</div>
                  <div><span className="font-mono text-amber-300">LMB</span> Shoot / Cannon</div>
                  <div><span className="font-mono text-amber-300">1–6</span> Select Weapon</div>
                  <div><span className="font-mono text-amber-300">Space</span> Jump / Drift / Climb</div>
                  <div><span className="font-mono text-amber-300">Shift</span> Sprint / Descend</div>
                  <div><span className="font-mono text-amber-300">R</span> Reload</div>
                  <div><span className="font-mono text-amber-300">RMB Drag</span> Look Around</div>
                  <div><span className="font-mono text-amber-300">Esc / M</span> Pause & Missions</div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={onResetSave}
                  className="rounded-md border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/15 cursor-pointer"
                >
                  Reset Story Save
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 cursor-pointer"
                >
                  Apply & Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
