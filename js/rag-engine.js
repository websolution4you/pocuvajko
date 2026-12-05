/**
 * Počúvajko — Modulárny Knowledge Base & RAG Engine
 * Spája lokálnu kurátorskú znalostnú databázu (s váženým BM25-like + fuzzy vyhodnotením)
 * s voliteľným vzdialeným RAG API endpointom pre budúce cloudové AI rozšírenie.
 */
(() => {
  window.Pocuvajko = window.Pocuvajko || {};

  // Sem vlož adresu svojho Cloudflare Workera pre produkciu (napr. 'https://pocuvajko-api.tvoje-meno.workers.dev/api/ask')
  const PRODUCTION_AI_ENDPOINT = 'https://pocuvajko-api.topwebsolution4you.workers.dev/api/ask';

  const STOPWORDS = {
    sk: new Set([
      'a', 'aj', 'ako', 'ale', 'ci', 'co', 'do', 'ho', 'ich', 'im', 'ja', 'je', 'ju',
      'k', 'kam', 'kde', 'kedy', 'ked', 'kto', 'ktory', 'ku', 'ma', 'mi', 'mame',
      'my', 'na', 'nad', 'nam', 'nas', 'ne', 'nie', 'o', 'od', 'po', 'pod', 'pre',
      'preco', 'pri', 's', 'sa', 'si', 'so', 'som', 'su', 'ta', 'tak', 'tam', 'ten',
      'ti', 'to', 'tu', 'ty', 'u', 'uz', 'v', 'vo', 'vy', 'z', 'za', 'ze', 'zo'
    ]),
    en: new Set([
      'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'do', 'does', 'for',
      'from', 'how', 'i', 'in', 'is', 'it', 'of', 'on', 'or', 'the', 'to', 'we',
      'what', 'when', 'where', 'who', 'why', 'with', 'you'
    ])
  };

  const QUESTION_SCAFFOLD = {
    sk: new Set([
      'preco', 'ako', 'odkial', 'naco', 'zaco', 'cim', 'kam', 'kedy', 'kolko',
      'kto', 'co', 'kde', 'aky', 'aka', 'ake', 'ktory', 'ktora', 'ktore',
      'ma', 'maju', 'mat', 'funguje', 'vznika', 'existuje', 'existuju',
      'dokaze', 'dokazu', 'moze', 'mozu', 'vie', 'vedia', 'musime', 'musia',
      'musi', 'treba', 'taky', 'taka', 'take', 'velmi', 'vobec', 'vlastne',
      'prosim', 'povedz', 'vysvetli'
    ]),
    en: new Set([
      'why', 'how', 'what', 'where', 'when', 'who', 'which', 'does', 'do', 'did',
      'has', 'have', 'can', 'could', 'would', 'make', 'makes', 'made', 'tell',
      'explain', 'please', 'really', 'very'
    ])
  };

  const META_PREFIX_RE = {
    sk: /^(?:(?:ale|no|hej|pocuvajko|prosim ta|prosim)\s+)*(?:(?:ja som sa pytal|ja som sa pytala|ja sa pytam|pytal som sa|pytala som sa|pytam sa|povedz mi|vysvetli mi|chcem vediet|chcem sa opytat|zaujima ma)\s+)+/,
    en: /^(?:(?:but|hey|please)\s+)*(?:(?:i asked|i was asking|tell me|explain to me|i want to know)\s+)+/
  };

  function defaultNormalize(str = '') {
    return String(str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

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
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[m][n];
  }

  class RagEngine {
    constructor() {
      this.kb = { sk: [], en: [] };
      this.loaded = false;
      this.remoteEndpoint = null; // Hook pre budúci Cloudflare Worker / Vector RAG API
    }

    setFallbackData(data) {
      if (!data) return;
      if (!this.loaded) {
        this.kb = {
          sk: Array.isArray(data.sk) ? data.sk : [],
          en: Array.isArray(data.en) ? data.en : []
        };
      }
    }

    setRemoteEndpoint(url) {
      this.remoteEndpoint = url || null;
    }

    /**
     * Na lokálnom serveri automaticky zapne /api/ask, na produkcii (pocuvajko.sk) použije Cloudflare Worker ak je nastavený.
     */
    async detectLocalAiEndpoint() {
      if (typeof fetch === 'undefined' || window.location.protocol === 'file:') return false;
      const host = window.location.hostname;
      if (host !== 'localhost' && host !== '127.0.0.1') {
        if (PRODUCTION_AI_ENDPOINT) {
          this.remoteEndpoint = PRODUCTION_AI_ENDPOINT;
          return true;
        }
        return false;
      }
      try {
        const res = await fetch('/api/ping');
        if (res.ok) {
          const info = await res.json();
          if (info && info.aiConfigured) {
            this.remoteEndpoint = '/api/ask';
            return true;
          }
        }
      } catch (_) {}
      return false;
    }

    async loadFromFile() {
      if (typeof fetch === 'undefined' || window.location.protocol === 'file:') return false;
      try {
        const res = await fetch(`data/knowledge-base.json?v=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return false;
        const json = await res.json();
        if (json && (Array.isArray(json.sk) || Array.isArray(json.en))) {
          this.kb = {
            sk: Array.isArray(json.sk) ? json.sk : [],
            en: Array.isArray(json.en) ? json.en : []
          };
          this.loaded = true;
          return true;
        }
      } catch (_) {}
      return false;
    }

    /**
     * Rozpozná, či dieťa položilo zvedavú otázku (napr. "Prečo...", "Ako...", "Odkiaľ...").
     * Explicitné žiadosti o prehranie zvuku ("Ako robí psík?", "Pusti vláčik") vylúči.
     */
    isQuestionIntent(alternatives = [], lang = 'sk', normalizeFn = defaultNormalize) {
      const soundReqPattern = lang === 'en'
        ? /\b(what sound|how does .* go|play the|i want to hear)\b/
        : /\b(ako robi|ako robia|aky zvuk|ake zvuky|ako znie|ako huka|ako steka|ako mnauka|ako kikirika|ako kvaka|ako bzuci|ako meci|ako buci|ako krochka|ako reve|ako zavija|ako trubi|pusti|zahraj|prehraj|chcem pocut)\b/;

      const pattern = lang === 'en'
        ? /\b(why|how|what|where|when|who|which|tell me|explain|can|does|do)\b/
        : /\b(preco|ako|odkial|naco|zaco|cim|kam|kedy|kolko|co je|co su|co robi|co robia|co znamena|co papa|co zerie|co jedava|co pije|z coho|o com|kto je|kto su|kde|aky|aka|ake|ktory|ktora|ktore|vysvetli|povedz mi|chcem vediet|zaujima ma|vie|vedia|moze|mozu|dokaze|dokazu|existuje|existuju)\b/;

      for (const raw of alternatives) {
        const clean = normalizeFn(raw);
        if (!clean) continue;
        if (soundReqPattern.test(clean)) return false;
      }

      for (const raw of alternatives) {
        const clean = normalizeFn(raw);
        if (!clean) continue;
        if (pattern.test(clean) || String(raw).includes('?')) {
          return true;
        }
      }
      return false;
    }

    /**
     * Prísny filter: vzdialené AI sa zavolá LEN ak je endpoint aktívny a vstup je zmysluplná viacslovná otázka.
     */
    shouldAskRemoteAI(alternatives = [], lang = 'sk', normalizeFn = defaultNormalize) {
      if (!this.remoteEndpoint || !Array.isArray(alternatives) || !alternatives.length) return false;
      if (!this.isQuestionIntent(alternatives, lang, normalizeFn)) return false;

      for (const raw of alternatives) {
        const clean = normalizeFn(raw);
        if (!clean || clean.length < 6) continue;
        const words = clean.split(' ').filter(Boolean);
        const tokens = this._tokenize(clean, lang);
        if (words.length >= 2 && tokens.some((w) => w.length >= 3)) {
          return true;
        }
      }
      return false;
    }

    _tokenize(cleanText, lang = 'sk') {
      const stop = STOPWORDS[lang] || STOPWORDS.sk;
      return cleanText
        .split(' ')
        .filter((w) => w.length >= 2 && !stop.has(w));
    }

    stripMetaPrefix(cleanText = '', lang = 'sk') {
      const re = META_PREFIX_RE[lang] || META_PREFIX_RE.sk;
      return String(cleanText).replace(re, '').trim();
    }

    _extractTopicTokens(cleanText, lang = 'sk') {
      const scaffold = QUESTION_SCAFFOLD[lang] || QUESTION_SCAFFOLD.sk;
      return this._tokenize(cleanText, lang).filter((w) => !scaffold.has(w));
    }

    _tokensMatch(a, b) {
      if (!a || !b) return false;
      if (a === b) return true;
      if (a.length >= 4 && b.length >= 4 && a.slice(0, 4) === b.slice(0, 4)) return true;
      if (Math.min(a.length, b.length) >= 5 && a[0] === b[0] && levenshtein(a, b) <= 1) return true;
      return false;
    }

    /**
     * Vyhľadá najrelevantnejšiu odpoveď z lokálnej znalostnej databázy (s prísnym pokrytím témy).
     */
    query(alternatives = [], options = {}) {
      const lang = options.lang === 'en' ? 'en' : 'sk';
      const normalizeFn = options.normalizeFn || defaultNormalize;
      const activeSoundId = options.activeSoundId || null;
      const list = this.kb[lang] && this.kb[lang].length ? this.kb[lang] : this.kb.sk;
      if (!list || !list.length) return null;

      let bestEntry = null;
      let bestScore = 0;

      for (const raw of alternatives) {
        const rawNorm = normalizeFn(raw);
        if (!rawNorm) continue;
        const clean = this.stripMetaPrefix(rawNorm, lang) || rawNorm;
        const qTopicTokens = this._extractTopicTokens(clean, lang);
        if (!qTopicTokens.length) continue;

        const isQ = this.isQuestionIntent([clean, raw], lang, normalizeFn);

        for (const entry of list) {
          // 1. Presná zhoda so vzorovou otázkou
          if ((entry.questions || []).some((q) => normalizeFn(q) === clean)) {
            const exactScore = 200 + (activeSoundId && Array.isArray(entry.soundIds) && entry.soundIds.includes(activeSoundId) ? 20 : 0);
            if (exactScore > bestScore) {
              bestScore = exactScore;
              bestEntry = entry;
            }
            continue;
          }

          // 2. Zostavíme slovník témových slov záznamu (questions + keywords + title)
          const vocabSet = new Set();
          const addVocab = (txt) => {
            const norm = normalizeFn(txt || '');
            for (const w of norm.split(' ')) {
              if (w.length >= 3) vocabSet.add(w);
            }
          };
          (entry.questions || []).forEach(addVocab);
          (entry.keywords || []).forEach(addVocab);
          addVocab(entry.title);
          const entryVocab = [...vocabSet];

          const matchedQueryTokens = qTopicTokens.filter((qt) =>
            entryVocab.some((vw) => this._tokensMatch(qt, vw))
          );
          if (!matchedQueryTokens.length) continue;

          const queryCoverage = matchedQueryTokens.length / qTopicTokens.length;

          // 3. Zhoda oproti vzorovým otázkam záznamu
          let bestQCoverage = 0;
          let bestQHits = 0;
          for (const q of (entry.questions || [])) {
            const eqTokens = this._extractTopicTokens(normalizeFn(q), lang);
            if (!eqTokens.length) continue;
            const eqHits = eqTokens.filter((et) => qTopicTokens.some((qt) => this._tokensMatch(qt, et))).length;
            const eqCov = eqHits / eqTokens.length;
            if (eqCov > bestQCoverage || (eqCov === bestQCoverage && eqHits > bestQHits)) {
              bestQCoverage = eqCov;
              bestQHits = eqHits;
            }
          }

          // 4. Prísna brána pokrytia — jedno zhodné slovo (napr. "zuby") nesmie nikdy prepísať celú otázku ("hroch ostre zuby")
          let eligible = false;
          if (qTopicTokens.length === 1) {
            eligible = matchedQueryTokens.length === 1 && (bestQCoverage === 1 || !isQ);
          } else if (qTopicTokens.length === 2) {
            eligible = matchedQueryTokens.length === 2;
          } else {
            const hasQuestions = Boolean(entry.questions && entry.questions.length);
            if (queryCoverage >= 0.75 && (bestQCoverage >= 0.66 || !hasQuestions)) {
              eligible = true;
            } else if (matchedQueryTokens.length >= 2 && queryCoverage >= 0.66 && bestQHits >= 2 && bestQCoverage >= 0.66) {
              eligible = true;
            }
          }

          if (!eligible) continue;

          let score = queryCoverage * 100 + bestQCoverage * 60;
          if (activeSoundId && Array.isArray(entry.soundIds) && entry.soundIds.includes(activeSoundId)) {
            score += 15;
          }

          if (score > bestScore) {
            bestScore = score;
            bestEntry = entry;
          }
        }
      }

      if (bestEntry && bestScore >= 60) {
        return {
          id: bestEntry.id,
          category: bestEntry.category || 'general',
          title: bestEntry.title || '',
          answer: bestEntry.answer,
          score: Math.round(bestScore),
          source: 'local-kb'
        };
      }
      return null;
    }

    addEntryToMemory(lang = 'sk', entry) {
      if (!entry || !entry.id || !entry.answer) return;
      const targetLang = lang === 'en' ? 'en' : 'sk';
      if (!Array.isArray(this.kb[targetLang])) this.kb[targetLang] = [];
      if (!this.kb[targetLang].some((e) => e.id === entry.id)) {
        this.kb[targetLang].push(entry);
      }
    }

    /**
     * Zavolá vzdialený OpenAI + Cartesia endpoint a výsledok hneď pridá do pamäte prehliadača.
     */
    async askRemote(alternatives = [], options = {}) {
      if (!this.remoteEndpoint || typeof fetch === 'undefined' || !alternatives.length) return null;
      const lang = options.lang === 'en' ? 'en' : 'sk';
      try {
        const res = await fetch(this.remoteEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: alternatives[0],
            alternatives,
            lang,
            activeSoundId: options.activeSoundId || null,
            activeSoundName: options.activeSoundName || null
          })
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (data && data.ok && data.entry && data.entry.answer) {
          this.addEntryToMemory(lang, data.entry);
          return {
            id: data.entry.id,
            category: data.entry.category || 'ai-learned',
            title: data.entry.title || '',
            answer: data.entry.answer,
            voiceKey: data.voiceKey || null,
            voiceFile: data.voiceFile || null,
            voiceUrl: data.voiceUrl || null,
            voiceDataUrl: data.voiceDataUrl || null,
            score: 100,
            source: data.cachedKb ? 'local-kb' : 'remote-ai'
          };
        }
      } catch (_) {}
      return null;
    }

    /**
     * Asynchrónny dotaz: najprv rýchla lokálna KB, vzdialený endpoint len ak je explicitne povolený.
     */
    async queryAsync(alternatives = [], options = {}) {
      const localHit = this.query(alternatives, options);
      if (localHit) return localHit;
      if (options.allowRemote) {
        return this.askRemote(alternatives, options);
      }
      return null;
    }
  }

  window.Pocuvajko.RagEngine = new RagEngine();
})();
