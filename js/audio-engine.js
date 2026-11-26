/**
 * Počúvajko — Audio Engine
 * Kombinuje lokálne súbory (sounds/<id>.mp3), overené online nahrávky
 * a bohatý Web Audio API syntetizátor ako 100 % spoľahlivú zálohu aj offline.
 */
(() => {
  window.Pocuvajko = window.Pocuvajko || {};

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.currentAudio = null;
      this.sharedAudio = typeof Audio !== 'undefined' ? new Audio() : null;
      this.activeNodes = [];
    }

    ensureContext() {
      try {
        if (navigator.audioSession) {
          navigator.audioSession.type = 'playback';
        }
      } catch (_) { }
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    stopAll() {
      if (this.currentAudio) {
        try {
          this.currentAudio.pause();
          this.currentAudio.currentTime = 0;
        } catch (_) { }
        this.currentAudio = null;
      }
      for (const node of this.activeNodes) {
        try {
          if (typeof node.stop === 'function') node.stop();
          if (typeof node.disconnect === 'function') node.disconnect();
        } catch (_) { }
      }
      this.activeNodes = [];
    }

    // ==================== EARCONS (Zvukové signály rozhrania) ====================

    /** Príjemné „cink“ — mikrofón začína počúvať */
    playListenStart() {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      this._tone(523.25, now, 0.14, 'sine', 0.22);       // C5
      this._tone(783.99, now + 0.11, 0.22, 'sine', 0.24); // G5
    }

    /** Jemný klesajúci tón — mikrofón prestal počúvať */
    playListenStop() {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      this._tone(659.25, now, 0.12, 'sine', 0.16);        // E5
      this._tone(440.0, now + 0.09, 0.16, 'sine', 0.14);  // A4
    }

    /** Jemné ťuknutie pri výbere témy */
    playClick() {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      this._tone(587.33, now, 0.07, 'triangle', 0.18);
    }

    /** Veselá detská fanfára pri uhádnutí */
    playSuccess() {
      const ctx = this.ensureContext();
      const now = ctx.currentTime + 0.04;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      notes.forEach((freq, i) => {
        this._tone(freq, now + i * 0.1, i === 3 ? 0.45 : 0.14, 'triangle', 0.24);
      });
    }

    /** Jemný priateľský signál „skús ešte raz“ */
    playTryAgain() {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      this._tone(392.0, now, 0.18, 'sine', 0.18);        // G4
      this._tone(349.23, now + 0.18, 0.28, 'sine', 0.16); // F4
    }

    _tone(freq, startTime, duration, type = 'sine', volume = 0.2) {
      const ctx = this.ensureContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
      this.activeNodes.push(osc, gain);
    }

    // ==================== PREHRÁVANIE ZVUKU POLOŽKY ====================

    /**
     * Pokúsi sa prehrať reálny zvuk (lokálny v sounds/ -> online URL -> Web Audio syntéza).
     * Vracia Promise, ktorá sa vyrieši po dohraní zvuku.
     */
    async playSoundItem(item) {
      this.stopAll();
      this.ensureContext();

      // 1. Najprv skúsime vlastný súbor zo zoznamu (audioFile) alebo overené online URL
      const candidates = [];
      if (item.audioFile) {
        candidates.push(item.audioFile.startsWith('sounds/') ? item.audioFile : `sounds/${item.audioFile}`);
      }
      if (Array.isArray(item.audioUrls)) {
        candidates.push(...item.audioUrls);
      }

      for (const url of candidates) {
        const ok = await this._tryPlayUrl(url, 3600);
        if (ok) return;
      }

      // 2. Spoľahlivý Web Audio API syntetizátor (vždy funguje aj bez internetu)
      await this.playSynth(item.synthType);
    }

    _tryPlayUrl(url, maxDurationMs = 3600) {
      return new Promise((resolve) => {
        const audio = this.sharedAudio || new Audio();
        audio.preload = 'auto';
        audio.playsInline = true;
        let settled = false;
        let loadTimer = null;
        let playLimitTimer = null;

        const finish = (success) => {
          if (settled) return;
          settled = true;
          clearTimeout(loadTimer);
          clearTimeout(playLimitTimer);
          audio.onerror = null;
          audio.onended = null;
          if (!success) {
            try { audio.pause(); } catch (_) { }
          }
          if (this.currentAudio === audio) this.currentAudio = null;
          resolve(success);
        };

        // Ak sa súbor nezačne prehrávať do 2.2 s, prejdeme na ďalší zdroj / syntézu
        loadTimer = setTimeout(() => finish(false), 2200);

        audio.onerror = () => finish(false);
        audio.onended = () => finish(true);

          this.currentAudio = audio;
          audio.volume = 0.95;
          audio.src = url;

          // Na iPhone (iOS Safari) sa musí audio.play() volať priamo synchrónne, nie až v oncanplaythrough!
          const playPromise = audio.play();
          if (playPromise !== undefined) {
            playPromise
              .then(() => {
                clearTimeout(loadTimer);
                playLimitTimer = setTimeout(() => {
                  try {
                    audio.pause();
                    audio.currentTime = 0;
                  } catch (_) { }
                  finish(true);
                }, maxDurationMs);
              })
              .catch(() => finish(false));
        }
      });
    }

    // ==================== WEB AUDIO API SYNTETIZÁTOR ====================

    playSynth(type) {
      const ctx = this.ensureContext();
      const now = ctx.currentTime;
      let durationMs = 1800;

      switch (type) {
        // --- HUDOBNÉ NÁSTROJE ---
        case 'piano': {
          // Veselá detská melódia (Kohútik jarabý / C-dur arpeggio)
          const melody = [
            [261.63, 0.0, 0.28], [329.63, 0.22, 0.28], [392.0, 0.44, 0.28],
            [523.25, 0.66, 0.42], [392.0, 1.02, 0.24], [523.25, 1.24, 0.65]
          ];
          melody.forEach(([f, t, d]) => {
            this._pianoNote(f, now + t, d);
          });
          durationMs = 1950;
          break;
        }

        case 'drum': {
          // Rytmický pochod: bum - bum - bác - bum - bác!
          const hits = [
            ['kick', 0.0], ['kick', 0.35], ['snare', 0.7],
            ['kick', 1.05], ['kick', 1.25], ['snare', 1.5]
          ];
          hits.forEach(([kind, t]) => {
            if (kind === 'kick') this._drumKick(now + t);
            else this._drumSnare(now + t);
          });
          durationMs = 1950;
          break;
        }

        case 'guitar': {
          // Teplé rozložené akordy C-dur -> G-dur -> C-dur
          const strum1 = [196.0, 261.63, 329.63, 392.0, 523.25];
          const strum2 = [196.0, 246.94, 293.66, 392.0, 493.88];
          strum1.forEach((f, i) => this._pluck(f, now + i * 0.045, 0.9));
          strum2.forEach((f, i) => this._pluck(f, now + 0.75 + i * 0.045, 0.9));
          strum1.forEach((f, i) => this._pluck(f, now + 1.45 + i * 0.04, 1.0));
          durationMs = 2300;
          break;
        }

        case 'trumpet': {
          // Kráľovská fanfára Ta-ta-tá-táá!
          const notes = [
            [392.0, 0.0, 0.16], [523.25, 0.18, 0.16], [659.25, 0.36, 0.16],
            [783.99, 0.56, 0.45], [659.25, 1.04, 0.16], [783.99, 1.22, 0.75]
          ];
          notes.forEach(([f, t, d]) => this._brassNote(f, now + t, d));
          durationMs = 2050;
          break;
        }

        case 'flute': {
          // Jemná vzdušná melódia flauty
          const notes = [
            [523.25, 0.0, 0.3], [587.33, 0.3, 0.25], [659.25, 0.55, 0.35],
            [783.99, 0.9, 0.4], [659.25, 1.3, 0.25], [523.25, 1.55, 0.55]
          ];
          notes.forEach(([f, t, d]) => this._fluteNote(f, now + t, d));
          durationMs = 2150;
          break;
        }

        case 'xylophone': {
          // Jasná farebná stupnica hore a dole
          const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
          scale.forEach((f, i) => this._xyloNote(f, now + i * 0.13));
          [783.99, 659.25, 523.25].forEach((f, i) => this._xyloNote(f, now + 1.15 + i * 0.18));
          durationMs = 1900;
          break;
        }

        // --- ZVUKY OKOLO NÁS ---
        case 'siren': {
          // Európska hasičská siréna Hú-há, hú-há!
          for (let i = 0; i < 4; i++) {
            const t = now + i * 0.55;
            this._sirenStep(660, 495, t, 0.52);
          }
          durationMs = 2300;
          break;
        }

        case 'train': {
          // Ššš-ššš-ššš + parná píšťalka tú-tú!
          for (let i = 0; i < 6; i++) {
            this._noiseBurst(now + i * 0.22, 0.14, 1400, 0.18);
          }
          this._trainWhistle(now + 1.3, 0.45);
          this._trainWhistle(now + 1.85, 0.65);
          durationMs = 2550;
          break;
        }

        case 'car': {
          // Dvojité zatrúbenie klaksónu tút-tút!
          this._horn(now + 0.05, 0.3);
          this._horn(now + 0.5, 0.55);
          durationMs = 1200;
          break;
        }

        case 'airplane': {
          // Šum prelietajúceho lietadla
          this._airplaneFlyby(now, 2.3);
          durationMs = 2400;
          break;
        }

        case 'rain': {
          // Jemný dážď + vzdialený priateľský hrom
          this._rainAndThunder(now, 2.5);
          durationMs = 2600;
          break;
        }

        case 'clock': {
          // Tik-tak-tik-tak + cŕŕŕn!
          [0, 0.35, 0.7, 1.05].forEach((t, i) => {
            this._tone(i % 2 === 0 ? 1200 : 900, now + t, 0.04, 'triangle', 0.25);
          });
          for (let i = 0; i < 10; i++) {
            this._tone(1600 + (i % 2) * 350, now + 1.35 + i * 0.07, 0.06, 'sine', 0.22);
          }
          durationMs = 2150;
          break;
        }

        case 'doorbell': {
          // Klasické Ding-Dong!
          this._bellNote(659.25, now, 0.85);       // E5 (Ding)
          this._bellNote(523.25, now + 0.5, 1.25); // C5 (Dong)
          durationMs = 1800;
          break;
        }

        case 'phone': {
          // Klasické telefónne zvonenie Cŕŕn-cŕŕn
          for (let r = 0; r < 2; r++) {
            const base = now + r * 0.95;
            for (let i = 0; i < 8; i++) {
              this._tone(i % 2 === 0 ? 940 : 1220, base + i * 0.065, 0.06, 'sine', 0.2);
            }
          }
          durationMs = 1900;
          break;
        }

        // --- ZVIERATKÁ (Syntetická záloha pre offline režim) ---
        case 'dog': {
          [0.0, 0.38, 0.82].forEach((t) => this._bark(now + t));
          durationMs = 1350;
          break;
        }

        case 'cat': {
          this._meow(now);
          this._meow(now + 0.95);
          durationMs = 1850;
          break;
        }

        case 'cow': {
          this._moo(now, 1.65);
          durationMs = 1800;
          break;
        }

        case 'rooster': {
          this._roosterCrow(now);
          durationMs = 1850;
          break;
        }

        case 'sheep': {
          this._sheepBaa(now);
          this._sheepBaa(now + 0.95);
          durationMs = 1850;
          break;
        }

        case 'frog': {
          [0.0, 0.45, 0.95, 1.4].forEach((t) => this._frogCroak(now + t));
          durationMs = 1850;
          break;
        }

        case 'owl': {
          this._owlHoot(now, 0.32);
          this._owlHoot(now + 0.48, 0.18);
          this._owlHoot(now + 0.78, 0.65);
          durationMs = 1650;
          break;
        }

        case 'bee': {
          this._beeBuzz(now, 1.8);
          durationMs = 1900;
          break;
        }

        default:
          this.playSuccess();
          durationMs = 700;
      }

      return new Promise((resolve) => setTimeout(resolve, durationMs));
    }

    // ---- Pomocné syntetizátory ----

    _pianoNote(freq, start, dur) {
      const ctx = this.ctx;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq, start);
      osc2.frequency.setValueAtTime(freq * 2, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.28, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur + 0.2);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(start);
      osc2.start(start);
      osc1.stop(start + dur + 0.25);
      osc2.stop(start + dur + 0.25);
      this.activeNodes.push(osc1, osc2, gain);
    }

    _drumKick(start) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, start);
      osc.frequency.exponentialRampToValueAtTime(42, start + 0.22);
      gain.gain.setValueAtTime(0.55, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.28);
      this.activeNodes.push(osc, gain);
    }

    _drumSnare(start) {
      this._noiseBurst(start, 0.16, 1800, 0.35);
      this._tone(190, start, 0.09, 'triangle', 0.28);
    }

    _pluck(freq, start, dur) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, start);
      filter.frequency.exponentialRampToValueAtTime(450, start + dur);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.18, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.05);
      this.activeNodes.push(osc, filter, gain);
    }

    _brassNote(freq, start, dur) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, start);
      filter.frequency.linearRampToValueAtTime(2400, start + 0.08);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.04);
      gain.gain.setValueAtTime(0.2, start + dur - 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.04);
      this.activeNodes.push(osc, filter, gain);
    }

    _fluteNote(freq, start, dur) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const vibrato = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      vibrato.frequency.setValueAtTime(5.5, start);
      vibGain.gain.setValueAtTime(6, start);
      vibrato.connect(vibGain);
      vibGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.25, start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      vibrato.start(start);
      osc.stop(start + dur + 0.04);
      vibrato.stop(start + dur + 0.04);
      this.activeNodes.push(osc, vibrato, vibGain, gain);
    }

    _xyloNote(freq, start) {
      this._tone(freq, start, 0.35, 'sine', 0.28);
      this._tone(freq * 3, start, 0.08, 'sine', 0.08);
    }

    _sirenStep(f1, f2, start, dur) {
      this._tone(f1, start, dur * 0.5, 'sawtooth', 0.14);
      this._tone(f2, start + dur * 0.5, dur * 0.5, 'sawtooth', 0.14);
    }

    _trainWhistle(start, dur) {
      const ctx = this.ctx;
      [587.33, 739.99, 880.0].forEach((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.03);
        this.activeNodes.push(osc, gain);
      });
    }

    _horn(start, dur) {
      [349.23, 440.0].forEach((f) => {
        this._brassNote(f, start, dur);
      });
    }

    _airplaneFlyby(start, dur) {
      const ctx = this.ctx;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(260, start);
      filter.frequency.linearRampToValueAtTime(620, start + dur * 0.45);
      filter.frequency.linearRampToValueAtTime(200, start + dur);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, start);
      gain.gain.linearRampToValueAtTime(0.32, start + dur * 0.45);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
      this.activeNodes.push(src, filter, gain);
    }

    _rainAndThunder(start, dur) {
      const ctx = this.ctx;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3200, start);
      const rainGain = ctx.createGain();
      rainGain.gain.setValueAtTime(0.14, start);
      rainGain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      rainSrc.connect(hp);
      hp.connect(rainGain);
      rainGain.connect(ctx.destination);
      rainSrc.start(start);

      // Hrom v strede
      const thSrc = ctx.createBufferSource();
      thSrc.buffer = buf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(140, start + 0.7);
      const thGain = ctx.createGain();
      thGain.gain.setValueAtTime(0.001, start + 0.7);
      thGain.gain.linearRampToValueAtTime(0.55, start + 0.9);
      thGain.gain.exponentialRampToValueAtTime(0.001, start + 2.3);
      thSrc.connect(lp);
      lp.connect(thGain);
      thGain.connect(ctx.destination);
      thSrc.start(start + 0.7);
      this.activeNodes.push(rainSrc, hp, rainGain, thSrc, lp, thGain);
    }

    _bellNote(freq, start, dur) {
      this._tone(freq, start, dur, 'sine', 0.28);
      this._tone(freq * 2, start, dur * 0.5, 'sine', 0.1);
    }

    _noiseBurst(start, dur, filterFreq, volume) {
      const ctx = this.ctx;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, start);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
      this.activeNodes.push(src, filter, gain);
    }

    _bark(start) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, start);
      osc.frequency.exponentialRampToValueAtTime(420, start + 0.05);
      osc.frequency.exponentialRampToValueAtTime(140, start + 0.22);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.32, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.27);
      this.activeNodes.push(osc, gain);
    }

    _meow(start) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(460, start);
      osc.frequency.linearRampToValueAtTime(760, start + 0.22);
      osc.frequency.linearRampToValueAtTime(380, start + 0.72);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.32, start + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.75);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.78);
      this.activeNodes.push(osc, filter, gain);
    }

    _moo(start, dur) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(125, start);
      osc.frequency.linearRampToValueAtTime(155, start + dur * 0.35);
      osc.frequency.linearRampToValueAtTime(110, start + dur);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.32, start + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.05);
      this.activeNodes.push(osc, filter, gain);
    }

    _roosterCrow(start) {
      const notes = [
        [580, 0.0, 0.16], [740, 0.18, 0.18], [880, 0.38, 0.22], [1050, 0.62, 0.75]
      ];
      notes.forEach(([f, t, d], idx) => {
        const ctx = this.ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, start + t);
        if (idx === 3) {
          osc.frequency.linearRampToValueAtTime(620, start + t + d);
        }
        const lp = ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(1500, start + t);
        gain.gain.setValueAtTime(0.001, start + t);
        gain.gain.linearRampToValueAtTime(0.25, start + t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + t + d);
        osc.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start + t);
        osc.stop(start + t + d + 0.04);
        this.activeNodes.push(osc, lp, gain);
      });
    }

    _sheepBaa(start) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, start);
      lfo.frequency.setValueAtTime(14, start);
      lfoGain.gain.setValueAtTime(28, start);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.28, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.75);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      lfo.start(start);
      osc.stop(start + 0.78);
      lfo.stop(start + 0.78);
      this.activeNodes.push(osc, lfo, lfoGain, filter, gain);
    }

    _frogCroak(start) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, start);
      osc.frequency.exponentialRampToValueAtTime(290, start + 0.14);
      osc.frequency.exponentialRampToValueAtTime(120, start + 0.28);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(500, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.35, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.32);
      this.activeNodes.push(osc, filter, gain);
    }

    _owlHoot(start, dur) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(410, start);
      osc.frequency.linearRampToValueAtTime(360, start + dur);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.32, start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.04);
      this.activeNodes.push(osc, gain);
    }

    _beeBuzz(start, dur) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(195, start);
      lfo.frequency.setValueAtTime(5, start);
      lfoGain.gain.setValueAtTime(20, start);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.2, start + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      lfo.start(start);
      osc.stop(start + dur + 0.04);
      lfo.stop(start + dur + 0.04);
      this.activeNodes.push(osc, lfo, lfoGain, filter, gain);
    }
  }

  window.Pocuvajko.AudioEngine = AudioEngine;
})();
