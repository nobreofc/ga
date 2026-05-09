// ─── netlify/functions/inscritos.js ────────────────────────────────────────
const { query } = require('./db');

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }

  try {
    // ── GET ──────────────────────────────────────────────────────────────
    if (event.httpMethod === 'GET') {
      const data = await query('inscritos', 'GET', null, '?order=id.desc');
      return { statusCode: 200, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify(data) };
    }

    // ── POST ─────────────────────────────────────────────────────────────
    if (event.httpMethod === 'POST') {
      const { nome, idade, sexo, telefone, endereco, comoConheceu, motivacao } = JSON.parse(event.body || '{}');
      if (!nome || !idade || !telefone) {
        return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Nome, idade e telefone são obrigatórios' }) };
      }
      const row = { nome, idade, sexo, telefone, endereco, comoConheceu, motivacao, data: new Date().toISOString() };
      const result = await query('inscritos', 'POST', row);
      return { statusCode: 201, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Inscrição salva!', data: result }) };
    }

    // ── DELETE ───────────────────────────────────────────────────────────
    if (event.httpMethod === 'DELETE') {
      const { nome, telefone } = JSON.parse(event.body || '{}');
      if (!nome || !telefone) {
        return { statusCode: 400, headers: CORS, body: JSON.stringify({ error: 'Nome e telefone são obrigatórios' }) };
      }
      await query('inscritos', 'DELETE', null, `?nome=eq.${encodeURIComponent(nome)}&telefone=eq.${encodeURIComponent(telefone)}`);
      return { statusCode: 200, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Inscrito removido.' }) };
    }

    return { statusCode: 405, headers: CORS, body: JSON.stringify({ error: 'Método não permitido' }) };
  } catch (err) {
    console.error('[inscritos]', err.message);
    return { statusCode: 500, headers: CORS, body: JSON.stringify({ error: err.message }) };
  }
};
