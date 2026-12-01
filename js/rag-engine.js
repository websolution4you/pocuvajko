/**
 * Počúvajko — Modulárny Knowledge Base & RAG Engine
 * Spája lokálnu kurátorskú znalostnú databázu (s váženým BM25-like + fuzzy vyhodnotením)
 * s voliteľným vzdialeným RAG API endpointom pre budúce cloudové AI rozšírenie.
 */
(() => {
  window.Pocuvajko = window.Pocuvajko || {};

  const STOPWORDS = {
    sk: new Set([
      'a', 'aj', 'ako', 'ale', 'ci', 'co', 'do', 'ho', 'ich', 'im', 'ja', 'je', 'ju',
      'k', 'kam', 'kde', 'kedy', 'ked', 'kto', 'ktory', 'ku', 'ma', 'mi', 'ma', 'mame',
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
     */
    isQuestionIntent(alternatives = [], lang = 'sk', normalizeFn = defaultNormalize) {
      const pattern = lang === 'en'
        ? /\b(why|how|what|where|when|who|tell me|explain)\b/
        : /\b(preco|ako|odkial|naco|co je|co su|co robi|kto je|kedy|kde|vysvetli|povedz mi o)\b/;

      for (const raw of alternatives) {
        const clean = normalizeFn(raw);
        if (!clean) continue;
        if (pattern.test(clean) || String(raw).includes('?')) {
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

    /**
     * Vyhľadá najrelevantnejšiu odpoveď z lokálnej znalostnej databázy.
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
        const clean = normalizeFn(raw);
        if (!clean) continue;
        const tokens = this._tokenize(clean, lang);

        for (const entry of list) {
          let score = 0;

          // 1. Zhoda so vzorovými otázkami
          for (const q of (entry.questions || [])) {
            const normQ = normalizeFn(q);
            if (!normQ) continue;
            if (clean === normQ) {
              score += 120;
            } else if (clean.includes(normQ) || normQ.includes(clean)) {
              score += 75;
            } else {
              const qTokens = this._tokenize(normQ, lang);
              const overlap = tokens.filter((t) => qTokens.some((qt) => qt === t || (t.length >= 4 && qt.startsWith(t.slice(0, 4)))));
              if (overlap.length >= 2) score += overlap.length * 24;
            }
          }

          // 2. Vážená zhoda kľúčových slov (presná, podreťazec, slovný kmeň, Levenshtein)
          let kwHits = 0;
          for (const kw of (entry.keywords || [])) {
            const normKw = normalizeFn(kw);
            if (!normKw) continue;
            const parts = normKw.split(' ').filter(Boolean);

            if (clean === normKw || tokens.includes(normKw)) {
              score += 55;
              kwHits += 1;
            } else if (normKw.length >= 4 && clean.includes(normKw)) {
              score += 40;
              kwHits += 1;
            } else if (parts.length > 1 && parts.every((p) => clean.includes(p))) {
              score += 45;
              kwHits += 1;
            } else {
              for (const t of tokens) {
                if (t.length < 4 || normKw.length < 4) continue;
                if (t.slice(0, 4) === normKw.slice(0, 4)) {
                  score += 26;
                  kwHits += 1;
                  break;
                }
                if (levenshtein(t, normKw) <= 1) {
                  score += 28;
                  kwHits += 1;
                  break;
                }
              }
            }
          }

          // 3. Zhoda v nadpise alebo texte odpovede (sekundárny signál)
          if (tokens.length) {
            const titleNorm = normalizeFn(entry.title || '');
            for (const t of tokens) {
              if (t.length >= 4 && titleNorm.includes(t)) score += 14;
            }
          }

          // 4. Kontextové zvýhodnenie, ak sa dieťa pýta priamo pri otvorenom zvuku
          if (score > 0 && activeSoundId && Array.isArray(entry.soundIds) && entry.soundIds.includes(activeSoundId)) {
            score += 22;
          }

          // Potrebujeme aspoň 1 silný zásah kľúčového slova alebo vzorovej otázky
          if (kwHits > 0 || score >= 60) {
            if (score > bestScore) {
              bestScore = score;
              bestEntry = entry;
            }
          }
        }
      }

      if (bestEntry && bestScore >= 40) {
        return {
          id: bestEntry.id,
          category: bestEntry.category || 'general',
          title: bestEntry.title || '',
          answer: bestEntry.answer,
          score: bestScore,
          source: 'local-kb'
        };
      }
      return null;
    }

    /**
     * Asynchrónny dotaz: najprv rýchla lokálna KB, potom prípadný vzdialený AI RAG endpoint.
     */
    async queryAsync(alternatives = [], options = {}) {
      const localHit = this.query(alternatives, options);
      if (localHit) return localHit;

      if (this.remoteEndpoint && typeof fetch !== 'undefined' && alternatives.length) {
        try {
          const res = await fetch(this.remoteEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              question: alternatives[0],
              lang: options.lang === 'en' ? 'en' : 'sk',
              activeSoundId: options.activeSoundId || null
            })
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.answer) {
              return {
                id: 'remote-rag',
                category: 'ai-rag',
                title: data.title || '',
                answer: data.answer,
                score: 100,
                source: 'remote-rag'
              };
            }
          }
        } catch (_) {}
      }
      return null;
    }
  }

  window.Pocuvajko.RagEngine = new RagEngine();
})();
