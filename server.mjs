import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3456;
const KATALOG_PATH = path.join(__dirname, 'data', 'katalog.json');
const KB_PATH = path.join(__dirname, 'data', 'knowledge-base.json');
const SOUNDS_DIR = path.join(__dirname, 'sounds');
const VOICES_DIR = path.join(__dirname, 'voices');
const MANIFEST_PATH = path.join(VOICES_DIR, 'manifest.json');
const ENV_PATH = path.join(__dirname, '.env');

fs.mkdirSync(SOUNDS_DIR, { recursive: true });
fs.mkdirSync(VOICES_DIR, { recursive: true });
if (!fs.existsSync(MANIFEST_PATH)) {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify({ files: {} }, null, 2), 'utf8');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
};

/**
 * Načíta .env súbor pri každom volaní (takže po vložení CARTESIA_API_KEY netreba reštartovať server)
 */
function loadEnv() {
  const env = {};
  if (fs.existsSync(ENV_PATH)) {
    const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq > 0) {
        const k = trimmed.slice(0, eq).trim();
        const v = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
        env[k] = v;
      }
    }
  }
  return env;
}

/**
 * Rovnaký deterministický FNV-1a 32-bit hash ako v js/speech-engine.js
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

function updateVoiceManifest(key, text) {
  try {
    let manifest = { files: {} };
    if (fs.existsSync(MANIFEST_PATH)) {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
      if (!manifest.files) manifest.files = {};
    }
    manifest.files[key] = text;
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  } catch (_) {}
}

/**
 * Zavolá Cartesia API (/tts/bytes) alebo vráti už uložené MP3 z priečinka voices/
 */
async function synthesizeWithCartesia(text, lang = 'sk') {
  const key = hashSpeechText(text, lang);
  const filename = `${key}.mp3`;
  const filePath = path.join(VOICES_DIR, filename);

  // 1. Ak už máme túto vetu vygenerovanú v priečinku voices/, vrátime ju okamžite z disku (0 kreditov!)
  if (fs.existsSync(filePath) && fs.statSync(filePath).size > 200) {
    updateVoiceManifest(key, text);
    return { ok: true, cached: true, key, file: `voices/${filename}`, buffer: fs.readFileSync(filePath) };
  }

  // 2. Načítame CARTESIA_API_KEY z .env
  const env = loadEnv();
  const apiKey = env.CARTESIA_API_KEY || process.env.CARTESIA_API_KEY || '';
  const voiceId = env.CARTESIA_VOICE_ID || 'f9ae9c27-89ed-4611-8e1f-73acb86e539c';
  const preferredModel = env.CARTESIA_MODEL_ID || 'sonic-3.6';

  if (!apiKey || apiKey === 'SEM_VLOZ_SVOJ_CARTESIA_API_KLUC') {
    return { ok: false, reason: 'missing-api-key', message: 'V súbore .env ešte nie je vložený CARTESIA_API_KEY.' };
  }

  // Skúsime postupne kompatibilné konfigurácie modelu Sonic 3.6 v Cartesia API
  const attempts = [
    { version: '2025-04-16', model: preferredModel, voiceObj: { mode: 'id', id: voiceId }, includeLang: true },
    { version: '2026-08-14', model: preferredModel, voiceObj: voiceId, includeLang: true },
    { version: '2024-11-13', model: preferredModel, voiceObj: { mode: 'id', id: voiceId }, includeLang: true },
    { version: '2025-04-16', model: 'sonic-3', voiceObj: { mode: 'id', id: voiceId }, includeLang: true },
    { version: '2024-11-13', model: 'sonic-2', voiceObj: { mode: 'id', id: voiceId }, includeLang: false }
  ];

  let lastError = '';
  for (const att of attempts) {
    try {
      const payload = {
        model_id: att.model,
        transcript: text,
        voice: att.voiceObj,
        output_format: {
          container: 'mp3',
          sample_rate: 44100,
          bit_rate: 128000
        }
      };
      if (att.includeLang) {
        payload.language = lang === 'en' ? 'en' : 'sk';
      }

      const resp = await fetch('https://api.cartesia.ai/tts/bytes', {
        method: 'POST',
        headers: {
          'X-API-Key': apiKey,
          'Authorization': `Bearer ${apiKey}`,
          'Cartesia-Version': att.version,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (resp.ok) {
        const arrBuf = await resp.arrayBuffer();
        const buffer = Buffer.from(arrBuf);
        if (buffer.length > 200) {
          fs.writeFileSync(filePath, buffer);
          updateVoiceManifest(key, text);
          return { ok: true, cached: false, key, file: `voices/${filename}`, buffer };
        }
      } else {
        const errText = await resp.text();
        lastError = `HTTP ${resp.status}: ${errText}`;
        // Ak je API kľúč neplatný (401/403), nemá zmysel skúšať ďalší model
        if (resp.status === 401 || resp.status === 403) break;
      }
    } catch (err) {
      lastError = err.message;
    }
  }

  return { ok: false, reason: 'cartesia-error', message: lastError || 'Nepodarilo sa vygenerovať hlas z Cartesia API.' };
}

function readBody(req, maxBytes = 15 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Súbor je príliš veľký (max 15 MB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function getOpenAiKey(env = {}) {
  return env.OPENAI_API_KEY || env.OPENAPI_API_KEY || process.env.OPENAI_API_KEY || '';
}

function normForKb(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripMetaPrefix(cleanStr = '', lang = 'sk') {
  const re = lang === 'en'
    ? /^(?:(?:but|hey|please)\s+)*(?:(?:i asked|i was asking|tell me|explain to me|i want to know)\s+)+/
    : /^(?:(?:ale|no|hej|pocuvajko|prosim ta|prosim)\s+)*(?:(?:ja som sa pytal|ja som sa pytala|ja sa pytam|pytal som sa|pytala som sa|pytam sa|povedz mi|vysvetli mi|chcem vediet|chcem sa opytat|zaujima ma)\s+)+/;
  return String(cleanStr).replace(re, '').trim();
}

function readKnowledgeBase() {
  try {
    if (fs.existsSync(KB_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(KB_PATH, 'utf8'));
      return {
        version: parsed.version || '1.0.0',
        updatedAt: parsed.updatedAt || new Date().toISOString().slice(0, 10),
        sk: Array.isArray(parsed.sk) ? parsed.sk : [],
        en: Array.isArray(parsed.en) ? parsed.en : []
      };
    }
  } catch (_) {}
  return { version: '1.0.0', updatedAt: new Date().toISOString().slice(0, 10), sk: [], en: [] };
}

function getCatalogSoundTerms() {
  const terms = new Set();
  try {
    if (fs.existsSync(KATALOG_PATH)) {
      const katalog = JSON.parse(fs.readFileSync(KATALOG_PATH, 'utf8'));
      for (const s of (katalog.sounds || [])) {
        const n = normForKb(s.name || '');
        if (n && !n.includes(' ')) terms.add(n);
        for (const syn of (s.synonyms || [])) {
          const ns = normForKb(syn);
          if (ns && !ns.includes(' ')) terms.add(ns);
        }
      }
    }
  } catch (_) {}
  return terms;
}

let askInFlight = false;
const askTimestamps = [];
const MAX_ASKS_PER_MINUTE = 12;

/**
 * Položí krátku, bezpečnú otázku OpenAI modelu (predvolene gpt-4o-mini) s výstupom v JSON
 */
async function askOpenAiForChild(question, lang = 'sk', activeSoundName = '', env = {}) {
  const apiKey = getOpenAiKey(env);
  if (!apiKey || apiKey.startsWith('SEM_VLOZ')) {
    return { ok: false, reason: 'missing-openai-key', message: 'V súbore .env chýba OPENAI_API_KEY.' };
  }

  const targetLang = lang === 'en' ? 'en' : 'sk';
  const preferredModel = env.OPENAI_MODEL || 'gpt-4.1-mini';
  const modelsToTry = [...new Set([preferredModel, 'gpt-4o-mini'])];

  const systemPrompt = targetLang === 'sk'
    ? 'Si Počúvajko, láskavý a múdry hlasový kamarát pre deti v škôlke (3 až 6 rokov), vrátane nevidiacich detí. Odpovedáš výhradne v čistej, prirodzenej slovenčine (bez čechizmov).\nPravidlá:\n1. Ak vstup nedáva zmysel (náhodný šum z mikrofónu, útržok slova) alebo je téma nevhodná pre malé deti (násilie, strašenie, politika, dospelé témy), vráť len JSON: {"isValidQuestion": false}.\n2. Ak ide o zvedavú detskú otázku, vráť JSON:\n{\n  "isValidQuestion": true,\n  "title": "Krátky názov témy (3 až 6 slov)",\n  "answer": "Láskavá, zrozumiteľná odpoveď pre 5-ročné dieťa v 1 až 2 krátkych vetách, MAXIMÁLNE 185 znakov! Bez emoji, bez odrážok, čísla píš slovom (napr. štyri).",\n  "questions": ["4 rôzne krátke formulácie tej istej otázky malými písmenami bez otáznika"],\n  "keywords": ["3 až 5 viacslovných kľúčových spojení presne k tejto otázke, napr. \'dlhy krk\', \'zirafa papa\' — nikdy nie samotné všeobecné jednoslovné podstatné meno"]\n}'
    : 'You are Počúvajko, a kind and smart voice buddy for kindergarten children (ages 3 to 6), including visually impaired kids. Reply only in warm, simple English.\nRules:\n1. If the input is microphone noise, gibberish, or unsafe for young children, return only JSON: {"isValidQuestion": false}.\n2. Otherwise return JSON:\n{\n  "isValidQuestion": true,\n  "title": "Short topic title (3 to 6 words)",\n  "answer": "Kind, clear answer for a 5-year-old child in 1 to 2 short sentences, MAXIMUM 185 characters! No emojis, no bullet lists, write numbers as words.",\n  "questions": ["4 short phrasings of the same question in lowercase without question marks"],\n  "keywords": ["3 to 5 multi-word key phrases specific to this question — never a single generic noun"]\n}';

  const userPrompt = activeSoundName
    ? (targetLang === 'sk'
      ? `Otázka dieťaťa: "${question}"\nKontext práve otvoreného zvuku: "${activeSoundName}"`
      : `Child question: "${question}"\nCurrent active sound context: "${activeSoundName}"`)
    : (targetLang === 'sk' ? `Otázka dieťaťa: "${question}"` : `Child question: "${question}"`);

  let lastError = '';
  for (const model of modelsToTry) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model,
          temperature: 0.35,
          max_tokens: 230,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });

      if (!resp.ok) {
        const errText = await resp.text();
        lastError = `HTTP ${resp.status}: ${errText}`;
        if (resp.status === 401 || resp.status === 403 || resp.status === 429) break;
        continue;
      }

      const data = await resp.json();
      const rawContent = data?.choices?.[0]?.message?.content || '';
      const parsed = JSON.parse(rawContent);
      return { ok: true, parsed, model: data.model || model, usage: data.usage || {} };
    } catch (err) {
      lastError = err.message;
    }
  }

  return { ok: false, reason: 'openai-error', message: lastError || 'Nepodarilo sa získať odpoveď z OpenAI API.' };
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const urlPath = urlObj.pathname;

  // --- API pre lokálny Editor obsahu, Cartesia TTS a OpenAI RAG ---
  if (urlPath === '/api/ping' && req.method === 'GET') {
    const env = loadEnv();
    const hasCartesiaKey = Boolean(env.CARTESIA_API_KEY && env.CARTESIA_API_KEY !== 'SEM_VLOZ_SVOJ_CARTESIA_API_KLUC');
    const openAiKey = getOpenAiKey(env);
    const hasOpenAiKey = Boolean(openAiKey && !openAiKey.startsWith('SEM_VLOZ'));
    return sendJson(res, 200, {
      ok: true,
      localServer: true,
      cartesiaConfigured: hasCartesiaKey,
      aiConfigured: hasOpenAiKey,
      aiModel: env.OPENAI_MODEL || 'gpt-4.1-mini',
      voiceId: env.CARTESIA_VOICE_ID || 'f9ae9c27-89ed-4611-8e1f-73acb86e539c'
    });
  }

  if (urlPath === '/api/tts' && (req.method === 'GET' || req.method === 'POST')) {
    try {
      let text = urlObj.searchParams.get('text') || '';
      let lang = urlObj.searchParams.get('lang') || 'sk';
      if (req.method === 'POST') {
        const raw = await readBody(req, 512 * 1024);
        const body = JSON.parse(raw.toString('utf8'));
        text = body.text || text;
        lang = body.lang || lang;
      }
      if (!text.trim()) {
        return sendJson(res, 400, { error: 'Chýba text.' });
      }
      const result = await synthesizeWithCartesia(text.trim(), lang);
      if (!result.ok) {
        return sendJson(res, 200, { ok: false, reason: result.reason, message: result.message });
      }
      return sendJson(res, 200, {
        ok: true,
        cached: result.cached,
        key: result.key,
        file: result.file
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlPath === '/api/ask' && req.method === 'POST') {
    try {
      const raw = await readBody(req, 32 * 1024);
      const body = JSON.parse(raw.toString('utf8'));
      const question = String(body.question || '').trim();
      const targetLang = body.lang === 'en' ? 'en' : 'sk';
      const activeSoundId = body.activeSoundId ? String(body.activeSoundId).trim() : null;
      const activeSoundName = body.activeSoundName ? String(body.activeSoundName).trim() : '';

      const cleanQ = stripMetaPrefix(normForKb(question), targetLang) || normForKb(question);
      const llmQuestion = cleanQ.length >= 5 && cleanQ !== normForKb(question) ? cleanQ : question;
      if (cleanQ.length < 5 || question.length > 240) {
        return sendJson(res, 200, { ok: false, reason: 'invalid-input' });
      }

      const kb = readKnowledgeBase();
      const langList = kb[targetLang] || [];

      // 1. Server-side deduplikácia: ak rovnaká otázka už v KB existuje, nevoláme OpenAI ani Cartesiu!
      const existing = langList.find((entry) =>
        (entry.questions || []).some((q) => normForKb(q) === cleanQ)
      );
      if (existing && existing.answer) {
        const key = hashSpeechText(existing.answer, targetLang);
        const mp3Path = path.join(VOICES_DIR, `${key}.mp3`);
        let voiceFile = fs.existsSync(mp3Path) ? `voices/${key}.mp3` : null;
        if (targetLang === 'sk' && !voiceFile) {
          const vRes = await synthesizeWithCartesia(existing.answer, 'sk');
          if (vRes && vRes.ok) voiceFile = vRes.file;
        }
        console.log(`[Počúvajko AI] Nájdené v uloženej KB (0 tokenov, 0 kreditov): "${question}"`);
        return sendJson(res, 200, {
          ok: true,
          cachedKb: true,
          entry: existing,
          voiceKey: key,
          voiceFile
        });
      }

      // 2. Ochrana pred paralelným spustením a pretečením kreditov (rate-limit)
      const now = Date.now();
      while (askTimestamps.length && now - askTimestamps[0] > 60000) {
        askTimestamps.shift();
      }
      if (askInFlight || askTimestamps.length >= MAX_ASKS_PER_MINUTE) {
        return sendJson(res, 200, { ok: false, reason: 'rate-limited' });
      }

      const env = loadEnv();
      askInFlight = true;
      askTimestamps.push(now);
      let aiRes;
      try {
        aiRes = await askOpenAiForChild(llmQuestion, targetLang, activeSoundName, env);
      } finally {
        askInFlight = false;
      }

      if (!aiRes || !aiRes.ok) {
        console.warn(`[Počúvajko AI] Chyba OpenAI: ${aiRes?.message || 'neznáma chyba'}`);
        return sendJson(res, 200, { ok: false, reason: aiRes?.reason || 'openai-error', message: aiRes?.message });
      }

      const parsed = aiRes.parsed;
      if (!parsed || !parsed.isValidQuestion || !parsed.answer) {
        console.log(`[Počúvajko AI] Otázka preskočená / neplatná (0 Cartesia kreditov): "${question}"`);
        return sendJson(res, 200, { ok: false, reason: 'not-valid-question' });
      }

      // 3. Očistenie odpovede (bez emoji, max 240 znakov pre šetrenie Cartesia kreditov)
      let answer = String(parsed.answer)
        .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();

      if (answer.length > 240) {
        const sliced = answer.slice(0, 240);
        const lastEnd = Math.max(sliced.lastIndexOf('.'), sliced.lastIndexOf('!'), sliced.lastIndexOf('?'));
        answer = lastEnd > 60 ? sliced.slice(0, lastEnd + 1).trim() : `${sliced.trim()}.`;
      }

      if (!answer) {
        return sendJson(res, 200, { ok: false, reason: 'not-valid-question' });
      }

      // 4. Očistenie otázok a bezpečných kľúčových slov (aby nekradli zvuky z katalógu)
      const rawQuestions = [cleanQ, ...(Array.isArray(parsed.questions) ? parsed.questions : [])];
      const sanitizedQuestions = [...new Set(rawQuestions.map(normForKb).filter((q) => q.length >= 5))].slice(0, 5);

      const forbiddenSingleWords = getCatalogSoundTerms();
      const rawKeywords = Array.isArray(parsed.keywords) ? parsed.keywords : [];
      const sanitizedKeywords = [...new Set(
        rawKeywords
          .map(normForKb)
          .filter((kw) => {
            if (!kw || kw.length < 4) return false;
            const words = kw.split(' ').filter(Boolean);
            if (words.length === 1 && forbiddenSingleWords.has(words[0])) return false;
            return true;
          })
      )].slice(0, 6);

      // 5. Syntetizujeme odpoveď cez Cartesiu (tvoj hlas) a uložíme natrvalo do voices/ + manifest.json
      const voiceKey = hashSpeechText(answer, targetLang);
      let voiceFile = null;
      let cartesiaChars = 0;
      if (targetLang === 'sk') {
        const voiceRes = await synthesizeWithCartesia(answer, 'sk');
        if (voiceRes && voiceRes.ok) {
          voiceFile = voiceRes.file;
          cartesiaChars = voiceRes.cached ? 0 : answer.length;
        } else if (voiceRes) {
          console.warn(`[Počúvajko AI] Cartesia TTS záloha na prehliadač: ${voiceRes.message}`);
        }
      }

      // 6. Trvalé uloženie do data/knowledge-base.json pre 0 kreditov pri opakovaní
      const newEntry = {
        id: `kb_ai_${voiceKey.replace(/[^a-z0-9]/g, '')}`,
        category: 'ai-learned',
        soundIds: activeSoundId ? [activeSoundId] : [],
        title: String(parsed.title || question).replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim().slice(0, 80),
        questions: sanitizedQuestions,
        keywords: sanitizedKeywords,
        answer
      };

      const dupIdx = kb[targetLang].findIndex((e) => e.id === newEntry.id);
      if (dupIdx >= 0) {
        kb[targetLang][dupIdx] = newEntry;
      } else {
        kb[targetLang].push(newEntry);
      }
      kb.updatedAt = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(KB_PATH, JSON.stringify(kb, null, 2), 'utf8');

      const totalTokens = aiRes.usage?.total_tokens || 0;
      console.log(
        `[Počúvajko AI] Nová odpoveď uložená | Model: ${aiRes.model} (${totalTokens} tok) | Cartesia: ${cartesiaChars} znakov | Súbor: ${voiceFile || 'prehliadač'}`
      );

      return sendJson(res, 200, {
        ok: true,
        cachedKb: false,
        entry: newEntry,
        voiceKey,
        voiceFile,
        stats: {
          model: aiRes.model,
          totalTokens,
          cartesiaChars
        }
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlPath === '/api/sounds-list' && req.method === 'GET') {
    try {
      const files = fs.readdirSync(SOUNDS_DIR).filter((f) => /\.(mp3|ogg|wav|m4a)$/i.test(f));
      return sendJson(res, 200, { files });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (urlPath === '/api/katalog' && req.method === 'POST') {
    try {
      const raw = await readBody(req, 5 * 1024 * 1024);
      const parsed = JSON.parse(raw.toString('utf8'));
      if (!Array.isArray(parsed.themes) || !Array.isArray(parsed.sounds)) {
        return sendJson(res, 400, { error: 'Neplatný formát katalógu.' });
      }
      fs.writeFileSync(KATALOG_PATH, JSON.stringify(parsed, null, 2), 'utf8');
      const soundsDataPath = path.join(__dirname, 'data', 'sounds-data.js');
      const soundsJs = `/**\n * Počúvajko — Katalóg tém a zvukov (automaticky synchronizované z data/katalog.json)\n */\n(() => {\n  window.Pocuvajko = window.Pocuvajko || {};\n  window.Pocuvajko.THEMES = ${JSON.stringify(parsed.themes, null, 2)};\n  window.Pocuvajko.SOUNDS = ${JSON.stringify(parsed.sounds, null, 2)};\n})();\n`;
      fs.writeFileSync(soundsDataPath, soundsJs, 'utf8');
      return sendJson(res, 200, { ok: true, themes: parsed.themes.length, sounds: parsed.sounds.length });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (urlPath === '/api/upload-sound' && req.method === 'POST') {
    try {
      const rawName = urlObj.searchParams.get('name') || '';
      const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '_');
      if (!safeName || !/\.(mp3|ogg|wav|m4a)$/i.test(safeName)) {
        return sendJson(res, 400, { error: 'Povolené sú len zvukové súbory (.mp3, .ogg, .wav, .m4a).' });
      }
      const data = await readBody(req, 15 * 1024 * 1024);
      fs.writeFileSync(path.join(SOUNDS_DIR, safeName), data);
      return sendJson(res, 200, { ok: true, filename: safeName });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- Statické súbory ---
  const filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);

  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ['.html', '.js', '.mjs', '.css', '.json'].includes(ext)
        ? 'no-store, no-cache, must-revalidate'
        : 'public, max-age=0'
    });
    res.end(content);
  });
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught error:', err);
});
process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err);
});

server.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Pocuvajko bezi na ${url}`);
  console.log(`Editor obsahu: ${url}/editor.html`);
  console.log('Toto okno nechajte otvorene, kym pracujete s Pocuvajkom.');
  if (!process.argv.includes('--no-open')) {
    exec(`start "" "${url}"`);
  }
});
