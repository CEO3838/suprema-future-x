# Standard dei Suprema Point

Promemoria tecnico di come è fatto ogni Point. Qui non ci sono dati personali:
l'elenco dei Point e i loro dati restano nel database (tabella `leader`).

## Regola d'oro

Tutti i Point usano **un solo modello** (`point/index.html`), **un solo motore**
(`supabase/functions/sfx-point`) e la **barra di navigazione condivisa**
(`js/sfx-nav.js`). Ogni modifica a questi file vale subito per tutti i Point,
compresi quelli nuovi: un nuovo Point nasce già con tutto quanto elencato sotto.

## Cosa ha già ogni Point (automatico)

| Funzione | Come funziona |
| --- | --- |
| Video di presentazione | `video_url`: YouTube, file Drive, oppure MP4 in `/media/point/<nome>.mp4` (con copertina `.jpg` dello stesso nome). Nessun titolo sopra, parte subito. Dall'X-BOX si può caricare l'MP4. |
| Luxury / E-commerce | Stessa posizione e stessi contenuti della landing, compresa la scheda "Scopri di più". I link sono quelli **del Point**, mai quelli del CEO. |
| Pulsante vetrina | `vetrina_url` → "🛍️ Luxury Model · Vai al negozio". Se vuoto: nascosto. |
| Pulsante "Ottieni il 25%" | `luxury_url` → link personale di registrazione. Se vuoto: nascosto. |
| Campagna | Mostrata sotto il blocco Luxury, in un riquadro separato. |
| Navigazione nelle schede | ← Indietro / Avanti → / 🏠 Torna al Point / ✕ Esci, sempre visibili in alto. |
| Moduli Tally | Si aprono dentro il Point con ← Indietro / 🏠 Torna al Point / ✕ Esci senza inviare. |
| Provenienza richieste | Ogni modulo Tally riceve `provenienza = <Nome Point> · codice <id>` e `ritorno = point/<id>`: la richiesta dice da quale Point arriva e, dopo l'invio, si torna al Point. Dalla landing: `provenienza = Landing principale`. |
| Contatti ai corsisti | I link Tally del Point portano `utm_source=point&utm_campaign=<id>`, quindi i contatti vanno nel CRM del corsista. |
| Abbonamento | Il box abbonamento apre `/abbonamento/?da=<id>` e la pagina mostra "Torna al Point". |
| Barra di navigazione | Presente anche in abbonamento, campagna, documenti, area e in tutte le sezioni dell'X-DISK. |

## Cosa va impostato a mano per ogni Point

1. **X-DISK del corsista**: video, email pubblica, WhatsApp, `vetrina_url`, `luxury_url`.
2. **X-BOX**: approvazione dei campi, ruolo, abbonamento, "Salva e avvisa".
3. **Alison** (facoltativa): il titolare inserisce la sua chiave Anthropic nel proprio X-DISK. La chiave non passa mai dalla chat.
4. **Biglietto elettronico del CEO**: appare solo nei Point elencati in `BIGL_CEO` dentro `point/index.html`. Gli altri mostrano "Spazio in preparazione".

## Note per chi modifica il codice

- I campi nuovi della tabella `leader` vanno aggiunti in:
  - `CAMPI_SCHEDA` e nelle `select` del motore;
  - la funzione `unisci()` di `xbox/index.html` e di `xbox/anteprima/index.html`;
  - i campi CS di `xdisk/index.html`.
- La pagina pubblica legge i campi nuovi tramite `point_info` del motore. La lettura dal foglio Google non li include.
- Dopo una modifica al motore, ridistribuire `sfx-point` fissando il nuovo commit.
- Il repository è pubblico: niente dati personali, chiavi o trascrizioni.
