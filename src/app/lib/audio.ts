/**
 * Original, fully synthesized sound design (Web Audio API). No audio files, so
 * there is nothing to license and nothing heavy to download.
 *
 * - Never starts without a user gesture: `enable()` must be called from a click/key handler.
 * - The preference lives in sessionStorage for the visit.
 * - `level()` exposes a smoothed loudness value for sound-reactive visuals.
 */

const STORAGE_KEY = 'frontier:sound';
type Listener = (on: boolean) => void;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserData: Uint8Array<ArrayBuffer> | null = null;
  private ambientNodes: AudioScheduledSourceNode[] = [];
  private listeners = new Set<Listener>();
  private _on = false;
  private smoothed = 0;

  get on(): boolean {
    return this._on;
  }

  /** The visitor's stored choice (null when they have not chosen yet). */
  storedPreference(): boolean | null {
    try {
      const v = sessionStorage.getItem(STORAGE_KEY);
      return v === null ? null : v === 'on';
    } catch {
      return null;
    }
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Must be called inside a user gesture. */
  async enable(): Promise<void> {
    if (this._on) return;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!this.ctx) this.build(new Ctor());
    await this.ctx!.resume();
    this._on = true;
    this.persist();
    const now = this.ctx!.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setTargetAtTime(0.9, now, 0.4);
    this.startAmbient();
    this.emit();
  }

  disable(): void {
    if (!this._on) return;
    this._on = false;
    this.persist();
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.setTargetAtTime(0, now, 0.15);
      window.setTimeout(() => {
        if (!this._on) {
          this.stopAmbient();
          void this.ctx?.suspend();
        }
      }, 700);
    }
    this.emit();
  }

  /** The visitor explicitly chose silence: remember it so sound never auto-starts this session. */
  optOut(): void {
    this.disable();
    try {
      sessionStorage.setItem(STORAGE_KEY, 'off');
    } catch {
      /* private mode */
    }
  }

  /**
   * Sound is on by default. Browsers only allow audio after a user gesture, so this
   * starts it on the first click, tap or key press anywhere, unless the visitor
   * turned it off. Elements marked [data-no-autosound] (mute controls) are ignored.
   */
  autoStart(): () => void {
    const events = ['pointerdown', 'keydown', 'touchend'] as const;
    const remove = () => events.forEach((e) => window.removeEventListener(e, onGesture, true));
    const onGesture = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('[data-no-autosound]')) return;
      remove();
      if (this.storedPreference() !== false) void this.enable();
    };
    if (this.storedPreference() !== false) events.forEach((e) => window.addEventListener(e, onGesture, true));
    return remove;
  }

  toggle(): void {
    if (this._on) this.optOut();
    else void this.enable();
  }

  /** 0..1 loudness of everything playing, smoothed. Cheap to call every frame. */
  level(): number {
    if (!this._on || !this.analyser || !this.analyserData) return 0;
    this.analyser.getByteFrequencyData(this.analyserData);
    let sum = 0;
    for (let i = 0; i < this.analyserData.length; i++) sum += this.analyserData[i]!;
    const v = sum / (this.analyserData.length * 255);
    this.smoothed += (v - this.smoothed) * 0.12;
    return Math.min(1, this.smoothed * 3.2);
  }

  /* ───── one-shot effects ───── */

  /** Soft glassy tick for hovers. */
  hover(): void {
    this.blip(1320, 0.035, 0.018, 'sine');
  }

  /** Confirming click. */
  click(): void {
    this.blip(660, 0.08, 0.05, 'triangle', 990);
  }

  /** Window opening: a rising two-note chime. */
  open(): void {
    this.blip(523.25, 0.16, 0.045, 'sine');
    this.blip(783.99, 0.22, 0.04, 'sine', undefined, 0.06);
  }

  /** Window closing: falling chime. */
  close(): void {
    this.blip(659.25, 0.14, 0.04, 'sine', 392);
  }

  /** Terminal key. */
  key(): void {
    this.blip(1800 + Math.random() * 300, 0.02, 0.012, 'square');
  }

  /** Airy whoosh for scene transitions. */
  whoosh(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx, 1.2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(300, t);
    filter.frequency.exponentialRampToValueAtTime(3200, t + 0.5);
    filter.frequency.exponentialRampToValueAtTime(600, t + 1.1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    src.connect(filter).connect(g).connect(this.master!);
    src.start(t);
    src.stop(t + 1.2);
  }

  /** Intro swell: a slow major-seventh bloom plus a whoosh. */
  intro(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    [130.81, 196, 246.94, 329.63, 493.88].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05 - i * 0.006, t + 0.6 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
      o.connect(g).connect(this.master!);
      o.start(t);
      o.stop(t + 3.5);
    });
    this.whoosh();
  }

  /* ───── internals ───── */

  private ready(): AudioContext | null {
    return this._on && this.ctx && this.master ? this.ctx : null;
  }

  private blip(freq: number, dur: number, vol: number, type: OscillatorType, glideTo?: number, delay = 0): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private build(ctx: AudioContext): void {
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyserData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    // Gentle bus compression keeps every effect at a polite, even level.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -24;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(this.analyser).connect(ctx.destination);
    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.value = 0;
    this.ambientGain.connect(this.master);
  }

  /** Ambient bed: detuned low pad + slowly breathing filtered noise ("space air"). */
  private startAmbient(): void {
    const ctx = this.ctx!;
    if (this.ambientNodes.length) return;
    const t = ctx.currentTime;
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 520;
    padFilter.Q.value = 0.7;
    padFilter.connect(this.ambientGain!);

    [55, 82.41, 110.0, 164.81].forEach((f, i) => {
      for (const detune of [-6, 7]) {
        const o = ctx.createOscillator();
        o.type = i === 0 ? 'sine' : 'sawtooth';
        o.frequency.value = f;
        o.detune.value = detune;
        const g = ctx.createGain();
        g.gain.value = i === 0 ? 0.05 : 0.012;
        o.connect(g).connect(padFilter);
        o.start(t);
        this.ambientNodes.push(o);
      }
    });

    // LFO slowly opens and closes the pad filter.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 240;
    lfo.connect(lfoGain).connect(padFilter.frequency);
    lfo.start(t);
    this.ambientNodes.push(lfo);

    const air = ctx.createBufferSource();
    air.buffer = this.noiseBuffer(ctx, 4);
    air.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'bandpass';
    airFilter.frequency.value = 900;
    airFilter.Q.value = 0.5;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.012;
    air.connect(airFilter).connect(airGain).connect(this.ambientGain!);
    air.start(t);
    this.ambientNodes.push(air);

    this.ambientGain!.gain.cancelScheduledValues(t);
    this.ambientGain!.gain.setValueAtTime(0, t);
    this.ambientGain!.gain.linearRampToValueAtTime(0.55, t + 3);
  }

  private stopAmbient(): void {
    for (const n of this.ambientNodes) {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
      n.disconnect();
    }
    this.ambientNodes = [];
  }

  private noiseCache: AudioBuffer | null = null;
  private noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    if (this.noiseCache && this.noiseCache.duration >= seconds) return this.noiseCache;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      // Brown-ish noise: softer than white noise.
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    this.noiseCache = buf;
    return buf;
  }

  private persist(): void {
    try {
      sessionStorage.setItem(STORAGE_KEY, this._on ? 'on' : 'off');
    } catch {
      /* private mode */
    }
  }

  private emit(): void {
    for (const l of this.listeners) l(this._on);
  }
}

export const sound = new SoundEngine();
