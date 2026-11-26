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
        const keywords = [item.name, ...(item.synonyms || [])].map(normalizeText);
        let itemScore = 0;

        for (const kw of keywords) {
          if (!kw) continue;

          // 1. Presná zhoda celej vety alebo samostatného slova
          if (clean === kw || words.includes(kw)) {
            itemScore = Math.max(itemScore, 100);
          }
          // 2. Kľúčové slovo je obsiahnuté v texte (napr. "chcem pocut psika")
          else if (kw.length >= 3 && clean.includes(kw)) {
            itemScore = Math.max(itemScore, 85);
          }
          // 3. Približná zhoda pre jednotlivé slová (tolerancia na detskú výslovnosť a zdrobneniny ako "budíček")
          else {
            for (const w of words) {
              if (w.length < 3 || kw.length < 3) continue;
              const dist = levenshtein(w, kw);
              const maxAllowed = Math.max(w.length, kw.length) >= 5 ? 2 : 1;
              if (dist <= maxAllowed) {
                const fuzzyScore = 78 - dist * 10;
                itemScore = Math.max(itemScore, fuzzyScore);
              } else if (w.length >= 4 && kw.length >= 4 && w.slice(0, 4) === kw.slice(0, 4)) {
                // Rovnaký koreň slova (napr. budi-k / budi-cek, sanit-ka / sanit-kou)
                itemScore = Math.max(itemScore, 68);
              }
            }
          }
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

                for (const theme of themes) {
                  for (const kw of theme.voiceKeywords) {
                    if (clean.includes(kw)) {
                      return { type: 'theme', themeId: theme.id };
                    }
                  }
                }
              }
              return null;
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
                const ua = navigator.userAgent || '';
                this.isAndroid = /Android/i.test(ua);
                this.isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
                this.isMobile = this.isAndroid || this.isIOS;
                this.unlocked = false;
                this._lastCancelTime = 0;
                this.rate = 0.92;  // Pokojné, zrozumiteľné tempo pre deti v MŠ
                this.pitch = 1.0;  // Neutrálna výška hlasu (1.0 je najspoľahlivejšie na mobiloch)

                const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
                this.sttSupported = Boolean(SpeechRec);
                this.SpeechRec = SpeechRec;
                this.recognition = null;
                this.isListening = false;

                this._loadVoices();
                if (this.synth && typeof this.synth.onvoiceschanged !== 'undefined') {
                  this.synth.onvoiceschanged = () => this._loadVoices();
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
                return pickBest(skVoices) || pickBest(csVoices) || null;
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
                  this.selectedVoiceURI = voiceURI;
                  this.selectedVoiceByLang[this.language] = voiceURI;
                  this.userPickedVoice = true;
                }

                setRate(rate) {
                  this.rate = Number(rate) || 0.92;
                }

                stopSpeaking() {
                  if (this.synth && this.synth.speaking) {
                    try {
                      this.synth.cancel();
                      this._lastCancelTime = Date.now();
                    } catch (_) { }
                  }
                }

                /**
                 * Nahlas povie text a vráti Promise po dohovorení.
                 * Obsahuje opravy pre iPhone (iOS Safari), Android Chrome aj desktopový Edge.
                 */
                speak(text) {
                  return new Promise((resolve) => {
                    if (!this.synth || !text) {
                      resolve();
                      return;
                    }

                    if (!this.voices.length) {
                      this._loadVoices();
                    }

                    if (this.synth.speaking) {
                      try {
                        this.synth.cancel();
                        this._lastCancelTime = Date.now();
                      } catch (_) { }
                    }

                    const startSpeaking = () => {
                      const defaultLang = this.language === 'en' ? 'en-US' : 'sk-SK';
                      const utter = new SpeechSynthesisUtterance(text);
                      utter.lang = defaultLang;
                      utter.rate = this.rate;
                      utter.pitch = 1.0;
                      utter.volume = 1.0;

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
                      const done = () => {
                        if (finished) return;
                        finished = true;
                        clearTimeout(fallbackTimer);
                        if (this.currentUtterance === utter) {
                          this.currentUtterance = null;
                        }
                        resolve();
                      };

                      utter.onend = done;
                      utter.onerror = done;

                      // Bezpečnostný timeout pre prípad, že prehliadač nepošle onend
                      const estMs = Math.max(2500, text.length * 110 + 1800);
                      fallbackTimer = setTimeout(done, estMs);

                      try {
                        if (this.synth.paused) this.synth.resume();
                        this.synth.speak(utter);
                      } catch (_) {
                        done();
                      }
                    };

                    // Ak pred menej ako 80 ms prebehol cancel(), na iOS/Edge musíme chvíľku počkať,
                    // inak WebKit zruší aj novú vetu. Ak cancel() neprebehol, voláme speak() okamžite synchrónne!
                    const sinceCancel = Date.now() - this._lastCancelTime;
                    if (sinceCancel < 80) {
                      setTimeout(startSpeaking, 80 - sinceCancel);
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
            }) ();
