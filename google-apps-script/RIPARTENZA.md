# Ripartenza progetto Suprema Future X

> Documento completo per la nuova chat: il documento «PASSAGGIO-CONSEGNE» nel Google Drive del CEO (privato, leggere per primo).

Prompt per una chat nuova:

> Riprendi il progetto Suprema Future X. Leggi la lista Cose da fare (claude.ai/artifact/7YThQsF3r667yB9fGWRE1A) e la cartella google-apps-script del repository, poi continua dal primo blocco non spuntato.

## Stato al 2 dicembre 2026 (notte)

- Blocchi 1-5 e Blocco 6 parte 1 (Alison AI sul sito) fatti e pubblicati su supremafuturex.com/xbox/.
- Codice Google più recente: `Codice-V39.gs` (contiene tutto). Pagina di copia: claude.ai/artifact/VE9TU9EG3tCoTyqDQH2gg3.
- Schema Supabase completo: `supabase-schema.sql` (tutte le tabelle sono già create nel progetto evqtdeuunzdywpbynvwb).
- Le pagine X-BOX nuove sono in `xbox/index.html` (oggetto `P`: corsisti, programmi, finanza, social, materiali, radio, posta, privato, rete).
- Pagina pubblica leader: `leader/index.html` (+ `404.html` per l'indirizzo /leader/nome).
- Landing: sezione `SEC-MAT` (Materiali) prima di `SEC-08`, visibile solo con materiali pubblici.

## Prossimi blocchi

- Blocco 6 (resto): RAPPORTI DI ALISON automatici alle 09:00, 17:00, 21:00 (orari già salvati in impostazioni.rapporti_alison; serve trigger + funzione che riassume lead, approvazioni, posta, spesa e invia email+Telegram). Poi Gold Card da SFX 00002, Area Corsista con accesso, Kit Enterprise.
- Blocco 7: Vault e sicurezza (90 regole), idee corsisti / X-BOX / landing, 12 suggerimenti, lead generation legale, Meta Business Suite. Black Studios per ultimo.

## Aggiornamento 2 dicembre, mattina

- Deployment Google aggiornato: versione di deployment 40 (contiene il codice V39). URL invariato (…vk5wQ/exec).
- Fatti dal CEO: deployment, autorizzazioni, ATTIVA_AUTOMATISMI, Codice del Leader approvato per l'avvocato. Manca: chiave ANTHROPIC_API_KEY + PROVA_ANTHROPIC.
- Da verificare subito: PIN video e Agenda (Privato CEO). Alle 11:46 nessuna richiesta era arrivata a Supabase: probabile sessione X-BOX scaduta (dura 8 ore). La X-BOX ora mostra il messaggio esatto del server: chiederlo al CEO.
- Controllo rapido versione: aprire l'URL /exec nel browser, deve dire "V39-2026-12-02".

## Aggiornamento 2 dicembre, sera · Rapporti di Alison (codice V42)

- Fatto: `Codice-V42.gs` = V39 + rapporti automatici di Alison (orari da impostazioni.rapporti_alison, ora di Roma), email + Telegram, commento breve di Alison (solo numeri), archivio nella tabella `rapporti_alison`, pagina X-BOX → Rapporti di Alison (stato, "Genera il rapporto", storico). Pubblicato sul sito.
- Numerazione: da ora il codice ha lo stesso numero del deployment (V42 → deployment 42).
- Da fare dal CEO: incollare il V42 (claude.ai/artifact/VE9TU9EG3tCoTyqDQH2gg3), Nuova versione del deployment, eseguire ATTIVA_AUTOMATISMI e poi PROVA_RAPPORTO_ALISON.
- Prossimo nel Blocco 6: generatore Gold Card da SFX 00002, Area Corsista con accesso (da progettare e far approvare), Kit Enterprise.

## Aggiornamento 2 dicembre, sera · Gold Card automatica (codice V43)

- Fatto: `Codice-V43.gs` = V42 + Gold Card automatica (Tally → card in attesa → Approva → email al titolare con la card), pagina X-BOX → Gold Card (emissione ai corsisti, PNG fronte/retro, stampa, sospendi/riattiva). Pubblicato su main.
- Da fare dal CEO: incollare il V43 (contiene anche i rapporti), Nuova versione, ATTIVA_AUTOMATISMI, PROVA_RAPPORTO_ALISON.
- In coda: sezione "Diventa leader" (bozza per l'avvocato), Prova sociale (testimonianze vere, Media Vault, Negozi digitali), Area Corsista (da far approvare), Kit Enterprise.

## Aggiornamento 2 dicembre, sera tardi · Punti, premi, Diventa leader, Testimonianze (codice V44)

- Fatto: `Codice-V44.gs` (contiene tutto), X-BOX → Punti e premi, Diventa leader, Testimonianze. Pubblicato.
- Landing NON toccata: le nuove sezioni sono in `proposte/landing-v44-sezioni.html` e nell'anteprima privata claude.ai/artifact/DcXhgZR7h1jJfDekczhUkT, in attesa del "approvo" del CEO.
- Da fare dal CEO: incollare il V44, Nuova versione, ATTIVA_AUTOMATISMI, PROVA_RAPPORTO_ALISON; guardare l'anteprima e dire se approva.

- Landing V44 approvata dal CEO e pubblicata (Diventa leader, Dicono di noi, Gold Card punti e premi, Materiali). Copia della landing precedente non nel repo: si recupera da git (commit c9c344a).

## 2 dicembre, 18:14 · V44 installato (deployment 42)

- Prove dall'editor riuscite (rapporti di Alison, Gold Card). Landing completa pubblicata con QR del biglietto digitale. Dettagli in PASSAGGIO-CONSEGNE.md (ultima sezione).

## 2 dicembre, notte · Blocco unico 1-26 fatto (codice V45)

- Tutto in `Codice-V45.gs` + pagine `/area/`, `/verifica/`, `/xbox/`. Kit Enterprise su Drive (7 modelli) e Registro privacy. Dettagli in PASSAGGIO-CONSEGNE.md (ultima sezione).
- Da fare dal CEO: incollare il V45, Nuova versione, ATTIVA_AUTOMATISMI (attiva anche il link pubblico del Kit), PROVA_CLASSROOM; chiavi facoltative; link pagina prenotazioni in X-BOX; alias notifiche; Registro privacy al legale.

## 2 dicembre, 22:04 · V45 installato (deployment 43)

- ATTIVA_AUTOMATISMI riuscito: Kit Enterprise condiviso (7 file), rapporti 09:00/17:00/21:00, resoconto della domenica attivo.
- Restano al CEO: Classroom API + PROVA_CLASSROOM, chiavi facoltative (SUMUP, UMAMI, META), link prenotazioni, alias notifiche@, Registro privacy all'avvocato.

## 2 dicembre, 23:05 · V46 installato (deployment 44)
- Confermato dal database: 4 incontri leader automatici (4, 11, 18, 25 dicembre ore 18:00), invito del 4 dicembre già inviato.

## 2 dicembre, notte tarda · Codice V46 pronto (dettagli)
- `Codice-V46.gs` = V45 + sezione 21: Sala Contenuti mese di prova (pacchetto settimanale scritto da Ginevra: 4 post × 3 versioni, salvati come bozze da approvare; statistiche contatti per post con `?p=<id>` sul Point), Incontro settimanale leader (default venerdì 18:00, giorni spuntabili in X-BOX → Rete Leader, inviti e promemoria automatici ogni ora, presenze), Promozioni (tabella `promozioni`, X-BOX → Materiali → 🎁 Promozioni con caricamento foto/video su Drive, sezione landing `#SEC-PROMO` sotto Luxury Model).
- Database già aggiornato (migrazione `sala_contenuti_incontri_promozioni`), 16 bozze per dicembre, 1 promozione di prova con video `media/promo-video.mp4`.
- Da fare dal CEO: incollare il V46, Nuova versione, ATTIVA_AUTOMATISMI; approvare i post in X-BOX → Sala Contenuti; incollare il link Meet fisso in Rete Leader → Incontro settimanale; caricare la promozione vera.

## V47 da installare
Incolla `Codice-V47.gs` al posto del codice, poi Gestisci deployment → matita → Nuova versione → Esegui. Poi esegui `ATTIVA_AUTOMATISMI` una volta. Nessuna chiave nuova.

## 18 dicembre · V58 da installare (password dimenticata della X-DISK)

- X-DISK: pulsante «Password dimenticata?» → codice di 6 cifre all'email del Point (valido 15 minuti) → nuova password. Motore `sfx-point`: azioni `xdisk_recupero_chiedi` e `xdisk_recupero_conferma`. Database: colonne `leader.xdisk_rec_hash` e `xdisk_rec_scade`.
- Lo script Google crea e spedisce il codice (`xdisk_recupero_mail`). Finché il V58 non è installato, o se il Point non ha email, il CEO riceve un avviso Telegram per azzerare la password dalla X-BOX.
- Da fare dal CEO: incollare `Codice-V58.gs`, Gestisci deployment → matita → Nuova versione. Nessuna chiave nuova, nessuna funzione da eseguire.
