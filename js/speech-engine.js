/**
 * Počúvajko — Rečový modul (TTS + STT v slovenčine + inteligentné párovanie detskej reči)
 */

(() => {
  window.Pocuvajko = window.Pocuvajko || {};

  /** Odstráni diakritiku a interpunkciu pre spoľahlivé porovnávanie */
  function normalizeText(str = '') {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Levenshteinova vzdialenosť — toleruje drobné chyby v detskej výslovnosti alebo prepise */
  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[m][n];
  }

  /**
   * Skúsi napárovať rozpoznané alternatívy reči na niektorú položku zo zoznamu zvukov.
   */
  function matchSoundFromTranscripts(alternatives, soundsList, preferredTheme = null) {
    let bestMatch = null;
    let bestScore = 0;

    for (const rawText of alternatives) {
      const clean = normalizeText(rawText);
      if (!clean) continue;
      const words = clean.split(' ');

      for (const item of soundsList) {
        const normName = normalizeText(item.name);
        const keywords = [item.name, ...(item.synonyms || [])].map(normalizeText);
        let itemScore = 0;
        let hitCount = 0;

        // 0. Presná zhoda s celým názvom zvuku má najvyššiu prioritu (porazí akékoľvek vedľajšie synonymum)
        if (normName && (clean === normName || (normName.includes(' ') && clean.includes(normName)))) {
          itemScore = Math.max(itemScore, 130);
          hitCount += 2;
        } else if (normName && words.includes(normName)) {
          itemScore = Math.max(itemScore, 115);
          hitCount += 1;
        }

        for (const kw of keywords) {
          if (!kw) continue;
          let kwScore = 0;

          // 1. Presná zhoda celej vety alebo samostatného slova (alebo viacslovnej frázy)
          if (clean === kw || words.includes(kw) || (kw.includes(' ') && clean.includes(kw))) {
            kwScore = 100;
          }
          // 2. Skloňovanie/zdrobnenina na začiatku slova (napr. "chcem pocut psika" pre kw="psik"), nie uprostred cudzieho slova
          else if (!kw.includes(' ') && kw.length >= 4 && words.some((w) => w.startsWith(kw))) {
            kwScore = 85;
          }
          // 3. Približná zhoda pre preklepy STT (napr. "kolopanie" -> "klopanie"), ale prísne strážená proti zámene "zebra" -> "zaba"
          else if (!kw.includes(' ')) {
            for (const w of words) {
              const minLen = Math.min(w.length, kw.length);
              if (minLen < 4 || w[0] !== kw[0]) continue;
              const dist = levenshtein(w, kw);
              const maxAllowed = minLen >= 6 ? 2 : 1;
              if (dist <= maxAllowed) {
                kwScore = Math.max(kwScore, 78 - dist * 10);
              } else if (minLen >= 5 && w.slice(0, 4) === kw.slice(0, 4)) {
                kwScore = Math.max(kwScore, 68);
              }
            }
          }

          if (kwScore > 0) {
            hitCount += 1;
            itemScore = Math.max(itemScore, kwScore);
          }
        }

        // Bonus za viacero zhodných slov (napr. "kolopanie" + "dvere" porazí len jedno slovo)
        if (itemScore > 0 && hitCount > 1) {
          itemScore += Math.min(25, (hitCount - 1) * 10);
        }

        // Mierne zvýhodnenie položky z práve vybranej témy pri rovnosti bodov
        if (itemScore > 0 && preferredTheme && item.theme === preferredTheme) {
          itemScore += 5;
        }

        if (itemScore > bestScore) {
          bestScore = itemScore;
          bestMatch = item;
        }
      }
    }

    return bestScore >= 60 ? bestMatch : null;
  }

  /**
   * Skúsi rozpoznať hlasový povel (napr. zopakuj, nápoveda, prepni tému).
   */
  function matchVoiceCommand(alternatives, themes) {
    for (const raw of alternatives) {
      const clean = normalizeText(raw);
      if (!clean) continue;
      const words = clean.split(' ').filter(Boolean);

      if (/\b(dalsie temy|dalsia strana|viac tem|ine temy|more topics|next topics|next page)\b/.test(clean)) {
        return { type: 'nextPage' };
      }
      if (/\b(predchadzajuce temy|predosle temy|predosla strana|spatne temy|previous topics|prev page)\b/.test(clean)) {
        return { type: 'prevPage' };
      }
      if (/\b(zopakuj|este raz|znova|opakuj|znovu|repeat|again|play again)\b/.test(clean)) {
        return { type: 'repeat' };
      }
      if (/\b(napoveda|pomoc|neviem|porad|hint|help)\b/.test(clean)) {
        return { type: 'hint' };
      }
      if (/\b(dalsi|dalsia|dalsie|iny|ina|ine|nova|next|another)\b/.test(clean)) {
        return { type: 'next' };
      }

      if (words.length <= 5) {
        for (const theme of themes) {
          for (const kw of theme.voiceKeywords) {
            const normKw = normalizeText(kw);
            if (!normKw) continue;
            const hit = normKw.includes(' ')
              ? clean.includes(normKw)
              : words.some((w) => (normKw.length >= 5 ? w.startsWith(normKw) : w === normKw));
            if (hit) {
              return { type: 'theme', themeId: theme.id };
            }
          }
        }
      }

      if (words.length <= 4) {
        if (/\b(ano|hej|jasne|chcem|prosim|dobre|yes|yeah|sure|ok|okay)\b/.test(clean)) {
          return { type: 'yes' };
        }
        if (/\b(nie|nechcem|staci|koniec|domov|spat|no|nope|stop|home|back)\b/.test(clean)) {
          return { type: 'no' };
        }
      }
    }
    return null;
  }

  /**
   * Rovnaký deterministický FNV-1a 32-bit hash ako v server.mjs pre ukladanie Cartesia MP3 hlasov
   */
  function hashSpeechText(text = '', lang = 'sk') {
    const input = `${lang}:${String(text).trim().replace(/\s+/g, ' ')}`;
    let h = 0x811c9dc5;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return `${lang}-${(h >>> 0).toString(16).padStart(8, '0')}`;
  }

  class SpeechEngine {
    constructor() {
      this.synth = window.speechSynthesis || null;
      this.voices = [];
      this.language = 'sk'; // 'sk' | 'en'
      this.selectedVoiceByLang = { sk: null, en: null };
      this.selectedVoiceURI = null;
      this.userPickedVoice = false;
      this.currentUtterance = null;
      this.voiceAudio = typeof Audio !== 'undefined' ? new Audio() : null;
      this.isAudioPlaying = false;
      this.voiceManifest = {};
      this.voiceUrlOverrides = {};
      this.voiceManifestLoaded = false;
      this.hasLocalTtsApi = false;
      this.hasLocalAiApi = false;
      const ua = navigator.userAgent || '';
      this.isAndroid = /Android/i.test(ua);
      this.isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      this.isMobile = this.isAndroid || this.isIOS;
      this.unlocked = false;
      this._lastCancelTime = 0;
      this._speakSeq = 0;
      this.rate = 0.92;  // Pokojné, zrozumiteľné tempo pre deti v MŠ
      this.pitch = 1.0;  // Neutrálna výška hlasu (1.0 je najspoľahlivejšie na mobiloch)

      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.sttSupported = Boolean(SpeechRec);
      this.SpeechRec = SpeechRec;
      this.recognition = null;
      this.isListening = false;

      this._initCartesiaCache();
      this._loadVoices();
      if (this.synth && typeof this.synth.onvoiceschanged !== 'undefined') {
        this.synth.onvoiceschanged = () => this._loadVoices();
      }
    }

    async _initCartesiaCache() {
      if (typeof fetch === 'undefined' || window.location.protocol === 'file:') return;
      try {
        const res = await fetch(`voices/manifest.json?v=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.files) {
            this.voiceManifest = data.files;
            this.voiceManifestLoaded = true;
          }
        }
      } catch (_) { }

      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        try {
          const ping = await fetch('/api/ping');
          if (ping.ok) {
            const info = await ping.json();
            this.hasLocalTtsApi = Boolean(info && info.localServer);
            this.hasLocalAiApi = Boolean(info && info.aiConfigured);
          }
        } catch (_) { }
      }
    }

    _normLang(lang = '') {
      return String(lang).replace('_', '-').toLowerCase();
    }

    _pickBestVoiceForLang(lang) {
      if (!this.voices.length) return null;
      const pickBest = (list) =>
        list.find((v) => /natural|neural|enhanced|premium|siri/i.test(v.name)) || list[0];

      if (lang === 'en') {
        const enGb = this.voices.filter((v) => this._normLang(v.lang).startsWith('en-gb'));
        const enUs = this.voices.filter((v) => this._normLang(v.lang).startsWith('en-us'));
        const enAny = this.voices.filter((v) => this._normLang(v.lang).startsWith('en'));
        return pickBest(enGb) || pickBest(enUs) || pickBest(enAny) || null;
      }

      const skVoices = this.voices.filter((v) => this._normLang(v.lang).startsWith('sk'));
      const csVoices = this.voices.filter((v) => this._normLang(v.lang).startsWith('cs'));
      const lukas = skVoices.find((v) => /luk[aá][sš]/i.test(v.name));
      return lukas || pickBest(skVoices) || pickBest(csVoices) || null;
    }

    _loadVoices() {
      if (!this.synth) return;
      const all = this.synth.getVoices();
      if (!all.length) return;
      this.voices = all;

      if (!this.selectedVoiceByLang.sk) {
        const bestSk = this._pickBestVoiceForLang('sk');
        if (bestSk) this.selectedVoiceByLang.sk = bestSk.voiceURI;
      }
      if (!this.selectedVoiceByLang.en) {
        const bestEn = this._pickBestVoiceForLang('en');
        if (bestEn) this.selectedVoiceByLang.en = bestEn.voiceURI;
      }

      this.selectedVoiceURI = this.selectedVoiceByLang[this.language] || this.selectedVoiceURI;

      if (typeof this.onVoicesUpdated === 'function') {
        this.onVoicesUpdated(this.voices, this.selectedVoiceURI);
      }
    }

    setLanguage(lang) {
      this.language = lang === 'en' ? 'en' : 'sk';
      this.selectedVoiceURI = this.selectedVoiceByLang[this.language] || null;
      this.userPickedVoice = false;
    }

    /**
     * Vráti len všetky slovenské hlasy a maximálne 5 najlepších anglických hlasov.
     */
    getFilteredVoices() {
      const sk = this.voices.filter((v) => this._normLang(v.lang).startsWith('sk'));
      const enAll = this.voices.filter((v) => this._normLang(v.lang).startsWith('en'));

      // Zoradíme anglické hlasy podľa kvality (Natural/Neural/Enhanced/GB/US) a vezmeme max 5
      const scoreEn = (v) => {
        let s = 0;
        const l = this._normLang(v.lang);
        if (/natural|neural|enhanced|premium|siri/i.test(v.name)) s += 10;
        if (l.startsWith('en-gb') || l.startsWith('en-us')) s += 4;
        if (/microsoft|google|samantha|daniel|libby|sonia|ryan|jenny|aria/i.test(v.name)) s += 2;
        return s;
      };
      const enTop5 = [...enAll].sort((a, b) => scoreEn(b) - scoreEn(a)).slice(0, 5);
      return [...sk, ...enTop5];
    }

    /**
     * Odomkne SpeechSynthesis na mobiloch (iOS Safari / Android Chrome) pri prvom ťuknutí.
     */
    unlock() {
      if (!this.synth || this.unlocked) return;
      try {
        if (this.synth.paused) this.synth.resume();
        this.unlocked = true;
      } catch (_) { }
    }

    setVoice(voiceURI) {
      if (!voiceURI || voiceURI === '__cartesia_kamil__') {
        this.userPickedVoice = false;
        this.selectedVoiceURI = this.selectedVoiceByLang[this.language] || null;
        return;
      }
      this.selectedVoiceURI = voiceURI;
      this.selectedVoiceByLang[this.language] = voiceURI;
      this.userPickedVoice = true;
    }

    setRate(rate) {
      this.rate = Number(rate) || 0.92;
    }

    isSpeaking() {
      return Boolean(this.isAudioPlaying || (this.synth && (this.synth.speaking || this.synth.pending)));
    }

    stopSpeaking() {
      this._speakSeq += 1;
      if (this.voiceAudio && this.isAudioPlaying) {
        try {
          this.voiceAudio.pause();
          this.voiceAudio.currentTime = 0;
        } catch (_) { }
        this.isAudioPlaying = false;
      }
      if (this.currentUtterance) {
        this.currentUtterance._canceled = true;
      }
      if (this.synth && (this.synth.speaking || this.synth.pending)) {
        try {
          this.synth.cancel();
          this._lastCancelTime = Date.now();
        } catch (_) { }
      }
    }

    /**
     * Prehrá Cartesia MP3 súbor z voices/<key>.mp3 a vráti Promise<boolean>.
     */
    _playVoiceMp3(url, mySeq) {
      return new Promise((resolve) => {
        if (!this.voiceAudio || mySeq !== this._speakSeq) {
          resolve(false);
          return;
        }
        const player = this.voiceAudio;
        player.preload = 'auto';
        player.playsInline = true;
        player.playbackRate = 1.0;
        player.volume = 1.0;

        let settled = false;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          this.isAudioPlaying = false;
          player.onended = null;
          player.onerror = null;
          if (ok && mySeq === this._speakSeq) {
            setTimeout(() => resolve(mySeq === this._speakSeq), 250);
          } else {
            resolve(false);
          }
        };

        player.onended = () => finish(true);
        player.onerror = () => finish(false);

        this.isAudioPlaying = true;
        player.src = url;
        const p = player.play();
        if (p !== undefined) {
          p.catch(() => finish(false));
        }
      });
    }

    registerVoiceCache(key, text, customAudioUrl = null) {
      if (key && text && this.voiceManifest) {
        this.voiceManifest[key] = String(text).trim();
      }
      if (key && customAudioUrl && this.voiceUrlOverrides) {
        this.voiceUrlOverrides[key] = customAudioUrl;
      }
    }

    /**
     * Nahlas povie text a vráti Promise<boolean> (true = dohovoril prirodzene do konca, false = bol prerušený).
     * 1. Ak existuje predgenerovaný Cartesia MP3 hlas vo voices/ (alebo beží lokálny server s .env), prehrá čistý Cartesia hlas!
     * 2. Inak plynulo použije vstavaný hlas prehliadača (Lukáš / Laura).
     */
    async speak(text) {
      if (!text) return false;
      const cleanText = String(text).trim();
      const mySeq = ++this._speakSeq;

      // Zastav prípadné predošlé prehrávanie bez zvýšenia mySeq
      if (this.voiceAudio && this.isAudioPlaying) {
        try {
          this.voiceAudio.pause();
          this.voiceAudio.currentTime = 0;
        } catch (_) { }
        this.isAudioPlaying = false;
      }
      if (this.currentUtterance) {
        this.currentUtterance._canceled = true;
      }
      if (this.synth && (this.synth.speaking || this.synth.pending)) {
        try {
          this.synth.cancel();
          this._lastCancelTime = Date.now();
        } catch (_) { }
      }

      const key = hashSpeechText(cleanText, this.language);

      // A) Skúsime prehrať predgenerovaný Cartesia MP3 hlas z priečinka voices/ (alebo z Cloudflare Workera)
      // (Na file:// protokole fetch manifestu nefunguje kvôli CORS, ale <audio src="voices/..."> funguje priamo!)
      const overrideUrl = this.voiceUrlOverrides && this.voiceUrlOverrides[key];
      const canTryDirectMp3 =
        window.location.protocol === 'file:' ||
        !this.voiceManifestLoaded ||
        Boolean(this.voiceManifest && this.voiceManifest[key]);

      if (!this.userPickedVoice && (overrideUrl || canTryDirectMp3)) {
        const played = await this._playVoiceMp3(overrideUrl || `voices/${key}.mp3`, mySeq);
        if (played || mySeq !== this._speakSeq) return played;
      }

      // B) Bežíme na localhost:3456 — spýtame sa server.mjs (ktorý prečíta .env a vygeneruje/uloží MP3 cez Cartesia API)
      if (!this.userPickedVoice && this.hasLocalTtsApi) {
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: cleanText, lang: this.language })
          });
          if (mySeq !== this._speakSeq) return false;
          if (res.ok) {
            const data = await res.json();
            if (data && data.ok && data.file) {
              this.voiceManifest[key] = cleanText;
              const played = await this._playVoiceMp3(data.file, mySeq);
              if (played || mySeq !== this._speakSeq) return played;
            }
          }
        } catch (_) { }
      }

      // C) Záloha: Web Speech API prehliadača (Lukáš / Laura)
      return new Promise((resolve) => {
        if (!this.synth || mySeq !== this._speakSeq) {
          resolve(false);
          return;
        }

        if (!this.voices.length) {
          this._loadVoices();
        }

        const startSpeaking = () => {
          if (mySeq !== this._speakSeq) {
            resolve(false);
            return;
          }

          const defaultLang = this.language === 'en' ? 'en-US' : 'sk-SK';
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = defaultLang;
          utter.rate = this.rate;
          utter.pitch = 1.0;
          utter.volume = 1.0;
          utter._canceled = false;

          // Na mobiloch (iPhone aj Android) nechávame primárne čistý utter.lang,
          // pretože priradenie objektu utter.voice na mobilnom WebKite/Chromiu často spôsobí ticho.
          const voice = this.voices.find((v) => v.voiceURI === this.selectedVoiceURI);
          if (voice && (!this.isMobile || this.userPickedVoice)) {
            utter.voice = voice;
            utter.lang = voice.lang.replace('_', '-');
          } else if (this.language === 'sk' && this.voices.length) {
            const hasSk = this.voices.some((v) => this._normLang(v.lang).startsWith('sk'));
            const hasCs = this.voices.some((v) => this._normLang(v.lang).startsWith('cs'));
            if (!hasSk && hasCs) {
              utter.lang = 'cs-CZ';
            }
          }

          // Uložíme referenciu, aby prehliadač nezmazal utterance počas čítania
          this.currentUtterance = utter;

          let finished = false;
          let fallbackTimer = null;
          const done = (completedNaturally) => {
            if (finished) return;
            finished = true;
            clearTimeout(fallbackTimer);
            if (this.currentUtterance === utter) {
              this.currentUtterance = null;
            }
            const ok = Boolean(completedNaturally && !utter._canceled && mySeq === this._speakSeq);
            if (ok) {
              // Krátke 280 ms ticho po dohovorení, aby doznel zvuk z reproduktorov pred zapnutím mikrofónu
              setTimeout(() => resolve(mySeq === this._speakSeq && !utter._canceled), 280);
            } else {
              resolve(false);
            }
          };

          utter.onend = () => done(true);
          utter.onerror = () => done(false);

          // Watchdog timer: nikdy nepreruší rozprávanie, kým this.synth.speaking je true!
          const estMs = Math.max(3500, text.length * 130 + 2500);
          const checkStillSpeaking = () => {
            if (finished) return;
            if (this.synth && this.synth.speaking) {
              fallbackTimer = setTimeout(checkStillSpeaking, 600);
            } else {
              done(true);
            }
          };
          fallbackTimer = setTimeout(checkStillSpeaking, estMs);

          try {
            if (this.synth.paused) this.synth.resume();
            this.synth.speak(utter);
          } catch (_) {
            done(false);
          }
        };

        // Ak pred menej ako 90 ms prebehol cancel(), počkáme, inak voláme speak() okamžite synchrónne!
        const sinceCancel = Date.now() - this._lastCancelTime;
        if (sinceCancel < 90) {
          setTimeout(startSpeaking, 90 - sinceCancel);
        } else {
          startSpeaking();
        }
      });
    }

    /**
     * Zapne počúvanie mikrofónu (sk-SK) a vracia rozpoznané alternatívy.
     */
    startListening({ onInterim, onResult, onError, onEnd }) {
      if (!this.sttSupported) {
        if (onError) onError('not-supported');
        return;
      }

      this.stopListening();
      this.stopSpeaking();

      const rec = new this.SpeechRec();
      rec.lang = this.language === 'en' ? 'en-US' : 'sk-SK';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 5;

      this.recognition = rec;
      this.isListening = true;
      let gotFinal = false;
      let aborted = false;
      let lastAlternatives = [];
      let silenceTimer = null;

      const clearSilenceTimer = () => {
        if (silenceTimer) {
          clearTimeout(silenceTimer);
          silenceTimer = null;
        }
      };

      const finalize = (alts) => {
        if (gotFinal || !alts.length) return;
        gotFinal = true;
        clearSilenceTimer();
        this.isListening = false;
        if (onResult) onResult(alts);
      };

      rec.onresult = (event) => {
        const lastResult = event.results[event.results.length - 1];
        const alternatives = [];
        for (let i = 0; i < lastResult.length; i++) {
          const t = lastResult[i].transcript.trim();
          if (t) alternatives.push(t);
        }

        if (alternatives.length) {
          lastAlternatives = alternatives;
        }

        if (lastResult.isFinal) {
          finalize(alternatives.length ? alternatives : lastAlternatives);
        } else if (alternatives[0]) {
          if (onInterim) onInterim(alternatives[0]);
          // Na iPhone/mobile iOS Safari často nepošle isFinal samo od seba,
          // preto po 1.3 s ticha od posledného slova rozpoznávanie automaticky ukončíme a vyhodnotíme.
          clearSilenceTimer();
          silenceTimer = setTimeout(() => {
            if (this.recognition === rec && !gotFinal) {
              try {
                rec.stop();
              } catch (_) {
                finalize(lastAlternatives);
              }
            }
          }, this.isMobile ? 1300 : 1800);
        }
      };

      rec.onerror = (event) => {
        clearSilenceTimer();
        this.isListening = false;
        if (event.error === 'aborted') {
          aborted = true;
          return;
        }
        if (onError) onError(event.error || 'unknown');
      };

      rec.onend = () => {
        clearSilenceTimer();
        this.isListening = false;
        if (this.recognition === rec) {
          this.recognition = null;
        }
        // Ak iOS ukončil počúvanie bez isFinal, ale máme prepísaný text, vyhodnotíme ho!
        if (!gotFinal && !aborted && lastAlternatives.length) {
          finalize(lastAlternatives);
        }
        if (onEnd) onEnd(gotFinal);
      };

      this._activeFinish = () => {
        clearSilenceTimer();
        if (this.recognition === rec) {
          try {
            rec.stop();
          } catch (_) {
            if (lastAlternatives.length) finalize(lastAlternatives);
          }
        }
      };

      this._activeAbort = () => {
        aborted = true;
        clearSilenceTimer();
      };

      try {
        rec.start();
      } catch (err) {
        clearSilenceTimer();
        this.isListening = false;
        if (onError) onError('start-failed');
      }
    }

    /** Ukončí počúvanie a spracuje to, čo už bolo povedané */
    finishListening() {
      if (typeof this._activeFinish === 'function') {
        this._activeFinish();
      } else {
        this.stopListening();
      }
    }

    stopListening() {
      if (typeof this._activeAbort === 'function') {
        this._activeAbort();
        this._activeAbort = null;
      }
      this._activeFinish = null;
      if (this.recognition) {
        try {
          this.recognition.abort();
        } catch (_) { }
        this.recognition = null;
      }
      this.isListening = false;
    }
  }

  window.Pocuvajko.normalizeText = normalizeText;
  window.Pocuvajko.matchSoundFromTranscripts = matchSoundFromTranscripts;
  window.Pocuvajko.matchVoiceCommand = matchVoiceCommand;
  window.Pocuvajko.SpeechEngine = SpeechEngine;
})();
