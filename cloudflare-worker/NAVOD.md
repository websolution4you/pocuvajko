# Nasadenie Počúvajko AI API na Cloudflare Workers (Variant 1 — 0 € hosting)

Web **pocuvajko.sk** ostáva na GitHub Pages bez akejkoľvek zmeny DNS. Tento Worker bezpečne drží tvoje API kľúče a ukladá nové odpovede aj s MP3 hlasom do bezplatnej Cloudflare KV pamäte.

## Krok 1: Vytvorenie KV pamäte (cache otázok a MP3 hlasov)
1. Prihlás sa na [dash.cloudflare.com](https://dash.cloudflare.com) (účet zadarmo).
2. V ľavom menu klikni na **Storage & Databases → KV**.
3. Klikni **Create a namespace**, pomenuj ho `POCUVAJKO_KV` a potvrď.

## Krok 2: Vytvorenie Workera
1. V ľavom menu klikni na **Workers & Pages → Create → Create Worker**.
2. Pomenuj ho `pocuvajko-api` a klikni **Deploy**.
3. Klikni **Edit code**, zmaž ukážkový kód a vlož celý obsah súboru **`cloudflare-worker/worker.js`**.
4. Vpravo hore klikni **Deploy**.

## Krok 3: Pripojenie tajných API kľúčov a KV pamäte
Vo svojom Workerovi `pocuvajko-api` otvor kartu **Settings**:

1. **Bindings → Add → KV Namespace**:
   - Variable name: `POCUVAJKO_KV` *(presne takto veľkými písmenami)*
   - KV Namespace: vyber `POCUVAJKO_KV` a ulož.
2. **Variables and Secrets → Add** *(vždy zaškrtni typ **Secret**, aby neboli čitateľné)*:
   - `OPENAI_API_KEY` = tvoj kľúč z `.env` (`sk-proj-...`)
   - `CARTESIA_API_KEY` = tvoj kľúč z `.env`
   - `CARTESIA_VOICE_ID` = `f9ae9c27-89ed-4611-8e1f-73acb86e539c`
   - `CARTESIA_MODEL_ID` = `sonic-3.6`
   - `OPENAI_MODEL` = `gpt-4o-mini`

## Krok 4: Prepojenie s Počúvajkom
1. Skopíruj adresu svojho Workera (vyzerá napr. takto: `https://pocuvajko-api.tvoje-meno.workers.dev`).
2. V súbore `js/rag-engine.js` ju vlož do `PRODUCTION_AI_ENDPOINT` na jeden riadok (napr. `'https://pocuvajko-api.tvoje-meno.workers.dev/api/ask'`).
3. Pushni zmeny na GitHub — od tej chvíle bude živé OpenAI + tvoj Cartesia hlas fungovať na `https://pocuvajko.sk` pre každého návštevníka!
