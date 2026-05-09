-- ─── GA — Geração de Adoradores · Schema Supabase ────────────────────────
-- Execute este arquivo no SQL Editor do Supabase

-- Inscritos
create table if not exists inscritos (
  id            bigserial primary key,
  nome          text not null,
  idade         text,
  sexo          text,
  telefone      text not null,
  endereco      text,
  "comoConheceu" text,
  motivacao     text,
  data          timestamptz default now()
);

-- Pedidos
create table if not exists pedidos (
  id        bigserial primary key,
  nome      text not null,
  telefone  text not null,
  total     numeric,
  itens     text,
  data      timestamptz default now()
);

-- Produtos
create table if not exists produtos (
  id        bigserial primary key,
  name      text not null,
  price     numeric,
  image     text,
  emoji     text default '🛍️',
  cat       text,
  "hasSize" boolean default false,
  sizes     text default '[]',
  colors    text default '["#FFFFFF"]',
  "desc"    text,
  badge     text,
  estoque   integer default 0
);

-- Habilitar acesso público (anon key) via RLS
alter table inscritos enable row level security;
alter table pedidos    enable row level security;
alter table produtos   enable row level security;

-- Políticas: permite tudo para anon (ajuste conforme necessidade de segurança)
create policy "allow all inscritos" on inscritos for all to anon using (true) with check (true);
create policy "allow all pedidos"   on pedidos   for all to anon using (true) with check (true);
create policy "allow all produtos"  on produtos  for all to anon using (true) with check (true);
