// ─── netlify/functions/pedidos.js ──────────────────────────────────────────
const { query } = require('./db');

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }

  try {
    // ── GET ──────────────────────────────────────────────────────────────
    if (event.httpMethod === 'GET') {
      const data = await query('pedidos', 'GET', null, '?order=id.desc');
      return { statusCode: 200, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify(data) };
    }

    // ── POST ─────────────────────────────────────────────────────────────
    if (event.httpMethod === 'POST') {
      const { nome, telefone, total, itens } = JSON.parse(event.body || '{}');
      if (!nome || !telefone || total == null || !itens) {
        return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Dados de pedido incompletos' }) };
      }
      const row = { nome, telefone, total, itens, data: new Date().toISOString() };
      const result = await query('pedidos', 'POST', row);
      return { statusCode: 201, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Pedido salvo!', data: result }) };
    }

    return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: 'Método não permitido' }) };
  } catch (err) {
    console.error('[pedidos]', err.message);
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: err.message }) };
  }
};
