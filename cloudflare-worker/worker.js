/**
 * Počúvajko — Produkčný Cloudflare Worker (OpenAI + Cartesia TTS + KV Cache)
 * Určený pre bezpečnú prevádzku https://pocuvajko.sk bez odhalenia API kľúčov.
 */

const ALLOWED_ORIGINS = new Set([
  'https://pocuvajko.sk',
  'https://www.pocuvajko.sk',
  'http://localhost:3456',
  'http://127.0.0.1:3456'
]);

const DEFAULT_VOICE_ID = 'f9ae9c27-89ed-4611-8e1f-73acb86e539c';
const MAX_ASKS_PER_MINUTE_PER_IP = 10;
const MAX_ASKS_PER_DAY_PER_IP = 60;
const ipMemoryRate = new Map();

function getCorsHeaders(origin) {
  const allowed = origin && ALLOWED_ORIGINS.has(origin) ? origin : 'https://pocuvajko.sk';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function sendJson(data, status = 200, corsHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders
    }
  });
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

function hashSpeechText(text = '', lang = 'sk') {
  const input = `${lang}:${String(text).trim().replace(/\s+/g, ' ')}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `${lang}-${(h >>> 0).toString(16).padStart(8, '0')}`;
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function getKv(env = {}) {
  return env.POCUVAJKO_KV || env.pocuvajko_kv || null;
}

async function checkRateLimit(ip, env) {
  const kv = getKv(env);
  const now = Date.now();
  const minBucket = Math.floor(now / 60000);
  const dayBucket = new Date(now).toISOString().slice(0, 10);

  if (kv) {
    const minKey = `rl:m:${ip}:${minBucket}`;
    const dayKey = `rl:d:${ip}:${dayBucket}`;
    const [mRaw, dRaw] = await Promise.all([
      kv.get(minKey),
      kv.get(dayKey)
    ]);
    const mCount = Number(mRaw || 0);
    const dCount = Number(dRaw || 0);
    if (mCount >= MAX_ASKS_PER_MINUTE_PER_IP || dCount >= MAX_ASKS_PER_DAY_PER_IP) {
      return false;
    }
    await Promise.all([
      kv.put(minKey, String(mCount + 1), { expirationTtl: 120 }),
      kv.put(dayKey, String(dCount + 1), { expirationTtl: 90000 })
    ]);
    return true;
  }

  const prev = ipMemoryRate.get(ip) || { minBucket, mCount: 0, dayBucket, dCount: 0 };
  if (prev.minBucket !== minBucket) {
    prev.minBucket = minBucket;
    prev.mCount = 0;
  }
  if (prev.dayBucket !== dayBucket) {
    prev.dayBucket = dayBucket;
    prev.dCount = 0;
  }
  if (prev.mCount >= MAX_ASKS_PER_MINUTE_PER_IP || prev.dCount >= MAX_ASKS_PER_DAY_PER_IP) {
    return false;
  }
  prev.mCount += 1;
  prev.dCount += 1;
  ipMemoryRate.set(ip, prev);
  return true;
}

async function askOpenAiForChild(question, lang, activeSoundName, env) {
  const apiKey = env.OPENAI_API_KEY || '';
  if (!apiKey) {
    return { ok: false, reason: 'missing-openai-key', message: 'Missing OPENAI_API_KEY secret.' };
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
        lastError = `HTTP ${resp.status}`;
        if (resp.status === 401 || resp.status === 403 || resp.status === 429) break;
        continue;
      }

      const data = await resp.json();
      const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
      return { ok: true, parsed, model: data.model || model, usage: data.usage || {} };
    } catch (err) {
      lastError = err.message;
    }
  }

  return { ok: false, reason: 'openai-error', message: lastError || 'OpenAI request failed.' };
}

async function synthesizeWithCartesia(text, lang, env) {
  const apiKey = env.CARTESIA_API_KEY || '';
  if (!apiKey) return null;

  const voiceId = env.CARTESIA_VOICE_ID || DEFAULT_VOICE_ID;
  const modelId = env.CARTESIA_MODEL_ID || 'sonic-3.6';

  try {
    const resp = await fetch('https://api.cartesia.ai/tts/bytes', {
      method: 'POST',
      headers: {
        'X-API-Key': apiKey,
        'Authorization': `Bearer ${apiKey}`,
        'Cartesia-Version': '2025-04-16',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model_id: modelId,
        transcript: text,
        voice: { mode: 'id', id: voiceId },
        language: lang === 'en' ? 'en' : 'sk',
        output_format: {
          container: 'mp3',
          sample_rate: 44100,
          bit_rate: 128000
        }
      })
    });
    if (!resp.ok) return null;
    const buffer = await resp.arrayBuffer();
    return buffer.byteLength > 200 ? buffer : null;
  } catch (_) {
    return null;
  }
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const cors = getCorsHeaders(origin);
    const kv = getKv(env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname === '/api/ping' && request.method === 'GET') {
      return sendJson({
        ok: true,
        worker: true,
        aiConfigured: Boolean(env.OPENAI_API_KEY),
        cartesiaConfigured: Boolean(env.CARTESIA_API_KEY),
        kvBound: Boolean(kv),
        aiModel: env.OPENAI_MODEL || 'gpt-4.1-mini'
      }, 200, cors);
    }

    if (url.pathname.startsWith('/api/voice/') && request.method === 'GET') {
      const key = url.pathname.slice('/api/voice/'.length).replace(/\.mp3$/i, '');
      if (!/^(sk|en)-[0-9a-f]{8}$/.test(key) || !kv) {
        return new Response('Not found', { status: 404, headers: cors });
      }
      const mp3Buf = await kv.get(`mp3:${key}`, 'arrayBuffer');
      if (!mp3Buf) {
        return new Response('Not found', { status: 404, headers: cors });
      }
      return new Response(mp3Buf, {
        status: 200,
        headers: {
          'Content-Type': 'audio/mpeg',
          'Cache-Control': 'public, max-age=31536000, immutable',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    if (url.pathname === '/api/ask' && request.method === 'POST') {
      if (origin && !ALLOWED_ORIGINS.has(origin)) {
        return sendJson({ ok: false, reason: 'forbidden-origin' }, 403, cors);
      }

      try {
        const body = await request.json();
        const question = String(body?.question || '').trim();
        const targetLang = body?.lang === 'en' ? 'en' : 'sk';
        const activeSoundId = body?.activeSoundId ? String(body.activeSoundId).trim() : null;
        const activeSoundName = body?.activeSoundName ? String(body.activeSoundName).trim() : '';

        const rawNorm = normForKb(question);
        const cleanQ = stripMetaPrefix(rawNorm, targetLang) || rawNorm;
        const llmQuestion = cleanQ.length >= 5 && cleanQ !== rawNorm ? cleanQ : question;
        if (cleanQ.length < 5 || question.length > 240) {
          return sendJson({ ok: false, reason: 'invalid-input' }, 200, cors);
        }

        // 1. Najprv pozrieme do trvalej Cloudflare KV pamäte (0 tokenov, 0 kreditov)
        if (kv) {
          const cachedRaw = await kv.get(`qa:${targetLang}:${cleanQ}`);
          if (cachedRaw) {
            const cachedEntry = JSON.parse(cachedRaw);
            const voiceKey = hashSpeechText(cachedEntry.answer, targetLang);
            const hasMp3 = targetLang === 'sk' ? Boolean(await kv.get(`mp3:${voiceKey}`, 'arrayBuffer')) : false;
            return sendJson({
              ok: true,
              cachedKb: true,
              entry: cachedEntry,
              voiceKey,
              voiceUrl: hasMp3 ? `${url.origin}/api/voice/${voiceKey}` : null
            }, 200, cors);
          }
        }

        // 2. Ochrana verejných kreditov: limit na IP adresu
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        const allowed = await checkRateLimit(ip, env);
        if (!allowed) {
          return sendJson({ ok: false, reason: 'rate-limited' }, 429, cors);
        }

        // 3. Zavoláme OpenAI gpt-4o-mini
        const aiRes = await askOpenAiForChild(llmQuestion, targetLang, activeSoundName, env);
        if (!aiRes || !aiRes.ok) {
          return sendJson({ ok: false, reason: aiRes?.reason || 'openai-error' }, 200, cors);
        }

        const parsed = aiRes.parsed;
        if (!parsed || !parsed.isValidQuestion || !parsed.answer) {
          return sendJson({ ok: false, reason: 'not-valid-question' }, 200, cors);
        }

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
          return sendJson({ ok: false, reason: 'not-valid-question' }, 200, cors);
        }

        const rawQuestions = [cleanQ, ...(Array.isArray(parsed.questions) ? parsed.questions : [])];
        const sanitizedQuestions = [...new Set(rawQuestions.map(normForKb).filter((q) => q.length >= 5))].slice(0, 5);
        const sanitizedKeywords = [...new Set(
          (Array.isArray(parsed.keywords) ? parsed.keywords : [])
            .map(normForKb)
            .filter((kw) => kw && kw.length >= 4 && kw.includes(' '))
        )].slice(0, 6);

        const voiceKey = hashSpeechText(answer, targetLang);
        const newEntry = {
          id: `kb_ai_${voiceKey.replace(/[^a-z0-9]/g, '')}`,
          category: 'ai-learned',
          soundIds: activeSoundId ? [activeSoundId] : [],
          title: String(parsed.title || question).replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim().slice(0, 80),
          questions: sanitizedQuestions,
          keywords: sanitizedKeywords,
          answer
        };

        // 4. Vygenerujeme Cartesia hlas Kamila Bartka a uložíme text + MP3 do Cloudflare KV
        let voiceUrl = null;
        let voiceDataUrl = null;
        if (targetLang === 'sk') {
          const mp3Buf = await synthesizeWithCartesia(answer, 'sk', env);
          if (mp3Buf) {
            voiceDataUrl = `data:audio/mpeg;base64,${arrayBufferToBase64(mp3Buf)}`;
            if (kv) {
              await kv.put(`mp3:${voiceKey}`, mp3Buf);
              voiceUrl = `${url.origin}/api/voice/${voiceKey}`;
            }
          }
        }

        if (kv) {
          const serialized = JSON.stringify(newEntry);
          await Promise.all(
            sanitizedQuestions.map((q) => kv.put(`qa:${targetLang}:${q}`, serialized))
          );
        }

        return sendJson({
          ok: true,
          cachedKb: false,
          entry: newEntry,
          voiceKey,
          voiceUrl,
          voiceDataUrl
        }, 200, cors);
      } catch (err) {
        return sendJson({ ok: false, error: err.message }, 400, cors);
      }
    }

    return new Response('Počúvajko API Worker beží.', { status: 200, headers: cors });
  }
};
