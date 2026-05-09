# GA — Geração de Adoradores · Deploy Netlify

Este projeto usa **Netlify** para hospedar o frontend e as funções serverless, e **Supabase** como banco de dados gratuito (PostgreSQL).

---

## Estrutura

```
ga-netlify/
├── netlify.toml                # Configuração do Netlify (redirects /api/* → functions)
├── package.json
├── .env.example
├── public/                     # Arquivos estáticos servidos pelo Netlify
│   ├── index.html              # Site principal (ga-geracao-adoradores)
│   ├── admin.html              # Painel administrativo
│   └── produtos.js             # Helper de produtos
└── netlify/
    └── functions/              # Funções serverless (substituem o Express)
        ├── db.js               # Camada Supabase
        ├── inscritos.js        # GET / POST / DELETE /api/inscritos
        ├── pedidos.js          # GET / POST /api/pedidos
        ├── produtos.js         # GET / POST / PUT / DELETE /api/produtos
        └── health.js           # GET /health
```

---

## 1 · Criar o banco no Supabase

1. Acesse **https://supabase.com** e crie uma conta gratuita
2. Crie um novo **Project** (anote a senha do banco)
3. Abra o **SQL Editor** e execute:

```sql
-- Inscritos
create table if not exists inscritos (
  id          bigserial primary key,
  nome        text not null,
  idade       text,
  sexo        text,
  telefone    text not null,
  endereco    text,
  "comoConheceu" text,
  motivacao   text,
  data        timestamptz default now()
);

-- Pedidos
create table if not exists pedidos (
  id          bigserial primary key,
  nome        text not null,
  telefone    text not null,
  total       numeric,
  itens       text,
  data        timestamptz default now()
);

-- Produtos
create table if not exists produtos (
  id          bigserial primary key,
  name        text not null,
  price       numeric,
  image       text,
  emoji       text default '🛍️',
  cat         text,
  "hasSize"   boolean default false,
  sizes       text default '[]',
  colors      text default '["#FFFFFF"]',
  desc        text,
  badge       text,
  estoque     integer default 0
);
```

4. Vá em **Project Settings → API** e copie:
   - **Project URL** → será o `SUPABASE_URL`
   - **anon public** key → será o `SUPABASE_KEY`

---

## 2 · Deploy no Netlify

### Opção A — Via GitHub (recomendado)

1. Coloque esta pasta no GitHub (crie um repositório)
2. Acesse **https://app.netlify.com** → "Add new site" → "Import an existing project"
3. Conecte seu repositório
4. Configure:
   - **Publish directory:** `public`
   - **Functions directory:** `netlify/functions`
5. Vá em **Site settings → Environment variables** e adicione:
   ```
   SUPABASE_URL   =  https://SEU-PROJETO.supabase.co
   SUPABASE_KEY   =  sua-anon-key-aqui
   ```
6. Clique em **Deploy site** ✅

### Opção B — Via Netlify CLI (arrastar e soltar)

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir public
```

---

## 3 · Testar localmente

```bash
# Instale a CLI do Netlify
npm install

# Crie o arquivo .env com suas credenciais
cp .env.example .env
# (edite o .env com seus dados do Supabase)

# Rode localmente
npx netlify dev
```

Acesse:
- `http://localhost:8888/` — site principal
- `http://localhost:8888/admin.html` — painel admin
- `http://localhost:8888/health` — health check

---

## Login Admin

- **Usuário:** `admin`
- **Senha:** `ga2025`

---

## Observações sobre Imagens de Produtos

O Netlify Functions **não tem disco persistente**, então imagens de produtos podem ser:

1. **URL externa** — Cole a URL no campo "Ou cole uma URL de imagem..." (recomendado)
   - Use serviços gratuitos como [Imgur](https://imgur.com), [Cloudinary](https://cloudinary.com) (free tier), ou Google Drive (link público)
2. **Upload direto** — O arquivo é convertido para base64 e salvo no banco (funciona para imagens pequenas)

---

## APIs disponíveis

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/inscritos` | Lista inscritos |
| POST | `/api/inscritos` | Cria inscrição |
| DELETE | `/api/inscritos` | Remove inscrito |
| GET | `/api/pedidos` | Lista pedidos |
| POST | `/api/pedidos` | Cria pedido |
| GET | `/api/produtos` | Lista produtos |
| POST | `/api/produtos` | Cria produto |
| PUT | `/api/produtos` | Atualiza produto |
| DELETE | `/api/produtos` | Remove produto |
| GET | `/health` | Status da API |
