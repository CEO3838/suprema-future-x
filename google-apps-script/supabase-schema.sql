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

-- ============================================================================
-- V34 · Blocco 1 (gia applicato sul progetto il 2 dicembre 2026)
-- approvazioni, agenti, agenti_log, agenti_addestramento_storico, impostazioni
-- ============================================================================
create table if not exists public.approvazioni (id bigint generated always as identity primary key, creato_il timestamptz default now(), tipo text not null, titolo text not null, dettagli text, origine text, riferimento text, stato text not null default 'in_attesa' check (stato in ('in_attesa','approvato','rifiutato','annullato')), deciso_il timestamptz, nota_ceo text, chiave text unique);
create table if not exists public.agenti (id text primary key, nome text not null, ruolo text, scopo text, passi jsonb default '[]'::jsonb, limiti text, input jsonb default '[]'::jsonb, compiti jsonb default '[]'::jsonb, addestramento text, modello text default 'claude-haiku-5-5', attivo boolean default true, ordine int default 0, aggiornato_il timestamptz default now());
create table if not exists public.agenti_log (id bigint generated always as identity primary key, creato_il timestamptz default now(), agente_id text references public.agenti(id) on delete set null, tipo text default 'prova', domanda text, risposta text, modello text, token_in int default 0, token_out int default 0, costo_usd numeric(10,5) default 0, esito text);
create table if not exists public.agenti_addestramento_storico (id bigint generated always as identity primary key, creato_il timestamptz default now(), agente_id text references public.agenti(id) on delete cascade, testo text);
create table if not exists public.impostazioni (chiave text primary key, valore jsonb not null, descrizione text, aggiornato_il timestamptz default now());
alter table public.approvazioni enable row level security;
alter table public.agenti enable row level security;
alter table public.agenti_log enable row level security;
alter table public.agenti_addestramento_storico enable row level security;
alter table public.impostazioni enable row level security;

-- ===================== BLOCCO 2 · Corsisti, Programmi, Finanza (già applicato) =====================
create table if not exists public.corsisti (id bigint generated always as identity primary key, creato_il timestamptz default now(), aggiornato_il timestamptz default now(), codice text unique, nome text not null, email text unique, whatsapp text, citta text, percorso text default 'prova', stato text default 'attivo' check (stato in ('attivo','in_prova','sospeso','completato','ritirato','borsa')), data_inizio date, scadenza date, livello int default 1, punti int default 0, incontri_fatti int default 0, gold_card text, protocollo text, note text);
create table if not exists public.corsisti_eventi (id bigint generated always as identity primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete cascade, testo text not null);
create table if not exists public.compiti (id bigint generated always as identity primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete cascade, modulo text, titolo text not null, stato text default 'da_fare' check (stato in ('da_fare','fatto','letto')), voto numeric(4,1), consegnato_il timestamptz, note text);
create table if not exists public.programmi (id text primary key, nome text not null, giorni int, descrizione text, cosa_impari jsonb default '[]'::jsonb, moduli jsonb default '[]'::jsonb, checklist jsonb default '[]'::jsonb, pubblicato boolean default false, ordine int default 0, aggiornato_il timestamptz default now());
create table if not exists public.finanza_movimenti (id bigint generated always as identity primary key, creato_il timestamptz default now(), data date not null default current_date, descrizione text not null, tipo text not null check (tipo in ('entrata','uscita')), importo numeric(12,2) not null default 0, categoria text, metodo text, riferimento text);
create table if not exists public.scadenze_fiscali (id bigint generated always as identity primary key, titolo text not null, data date, stato text default 'da_fare' check (stato in ('da_fare','fatto','non_dovuto')), note text);
create index if not exists compiti_corsista_idx on public.compiti (corsista_id);
create index if not exists eventi_corsista_idx on public.corsisti_eventi (corsista_id, creato_il desc);
create index if not exists movimenti_data_idx on public.finanza_movimenti (data desc);
alter table public.corsisti enable row level security;
alter table public.corsisti_eventi enable row level security;
alter table public.compiti enable row level security;
alter table public.programmi enable row level security;
alter table public.finanza_movimenti enable row level security;
alter table public.scadenze_fiscali enable row level security;

-- ===================== BLOCCO 3 · Social, Materiali, Radio (già applicato) =====================
create table if not exists public.social_post (id bigint generated always as identity primary key, creato_il timestamptz default now(), aggiornato_il timestamptz default now(), data_pubblicazione timestamptz, canale text default 'instagram', titolo text not null, testo text, hashtag text, media_url text, stato text default 'bozza' check (stato in ('idea','bozza','da_approvare','approvato','pubblicato','scartato')), agente text, note text);
create index if not exists social_data_idx on public.social_post (data_pubblicazione);
create table if not exists public.materiali (id bigint generated always as identity primary key, creato_il timestamptz default now(), aggiornato_il timestamptz default now(), tipo text not null check (tipo in ('foto','video','testo','slide','pdf')), categoria text default 'generale', titolo text not null, descrizione text, url text, anteprima_url text, drive_id text, youtube_id text, pubblico boolean default false, ordine int default 0);
create index if not exists materiali_tipo_idx on public.materiali (tipo, ordine);
create table if not exists public.radio_brani (id int primary key check (id between 1 and 13), titolo text, artista text default 'Suprema Future X', url text, sezione text, attivo boolean default false);
insert into public.radio_brani (id, sezione) select g, 'Sezione ' || lpad(g::text, 2, '0') from generate_series(1,13) g on conflict (id) do nothing;
alter table public.social_post enable row level security;
alter table public.materiali enable row level security;
alter table public.radio_brani enable row level security;

-- ===================== BLOCCO 4 · Posta e Privato CEO (già applicato) =====================
create table if not exists public.posta_allarmi (id bigint generated always as identity primary key, creato_il timestamptz default now(), ricevuta_il timestamptz, mittente text, oggetto text, estratto text, parole text, thread_id text unique, link text, stato text default 'nuovo' check (stato in ('nuovo','visto','gestito')));
create index if not exists posta_stato_idx on public.posta_allarmi (stato, ricevuta_il desc);
create table if not exists public.ceo_privato (id bigint generated always as identity primary key, creato_il timestamptz default now(), aggiornato_il timestamptz default now(), tipo text not null default 'nota' check (tipo in ('nota','decisione','agenda','documento')), titolo text not null, testo text, quando timestamptz, stato text default 'aperto' check (stato in ('aperto','fatto','archiviato')), etichette text, link text, fissato boolean default false);
create index if not exists privato_tipo_idx on public.ceo_privato (tipo, quando);
alter table public.posta_allarmi enable row level security;
alter table public.ceo_privato enable row level security;

-- ===================== BLOCCO 5 · Rete Leader (già applicato) =====================
create table if not exists public.leader (id text primary key check (id ~ '^[a-z0-9-]{3,40}$'), creato_il timestamptz default now(), aggiornato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete set null, nome text not null, titolo text, bio text, foto_url text, citta text, whatsapp text, email_pubblica text, percorso text check (percorso in ('premium','enterprise')), stato text default 'bozza' check (stato in ('bozza','attiva','sospesa','chiusa')), codice_accettato_il timestamptz);
create table if not exists public.bacheca (id bigint generated always as identity primary key, creato_il timestamptz default now(), titolo text not null, testo text, link text, pubblicato boolean default false, scade_il date);
create table if not exists public.premi (id bigint generated always as identity primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete set null, beneficiario text, tipo text not null check (tipo in ('weekend_hotel','corso_gold','altro')), motivo text, stato text default 'assegnato' check (stato in ('assegnato','carta_dono','consegnato','annullato')), carta_codice text unique, carta_destinatario text, carta_firmata_il timestamptz, note text);
create table if not exists public.incontri_leader (id bigint generated always as identity primary key, quando timestamptz not null, titolo text default 'Incontro settimanale leader', link_meet text, ordine_giorno text, note text, presenze jsonb default '[]'::jsonb);
alter table public.leader enable row level security;
alter table public.bacheca enable row level security;
alter table public.premi enable row level security;
alter table public.incontri_leader enable row level security;

-- ===================== BLOCCO 6 · Rapporti di Alison (già applicato il 2 dicembre) =====================
create table if not exists public.rapporti_alison (id bigint generated always as identity primary key, creato_il timestamptz default now(), fascia text, tipo text default 'automatico' check (tipo in ('automatico','manuale','prova')), periodo_da timestamptz, periodo_a timestamptz, testo text, commento text, dati jsonb default '{}'::jsonb, email_ok boolean default false, telegram_ok boolean default false);
create index if not exists rapporti_creato_idx on public.rapporti_alison (creato_il desc);
alter table public.rapporti_alison enable row level security;
-- impostazioni.rapporti_alison: aggiunti i campi attivi, email, telegram, commento_ai (tutti true)

-- ===================== BLOCCO 6 · Gold Card automatica (già applicato il 2 dicembre) =====================
-- Le card del generatore hanno card_id = codice SFX ("SFX 00002"…); le vecchie righe con card_id = protocollo restano come registro punti.
alter table public.goldcard add column if not exists livello text default 'gold';
alter table public.goldcard add column if not exists corsista_id bigint references public.corsisti(id) on delete set null;
alter table public.goldcard add column if not exists protocollo text;
alter table public.goldcard add column if not exists richiesta_il timestamptz default now();
alter table public.goldcard add column if not exists emessa_il timestamptz;
alter table public.goldcard add column if not exists inviata_il timestamptz;
create index if not exists goldcard_email_idx on public.goldcard (email);

-- ===================== V44 · Punti, premi, Diventa leader, Testimonianze (già applicato il 2 dicembre) =====================
create table if not exists public.punti_movimenti (id bigint generated always as identity primary key, creato_il timestamptz default now(), card_id text, email text, punti int not null, tipo text default 'bonus' check (tipo in ('bonus','regola','correzione')), motivo text, totale_dopo int);
create index if not exists punti_mov_card_idx on public.punti_movimenti (card_id, creato_il desc);
alter table public.punti_movimenti enable row level security;
create table if not exists public.testimonianze (id bigint generated always as identity primary key, creato_il timestamptz default now(), nome text not null, citta text, percorso text, stelle int check (stelle between 1 and 5), testo text not null, stato text default 'da_controllare' check (stato in ('pubblicata','da_controllare','bloccata','nascosta')), motivo text, visitatore text);
create index if not exists testimonianze_stato_idx on public.testimonianze (stato, creato_il desc);
alter table public.testimonianze enable row level security;
-- impostazioni nuove: punti_regole, premi_catalogo, diventa_leader (formato { attivo, bozza, versione, approvato_il, precedente })

-- ===================== V45 · Area Corsisti, Suprema Point (già applicato il 2 dicembre) =====================
create table if not exists public.incontri (id bigint generated always as identity primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete cascade, quando timestamptz, durata_min int default 50, stato text default 'richiesto' check (stato in ('richiesto','confermato','fatto','annullato')), link_meet text, nota_corsista text, nota_ceo text);
create table if not exists public.messaggi (id bigint generated always as identity primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete cascade, da text not null check (da in ('ceo','corsista','sistema')), testo text not null, letto boolean default false);
create table if not exists public.lezioni (id bigint generated always as identity primary key, creato_il timestamptz default now(), percorso text, titolo text not null, quando timestamptz, link_meet text, note text);
create table if not exists public.scheda_settimanale (id bigint generated always as identity primary key, corsista_id bigint references public.corsisti(id) on delete cascade, settimana date not null, dati jsonb default '{}'::jsonb, aggiornato_il timestamptz default now(), unique (corsista_id, settimana));
create table if not exists public.registro_colloqui (id bigint generated always as identity primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete cascade, giorno date default current_date, nome text, cognome text, telefono text, email text, tipo text, incontrato boolean default false, esito text default '' check (esito in ('','entra_in_rete','non_vuole','richiamare')), richiamo date, note text, origine text default 'manuale');
alter table public.corsisti add column if not exists classroom_stato text;
alter table public.corsisti add column if not exists classroom_invito text;
alter table public.corsisti add column if not exists ultimo_accesso timestamptz;
alter table public.materiali add column if not exists corsisti boolean default false;
alter table public.leader add column if not exists storia text;
alter table public.leader add column if not exists eventi text;
-- leader.percorso ammette ora prova, base, gold, premium, enterprise (i percorsi abilitati li decide il CEO)
-- impostazioni: area_corsisti (accessi, nome_pagine "Suprema Point", pagine_percorsi, incontri 20/30/50), classroom, kit_enterprise

-- ===== Blocco unico V45 (1-26): attestati, rate, SOS, posta per alias, Sala Contenuti, Vault, SumUp =====
create table if not exists public.attestati (codice text primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete set null, nome text not null, percorso text, data_fine date, punti int, stato text default 'valido' check (stato in ('valido','revocato')));
create table if not exists public.rate (id bigint generated always as identity primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete cascade, numero int not null, di int not null, importo numeric(10,2) not null, scadenza date, stato text default 'da_pagare' check (stato in ('da_pagare','pagata','annullata')), pagata_il timestamptz, metodo text, ricevuta text unique, promemoria_il timestamptz, note text);
create index if not exists rate_scad_idx on public.rate (stato, scadenza);
create table if not exists public.sos (id bigint generated always as identity primary key, creato_il timestamptz default now(), corsista_id bigint references public.corsisti(id) on delete cascade, testo text not null, stato text default 'aperto' check (stato in ('aperto','in_corso','chiuso')), risposta text);
create table if not exists public.posta_fatte (thread_id text primary key, fatta_il timestamptz default now());
create table if not exists public.contenuti (id bigint generated always as identity primary key, creato_il timestamptz default now(), titolo text not null, testo text, media_url text, formato text default 'post', pubblicato boolean default false, giorno text);
create table if not exists public.vault (id bigint generated always as identity primary key, creato_il timestamptz default now(), titolo text not null, categoria text default 'documento', drive_id text, url text, note text);
create table if not exists public.pagamenti_sumup (codice text primary key, creato_il timestamptz default now(), importo numeric(10,2), valuta text, descrizione text, data timestamptz, stato text, abbinato text);
alter table public.rapporti_alison drop constraint if exists rapporti_alison_tipo_check;
alter table public.rapporti_alison add constraint rapporti_alison_tipo_check check (tipo in ('automatico','manuale','prova','settimanale'));
alter table public.leads add column if not exists crm_stato text default 'nuovo';
alter table public.corsisti add column if not exists inattivo_avvisato timestamptz;
alter table public.corsisti add column if not exists benvenuto_il timestamptz;
alter table public.attestati enable row level security; alter table public.rate enable row level security; alter table public.sos enable row level security; alter table public.posta_fatte enable row level security; alter table public.contenuti enable row level security; alter table public.vault enable row level security; alter table public.pagamenti_sumup enable row level security;
-- Impostazioni (righe in public.impostazioni): regole_lavoro (90 regole), prenotazioni {link,sincronizza}, lead_generation, modalita_prova {attiva}, kit_enterprise {voci:[{titolo,descrizione,drive_id,link}]}

-- =====================================================================
-- V46 (2 dic 2026): Sala Contenuti mese di prova, incontro settimanale
-- leader, Promozioni. Migrazione: sala_contenuti_incontri_promozioni
-- =====================================================================
alter table contenuti add column if not exists tipo text;
alter table contenuti add column if not exists varianti jsonb default '[]'::jsonb;
alter table contenuti add column if not exists gancio text;
alter table contenuti add column if not exists hashtag text;
alter table contenuti add column if not exists stato_whatsapp text;
alter table contenuti add column if not exists settimana date;
alter table contenuti add column if not exists origine text default 'ceo';
alter table contenuti add column if not exists approvato_il timestamptz;

create table if not exists contenuti_contatti (
  id bigserial primary key,
  contenuto_id bigint references contenuti(id) on delete cascade,
  pagina text,
  settimana date,
  creato_il timestamptz default now()
);
alter table contenuti_contatti enable row level security;

alter table incontri_leader add column if not exists invito_il timestamptz;
alter table incontri_leader add column if not exists promemoria_il timestamptz;
alter table incontri_leader add column if not exists automatico boolean default false;
create unique index if not exists incontri_leader_quando_uq on incontri_leader(quando);

create table if not exists promozioni (
  id bigserial primary key,
  titolo text not null,
  sottotitolo text,
  descrizione text,
  condizioni text,
  foto jsonb default '[]'::jsonb,
  video_url text,
  poster_url text,
  link_cta text,
  testo_cta text,
  attiva boolean default false,
  inizio date,
  fine date,
  ordine int default 0,
  creato_il timestamptz default now(),
  aggiornato_il timestamptz default now()
);
alter table promozioni enable row level security;

-- ===================== V47 · Area Corsisti: cartella Drive e sola lettura =====================
alter table corsisti add column if not exists drive_cartella_id text,
  add column if not exists drive_cartella_url text,
  add column if not exists drive_accesso text,          -- 'modifica' | 'lettura'
  add column if not exists drive_creata_il timestamptz,
  add column if not exists sola_lettura_il timestamptz;
insert into impostazioni(chiave,valore) values ('cartelle_corsisti',
  '{"radice":"SUPREMA_CORSISTI","modelli":{"base":"","gold":"","premium":"","enterprise":"","tutti":""},"sottocartelle":["01 Compiti","02 Appunti","03 Materiali","04 Progetti"]}'::jsonb)
  on conflict (chiave) do nothing;

-- V47 · pagine leader anche "senza abbonamento" (persona senza corso), decise dal CEO
alter table leader drop constraint if exists leader_percorso_check;
alter table leader add constraint leader_percorso_check check (percorso is null or percorso in ('prova','base','gold','premium','enterprise','senza'));

-- 17/12/2026 · Sponsorizzazioni Meta create da Suprema (sempre in pausa; le attiva solo chi paga)
create table if not exists public.meta_campagne (
  id bigint generated always as identity primary key,
  point_id text references public.leader(id) on delete set null,
  nome text not null, titolo text, testo text not null,
  pulsante text not null default 'LEARN_MORE', link text not null, immagine text not null,
  budget numeric(8,2) not null default 5, giorni int not null default 7,
  eta_min int not null default 25, eta_max int not null default 55, paesi text[] not null default array['IT'],
  ia boolean not null default true,
  stato text not null default 'bozza' check (stato in ('bozza','in_pausa','attiva','finita','rifiutata','errore','eliminata')),
  fonte text not null default 'ceo', conto text, pagina text, meta jsonb, risultati jsonb, errore text,
  attivata_il timestamptz, fine_il timestamptz, controllato_il timestamptz,
  creato_il timestamptz not null default now(), aggiornato_il timestamptz not null default now()
);
create index if not exists meta_campagne_point_idx on public.meta_campagne(point_id);
alter table public.meta_campagne enable row level security;
alter table public.leader add column if not exists meta_conto text, add column if not exists meta_pagina text, add column if not exists meta_ok_il timestamptz;

-- V58 · Password dimenticata della X-DISK: hash del codice email (valido 15 minuti)
alter table public.leader add column if not exists xdisk_rec_hash text, add column if not exists xdisk_rec_scade timestamptz;
