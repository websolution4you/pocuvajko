import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3456;
const KATALOG_PATH = path.join(__dirname, 'data', 'katalog.json');
const SOUNDS_DIR = path.join(__dirname, 'sounds');

fs.mkdirSync(SOUNDS_DIR, { recursive: true });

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
  '.png': 'image/png'
};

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

  // --- API pre lokálny Editor obsahu (uloženie katalog.json + nahratie MP3) ---
  if (urlPath === '/api/ping' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, localServer: true });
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

server.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}`;
  console.log(`Pocuvajko bezi na ${url}`);
  console.log(`Editor obsahu: ${url}/editor.html`);
  console.log('Toto okno nechajte otvorene, kym pracujete s Pocuvajkom.');
  if (!process.argv.includes('--no-open')) {
    exec(`start "" "${url}"`);
  }
});
