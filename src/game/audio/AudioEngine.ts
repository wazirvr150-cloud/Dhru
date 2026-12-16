// Procedural Web Audio API sound, spatial cues, ambient beds & adaptive Indian classical music engine.
// Zero external asset dependencies (zero 404s).

export type MusicTheme =
  | 'title'
  | 'flute'
  | 'palace'
  | 'library'
  | 'duel'
  | 'cavern'
  | 'lake'
  | 'mirror'
  | 'desert'
  | 'forest'
  | 'cliffs'
  | 'sanctuary'
  | 'ending';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private dialogueGain: GainNode | null = null;

  private currentTheme: MusicTheme | null = null;
  private droneNodes: AudioNode[] = [];
  private ambientNodes: AudioNode[] = [];
  private schedulerId: number | null = null;
  private stepIndex = 0;
  private isMuted = false;

  private masterVol = 0.75;
  private musicVol = 0.7;
  private sfxVol = 0.8;
  private dialogueVol = 0.85;

  public unlock() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.dialogueGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.dialogueGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
      if (this.currentTheme) {
        this.startMusicLayers(this.currentTheme);
        this.startAmbientBed(this.currentTheme);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Browsers may throttle or continue background work when a tab is hidden.
  // Suspend the audio context to stop needless audio processing; unlock()
  // resumes it from the next explicit user interaction.
  public suspendForBackground() {
    if (this.ctx?.state === 'running') {
      void this.ctx.suspend().catch(() => {
        // Some browsers may reject a background suspend during page teardown.
      });
    }
  }

  public setVolumes(master: number, music: number, sfx: number, dialogue: number) {
    this.masterVol = master;
    this.musicVol = music;
    this.sfxVol = sfx;
    this.dialogueVol = dialogue;
    this.applyVolumes();
  }

  private applyVolumes() {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.ambientGain || !this.sfxGain || !this.dialogueGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.masterVol, now, 0.08);
    this.musicGain.gain.setTargetAtTime(this.musicVol * 0.42, now, 0.15);
    this.ambientGain.gain.setTargetAtTime(this.sfxVol * 0.22, now, 0.25);
    this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.65, now, 0.05);
    this.dialogueGain.gain.setTargetAtTime(this.dialogueVol * 0.55, now, 0.05);
  }

  public setTheme(theme: MusicTheme) {
    if (this.currentTheme === theme) return;
    this.currentTheme = theme;
    if (!this.ctx) return;
    this.stopMusicLayers();
    this.startMusicLayers(theme);
    this.startAmbientBed(theme);
  }

  private stopMusicLayers() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    const previousNodes = [...this.droneNodes, ...this.ambientNodes];
    const fadeSeconds = 0.75;
    const now = this.ctx?.currentTime ?? 0;

    // Fade the old drone and ambient buses before stopping their sources.
    // This avoids abrupt clicks when moving between story realms.
    previousNodes.forEach((node) => {
      try {
        if ('gain' in node) {
          const gainNode = node as GainNode;
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(gainNode.gain.value, now);
          gainNode.gain.linearRampToValueAtTime(0, now + fadeSeconds);
        }
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop(now + fadeSeconds);
        }
      } catch {
        // ignore already stopped or disconnected nodes
      }
    });

    if (previousNodes.length > 0) {
      window.setTimeout(() => {
        previousNodes.forEach((node) => {
          try {
            node.disconnect();
          } catch {
            // ignore nodes already disconnected by the browser
          }
        });
      }, Math.ceil(fadeSeconds * 1000) + 100);
    }

    this.droneNodes = [];
    this.ambientNodes = [];
  }

  private startAmbientBed(theme: MusicTheme) {
    if (!this.ctx || !this.ambientGain) return;
    // Create filtered looping noise bed tailored to each realm
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate * 3, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.5;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = theme === 'cavern' ? 'lowpass' : 'bandpass';
    filter.frequency.value =
      theme === 'cliffs' || theme === 'desert'
        ? 680
        : theme === 'lake' || theme === 'mirror'
          ? 420
          : theme === 'cavern'
            ? 240
            : 320;
    filter.Q.value = theme === 'cliffs' ? 1.8 : 0.7;

    const gain = this.ctx.createGain();
    const level =
      theme === 'cliffs' || theme === 'desert'
        ? 0.34
        : theme === 'cavern'
          ? 0.28
          : theme === 'lake' || theme === 'forest'
            ? 0.22
            : 0.1;
    gain.gain.value = 0.001;
    gain.gain.setTargetAtTime(level, this.ctx.currentTime, 1.0);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);
    src.start();
    this.ambientNodes.push(src, filter, gain);
  }

  private startMusicLayers(theme: MusicTheme) {
    if (!this.ctx || !this.musicGain) return;

    const rootFreq =
      theme === 'cavern' || theme === 'duel'
        ? 110.0
        : theme === 'lake' || theme === 'ending' || theme === 'flute'
          ? 146.83
          : theme === 'mirror' || theme === 'sanctuary'
            ? 164.81
            : 130.81;

    // 3-oscillator warm tanpura drone
    const ratios = [1, 1.498, 2];
    ratios.forEach((ratio, idx) => {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = idx === 1 ? 'triangle' : 'sawtooth';
      osc.frequency.value = rootFreq * ratio + (idx === 2 ? 0.35 : 0);

      filter.type = 'lowpass';
      filter.frequency.value = theme === 'cavern' ? 320 : 480;
      filter.Q.value = 1.8;

      gain.gain.value = 0.001;
      gain.gain.setTargetAtTime(idx === 0 ? 0.14 : 0.07, this.ctx.currentTime, 1.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);
      osc.start();

      this.droneNodes.push(osc, filter, gain);
    });

    const scales: Record<string, number[]> = {
      flute: [1, 9 / 8, 5 / 4, 45 / 32, 3 / 2, 27 / 16, 15 / 8, 2],
      lake: [1, 16 / 15, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5, 2],
      palace: [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5, 2],
      library: [1, 16 / 15, 6 / 5, 45 / 32, 3 / 2, 8 / 5, 15 / 8],
      duel: [1, 16 / 15, 5 / 4, 4 / 3, 3 / 2, 8 / 5, 15 / 8],
      sanctuary: [1, 9 / 8, 5 / 4, 3 / 2, 27 / 16, 2],
    };

    const activeScale =
      theme === 'flute' || theme === 'ending' || theme === 'title'
        ? scales.flute
        : theme === 'lake' || theme === 'desert'
          ? scales.lake
          : theme === 'duel' || theme === 'cavern' || theme === 'cliffs'
            ? scales.duel
            : theme === 'sanctuary' || theme === 'forest'
              ? scales.sanctuary
              : theme === 'library' || theme === 'mirror'
                ? scales.library
                : scales.palace;

    const intervalMs = theme === 'duel' || theme === 'cliffs' ? 380 : theme === 'cavern' ? 520 : 1220;

    this.stepIndex = 0;
    this.schedulerId = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      this.stepIndex++;

      if (theme === 'duel' || theme === 'cavern' || theme === 'cliffs') {
        this.playTablaHit(this.stepIndex % 4 === 0);
        if (this.stepIndex % 3 === 0) {
          const deg = activeScale[(this.stepIndex * 3) % activeScale.length];
          this.playBansuriNote(rootFreq * 2 * deg, 0.7, 0.14);
        }
      } else {
        if (this.stepIndex % 5 !== 4) {
          const pattern = [0, 2, 4, 3, 2, 1, 4, 5];
          const deg = activeScale[pattern[this.stepIndex % pattern.length] % activeScale.length];
          if (theme === 'mirror') {
            this.playGlassTone(rootFreq * 4 * deg, 1.8);
          } else if (theme === 'sanctuary' && this.stepIndex % 6 === 0) {
            this.playTempleBell(rootFreq * 2 * deg, 2.4);
          } else if (theme === 'lake' && this.stepIndex % 4 === 2) {
            this.playSarangiNote(rootFreq * 2 * deg, 1.7, 0.11);
          } else {
            this.playBansuriNote(rootFreq * 2 * deg, 1.4, 0.18);
          }
        }
      }
    }, intervalMs);
  }

  public playBansuriNote(freq: number, duration = 1.1, volume = 0.2) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.96, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.14);

    lfo.frequency.value = 5.2;
    lfoGain.gain.value = freq * 0.008;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'bandpass';
    filter.frequency.value = freq * 1.6;
    filter.Q.value = 0.9;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.05);
    lfo.stop(now + duration + 0.05);
  }

  private playSarangiNote(freq: number, duration = 1.6, volume = 0.11) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq * 0.97, now);
    osc1.frequency.exponentialRampToValueAtTime(freq, now + 0.22);
    osc2.frequency.setValueAtTime(freq * 1.003, now);

    filter.type = 'bandpass';
    filter.frequency.value = freq * 2.1;
    filter.Q.value = 1.8;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  public playTempleBell(freq = 528, duration = 2.2) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [1, 2.02, 2.98].forEach((ratio, idx) => {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * ratio;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09 / (idx + 1), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration / (idx + 0.8));
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  private playGlassTone(freq: number, duration = 1.6) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playTablaHit(isBass: boolean) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isBass ? 'sine' : 'triangle';
    if (isBass) {
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.18);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    } else {
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    }
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // ==================== SFX ====================

  public playFootstep(surface: 'marble' | 'stone' | 'sand' | 'wood' | 'forest' = 'marble') {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const baseFreq =
      surface === 'marble' ? 190 : surface === 'wood' ? 140 : surface === 'sand' ? 95 : 160;
    osc.type = surface === 'sand' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.06);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playSwordSwing() {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.18;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.14);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
  }

  public playSwordClash(isWood = false) {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const freqs = isWood ? [280, 460] : [880, 1340, 2120];
    freqs.forEach((f) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isWood ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(f + Math.random() * 40, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.7, now + 0.22);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.25);
    });
  }

  public playParryRing() {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [1180, 1760, 2640].forEach((f, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.16 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  }

  public playInteractChime() {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.6);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.65);
    });
  }

  public playDialogueCue(emotion: string = 'calm') {
    this.unlock();
    if (!this.ctx || !this.dialogueGain || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const base = emotion === 'stern' ? 220 : emotion === 'mystic' ? 587 : 440;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.12, now + 0.09);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.dialogueGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playFluteCall() {
    this.unlock();
    const notes = [587.33, 659.25, 739.99, 880.0, 739.99];
    notes.forEach((n, i) => {
      window.setTimeout(() => this.playBansuriNote(n, 1.1, 0.22), i * 360);
    });
  }
}

export const audioEngine = new AudioEngine();
