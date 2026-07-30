# Painel Administrativo — Perfumaria (MVP)

CMS para cadastrar e gerenciar perfumes sem precisar mexer em código.

Stack: **Next.js 14 (App Router) + Supabase (Postgres, Auth, Storage) + Tailwind CSS**, pronto para deploy na **Vercel**.

## O que está incluído nesta versão (MVP)

- Login (Supabase Auth) e proteção de todas as rotas do painel
- **Produtos**: cadastro completo (informações, preço, estoque, fotos com upload, descrição,
  notas olfativas, características, SEO), listagem com busca, edição e exclusão
- **Categorias**: criar, editar, excluir (Masculino, Feminino, Árabe, Importado, ...)
- **Promoções**: preço "de/por" com data de início e fim, por produto
- **Destaques**: marcar/desmarcar perfumes para aparecerem na home
- **Dashboard**: total de perfumes, produtos em promoção, sem estoque, visualizações,
  cliques no WhatsApp, mais visitados
- **Banners**: banner(s) da home com imagem, título, subtítulo e botão
- **Configurações**: telefone/DDD do WhatsApp, mensagem automática, Instagram, Facebook, TikTok

### Fora do MVP (não incluído ainda)

Pedidos, Clientes e Relatórios de vendas dependem de um fluxo de checkout/pedidos que ainda
não existe. O dashboard já reserva o espaço para "Mais Vendidos" assim que esse módulo for
implementado.

Este projeto é **só o painel admin**. A vitrine pública (o site que o cliente final vê) não
está incluída — mas o banco de dados já foi modelado para ser consumido por um frontend público
depois (tabelas com leitura pública liberada via RLS).

## Setup — passo a passo

### 1. Criar o projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto.
2. Em **SQL Editor**, rode o conteúdo de `supabase/migrations/0001_init.sql`.
3. Em seguida, rode `supabase/migrations/0002_storage.sql` (cria o bucket de imagens `perfumes`).

### 2. Criar o usuário admin

No painel do Supabase, vá em **Authentication → Users → Add user** e crie o e-mail/senha que
você vai usar para logar no painel. Não é necessário cadastro público — o CMS é de uso interno.

### 3. Configurar variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha com os dados do seu projeto Supabase
(**Project Settings → API**):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key
```

### 4. Rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` — você será redirecionado para `/login`.

### 5. Deploy na Vercel

1. Suba este projeto para um repositório Git (GitHub/GitLab).
2. Importe o repositório na [Vercel](https://vercel.com).
3. Configure as mesmas variáveis de ambiente (`NEXT_PUBLIC_SUPABASE_URL` e
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`) em **Project Settings → Environment Variables**.
4. Deploy.

## Estrutura do projeto

```
src/
  app/
    login/                  → tela de login
    (admin)/                → área protegida (exige login)
      dashboard/
      produtos/             → lista, /novo, /[id] (editar)
      categorias/
      promocoes/
      destaques/
      banners/
      configuracoes/
  components/                → formulários e componentes de UI
  lib/
    actions/                 → server actions (create/update/delete no Supabase)
    supabase/                → clients (browser, server, middleware)
  types/database.ts          → tipos das tabelas
supabase/migrations/         → SQL para criar o schema no Supabase
```

## Próximos passos sugeridos

- Módulo de **Pedidos** (carrinho, checkout, status do pedido)
- Módulo de **Clientes** (cadastro, histórico de pedidos)
- **Relatórios** de vendas (depende de Pedidos)
- Contador de visualizações (`views_count`) e cliques no WhatsApp (`whatsapp_clicks`) —
  as colunas já existem no banco; falta instrumentar o site público para incrementá-las
- Frontend público (a vitrine da loja) consumindo essas mesmas tabelas
teste