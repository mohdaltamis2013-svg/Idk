import { VehicleKind, WeaponId } from './types';

export interface AudioMixState {
  inVehicle: boolean;
  kind: VehicleKind | null;
  speedNorm: number;
  sirenStrength: number;
  trafficNearby: number; // 0..1
  peopleNearby: number; // 0..1
  heliNearby: number; // 0..1
  planeNearby: number; // 0..1
  isPlaying: boolean;
  isPaused: boolean;
}

export class SeattleAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  // Player vehicle engine
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;

  // Aircraft jet / wind noise bed
  private jetNoiseSrc: AudioBufferSourceNode | null = null;
  private jetFilter: BiquadFilterNode | null = null;
  private jetGain: GainNode | null = null;

  // Environment breeze / Seattle harbor ambience
  private envSrc: AudioBufferSourceNode | null = null;
  private envFilter: BiquadFilterNode | null = null;
  private envGain: GainNode | null = null;

  // Crowd / people murmur texture
  private peopleSrc: AudioBufferSourceNode | null = null;
  private peopleFilter: BiquadFilterNode | null = null;
  private peopleGain: GainNode | null = null;

  // Nearby passing traffic hum
  private trafficSrc: AudioBufferSourceNode | null = null;
  private trafficFilter: BiquadFilterNode | null = null;
  private trafficGain: GainNode | null = null;

  // Nearby ambient helicopter rotor thump
  private rotorOsc: OscillatorNode | null = null;
  private rotorGain: GainNode | null = null;

  // Police siren loop
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenPhase = 0;

  // Ambient harbor foghorn / gull timer
  private envEventTimer = 14;
  private voiceCooldown = 0;

  // Background West-Coast G-funk music loop
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicDuck = 1;
  private musicActive = false;

  private masterVolume = 0.7;
  private sfxVolume = 0.85;
  private musicVolume = 0.42;
  private muted = false;

  public unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();
    } catch {
      this.ctx = null;
      return;
    }
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
    this.masterGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxVolume;
    this.sfxGain.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicVolume * 0.65;
    this.musicGain.connect(this.masterGain);

    // Precompute 2s white noise buffer for gunfire, explosions, environment, crowd, jet roar
    const length = this.ctx.sampleRate * 2.0;
    this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Continuous player engine loop
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 320;
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.sfxGain);

    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 55;
    this.engineOsc.connect(this.engineFilter);
    this.engineOsc.start();

    this.engineSubOsc = this.ctx.createOscillator();
    this.engineSubOsc.type = 'triangle';
    this.engineSubOsc.frequency.value = 28;
    this.engineSubOsc.connect(this.engineFilter);
    this.engineSubOsc.start();

    // Continuous jet/plane turbine noise bed
    this.jetGain = this.ctx.createGain();
    this.jetGain.gain.value = 0;
    this.jetFilter = this.ctx.createBiquadFilter();
    this.jetFilter.type = 'bandpass';
    this.jetFilter.frequency.value = 420;
    this.jetFilter.Q.value = 0.7;
    this.jetSrcInit();

    // Continuous Seattle environment bed (soft coastal wind / distant city hum)
    this.envGain = this.ctx.createGain();
    this.envGain.gain.value = 0;
    this.envFilter = this.ctx.createBiquadFilter();
    this.envFilter.type = 'lowpass';
    this.envFilter.frequency.value = 340;
    this.envSrc = this.ctx.createBufferSource();
    this.envSrc.buffer = this.noiseBuffer;
    this.envSrc.loop = true;
    this.envSrc.connect(this.envFilter);
    this.envFilter.connect(this.envGain);
    this.envGain.connect(this.sfxGain);
    this.envSrc.start();

    // Continuous people / street murmur texture
    this.peopleGain = this.ctx.createGain();
    this.peopleGain.gain.value = 0;
    this.peopleFilter = this.ctx.createBiquadFilter();
    this.peopleFilter.type = 'bandpass';
    this.peopleFilter.frequency.value = 680;
    this.peopleFilter.Q.value = 1.8;
    this.peopleSrc = this.ctx.createBufferSource();
    this.peopleSrc.buffer = this.noiseBuffer;
    this.peopleSrc.loop = true;
    this.peopleSrc.connect(this.peopleFilter);
    this.peopleFilter.connect(this.peopleGain);
    this.peopleGain.connect(this.sfxGain);
    this.peopleSrc.start();

    // Continuous nearby moving traffic tire/air hum
    this.trafficGain = this.ctx.createGain();
    this.trafficGain.gain.value = 0;
    this.trafficFilter = this.ctx.createBiquadFilter();
    this.trafficFilter.type = 'bandpass';
    this.trafficFilter.frequency.value = 210;
    this.trafficFilter.Q.value = 0.9;
    this.trafficSrc = this.ctx.createBufferSource();
    this.trafficSrc.buffer = this.noiseBuffer;
    this.trafficSrc.loop = true;
    this.trafficSrc.connect(this.trafficFilter);
    this.trafficFilter.connect(this.trafficGain);
    this.trafficGain.connect(this.sfxGain);
    this.trafficSrc.start();

    // Nearby ambient helicopter rotor thump
    this.rotorGain = this.ctx.createGain();
    this.rotorGain.gain.value = 0;
    const rotorLp = this.ctx.createBiquadFilter();
    rotorLp.type = 'lowpass';
    rotorLp.frequency.value = 160;
    this.rotorOsc = this.ctx.createOscillator();
    this.rotorOsc.type = 'triangle';
    this.rotorOsc.frequency.value = 46;
    this.rotorOsc.connect(rotorLp);
    rotorLp.connect(this.rotorGain);
    this.rotorGain.connect(this.sfxGain);
    this.rotorOsc.start();

    // Continuous police siren loop
    this.sirenGain = this.ctx.createGain();
    this.sirenGain.gain.value = 0;
    this.sirenGain.connect(this.sfxGain);
    this.sirenOsc = this.ctx.createOscillator();
    this.sirenOsc.type = 'triangle';
    this.sirenOsc.frequency.value = 660;
    this.sirenOsc.connect(this.sirenGain);
    this.sirenOsc.start();

    // Start procedural GTA-style G-funk music loop (94 BPM 16th-note step sequencer)
    this.startMusicLoop();
  }

  private jetSrcInit(): void {
    if (!this.ctx || !this.noiseBuffer || !this.jetFilter || !this.jetGain || !this.sfxGain) return;
    this.jetNoiseSrc = this.ctx.createBufferSource();
    this.jetNoiseSrc.buffer = this.noiseBuffer;
    this.jetNoiseSrc.loop = true;
    this.jetNoiseSrc.connect(this.jetFilter);
    this.jetFilter.connect(this.jetGain);
    this.jetGain.connect(this.sfxGain);
    this.jetNoiseSrc.start();
  }

  public setVolumes(master: number, sfx: number, music = this.musicVolume): void {
    this.masterVolume = master;
    this.sfxVolume = sfx;
    this.musicVolume = music;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : master, this.ctx.currentTime, 0.04);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.04);
    }
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(music * 0.65 * this.musicDuck, this.ctx.currentTime, 0.08);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.04);
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null) return;
    // 94 BPM => 16th note ~ 159.5ms
    const stepMs = 160;
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || !this.musicActive || this.muted || this.ctx.state !== 'running') return;
      if (this.musicVolume <= 0.01) return;

      const now = this.ctx.currentTime;
      const step = this.musicStep % 32; // 2-bar loop
      const bar = Math.floor(step / 16);
      const local = step % 16;

      // Kick drum (G-funk groove)
      if (local === 0 || local === 6 || local === 10 || (bar === 1 && local === 14)) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(118, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.13);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.17);
      }

      // Snare / clap on beats 2 & 4
      if ((local === 4 || local === 12) && this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1750;
        bp.Q.value = 0.8;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.musicGain);
        src.start(now);
        src.stop(now + 0.12);
      }

      // Closed hi-hat every 8th note with slight groove
      if (local % 2 === 0 && this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6800;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(local % 4 === 0 ? 0.045 : 0.028, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.musicGain);
        src.start(now);
        src.stop(now + 0.05);
      }

      // Deep warm bassline (G minor)
      const bassSeq: Record<number, number> = {
        0: 98.0, // G2
        3: 98.0,
        6: 116.54, // Bb2
        10: 130.81, // C3
        14: 116.54,
        16: 87.31, // F2
        19: 87.31,
        22: 98.0, // G2
        26: 116.54, // Bb2
        30: 73.42, // D2
      };
      const bassFreq = bassSeq[step];
      if (bassFreq) {
        const b = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        b.type = 'sawtooth';
        b.frequency.setValueAtTime(bassFreq * 0.5, now);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(340, now);
        lp.frequency.exponentialRampToValueAtTime(140, now + 0.24);
        g.gain.setValueAtTime(0.24, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        b.connect(lp);
        lp.connect(g);
        g.connect(this.musicGain);
        b.start(now);
        b.stop(now + 0.3);
      }

      // Warm electric piano minor-7 chord stab on downbeats
      if (step === 0 || step === 16) {
        const chord = step === 0 ? [196.0, 233.08, 293.66, 349.23] : [174.61, 207.65, 261.63, 311.13];
        for (const f of chord) {
          const osc = this.ctx.createOscillator();
          const lp = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now);
          lp.type = 'lowpass';
          lp.frequency.value = 1100;
          g.gain.setValueAtTime(0.045, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
          osc.connect(lp);
          lp.connect(g);
          g.connect(this.musicGain);
          osc.start(now);
          osc.stop(now + 0.9);
        }
      }

      // Smooth G-funk whistle lead (sine melody)
      const leadSeq: Record<number, number> = {
        8: 783.99, // G5
        10: 698.46, // F5
        12: 587.33, // D5
        24: 698.46, // F5
        26: 783.99, // G5
        28: 932.33, // Bb5
      };
      const leadFreq = leadSeq[step];
      if (leadFreq) {
        const l = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        l.type = 'sine';
        l.frequency.setValueAtTime(leadFreq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.042, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        l.connect(g);
        g.connect(this.musicGain);
        l.start(now);
        l.stop(now + 0.36);
      }

      this.musicStep++;
    }, stepMs);
  }

  public updateContinuous(
    dt: number,
    inVehicle: boolean,
    kind: VehicleKind | null,
    speedNorm: number,
    sirenStrength: number,
    ambient?: Partial<Omit<AudioMixState, 'inVehicle' | 'kind' | 'speedNorm' | 'sirenStrength'>>
  ): void {
    if (!this.ctx || !this.engineGain || !this.engineOsc || !this.engineSubOsc || !this.engineFilter) return;
    const now = this.ctx.currentTime;
    const isPlaying = ambient?.isPlaying ?? true;
    const isPaused = ambient?.isPaused ?? false;
    const trafficNearby = ambient?.trafficNearby ?? 0;
    const peopleNearby = ambient?.peopleNearby ?? 0;
    const heliNearby = ambient?.heliNearby ?? 0;
    const planeNearby = ambient?.planeNearby ?? 0;

    if (this.voiceCooldown > 0) this.voiceCooldown = Math.max(0, this.voiceCooldown - dt);

    // Music state: smooth cruising groove during play, softer during pause/title
    this.musicActive = isPlaying || isPaused;
    this.musicDuck = isPaused ? 0.32 : this.musicDuck < 0.99 ? Math.min(1, this.musicDuck + dt * 0.45) : 1;
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.65 * this.musicDuck, now, 0.14);
    }

    // 1. Environment sound (Seattle coastal wind + distant city hum)
    if (this.envGain && this.envFilter) {
      const envVol = isPlaying && !isPaused ? (inVehicle ? 0.025 : 0.048) : 0.018;
      this.envFilter.frequency.setTargetAtTime(260 + Math.sin(now * 0.35) * 90, now, 0.4);
      this.envGain.gain.setTargetAtTime(envVol, now, 0.25);
    }

    // Occasional distant Seattle harbor foghorn
    if (isPlaying && !isPaused) {
      this.envEventTimer -= dt;
      if (this.envEventTimer <= 0) {
        this.envEventTimer = 26 + Math.random() * 24;
        this.playDistantFoghorn();
      }
    }

    // 2. People / crowd street chatter sound (louder on foot near pedestrians)
    if (this.peopleGain && this.peopleFilter) {
      const pplVol = isPlaying && !isPaused && !inVehicle ? peopleNearby * 0.042 : peopleNearby * 0.012;
      this.peopleFilter.frequency.setTargetAtTime(620 + Math.sin(now * 3.1) * 140 + Math.sin(now * 1.7) * 90, now, 0.18);
      this.peopleGain.gain.setTargetAtTime(pplVol, now, 0.22);
    }

    // 3. Nearby moving NPC vehicle sound
    if (this.trafficGain && this.trafficFilter) {
      const trVol = isPlaying && !isPaused ? trafficNearby * (inVehicle ? 0.022 : 0.055) : 0;
      this.trafficFilter.frequency.setTargetAtTime(175 + trafficNearby * 165, now, 0.15);
      this.trafficGain.gain.setTargetAtTime(trVol, now, 0.15);
    }

    // 4. Player Vehicle & Plane / Helicopter sound
    const isHeli =
      kind === 'helicopter' ||
      kind === 'bell505_civ' ||
      kind === 'bell505_police' ||
      kind === 'bell506' ||
      kind === 'blackhawk' ||
      kind === 'sh3_seaking';
    const isPlane = kind === 'airplane' || kind === 'jet' || kind === 'f22' || kind === 'f18';
    const isFighter = kind === 'jet' || kind === 'f22' || kind === 'f18';

    if (!inVehicle || !kind || isPaused) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.12);
    } else if (isHeli) {
      const rate = kind === 'sh3_seaking' ? 21 : kind === 'blackhawk' ? 24 : 30;
      const chop = (kind === 'blackhawk' || kind === 'sh3_seaking' ? 0.095 : 0.075) + 0.048 * Math.sin(now * rate);
      this.engineOsc.type = 'triangle';
      this.engineOsc.frequency.setTargetAtTime(
        (kind === 'sh3_seaking' ? 40 : kind === 'blackhawk' ? 46 : 56) + speedNorm * 24,
        now,
        0.08
      );
      this.engineSubOsc.frequency.setTargetAtTime(22 + speedNorm * 10, now, 0.08);
      this.engineFilter.frequency.setTargetAtTime(210 + speedNorm * 240, now, 0.08);
      this.engineGain.gain.setTargetAtTime(chop, now, 0.06);
    } else if (isPlane) {
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime((kind === 'f22' ? 155 : isFighter ? 135 : 92) + speedNorm * 185, now, 0.1);
      this.engineSubOsc.frequency.setTargetAtTime(48 + speedNorm * 78, now, 0.1);
      this.engineFilter.frequency.setTargetAtTime(380 + speedNorm * 900, now, 0.1);
      this.engineGain.gain.setTargetAtTime((isFighter ? 0.078 : 0.068) + speedNorm * 0.078, now, 0.08);
    } else if (kind === 'peterbilt' || kind === 'peterbilt_tanker' || kind === 'tank' || kind === 'bus') {
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime((kind === 'bus' ? 40 : 36) + speedNorm * 62, now, 0.1);
      this.engineSubOsc.frequency.setTargetAtTime((kind === 'bus' ? 21 : 19) + speedNorm * 28, now, 0.1);
      this.engineFilter.frequency.setTargetAtTime(140 + speedNorm * 260, now, 0.1);
      this.engineGain.gain.setTargetAtTime(0.068 + speedNorm * 0.065, now, 0.08);
    } else {
      const base =
        kind === 'f1'
          ? 162
          : kind === 'ford_gt'
            ? 104
            : kind === 'ferrari_enzo' || kind === 'lamborghini'
              ? 110
              : kind === 'porsche_911'
                ? 86
            : kind === 'mustang'
              ? 52
              : kind === 'sports'
                ? 68
                : kind === 'police' || kind === 'crown_police' || kind === 'explorer_police'
                  ? 60
                  : kind === 'yaris'
                    ? 74
                    : kind === 'van' || kind === 'suv' || kind === 'gwagon' || kind === 'f150' || kind === 'explorer' || kind === 'swat' || kind === 'swat_van' || kind === 'humvee'
                      ? 44
                      : 54;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.setTargetAtTime(base + speedNorm * 118, now, 0.08);
      this.engineSubOsc.frequency.setTargetAtTime(base * 0.5 + speedNorm * 54, now, 0.08);
      this.engineFilter.frequency.setTargetAtTime(215 + speedNorm * 500, now, 0.08);
      this.engineGain.gain.setTargetAtTime(0.048 + speedNorm * 0.058, now, 0.08);
    }

    // Plane turbine roar (when piloting OR near jets/Sea-Tac runway)
    if (this.jetGain && this.jetFilter) {
      if (isPlaying && !isPaused && isPlane) {
        const jv = (isFighter ? 0.09 : 0.045) + speedNorm * (isFighter ? 0.14 : 0.06);
        this.jetFilter.frequency.setTargetAtTime((isFighter ? 460 : 280) + speedNorm * (isFighter ? 1250 : 480), now, 0.1);
        this.jetGain.gain.setTargetAtTime(jv, now, 0.09);
      } else if (isPlaying && !isPaused && planeNearby > 0.05) {
        this.jetFilter.frequency.setTargetAtTime(360 + planeNearby * 440, now, 0.18);
        this.jetGain.gain.setTargetAtTime(planeNearby * 0.065, now, 0.2);
      } else {
        this.jetGain.gain.setTargetAtTime(0, now, 0.18);
      }
    }

    // Nearby flying ambient helicopter rotor chop
    if (this.rotorGain && this.rotorOsc) {
      if (isPlaying && !isPaused && !isHeli && heliNearby > 0.05) {
        const thump = heliNearby * 0.068 * (0.55 + 0.45 * Math.sin(now * 26));
        this.rotorOsc.frequency.setTargetAtTime(42 + heliNearby * 12, now, 0.1);
        this.rotorGain.gain.setTargetAtTime(thump, now, 0.05);
      } else {
        this.rotorGain.gain.setTargetAtTime(0, now, 0.15);
      }
    }

    // Police siren
    if (this.sirenGain && this.sirenOsc) {
      if (!isPaused && sirenStrength > 0.02) {
        this.sirenPhase += dt * 1.45;
        const sweep = 640 + (Math.sin(this.sirenPhase * Math.PI * 2) * 0.5 + 0.5) * 380;
        this.sirenOsc.frequency.setTargetAtTime(sweep, now, 0.03);
        this.sirenGain.gain.setTargetAtTime(Math.min(0.085, sirenStrength * 0.075), now, 0.08);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.12);
      }
    }
  }

  private playDistantFoghorn(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
    lp.connect(g);
    g.connect(this.sfxGain);

    for (const f of [92, 110]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.connect(lp);
      osc.start(now);
      osc.stop(now + 2.5);
    }
  }

  /** Synthesized human vocal reaction (hurt grunt, shout, panic, angry driver) */
  public playPersonVoice(kind: 'hurt' | 'shout' | 'panic' | 'angry'): void {
    if (!this.ctx || !this.sfxGain || this.voiceCooldown > 0) return;
    this.voiceCooldown = kind === 'hurt' ? 0.14 : 0.45;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    const basePitch = kind === 'angry' ? 165 : kind === 'panic' ? 320 : kind === 'hurt' ? 210 : 250;
    const pitchJitter = 0.9 + Math.random() * 0.25;
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(basePitch * pitchJitter, now);
    if (kind === 'hurt') {
      osc.frequency.exponentialRampToValueAtTime(basePitch * 0.55, now + 0.19);
    } else if (kind === 'panic') {
      osc.frequency.linearRampToValueAtTime(basePitch * 1.45, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(basePitch * 0.9, now + 0.28);
    } else {
      osc.frequency.linearRampToValueAtTime(basePitch * 1.18, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(basePitch * 0.72, now + 0.22);
    }

    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(kind === 'panic' ? 1050 : kind === 'angry' ? 640 : 820, now);
    bp.Q.value = 3.2;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(kind === 'hurt' ? 0.12 : 0.085, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'panic' ? 0.3 : 0.22));

    osc.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  /** Dull metallic thud when punching or hitting a vehicle with fist/bat (0 damage) */
  public playMetalThud(isBat = false): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = isBat ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isBat ? 310 : 145, now);
    osc.frequency.exponentialRampToValueAtTime(isBat ? 85 : 52, now + 0.12);
    g.gain.setValueAtTime(isBat ? 0.2 : 0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playGunshot(weapon: WeaponId): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    if (weapon === 'unarmed' || weapon === 'bat') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = weapon === 'bat' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(weapon === 'bat' ? 240 : 160, now);
      osc.frequency.exponentialRampToValueAtTime(weapon === 'bat' ? 70 : 55, now + (weapon === 'bat' ? 0.13 : 0.08));
      g.gain.setValueAtTime(weapon === 'bat' ? 0.24 : 0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (weapon === 'bat' ? 0.14 : 0.09));
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.16);
      return;
    }

    if (weapon === 'grenade') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.06);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.09);
      return;
    }

    if (weapon === 'rpg' || weapon === 'bazooka') {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(weapon === 'bazooka' ? 250 : 320, now);
      filter.frequency.exponentialRampToValueAtTime(75, now + 0.52);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(weapon === 'bazooka' ? 0.38 : 0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.58);
      return;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = weapon === 'shotgun' || weapon === 'revolver' ? 'lowpass' : 'bandpass';
    const dur =
      weapon === 'sniper'
        ? 0.42
        : weapon === 'shotgun'
          ? 0.25
          : weapon === 'revolver'
            ? 0.19
            : weapon === 'uzi'
              ? 0.055
              : weapon === 'mg'
                ? 0.09
                : weapon === 'ak47'
                  ? 0.12
                  : weapon === 'm4'
                    ? 0.095
                    : 0.085;
    const freq =
      weapon === 'sniper'
        ? 980
        : weapon === 'shotgun'
          ? 850
          : weapon === 'revolver'
            ? 1100
            : weapon === 'uzi'
              ? 2200
              : weapon === 'ak47'
                ? 1220
                : weapon === 'm4'
                  ? 1520
                  : weapon === 'mg'
                    ? 1180
                    : 1750;
    const vol =
      weapon === 'sniper'
        ? 0.45
        : weapon === 'shotgun'
          ? 0.36
          : weapon === 'revolver'
            ? 0.32
            : weapon === 'ak47' || weapon === 'mg'
              ? 0.26
              : weapon === 'm4'
                ? 0.22
                : weapon === 'uzi'
                  ? 0.15
                  : 0.2;
    filter.frequency.setValueAtTime(freq, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + dur + 0.03);

    // Punchy low transient
    const thump = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thump.frequency.setValueAtTime(weapon === 'sniper' ? 115 : weapon === 'shotgun' || weapon === 'revolver' ? 130 : weapon === 'ak47' ? 155 : 190, now);
    thump.frequency.exponentialRampToValueAtTime(34, now + (weapon === 'sniper' ? 0.16 : 0.08));
    tg.gain.setValueAtTime(weapon === 'sniper' ? 0.38 : weapon === 'shotgun' ? 0.26 : weapon === 'revolver' ? 0.24 : 0.14, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + (weapon === 'sniper' ? 0.17 : 0.085));
    thump.connect(tg);
    tg.connect(this.sfxGain);
    thump.start(now);
    thump.stop(now + (weapon === 'sniper' ? 0.19 : 0.095));

    // Distant city canyon echo tail for Sniper Rifle
    if (weapon === 'sniper') {
      const echo = this.ctx.createBufferSource();
      echo.buffer = this.noiseBuffer;
      const ef = this.ctx.createBiquadFilter();
      ef.type = 'lowpass';
      ef.frequency.value = 520;
      const eg = this.ctx.createGain();
      eg.gain.setValueAtTime(0.001, now + 0.18);
      eg.gain.linearRampToValueAtTime(0.11, now + 0.23);
      eg.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      echo.connect(ef);
      ef.connect(eg);
      eg.connect(this.sfxGain);
      echo.start(now + 0.18);
      echo.stop(now + 0.68);
    }
  }

  public playExplosion(): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(60, now + 0.9);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.55, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 1.0);

    const boom = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(95, now);
    boom.frequency.exponentialRampToValueAtTime(22, now + 0.6);
    bg.gain.setValueAtTime(0.45, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    boom.connect(bg);
    bg.connect(this.sfxGain);
    boom.start(now);
    boom.stop(now + 0.7);
  }

  /** Metallic car crash crunch scaled by impact intensity (0.2..1.0) */
  public playCrash(intensity = 0.6): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const k = Math.max(0.2, Math.min(1, intensity));

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620 + k * 700, now);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.24 + k * 0.22);
    filter.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14 + k * 0.34, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28 + k * 0.25);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.58);

    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(125 + k * 35, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    tg.gain.setValueAtTime(0.16 + k * 0.28, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    thud.connect(tg);
    tg.connect(this.sfxGain);
    thud.start(now);
    thud.stop(now + 0.2);

    if (k > 0.62) {
      const glass = this.ctx.createBufferSource();
      glass.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3400, now);
      const gg = this.ctx.createGain();
      gg.gain.setValueAtTime(0.08 * k, now + 0.03);
      gg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      glass.connect(hp);
      hp.connect(gg);
      gg.connect(this.sfxGain);
      glass.start(now + 0.03);
      glass.stop(now + 0.34);
    }
  }

  /** Car horn or Peterbilt deep twin air horn */
  public playHorn(isTruck = false): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = isTruck ? [118, 148] : [370, 466];
    const dur = isTruck ? 0.52 : 0.28;
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = isTruck ? 620 : 1200;
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(isTruck ? 0.13 : 0.085, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
  }

  /** Irritated NPC driver quick double-honk when bumped */
  public playAngryHorn(isTruck = false): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const freqs = isTruck ? [118, 148] : [415, 523];
    for (const delay of [0, 0.22]) {
      for (const f of freqs) {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = isTruck ? 650 : 1350;
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + delay);
        g.gain.setValueAtTime(isTruck ? 0.11 : 0.08, now + delay);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.sfxGain);
        osc.start(now + delay);
        osc.stop(now + delay + 0.17);
      }
    }
  }

  public playUiTick(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playPickup(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      g.gain.setValueAtTime(0.14, now + idx * 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.24);
    });
  }

  /** Triumphant GTA San Andreas-style Mission Passed synth fanfare */
  public playMissionPassed(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.musicDuck = 0.08; // Duck groove during celebratory stinger

    // Deep celebratory bass hit
    const bass = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    bass.type = 'sawtooth';
    const blp = this.ctx.createBiquadFilter();
    blp.type = 'lowpass';
    blp.frequency.value = 320;
    bass.frequency.setValueAtTime(98.0, now);
    bg.gain.setValueAtTime(0.28, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    bass.connect(blp);
    blp.connect(bg);
    bg.connect(this.sfxGain);
    bass.start(now);
    bass.stop(now + 1.9);

    // Classic West-Coast victorious G-major / 9th chord arpeggio fanfare
    const notes: Array<[number, number, number]> = [
      [392.0, 0.0, 0.45], // G4
      [493.88, 0.14, 0.48], // B4
      [587.33, 0.28, 0.55], // D5
      [783.99, 0.44, 1.5], // G5
      [987.77, 0.44, 1.5], // B5
      [1174.66, 0.56, 1.4], // D6
    ];
    for (const [freq, delay, dur] of notes) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const lp = this.ctx.createBiquadFilter();
      osc.type = 'triangle';
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, now + delay);
      osc.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(0.18, now + delay + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.05);
    }
  }

  public playWantedUp(): void {
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.linearRampToValueAtTime(465, now + 0.14);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    try {
      this.engineOsc?.stop();
      this.engineSubOsc?.stop();
      this.jetNoiseSrc?.stop();
      this.envSrc?.stop();
      this.peopleSrc?.stop();
      this.trafficSrc?.stop();
      this.rotorOsc?.stop();
      this.sirenOsc?.stop();
      void this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
  }
}
