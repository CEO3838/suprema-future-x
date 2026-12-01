-- ============================================================================
-- SUPREMA FUTURE X · Database Supabase (copia di sicurezza del CRM Google)
-- Incolla tutto in Supabase → SQL Editor → New query → Run
-- ============================================================================

-- 1) Profilo unico per persona (una riga per email)
create table if not exists public.leads (
  email            text primary key,
  protocollo       text,
  id_code          text,
  nome             text,
  whatsapp         text,
  citta            text,
  azienda          text,
  categorie        text,
  percorsi         text,
  punti_totali     integer default 0,
  stato            text default 'IN_LAVORAZIONE',
  creato_il        timestamptz default now(),
  aggiornato_il    timestamptz default now()
);

-- 2) Cronologia di ogni richiesta (ogni modulo Tally compilato)
create table if not exists public.richieste (
  id               bigint generated always as identity primary key,
  ricevuta_il      timestamptz default now(),
  protocollo       text,
  email            text,
  nome             text,
  whatsapp         text,
  citta            text,
  categoria        text,      -- CONFERENZA_GRATUITA, PROVA_GRATUITA, CORSO_ACADEMY, PROMO_ECOMMERCE, GOLD_CARD_FEDELTA, NEWSLETTER, FEEDBACK
  percorso         text,
  form_id          text,
  fascia           text,
  importo          text,
  punti_aggiunti   integer default 0,
  note             text,
  chiave           text unique   -- impronta unica: impedisce i doppioni
);
alter table public.richieste add column if not exists chiave text unique;
create index if not exists richieste_email_idx on public.richieste (email);
create index if not exists richieste_categoria_idx on public.richieste (categoria);

-- 3) Gold Card
create table if not exists public.goldcard (
  card_id          text primary key,
  email            text,
  titolare         text,
  punti            integer default 0,
  stato            text,
  aggiornato_il    timestamptz default now()
);

-- 4) Sicurezza: nessuno legge o scrive dall'esterno.
--    Solo lo script Google (con la chiave segreta) può scrivere.
alter table public.leads     enable row level security;
alter table public.richieste enable row level security;
alter table public.goldcard  enable row level security;
