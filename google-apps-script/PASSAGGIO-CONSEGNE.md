# Passaggio di consegne · Suprema Future X

Aggiornato il 2 dicembre 2026, sera (rapporti di Alison, codice V42). **Leggere tutto prima di toccare qualsiasi cosa.**

## 1. Chi è il cliente e come lavorare con lui

- **Giuliano Caratelli**, CEO di **Suprema Future X**: ditta individuale, P.IVA 17548131006, Colleferro.
- Scrive in italiano, spesso dal telefono, in fretta e con refusi. Rispondi in **italiano semplice**, a passi numerati, con i nomi esatti dei pulsanti.
- Non è un programmatore: scrivi tu tutto il codice. Lui fa solo:
  - incollare il codice;
  - fare il deployment;
  - inserire le chiavi nelle Proprietà script;
  - premere "Esegui".
- **Prima di iniziare un lavoro nuovo e grande, aspetta il suo ok.**
- **La landing non va cambiata nella forma, nei colori e nel funzionamento: ogni modifica alla landing va mostrata in anteprima e approvata dal CEO prima di pubblicarla.** Per i Blocchi 1-7 ha già dato il consenso pieno.
- Dopo ogni modifica, **pubblica online** e aggiorna la lista **Cose da fare**.

### Regole fisse (non negoziabili)

- **Segreti:**
  - mai chiedere o ricevere password, PIN, chiavi o token in chat;
  - le chiavi stanno **solo** nelle Proprietà script di Apps Script;
  - se l'utente incolla un segreto in chat, fagli revocare e sostituire quel segreto;
  - prima di mandare screenshot delle Proprietà script, l'utente deve coprire la colonna "Valore".
- **Email sul sito:**
  - mai mostrare supremaofficial1@gmail.com;
  - le email del sito sono @supremafuturex.com (per il contatto del CEO è ammessa ceo@supremaofficial.com).
- **Prezzi e guadagni:**
  - niente prezzi barrati finti;
  - niente promesse di guadagno o di risultato.
- **Reclutamento:**
  - nessun compenso, premio o sconto legato all'iscrizione di altre persone (legge 173/2005);
  - i corsi li tiene solo il CEO;
  - i premi sono solo interni e non si convertono in denaro.
- **Contatti e privacy:**
  - niente scraping di persone né di WhatsApp senza consenso;
  - niente trucchi "anti-ban".
- **AI:** gli agenti AI dichiarano sempre di essere AI.

## 2. Dove sta tutto

| Cosa | Dove |
|---|---|
| Sito pubblico | https://supremafuturex.com (GitHub Pages, repo `CEO3838/suprema-future-x`, branch `main`) |
| X-BOX (pannello del CEO) | https://supremafuturex.com/xbox/ → file `xbox/index.html` (copia di prova in `xbox/anteprima/index.html`, con percorsi `../`) |
| Pagina pubblica dei leader | `leader/index.html` (legge `?n=nome`) + `404.html` (porta `/leader/nome` → `/leader/?n=nome`) |
| Istruzioni installazione app studenti | `app.html` |
| Codice Google (motore) | `google-apps-script/Codice-V44.gs` = versione da installare (contiene V42 rapporti + V43 Gold Card + V44 punti/premi/leader/testimonianze). `Codice-V42.gs` = solo rapporti. `Codice-V39.gs` = quella del deployment 41. Le versioni V34…V38 sono lo storico. Dal V42 il numero del codice = numero del deployment |
| Schema database | `google-apps-script/supabase-schema.sql` (tutte le tabelle sono già create) |
| Nota breve | `google-apps-script/RIPARTENZA.md` |
| Lista Cose da fare (pagina) | https://claude.ai/artifact/7YThQsF3r667yB9fGWRE1A (pubblicarla sempre con `url` = questo) |
| Pagina "copia il codice" | https://claude.ai/artifact/VE9TU9EG3tCoTyqDQH2gg3 (contiene V44, con istruzioni in alto; il blocco XBox.html è stato tolto perché non usato) |
| Anteprime della landing | https://claude.ai/artifact/X3Rhoi5tbqB44gq9LcNR2s, https://claude.ai/artifact/Bek958jTE4FcqUZsVsswAW, https://claude.ai/artifact/2WVUgERfTXRnD7mALzfy8H |

**Anteprime della landing:** quando cambia `index.html` vanno aggiornate tutte e tre. Il file è identico, cambia solo il `<title>`:
- "Anteprima sezioni 00-13 · Suprema Future X"
- "Anteprima B · Suprema Future X"
- "Anteprima Prova e Base"

### Salvataggi su GitHub

- Autore dei commit: `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit …`
- Righe finali del messaggio: le righe `Co-Authored-By` e `Claude-Session` indicate dal sistema.
- Push su **entrambi** i branch:
  `git -c push.negotiate=true push -q origin HEAD:aggiorna-foto-video && git -c push.negotiate=true push -q origin HEAD:main`

## 3. Architettura (come gira)

```
Moduli Tally (10)  ──webhook──►  Google Apps Script (Codice.gs V39)  ──►  Supabase (fonte di verità)
Sito + X-BOX  ──fetch POST text/plain──►  stesso Apps Script                ──►  Foglio Google SUPREMA_MASTER_BACKEND (copia leggera)
                                          └─► notifiche: email ceo@supremafuturex.com + Telegram @SupremaFutureX_NocBot
                                          └─► Claude API (Haiku 5.5) per gli agenti e per Alison sul sito
```

### Apps Script

- Progetto: **"Suprema Future X Master Core"**, collegato al foglio SUPREMA_MASTER_BACKEND (id `1WUeAUOuAzTIz0q1UXEhl1A4Bv8SPNoyTqe0rlXv61jE`).
- L'utente lo apre con l'account in posizione `/u/2/` del browser.
- Nel progetto ci sono solo due file: `codice.gs` e `XBox.html`. XBox.html è vecchio e **non usato**: la X-BOX vive sul sito.
- URL dell'app web (non cambia mai):
  `https://script.google.com/macros/s/AKfycbz5EzVDvJ_C7zhfxtm5I4oq3gTw3pn45pSwalxBHLBzts59oFbLy-RXuryUaCYQ0vk5wQ/exec`
- Deployment attuale: **versione 41** (2 dic 13:52), con **codice V39**. Aprendo l'URL `/exec` nel browser compare `"version":"V39-2026-12-02"`.
- **INSTALLATO: deployment versione 42 (2 dic 18:14) con codice V44.** Prove dall'editor riuscite: PROVA_RAPPORTO_ALISON (email e Telegram ok, 3 rapporti in `rapporti_alison`), PROVA_GOLD_CARD. Rapporto automatico delle 17:00 partito da solo. Dalla prossima versione il numero del codice e quello del deployment possono non coincidere: conta la stringa `version` di `/exec`.

**Come si aggiorna (IMPORTANTE):**
1. Incollare il codice in `codice.gs` e premere Cmd+S.
2. Esegui il deployment → Gestisci deployment → matita → Versione: **Nuova versione** → Esegui il deployment.
3. Mai scegliere "Nuovo deployment": cambia l'URL.

L'errore "Azione non riconosciuta: …" vuol dire che il deployment contiene codice vecchio.

**Limiti di questo ambiente:**
- Da questo ambiente cloud, script.google.com è **bloccato dal proxy** (403): non si può chiamare l'API dal vivo.
- Si verifica in tre modi:
  - test con finti UrlFetchApp in `node` (harness `vm`);
  - Playwright con route finte su `script.google.com`;
  - lettura dei log di Supabase (`query_logs` su `edge_logs`) e delle tabelle per vedere se le richieste arrivano.

**Proprietà script** (solo i nomi, MAI i valori):
- SUPABASE_URL, SUPABASE_KEY
- TELEGRAM_TOKEN (forse rigenerato con /revoke il 2 dic)
- PASSWORD_HASH, PIN_HASH, AUTH_SALT
- VIDEO_PIN_HASH
- ANTHROPIC_API_KEY (attiva, scade il 31/12/2030)
- MODALITA=DOPPIO, STANDBY_AUTOMATICO=si

Da eliminare quando capita: PIN_CEO, INTERNAL_API_SECRET, SFX_PASSWORD_HASH, SFX_PIN_HASH, MASTER_AUTH_HASH e tutte le `INSERISCI_*`.

**Attivatori** (creati da `ATTIVA_AUTOMATISMI`):
- RIPROVA_CODA_SUPABASE: ogni ora
- CONTROLLA_POSTA: ogni ora
- CONTROLLO_NOTTURNO: alle 3:00
- SUPABASE_SVEGLIA: alle 4:00
- RAPPORTO_ALISON (dal V42): uno al giorno per ogni orario di `impostazioni.rapporti_alison.orari`, ora di Roma. Si riprogrammano da soli quando si salva l'impostazione dalla X-BOX e, come rete di sicurezza, il CONTROLLA_POSTA di ogni ora riallinea gli orari e recupera un rapporto saltato (entro 3 ore). Registro degli invii: proprietà RAPPORTI_INVIATI e RAPPORTI_ORARI_ATTIVI.

**Azioni dell'API** (`routeAction_` in Codice.gs). Tutte richiedono `sessionToken` tranne quelle pubbliche indicate.

| Gruppo | Azioni |
|---|---|
| Accesso | setup_status, setup_credentials, verify_password, verify_pin, logout |
| Vecchie (V33) | get_dashboard, get_crm_leads, update_lead_status, goldcard… |
| V34 | get/decidi/crea_approvazione, get_agenti, salva_agente, chiedi_agente, get_agenti_log, get_storico_addestramento, get_impostazioni, salva_impostazione, get_anthropic_stato |
| V35 | dati_elenco, dati_salva, dati_elimina (generiche con elenco `TABELLE_` consentite), get_finanza |
| V36 | carica_file (Drive, base64), imposta_pin_video, stato_pin_video, **pubblica** get_materiali_pubblici, **pubblica** get_radio_pubblica |
| V37 | posta_controlla, backup_completo |
| V38 | **pubblica** get_leader_pubblico |
| V39 | **pubblica** chiedi_alison_pubblico (gestita in `doPost` PRIMA del lock) |
| V42 | get_rapporti, stato_rapporti, rapporto_adesso (anche questa in `doPost` PRIMA del lock). Funzioni dall'editor: ATTIVA_RAPPORTI_ALISON, PROVA_RAPPORTO_ALISON |
| V43 | goldcard_elenco, goldcard_emetti, goldcard_invia, goldcard_stato. Giro automatico: Tally Gold Card → `goldCardInAttesa_` (card IN_ATTESA) → `decidiApprovazione_` su GOLD_CARD_FEDELTA → `emettiGoldCard_` + `inviaGoldCard_` (email HTML con la card). Codici SFX condivisi corsisti/card (`prossimoCodiceSfx_`, `codiceSfxPerEmail_`). Editor: PROVA_GOLD_CARD |
| V44 | regole_elenco, regole_bozza, regole_approva, regole_scarta (impostazioni punti_regole, premi_catalogo, diventa_leader: bozza → approva, la versione approvata sostituisce la precedente), assegna_bonus (per codice SFX, motivi su inviti/iscrizioni rifiutati), punti_movimenti; **pubbliche** get_regole_pubbliche, get_testimonianze_pubbliche, invia_testimonianza (in `doPost` PRIMA del lock: filtro parole `controllaParole_` + controllo IA `moderaConIA_`; senza IA → da_controllare). Punti dei moduli Tally da `puntiRegola_`, soglia metallo da `sogliaMetallo_` |

**Limiti di Alison sul sito:** 10 domande l'ora per visitatore, 300 al giorno, tetto mensile Anthropic di 20 $ (impostazione `anthropic`).

**Regole speciali dentro `datiSalva_`:**
- `materiali` → `salvaMateriale_`: limiti foto 100, video 50, testo 50, slide 50, PDF 100; i video richiedono il PIN video;
- `leader` → `salvaLeader_`: si attiva solo con un corsista premium o enterprise in stato `completato` e con il Codice accettato;
- `premi` con stato `carta_dono` → `emettiCartaDono_`: solo per il premio corso_gold;
- `ceo_privato`: massimo 300 elementi attivi;
- `posta_allarmi`: non si inserisce a mano.

### Supabase

- Progetto `evqtdeuunzdywpbynvwb` (eu-central-1). Connettore MCP Supabase disponibile.
- RLS attiva **senza policy**: si accede solo dalla chiave segreta in Apps Script.

**Tabelle:**
- leads, richieste, goldcard
- approvazioni, agenti, agenti_log, agenti_addestramento_storico, impostazioni
- corsisti, corsisti_eventi, compiti, programmi, finanza_movimenti, scadenze_fiscali
- social_post, materiali, radio_brani (13 righe)
- posta_allarmi, ceo_privato
- leader, bacheca, premi, incontri_leader
- rapporti_alison (storico dei rapporti: testo, commento di Alison, numeri in `dati`, esito email/Telegram)

**Agenti** (tabella `agenti`):
- alison (supervisora dei rapporti interni)
- ginevra (social)
- nicole (finanza)
- chiara (posta)
- tally (CRM)
- calliope (corsi)
- **alison_sito** (Alison pubblica della landing, addestramento modificabile dalla X-BOX)

**Impostazioni** (tabella `impostazioni`):
- prezzi
- pagamenti
- **notifiche** (V44): `email` dove arrivano le notifiche (da mettere `notifiche@supremafuturex.com` quando il CEO crea l'alias) e `email_singole` (false = niente email per ogni richiesta, restano Telegram e rapporti)
- **rapporti_alison**: orari `["09:00","17:00","21:00"]` (cambiati il 2 dic su richiesta del CEO), parole_allarme `[rimborso, contratto, recesso, avvocato, garante]`, e dal V42 `attivi`, `email`, `telegram`, `commento_ai` (true). Il commento di Alison riceve solo numeri, mai nomi o contatti.
- anthropic: haiku, 20 $, low
- fisco: coefficiente 0.78, aliquota 0.05
- ripartizione: 60/30/10

### Claude API

- Chiamata HTTP diretta da Apps Script: `https://api.anthropic.com/v1/messages`, header `x-api-key` e `anthropic-version`.
- Modello `claude-haiku-5-5`, `output_config.effort` "low".
- Costi misurati: circa 0,0001 $ a risposta (prova del 2 dic, 15:12).
- Credito prepagato: 5 $, ricarica automatica **spenta**.

## 4. La X-BOX (`xbox/index.html`)

- Pagina unica e statica. Pagine a tutto schermo sovrapposte, con animazione.
- Barra in alto: Indietro, Avanti, Menu, Ultimo menu, Home X-BOX, Landing, Esci. Sotto la barra c'è il percorso cliccabile.
- Accesso:
  - password di 20 caratteri e PIN di 10 cifre;
  - la sessione dura 8 ore (CacheService);
  - il token sta in `sessionStorage.xbox_ses`.
- Motore di navigazione: `STACK`, `vai(id,pa)`, `indietro()`, `crea()`, `disegna()`. Le pagine sono in un oggetto `P`; ogni pagina è `{t,ic,d,parent,menu,r(el,pa)}`.
- Pagine:
  - home, approvazioni, agenti, agente, anthropic, impostazioni, crm, corsi, comunic, appc, controlli (Blocco 1);
  - corsisti, corsista, programmi, programma, finanza (Blocco 2);
  - social, materiali, radio (Blocco 3);
  - posta, privato (Blocco 4);
  - rete (Blocco 5);
  - rapporti (Blocco 6: stato degli orari, "Genera il rapporto", storico);
  - puntipremi (regole dei punti, premi, bonus per codice SFX, storico), diventaleader (percorsi operativi/non operativi, visibilità), testimonianze (pubblicate/da controllare/bloccate/nascoste);
  - goldcard (Blocco 6: elenco card, emissione ai corsisti, card disegnata su canvas 1012×638 fronte/retro, PNG e stampa; logo `media/logo-sfx-tondo.png`).
- Funzioni di servizio: `api(body,cb)`, `dati(tab,filtri,cb)`, `salva(tab,riga,cb,evento)`, `elimina(tab,id,cb)`.
  - `err(box,r)` mostra il messaggio esatto del server.
  - Altre: `campo()`, `scelta()`, `card()`, `nota()`, `esc()`, `quando()`, `eur()`.
- Il codice nuovo si inserisce **prima di** `function tile(id){`. Poi si aggiungono l'id nell'elenco delle tessere della home e nel gruppo giusto di `costruisciMenu()`.
- **Attenzione agli id duplicati:**
  - `id="mx"` è il canvas di sfondo, per esempio;
  - le pagine restano impilate fino a 6, quindi nei test usa i selettori `.sheet:last-child …`;
  - dopo ogni modifica controlla che non ci siano id statici duplicati.
- Le modifiche vanno fatte **anche** in `xbox/anteprima/index.html` (stessa sostituzione).
- Scrivere al CEO **sempre in italiano**.

## 5. Landing (`index.html`)

- **SEC-03 Alison:**
  - 11 risposte rapide fisse;
  - le domande libere senza parola chiave chiamano `chiedi_alison_pubblico`;
  - alla 5ª domanda propone il CEO, alla 10ª la conferenza;
  - se non c'è chiave o in caso di errore, usa la risposta di riserva.
- **SEC-MAT Materiali:** prima di SEC-08 Social. È nascosta (`hidden`) finché `get_materiali_pubblici` non restituisce elementi.
- PWA: `manifest.webmanifest` e icone `media/app-icon-*`.

## 6. Stato al 2 dicembre pomeriggio

**FATTO e online:**
- Blocchi 1, 2, 3, 4 e 5.
- Blocco 6, parte 1 (Alison AI sul sito).
- X-BOX: errori sempre visibili, scritta del PIN video più chiara.

**Fatto dal CEO oggi:**
- deployment v41 con il codice V39;
- autorizzazioni Drive e Gmail; ATTIVA_AUTOMATISMI;
- PIN video impostato (VIDEO_PIN_HASH presente);
- prova dell'Agenda riuscita (2 righe "suprema future x", una è doppia);
- credito Anthropic di 5 $ e chiave creata (scadenza 31/12/2030, l'ha sostituita dopo averla incollata in chat); PROVA_ANTHROPIC riuscita alle 15:12;
- Workspace Business Standard rinnovato (16,20 €/mese);
- Codice del Leader approvato per l'avvocato.

**Da verificare con il CEO:**
- che nella Claude Console sia rimasta una sola chiave;
- che dopo `/revoke` di Telegram il nuovo TELEGRAM_TOKEN sia nelle Proprietà script e gli avvisi arrivino.

## 7. Prossimi lavori, in ordine

1. ~~Rapporti automatici di Alison alle 9:00, 17:00 e 21:00.~~ **Scritti il 2 dicembre (codice V42 + pagina X-BOX → Rapporti di Alison + tabella `rapporti_alison`).** Il CEO deve: incollare il V42, Nuova versione del deployment (diventa la 42), eseguire `ATTIVA_AUTOMATISMI`, poi `PROVA_RAPPORTO_ALISON`. Da verificare con lui: che arrivino email e Telegram del rapporto di prova e che in X-BOX → Rapporti "Promemoria Google" sia 3.
2. ~~Generatore Gold Card~~ **Fatto il 2 dicembre (V43): Gold Card automatica + pagina X-BOX → Gold Card.** Stati: IN_ATTESA, ATTIVA_DIGITALE, SBLOCCATA_METALLO (≥ 800 punti), SOSPESA, RIFIUTATA. Enterprise = card nera e platino.
2b. **Landing V44 APPROVATA dal CEO e pubblicata il 2 dicembre**: SEC-LEAD Diventa leader (visibile, Premium ed Enterprise operativi, gestibile da X-BOX), SEC-TEST Dicono di noi, punti e premi nella scheda Gold Card, SEC-MAT Materiali sempre visibile. Le parti che leggono `get_regole_pubbliche` / testimonianze funzionano dopo l'installazione del V44. Le 3 anteprime della landing su claude.ai non sono ancora aggiornate.
2c. **SEC-MAT Materiali** sempre visibile con 5 schede e conteggi + bottone canale YouTube: anch'essa in `proposte/landing-v44-sezioni.html` (blocco SOSTITUZIONE SEC-MAT) e nell'anteprima; da approvare. Il filtro delle testimonianze blocca anche le frasi religiose gentili (deciso dal CEO). Media Vault e Negozi digitali: da definire.
   Per inserire tutto dopo l'approvazione: `python3 costruisci.py` (vedi `proposte/LEGGIMI.md`).
3. **Area Corsista con accesso:** tocca le credenziali degli studenti, va progettata con cura e chiesta al CEO prima di farla.
4. **Kit Enterprise.**
5. **Blocco 7:**
   - Vault e sicurezza (le 90 regole);
   - pulizia delle Proprietà vecchie;
   - eliminare `XBox.html` da Apps Script;
   - le idee nella lista (11 corsisti, 5 X-BOX, 3 landing), i 12 suggerimenti;
   - lead generation legale, Meta Business Suite.
6. **Borsa di Studio:** IN ATTESA di una decisione del CEO. Non costruirla.
7. **Suprema Black Studios:** 20 lezioni da 90 minuti, premio solo per chi ha completato Enterprise. **Per ultima.**

**Altro in sospeso:**
- modulo Tally `jearR1` "SCHEDA DI ACCREDITO", non collegato: decide il CEO;
- lista doppia `MSXeGiYJi3KxVsapyAsqAG`: chiedere se eliminarla;
- giorno fisso dell'incontro settimanale dei leader: deve deciderlo il CEO.

## Aggiornamento 2 dicembre, sera (fine sessione)

- Landing pubblicata con: Diventa leader (SEC-LEAD), Dicono di noi (SEC-TEST), punti e premi nella scheda Gold Card, Materiali sempre visibile, QR del biglietto digitale del CEO (sezione 00, Presidenza, footer) e voce "Biglietto digitale Founder / CEO" nella barra di stato (QR, link e foto fronte/retro `media/biglietto-ceo-*.webp`).
- Link del biglietto digitale: https://app.touchandcontact.com/public-profile/9dffee8b-bdfa-4615-b793-579cec74294b (QR rigenerato in `media/qr-biglietto-ceo.png`).
- Filtro testimonianze: il CEO vuole bloccate anche le frasi religiose gentili (deciso).
- Da fare dal CEO: alias notifiche@supremafuturex.com (Admin → utente → alias, poi filtro Gmail con etichetta "SFX Notifiche", poi X-BOX → Impostazioni → notifiche); far leggere "Diventa leader" all'avvocato.
- Prossimi lavori: Area Corsista con accesso (da progettare e far approvare), Kit Enterprise, Blocco 7; Media Vault e Negozi digitali da definire; aggiornare le 3 anteprime della landing su claude.ai.

## Aggiornamento 2 dicembre, sera · Area Corsisti e Suprema Point (codice V45)

- `Codice-V45.gs`: Area Corsisti (azioni `area_*` in doPost prima del lock; sessione corsista in CacheService `CS_<token>` 6 ore; accesso A codice email sempre attivo, accesso B Google con `impostazioni.area_corsisti.accesso_google` + `google_client_id`), incontri 20/30/50 (`area_corsisti.incontri`, limite anche in `datiSalva_`), messaggi (avviso email al corsista), scheda settimanale, registro colloqui, Suprema Point (tabella `leader`, percorsi abilitati in `area_corsisti.pagine_percorsi`, default premium+enterprise; approvazione `SUPREMA_POINT` lo attiva), conferenza dal Point (`utm_source=point&utm_campaign=<pagina>` sul modulo Tally xVM4AJ: entra nel registro del corsista + email), Classroom (servizio avanzato da attivare: `PROVA_CLASSROOM`).
- Pagine nuove: `/area/` (Area Corsisti, noindex), `/point/` (Suprema Point; `/point/nome` via 404.html; `/leader/` reindirizza qui), stile comune `media/casa-madre.css`, QR locale `media/qrcode.min.js`.
- X-BOX: scheda corsista con Incontri, Messaggi, Settimana e registro, "Apri come il corsista", "Invita in Classroom"; pagina "Area Corsisti" (impostazioni, Classroom, lezioni).
- **Imperya non va mai nominata** in Area, Point, SEO: qui solo Suprema Future X (decisione del CEO).
- In attesa di approvazione del CEO: voce "Area Corsisti" nel Suprema Menu della landing (solo sul branch di lavoro).
- Da fare: CRM e Kit Enterprise (impostazione `kit_enterprise.voci` = [{titolo, descrizione, link}] letta dall'Area), Posta per alias, PDF Gold Card.

## Aggiornamento 2 dicembre, notte · Blocco unico 1-26 (sempre codice V45)

Tutto dentro `Codice-V45.gs` (sezione 20 in fondo + `CONDIVIDI_KIT`). Il CEO installa una sola volta.

- **Azioni X-BOX nuove:** posta_alias, posta_fatta, attestato_emetti, rate_crea, rata_pagata, crm_colonne, crm_sposta, cerca_ovunque, grafici_percorso, cruscotto_oggi, sumup_sincronizza, vault_apri, demo_crea, demo_elimina, lead_statistiche, servizi_stato. Pubblica: get_attestato_pubblico. Area: area_sos.
- **Tabelle nuove:** attestati, rate, sos, posta_fatte, contenuti, vault, pagamenti_sumup (+ colonne leads.crm_stato, corsisti.inattivo_avvisato, corsisti.benvenuto_il). Vedi `supabase-schema.sql`.
- **Automatismi:** CONTROLLA_POSTA ogni ora fa anche allarme sito, inattività 48h, promemoria rate, sincronizzazione prenotazioni Google Calendar. RESOCONTO_DOMENICA (domenica 20:30). CONTROLLO_NOTTURNO fa la copia su Drive (cartella SUPREMA_BACKUP, 30 giorni).
- **Kit di benvenuto** automatico al nuovo corsista (dopoSalvaCorsista_); attestato automatico quando lo stato diventa "completato" (codice ATT-AAAA-XXXXXXXX, pagina pubblica `/verifica/?c=`).
- **Rate:** 83,33 / 100 / 116 € (RATE_PREDEFINITE_), ricevute RIC-AAAA-NNNNN.
- **Meta Lead Ads:** doGet verifica (META_VERIFY_TOKEN), doPost con object=page → lead (META_PAGE_TOKEN). Solo contatti con consenso.
- **Pagine:** `/area/` (SOS, Pagamenti, Sala Contenuti, PDF Gold Card, attestato PDF con QR + LinkedIn, prenota dal calendario), `/verifica/`, X-BOX (Oggi, Cerca, Posta per alias, CRM a colonne, Grafici + calcolatrice, Rate, Attestati, SOS, Sala Contenuti, Vault + 90 regole, Lead generation, Servizi: SumUp, modalità prova, offline in sola lettura), barra Copia / Stampa-PDF / Email in ogni pagina. Point non attivo → torna alla home dopo 6 secondi.
- **Kit Enterprise su Drive (proprietario ceo@supremafuturex.com), link in `impostazioni.kit_enterprise.voci`:**
  - CRM personale `1QIinFIOLnS6se76iwTiutyFVzIxr0jpKo089-NzFYr0`
  - Calcolatore prezzi e margini `1P7k9d9n2roD0Us3bVRvnFI7oZNVb8pHNAhyfxn9oAMQ`
  - Planner 150 giorni `120CZSNwPLEORPmCsUqeyPmuBes5VfzJu5AsIBaAvC9c`
  - Business plan `1Fw9Ri2zXxkpoCfZKgWi2meMeWKOxNAIWx_rG2q0ZXsA`
  - Modelli di comunicazione `1k-rnS2PVNM7HqaP6cgI2kY2iHx6sk0t5kxg7IIp5_TM`
  - Profilo professionale `1At-OWfmfsE0Kv1VfUeXL5k92bSspfyfXE06qV22ttQU`
  - Kit e-commerce `14qZ9fE9fIIMumDyQGGIeIeKGQ3bjMvGE1Z5VZTx6xt8`
  - Fogli in locale it_IT: nelle formule usare sempre ";".
  - Il link pubblico (necessario per "Crea la tua copia") lo attiva `CONDIVIDI_KIT`, lanciata da ATTIVA_AUTOMATISMI (il connettore Drive non può farlo).
- **Registro privacy art. 30:** Google Doc `1yNl5anVmMpB5XI1tCBcs9mw2a9FoFDPXMf566yATGOQ` (privato, nel Vault), bozza da far firmare al legale.
- **Esclusi per decisione del CEO:** Borsa di Studio, Suprema Black Studios.
- **Chiavi facoltative (solo Proprietà dello script):** SUMUP_API_KEY, UMAMI_API_KEY + UMAMI_SITE_ID, META_PAGE_TOKEN + META_VERIFY_TOKEN.


## Aggiornamento 2 dicembre, notte tarda · Codice V46
- Sezione 21 di `Codice-V46.gs`. Nuove azioni (tutte con sessione X-BOX): `contenuti_pacchetto` (prima del lock), `contenuti_statistiche`, `incontri_leader_stato`, `incontri_leader_conf`, `incontri_leader_pianifica`, `incontri_leader_presenze`, `promo_carica`. Pubblica: `get_promozioni_pubbliche` (cache `PROMO_PUB` 5 min, svuotata a ogni salvataggio).
- Tracciamento per post: link leader `point/<id>?p=<postId>` → `utm_campaign=<pagina>__p<id>` → webhook `separaCampagnaPost_` → riga in `contenuti_contatti`.
- Incontri: `impostazioni.incontro_leader` {giorni, ora, durata, settimane, attivo, link_meet, ordine_giorno}; `pianificaIncontriLeader_` crea le prossime N settimane (indice unico su `quando`, cancella gli automatici non più validi), `avvisiIncontriLeader_` invia invito ed email 3 ore prima + Telegram; dentro `controllaOgniOra_`.
- Promozioni: file in cartella Drive `SUPREMA_PROMOZIONI`, condivisi "chiunque con il link"; foto come `lh3.googleusercontent.com/d/<id>`, video come `drive.google.com/file/d/<id>/preview`. Landing: prima promozione attiva dentro le date; foto `[{url,alt}]`.
- Schema in `supabase-schema.sql` (blocco V46).
- Sezione 22 (sempre V46): `impostazioni.prezzi` ora contiene anche `date{}` e `link{}` (unica fonte; X-BOX → Prezzi, date e link). `rataPredefinita_` legge le rate da lì (fallback `RATE_PREDEFINITE_`). Azione pubblica `get_dati_ufficiali` (cache `DATI_UFF` 10 min, svuotata al salvataggio di `prezzi`).
- Tetti di spesa: `impostazioni.tetti_spesa` {avviso_percento, tetto_totale_eur, voci[{nome,tetto,speso,mese,valuta}]} + tetto Claude in `anthropic.tetto_mensile_usd`. `controllaSpese_(true)` ogni ora: Telegram una volta per mese al superamento della soglia e del 100% (chiavi `SPESA_<mese>_…` nelle Proprietà, pulite il mese dopo). Azione `spese_stato`. X-BOX → Tetti di spesa.
- X-BOX → Manuale breve (CEO e leader). Radio: 13 classici italiani di pubblico dominio in `media/audio-radio/it-XX-*.mp3` (fonte e licenza in `CREDITI.txt`), righe `radio_brani` attive; la landing legge `get_radio_pubblica` e altrimenti usa l'elenco fisso.

## V47 (3 dic 2026) · Area Corsisti: ultimi pezzi
- **Cartella Drive personale in un clic**: nell'Area (scheda "Il mio percorso" → "Crea la mia cartella") o nella X-BOX (scheda del corsista → "📁 Crea cartella Drive"). La cartella nasce in `SUPREMA_CORSISTI`, copiando il modello del percorso se c'è (Impostazioni → `cartelle_corsisti.modelli`, id della cartella modello per base/gold/premium/enterprise o "tutti"), altrimenti con 4 sottocartelle standard. Viene condivisa in modifica con l'email del corsista.
- **Moduli precompilati**: Feedback (9N7Q21), Gold Card (gbdRgM), Premium (xVMez9), Enterprise (Ge92bQ) hanno i campi nascosti `nome`, `cognome`, `email`, `codice`; l'Area mostra "Moduli già compilati" con i link pronti (`utm_source=area`).
- **Sola lettura alla scadenza**: ogni ora `cartelleSolaLettura_()` passa da editor a lettore chi ha `scadenza` passata (tranne "completato"), scrive messaggio + email al corsista, registra l'evento e avvisa su Telegram. Dalla X-BOX si può rimettere in modifica con un clic. L'Area era già in sola lettura alla scadenza.
- Rotte nuove: `area_cartella` (corsista), `corsista_cartella` e `cartelle_scadute` (CEO).
- **Pagina leader senza abbonamento**: in X-BOX → Rete Leader → Pagine leader, il menu "Per chi è la pagina" ha "➕ Senza abbonamento" (nessun corsista collegato) e mostra tutti i corsisti, non solo Premium/Enterprise. L'attivazione segue le spunte in X-BOX → Area Corsisti → "chi può averlo", dove c'è la nuova spunta **Senza abbonamento**. Il codice del leader va sempre accettato. Le pagine pubbliche (leader/ e point/) mostrano un testo adatto per chi non ha un corso.
