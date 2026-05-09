// ─── db.js — camada de dados usando Supabase ───────────────────────────────
// Supabase oferece Postgres gratuito, acessível via REST sem driver especial.

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY; // anon/service-role key

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.warn('[db] Variáveis SUPABASE_URL / SUPABASE_KEY não configuradas.');
}

async function query(table, method = 'GET', body = null, params = '') {
  const url = `${SUPABASE_URL}/rest/v1/${table}${params}`;
  const headers = {
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    'Prefer': method === 'POST' ? 'return=representation' : 'return=representation'
  };

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(url, options);
  const text = await res.text();

  if (!res.ok) {
    throw new Error(`Supabase [${method} ${table}]: ${res.status} — ${text}`);
  }

  return text ? JSON.parse(text) : [];
}

module.exports = { query };
