# Google Apps Script · Suprema Future X

Copia di riferimento del codice installato nel progetto Apps Script
"Suprema Future X Master Core" (collegato al Foglio SUPREMA_MASTER_BACKEND).

- `Codice.gs` — motore centrale V33.2: webhook dei 10 moduli Tally, CRM su Google + Supabase,
  notifiche email e Telegram, accesso X-BOX con password e PIN, controllo notturno.
- `XBox.html` — pagina di accesso di riserva servita dallo script (`…/exec?page=xbox`).
  La X-BOX principale è su supremafuturex.com/xbox/.
- `supabase-schema.sql` — tabelle del database Supabase (progetto suprema-future-x, Frankfurt).

Le chiavi (Supabase, Telegram, hash di password e PIN) NON sono in questi file:
stanno solo nelle Proprietà dello script.
