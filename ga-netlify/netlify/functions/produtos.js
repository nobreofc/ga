// ─── netlify/functions/produtos.js ─────────────────────────────────────────
// Nota: upload de imagens via multipart não é suportado em Netlify Functions
// (body limit 6MB, sem disco persistente). Imagens devem ser enviadas como
// base64 ou URLs externas (ex: Cloudinary). Aqui suportamos ambos os casos.
const { query } = require('./db');

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function parseArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim()) {
    try { return JSON.parse(value); } catch (e) { return value.split(',').map(v => v.trim()).filter(Boolean); }
  }
  return [];
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }

  try {
    // ── GET ──────────────────────────────────────────────────────────────
    if (event.httpMethod === 'GET') {
      const data = await query('produtos', 'GET', null, '?order=id.asc');
      // Parse arrays stored as JSON strings in Postgres
      const parsed = data.map(p => ({
        ...p,
        sizes: parseArray(p.sizes),
        colors: parseArray(p.colors),
        hasSize: p.hasSize === true || p.hasSize === 'true',
      }));
      return { statusCode: 200, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify(parsed) };
    }

    const body = JSON.parse(event.body || '{}');

    // ── POST ─────────────────────────────────────────────────────────────
    if (event.httpMethod === 'POST') {
      const { name, price, image, emoji, cat, hasSize, sizes, colors, desc, badge, estoque } = body;
      if (!name || !price || !cat) {
        return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Nome, preço e categoria são obrigatórios' }) };
      }
      const sizeArray = parseArray(sizes);
      const colorArray = parseArray(colors);
      const produto = {
        name,
        price: Number(price),
        image: image || '',
        emoji: emoji || '🛍️',
        cat,
        hasSize: sizeArray.length > 0 || hasSize === true || hasSize === 'true',
        sizes: JSON.stringify(sizeArray),
        colors: JSON.stringify(colorArray.length ? colorArray : ['#FFFFFF']),
        desc: p["desc"] || desc || '',
        badge: badge || '',
        estoque: Number(estoque) || 0,
      };
      const result = await query('produtos', 'POST', produto);
      return { statusCode: 201, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Produto salvo!', produto: result[0] || produto }) };
    }

    // ── PUT ──────────────────────────────────────────────────────────────
    if (event.httpMethod === 'PUT') {
      const { oldName, name, price, image, emoji, cat, hasSize, sizes, colors, desc, badge, estoque } = body;
      if (!oldName || !name || !price || !cat) {
        return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'oldName, nome, preço e categoria são obrigatórios' }) };
      }
      const sizeArray = parseArray(sizes);
      const colorArray = parseArray(colors);
      const produto = {
        name,
        price: Number(price),
        image: image || '',
        emoji: emoji || '🛍️',
        cat,
        hasSize: sizeArray.length > 0 || hasSize === true || hasSize === 'true',
        sizes: JSON.stringify(sizeArray),
        colors: JSON.stringify(colorArray.length ? colorArray : ['#FFFFFF']),
        desc: p["desc"] || desc || '',
        badge: badge || '',
        estoque: Number(estoque) || 0,
      };
      await query('produtos', 'PATCH', produto, `?name=eq.${encodeURIComponent(oldName)}`);
      return { statusCode: 200, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Produto atualizado!', produto }) };
    }

    // ── DELETE ───────────────────────────────────────────────────────────
    if (event.httpMethod === 'DELETE') {
      const { name } = body;
      if (!name) {
        return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Nome do produto é obrigatório' }) };
      }
      await query('produtos', 'DELETE', null, `?name=eq.${encodeURIComponent(name)}`);
      return { statusCode: 200, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Produto removido.' }) };
    }

    return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: 'Método não permitido' }) };
  } catch (err) {
    console.error('[produtos]', err.message);
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: err.message }) };
  }
};
