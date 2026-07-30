-- =========================================================
-- Painel Administrativo de Perfumaria — schema inicial
-- Execute este arquivo no SQL Editor do Supabase
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------
-- CATEGORIAS
-- ---------------------------------------------------------
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- PRODUTOS (perfumes)
-- ---------------------------------------------------------
create table if not exists products (
  id uuid primary key default gen_random_uuid(),

  -- Informações
  name text not null,
  brand text not null,
  category_id uuid references categories(id) on delete set null,
  volume_ml integer,
  sku text,
  barcode text,

  -- Preço
  purchase_price numeric(10,2),
  sale_price numeric(10,2) not null default 0,
  promo_price numeric(10,2),
  promo_start date,
  promo_end date,
  installments_text text, -- ex: "10x de R$ 29,90 sem juros"

  -- Estoque
  stock_qty integer not null default 0,
  stock_min integer not null default 0,
  available boolean not null default true,

  -- Descrição
  description text,
  olfactory_family text,
  top_notes text,
  heart_notes text,
  base_notes text,
  occasion text,
  longevity text,   -- tempo de fixação
  projection text,

  -- Características (checkboxes)
  is_original boolean not null default true,
  is_imported boolean not null default false,
  is_masculine boolean not null default false,
  is_feminine boolean not null default false,
  is_unisex boolean not null default false,
  is_launch boolean not null default false,
  is_promo boolean not null default false,
  is_bestseller boolean not null default false,
  is_featured boolean not null default false,

  -- SEO
  seo_title text,
  seo_description text,
  seo_keywords text,

  -- Métricas (incrementadas pelo site público)
  views_count integer not null default 0,
  whatsapp_clicks integer not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on products(category_id);
create index if not exists idx_products_featured on products(is_featured);
create index if not exists idx_products_promo on products(is_promo);
create index if not exists idx_products_name on products using gin (to_tsvector('portuguese', name || ' ' || brand));

-- ---------------------------------------------------------
-- IMAGENS DO PRODUTO
-- ---------------------------------------------------------
create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  is_main boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product on product_images(product_id);

-- ---------------------------------------------------------
-- BANNERS
-- ---------------------------------------------------------
create table if not exists banners (
  id uuid primary key default gen_random_uuid(),
  image_url text,
  title text,
  subtitle text,
  button_text text,
  button_link text,
  active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- CONFIGURAÇÕES (linha única)
-- ---------------------------------------------------------
create table if not exists settings (
  id integer primary key default 1,
  whatsapp_ddd text,
  whatsapp_phone text,
  whatsapp_message_template text default 'Olá! Tenho interesse no perfume: {{Nome}}. Preço: {{Preço}}',
  instagram_url text,
  facebook_url text,
  tiktok_url text,
  updated_at timestamptz not null default now(),
  constraint settings_singleton check (id = 1)
);

insert into settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on products;
create trigger trg_products_updated_at before update on products
  for each row execute function set_updated_at();

drop trigger if exists trg_banners_updated_at on banners;
create trigger trg_banners_updated_at before update on banners
  for each row execute function set_updated_at();

drop trigger if exists trg_settings_updated_at on settings;
create trigger trg_settings_updated_at before update on settings
  for each row execute function set_updated_at();

-- ---------------------------------------------------------
-- RLS: painel usa a service role (server actions) e a loja
-- pública (se existir) só precisa de leitura.
-- ---------------------------------------------------------
alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table banners enable row level security;
alter table settings enable row level security;

-- Leitura pública (para a loja/frontend público consumir o catálogo)
create policy "public read categories" on categories for select using (true);
create policy "public read products" on products for select using (true);
create policy "public read product_images" on product_images for select using (true);
create policy "public read banners" on banners for select using (active = true);
create policy "public read settings" on settings for select using (true);

-- Escrita apenas para usuários autenticados (login do painel admin)
create policy "auth write categories" on categories for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth write products" on products for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth write product_images" on product_images for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth write banners" on banners for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "auth write settings" on settings for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Categorias iniciais sugeridas
insert into categories (name, slug) values
  ('Masculino', 'masculino'),
  ('Feminino', 'feminino'),
  ('Árabe', 'arabe'),
  ('Importado', 'importado')
on conflict (slug) do nothing;
