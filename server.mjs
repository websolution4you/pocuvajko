import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3456;
const KATALOG_PATH = path.join(__dirname, 'data', 'katalog.json');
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

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const urlPath = urlObj.pathname;

  // --- API pre lokálny Editor obsahu a Cartesia TTS ---
  if (urlPath === '/api/ping' && req.method === 'GET') {
    const env = loadEnv();
    const hasCartesiaKey = Boolean(env.CARTESIA_API_KEY && env.CARTESIA_API_KEY !== 'SEM_VLOZ_SVOJ_CARTESIA_API_KLUC');
    return sendJson(res, 200, {
      ok: true,
      localServer: true,
      cartesiaConfigured: hasCartesiaKey,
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
      'Cache-Control': ext === '.json' ? 'no-cache' : 'public, max-age=0'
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
