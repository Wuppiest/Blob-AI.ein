/* =========================================================
   Blob-AI Server — Cloudflare Worker (kostenlos)

   Aufgabe: Hält die API-Keys geheim und leitet Chat-Anfragen
   der App an die KI-Anbieter weiter. Die Keys stehen NICHT in
   diesem Code, sondern als "Secrets" im Cloudflare-Dashboard
   (Name siehe PROVIDERS → key, z. B. GROQ_API_KEY).

   Ein Modell erscheint in der App nur, wenn der Key seines
   Anbieters eingetragen ist.
   ========================================================= */

// ---- Modelle, die in der App zur Auswahl stehen -----------------
// id:          interne Kennung (nicht ändern, sobald benutzt)
// name:        Anzeigename in der App
// provider:    Schlüssel aus PROVIDERS
// model:       exakte Modell-ID beim Anbieter
const MODELS = [
  {
    id: 'schnell',
    name: 'Blob Schnell',
    description: 'Blitzschnelle Antworten für den Alltag',
    provider: 'groq',
    model: 'llama-3.3-70b-versatile',
  },
  {
    id: 'pro',
    name: 'Blob Pro',
    description: 'Denkt gründlicher – für Lernstoff & schwere Aufgaben',
    provider: 'groq',
    model: 'openai/gpt-oss-120b',
  },
  {
    id: 'flash',
    name: 'Blob Flash',
    description: 'Vielseitig, mit viel Allgemeinwissen',
    provider: 'gemini',
    model: 'gemini-flash-latest',
  },
  {
    id: 'frei',
    name: 'Blob Frei',
    description: 'Wählt automatisch ein freies Modell',
    provider: 'openrouter',
    model: 'openrouter/free',
  },
];

// ---- Anbieter (alle OpenAI-kompatibel) --------------------------
const PROVIDERS = {
  groq:       { url: 'https://api.groq.com/openai/v1/chat/completions', key: 'GROQ_API_KEY' },
  gemini:     { url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', key: 'GEMINI_API_KEY' },
  openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', key: 'OPENROUTER_API_KEY',
                headers: { 'X-Title': 'Blob-AI' } },
  mistral:    { url: 'https://api.mistral.ai/v1/chat/completions', key: 'MISTRAL_API_KEY' },
  cerebras:   { url: 'https://api.cerebras.ai/v1/chat/completions', key: 'CEREBRAS_API_KEY' },
};

// ---- Schutz vor Missbrauch -------------------------------------
const LIMITS = {
  maxMessages: 40,     // so viele Nachrichten gehen höchstens mit (älteste fliegen raus)
  maxChars: 48000,     // Gesamtlänge des Verlaufs in Zeichen
  maxTokens: 4096,     // maximale Länge einer Antwort
};

/* ========================================================= */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowed = originAllowed(origin, env);
    const cors = {
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    };
    if (allowed) cors['Access-Control-Allow-Origin'] = '*';

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!allowed) return json({ error: 'Zugriff von dieser Seite nicht erlaubt.' }, 403, cors);

    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/' && request.method === 'GET') {
      return json({ name: 'Blob-AI Server', ok: true, models: availableModels(env).length }, 200, cors);
    }

    if (path === '/models' && request.method === 'GET') {
      const models = availableModels(env).map(({ id, name, description }) => ({ id, name, description }));
      return json({ models }, 200, cors);
    }

    if (path === '/chat' && request.method === 'POST') {
      return handleChat(request, env, cors);
    }

    return json({ error: 'Nicht gefunden.' }, 404, cors);
  },
};

async function handleChat(request, env, cors) {
  let body;
  try { body = await request.json(); } catch (_) {
    return json({ error: 'Ungültige Anfrage.' }, 400, cors);
  }

  const model = availableModels(env).find(m => m.id === body?.model);
  if (!model) return json({ error: 'Dieses Modell ist gerade nicht verfügbar.' }, 400, cors);

  const messages = cleanMessages(body.messages);
  if (!messages.some(m => m.role === 'user')) return json({ error: 'Keine Nachricht gesendet.' }, 400, cors);

  const provider = PROVIDERS[model.provider];
  let upstream;
  try {
    upstream = await fetch(provider.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + env[provider.key],
        ...(provider.headers || {}),
      },
      body: JSON.stringify({
        model: model.model,
        messages,
        stream: true,
        max_tokens: LIMITS.maxTokens,
        ...(model.params || {}),
      }),
    });
  } catch (_) {
    return json({ error: 'Der KI-Anbieter ist gerade nicht erreichbar.' }, 502, cors);
  }

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => '');
    console.log('Anbieter-Fehler', model.provider, upstream.status, detail.slice(0, 500));
    return json({ error: friendlyError(upstream.status) }, 502, cors);
  }

  return new Response(upstream.body, {
    status: 200,
    headers: { ...cors, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' },
  });
}

/* ---------- Hilfsfunktionen ---------- */

function availableModels(env) {
  return MODELS.filter(m => PROVIDERS[m.provider] && env[PROVIDERS[m.provider].key]);
}

// Optional: Variable ALLOWED_ORIGINS im Dashboard, z. B.
// "https://wuppiest.github.io,null"  ("null" = lokal geöffnete HTML-Datei)
function originAllowed(origin, env) {
  const list = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!list.length) return true;
  return list.includes(origin === null ? 'null' : origin);
}

function cleanMessages(input) {
  if (!Array.isArray(input)) return [];
  let msgs = input
    .filter(m => m && ['system', 'user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.slice(0, LIMITS.maxChars) }));

  const system = msgs.filter(m => m.role === 'system').slice(0, 1);
  let rest = msgs.filter(m => m.role !== 'system').slice(-LIMITS.maxMessages);
  const size = () => [...system, ...rest].reduce((n, m) => n + m.content.length, 0);
  while (rest.length > 1 && size() > LIMITS.maxChars) rest.shift();
  return [...system, ...rest];
}

function friendlyError(status) {
  if (status === 429) return 'Das Gratis-Limit dieses Modells ist gerade erreicht. Versuch es gleich nochmal oder wähle ein anderes Modell.';
  if (status === 401 || status === 403) return 'Der API-Key für dieses Modell ist ungültig oder abgelaufen.';
  if (status === 404) return 'Das Modell wurde beim Anbieter nicht gefunden (Modell-ID prüfen).';
  if (status === 400) return 'Der Anbieter hat die Anfrage abgelehnt (evtl. ist der Chat zu lang).';
  return 'Der KI-Anbieter hat einen Fehler gemeldet (' + status + '). Versuch es gleich nochmal.';
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
  });
}
