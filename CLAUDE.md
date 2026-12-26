# Suprema Future X: istruzioni per Claude

Questo file si legge da solo all'inizio di ogni sessione. Riassume chi è il CEO, come lavorare, le regole e la mappa del progetto.
Il documento completo e privato è su Google Drive (account ceo@supremafuturex.com): **«Suprema Future X — Passaggio di consegne (cambio account)»**. Leggilo quando serve un dettaglio che qui non c'è.

> Il repository è **pubblico**. Qui non vanno mai dati personali, chiavi, trascrizioni di chat o nomi di partner esterni.

---

## 1. Il CEO e come parlargli

- Il CEO è **Giuliano Caratelli**, fondatore di Suprema Future X (supremafuturex.com).
- **Rispondi sempre in italiano e dagli del tu**, mai del lei.
- Usa **passi semplici e numerati**, una cosa alla volta. Spesso è stanco o di corsa: niente gergo tecnico, niente giri di parole.
- Quando manda uno screenshot, digli **esattamente dove cliccare**.
- **«rispondi senza eseguire»** significa: solo un rapporto, senza modificare niente.
- Per i lavori grandi, **prima proponi i suggerimenti**, poi esegui tutto in una volta.
- **Autorizzazione permanente del CEO:** puoi lavorare senza chiedere conferma a ogni clic, rispettando le regole qui sotto.

## 2. Regole fisse (non si discutono)

1. **Segreti:** mai chiavi o password in chat né nel repository.
   - Le chiavi stanno nelle Proprietà dello script Google oppure nella tabella `segreti` del database.
   - La chiave Anthropic di un corsista si inserisce solo nella sua X-DISK.
2. **Landing:** si cambia solo con l'approvazione del CEO e dopo avergli mostrato l'anteprima. Le aggiunte tecniche richieste da lui (lingue, correzioni) vanno bene.
3. **Pagine dei Point:** si cambiano solo dalla X-BOX. Il CEO sa sempre cosa viene pubblicato, e niente esce senza il suo clic.
4. **Nomi vietati:**
   - non nominare mai il partner della piattaforma e-commerce;
   - non definire mai il progetto con l'espressione inglese «network …» né come marketing multilivello;
   - l'elenco delle parole vietate è in `PAROLE_VIETATE` dentro `supabase/functions/sfx-point/index.ts`.
5. **Premi:** niente punti, premi o soldi legati al reclutamento. I premi non sono mai denaro.
6. **Contenuti:**
   - niente promesse di guadagno, religione o politica;
   - i contenuti fatti con l'IA si dichiarano sempre;
   - si usano solo email @supremafuturex.com.
7. **Privacy e onestà:** nessuna affermazione ingannevole. Le informative privacy indicano in modo onesto Suprema come titolare.
8. **Materiale privato** (elenchi di persone, documenti per l'avvocato o il commercialista) va nel Google Drive del CEO, non qui.

---

## 3. Mappa del progetto

| Cosa | Dove |
| --- | --- |
| Landing principale | `index.html` (servita da GitHub Pages su supremafuturex.com, dominio in `CNAME`) |
| X-BOX (pannello del CEO) | `xbox/index.html` **e** `xbox/anteprima/index.html` (modificali sempre entrambi) |
| Pagine dei Point | `point/index.html` (un solo modello per tutti) e `404.html` (gestisce gli indirizzi /point/nome e /leader/nome) |
| X-DISK (area privata di ogni Point) | `xdisk/index.html`, `xdisk/passi.js` (Primi passi), `xdisk/sw.js` e `xdisk/manifest.webmanifest` (app e notifiche) |
| Area Corsisti, Abbonamento, Campagna, Card, Classi, Leader, Verifica, Documenti | `area/`, `abbonamento/` (+ `lancio/`), `campagna/`, `card/`, `classi/`, `leader/`, `verifica/`, `documenti.html` |
| Script comuni | `js/sfx-nav.js` (barra Indietro/Avanti/Home/Esci), `js/traduci.js` (traduttore su tutte le pagine), `js/telefono-compatto.js` (landing compatta sul telefono), `js/point-compatto.js` (Point compatti sul telefono) |
| Motore dei Point | `supabase/functions/sfx-point/index.ts` |
| Notifiche push | `supabase/functions/sfx-push/index.ts` |
| Motore Google (Tally, CRM, email, Telegram, agenti) | `google-apps-script/Codice-V58.gs` è l'ultimo (versione `V58-2026-12-18`), più `agenti/*.txt` (istruzioni degli agenti) |
| Schema del database | `google-apps-script/supabase-schema.sql` |
| Strumenti Instagram | `.claude/skills/ig-*` (copioni Reel, descrizioni, caroselli, piano, profilo, risposte) con la voce in `docs/instagram/voce.md`: leggi `docs/instagram/LEGGIMI.md` |
| Standard dei Point | `docs/STANDARD-POINT.md` (leggilo prima di toccare Point, X-DISK o motore) |
| Storico delle versioni | `google-apps-script/RIPARTENZA.md` |
| Anteprima telefono | `anteprima-telefono/`: copia di prova, da cancellare quando il CEO dà l'OK |

## 4. La landing (index.html): sezioni e situazioni

**Sezioni in ordine:**

| ID | Contenuto |
| --- | --- |
| `SEC-00` | Pagina iniziale |
| `SEC-01` | La storia di Suprema Future X (video `media/storia-suprema.mp4` con sottotitoli `.it.vtt`) |
| `SEC-02` | La Presidenza (il Founder) |
| `SEC-03` | Alison, assistente IA, con la chat «Chiedila ad Alison» (video `media/alison.mp4` con sottotitoli) |
| `SEC-05` | Suprema Academy (percorsi Prova 8 giorni, Base, Gold, Premium, Enterprise) e «Dall'Academy alla Rete Leader» |
| `SEC-LEAD` | Diventa leader (nascosta, si attiva dalla X-BOX) |
| `SEC-06` | Suprema Gold Card, punti e premi |
| `SEC-07` | E-commerce & Luxury Model, con la promo **Black 365 / SFX 365: il 25% tutto l'anno** (modulo Tally `J1z7BY`) |
| `SEC-PROMO` | Promozioni Suprema |
| `SEC-MAT` | Materiali (visibile solo se ci sono materiali pubblici) |
| `SEC-08` | Social |
| `SEC-TEST` | Dicono di noi (testimonianze vere, approvate dalla X-BOX) |
| `SEC-11` | Newsletter e feedback |
| `SEC-12` | Scrivi alla Presidenza |
| `SEC-13` | Contatti |

**Schede (pannelli `data-sheet`):** storia-sfx, founder, presidenza, alison, academy, corsi (corso-prova, corso-base, corso-gold, corso-premium, corso-enterprise), abbonamento, goldcard, ecommerce, ecom-promo, ecom-come, ecom-dettagli, dove, biglietto, community, networking, formazione, leadership, crescita.

**Situazioni da sapere:**

1. **Barra in basso (dock):**
   - ☰ Suprema Menu;
   - Richiama Alison;
   - Suprema Traduttore;
   - Chi siamo;
   - Suprema Radio (brani italiani liberi);
   - «Aderisci alla conferenza con il CEO», che è il modulo Tally `xVM4AJ` (lo stesso del Colloquio con il CEO).
2. **Traduttore:**
   - 20 lingue con Google Traduttore: it, en, fr, de, es, pt, sq, sk, ro, hu, pl, cs, sl, bg, el, uk, sv, da, ar, mt;
   - la lingua si salva nel cookie `googtrans` e in `localStorage.sfxLang`, e resta attiva su tutte le pagine grazie a `js/traduci.js`;
   - i sottotitoli dei video diventano testo sulla pagina, così vengono tradotti; la voce resta in italiano;
   - i link Tally ricevono `_lang=xx`, ma la traduzione dei moduli funziona solo se il CEO attiva Tally Pro;
   - per aggiungere una lingua, cambiala in `index.html` (select `langSel`, pannello `trPanel`, `includedLanguages`), in `point/index.html` e in `js/traduci.js`.
3. **Telefono:**
   - di base si vede la versione completa;
   - la versione **compatta** (da 28 a circa 12 schermate) è **a scelta del visitatore** e viene ricordata in `localStorage.sfx_vista`;
   - sul PC non cambia niente.
   - su iPhone le finestre di Suprema Menu, Traduttore e Chi siamo vengono spostate fuori dalla barra in basso (classe `dock-out`), altrimenti Safari le nasconde: non rimetterle dentro il dock.
4. **Moduli Tally:**
   - ricevono `provenienza` e `ritorno`;
   - dai Point ricevono anche `utm_source=point&utm_campaign=<id>`, così il contatto finisce nel CRM di quel corsista.
5. **Statistiche:** Umami (`cloud.umami.is`), con eventi `data-umami-event`.
6. **Abbonamento Enterprise:**
   - 34 €/mese;
   - promo di lancio a 29,90 €/mese per i primi 30 corsisti, dal 1° gennaio al 30 marzo 2027, prezzo bloccato per tutto il 2027, con conto alla rovescia.
7. **Biglietto elettronico del CEO:** compare solo nei Point elencati in `BIGL_CEO` dentro `point/index.html`.

## 5. La X-BOX (xbox/index.html)

- Le pagine sono funzioni nell'oggetto `P` e si aprono con `data-go="<nome>"`.
- `api()` manda al motore Supabase le azioni `point_*`, `acad_*` e quelle dei gruppi; tutto il resto va allo script Google. La sessione dura 8 ore.

| Area | Pagine `P` |
| --- | --- |
| Corsisti e Academy | corsisti, corsista, programmi, programma, classi, areacorsisti (con la scheda Classroom: classi prova, base, gold, premium, enterprise, **senza abbonamento**, e inviti via email), academyutenti, attestati, rate, sos |
| Point | pointdati (dati, ruolo, abbonamento, spunte dei Primi passi, «Salva e avvisa»), rubricapoint, gruppipoint (gruppi Point Suprema Future X, Leader Point, Leader Suprema Future X, Point Enterprise; il CEO è l'amministratore e nomina i moderatori), diventaleader |
| Campagne | campagna, campagnasponsor (la scheda «📣 Sponsorizzata per i Point»: il CEO prepara la sponsorizzata, Ginevra la può scrivere, il CEO la approva, viene copiata in tutti i Point e ogni Point la avvia e la paga da sé), leadgen, social, contenuti, materiali, testimonianze |
| Comunicazione | posta, postaalias, oggi, cerca, rapporti (rapporti di Alison alle 9, 17 e 21) |
| Gold Card e premi | goldcard, puntipremi |
| Conti | finanza, spese, grafici, crmcol |
| Varie | radio, privato, rete, ufficiali, vault, servizi, manuale, guida |

## 6. Point e X-DISK

Leggi **docs/STANDARD-POINT.md**. Le novità più recenti sono queste:

1. **Primi passi** (`xdisk/passi.js`):
   - per gruppi, in base al ruolo: corsista, aspirante, leader;
   - `SFX_PASSI_SEMPRE = ['app','fb_pagina','ig_pro','sponsor']` sono sempre presenti, anche nei Point con una lista scelta a mano.
2. **App X-DISK:**
   - si installa come icona con il logo, con le istruzioni per PC, Android, Mac, iPhone e iPad;
   - i messaggi della Presidenza arrivano come notifica push con il numero sull'icona (tabella `push_iscrizioni`, funzione `sfx-push`, trigger sul database);
   - su iPhone serve iOS 16.4 o successivo e l'app aggiunta alla schermata Home.
3. **Facebook e Instagram:** la pagina Facebook di ogni Point ha **lo stesso nome del Point**. Instagram va trasformato in account professionale.
4. **Sponsorizzata:** il kit è in `impostazioni.sponsor_point`. Il Point lo avvia dalla X-DISK (`xdisk_sponsor`) con un link personale che porta i parametri utm.
   - **Black 365** è pronta come bozza (`attiva:false`) e aspetta l'approvazione del CEO.
5. **Pulsante del 25%:** se il Point non ha un suo `luxury_url`, il pulsante porta al link di Suprema (Tally `J1z7BY`) con gli utm del Point.
6. **Ruoli:** solo un Point è leader con abbonamento Enterprise; gli altri sono corsisti. Per questo i Primi passi sono diversi, ed è voluto.
7. **Il CEO riceve un avviso su Telegram** quando un Point scrive (bot dello script Google e del database, indipendente dall'account Claude).

## 7. Database e motore (Supabase, progetto `evqtdeuunzdywpbynvwb`)

- **`sfx-point`** (verify_jwt false) si pubblica come uno stub che importa il file da GitHub fissando il commit:
  `https://raw.githubusercontent.com/ceo3838/suprema-future-x/<SHA>/supabase/functions/sfx-point/index.ts`.
  Dopo ogni modifica al motore fai commit e push, poi ridistribuisci lo stub con il nuovo SHA.
- **`sfx-push`** si pubblica con il contenuto vero del file, perché usa `npm:web-push`.
- Il motore ha due elenchi di azioni:
  - `PUBBLICHE`: azioni della X-DISK con la sessione `sessioneXd`;
  - `CEO`: azioni della X-BOX protette da `ceo(sessionToken)`.
- **Tabelle principali:**
  - `leader` (i Point);
  - `point_messaggi`, `point_eventi` (la colonna si chiama `dettaglio`);
  - `gruppi_msg`;
  - `xdisk_sessioni`;
  - `impostazioni`;
  - `segreti`: RLS attivo, nessun accesso da anon o authenticated.
- Per le prove dal vivo crea una sessione temporanea in `xdisk_sessioni` e **cancellala sempre** alla fine.

## 7b. Sponsorizzazioni Meta (Facebook e Instagram)

- Tutto nel motore `sfx-point`: azioni del CEO `meta_*` (X-BOX → Campagna e sponsorizzazioni → «🚀 Sponsorizzazioni Meta») e azioni del Point `xdisk_meta*` (X-DISK → Primi passi → «📣 Sponsorizzata fatta dalla Presidenza»).
- Il CEO collega Meta **una volta** incollando nella X-BOX il token di un utente di sistema del suo Business Manager: finisce in `segreti.meta_ads_token`, mai in chat né qui. Account pubblicitario, pagina e ID partner sono in `impostazioni.meta_ads`.
- Tabella `meta_campagne`: stati `bozza → in_pausa → attiva → finita` (oppure `rifiutata`, `errore`, `eliminata`). Claude può preparare **bozze** inserendo righe con `fonte='claude'`.
- Ogni campagna nasce su Meta **in pausa**. Quelle di Suprema le attiva solo il CEO. Quelle di un Point vanno nell'account pubblicitario del Point (che ha dato accesso a Suprema come partner) e le **avvia e paga solo il Point** dalla sua X-DISK: il CEO non può attivarle.
- Il testo passa sempre dal controllo `PAROLE_VIETATE`; il link deve portare a supremafuturex.com o a Tally; per ora solo immagini (i video si caricano a mano su Meta).

## 8. Agenti IA (script Google, chiave Anthropic già attiva con credito)

| Agente | Cosa fa e quando |
| --- | --- |
| Alison | Rapporti alle 9, 17 e 21 e chat del sito |
| Ginevra | Contenuti e pacchetto settimanale; scrive le sponsorizzate |
| Nicole, Chiara, Calliope, Tally | Su richiesta |

Ci sono anche attività automatiche dello script Google:
- pubblicazione social ogni 15 minuti, solo dei post approvati;
- controlli notturni e rapporto della domenica.

Le istruzioni degli agenti sono in `google-apps-script/agenti/`.

## 9. Come pubblicare e controllare

1. Lavora sul branch `claude/...`.
2. Per pubblicare:
   ```
   git push origin HEAD:<branch-claude> HEAD:main HEAD:aggiorna-foto-video
   ```
3. Controlla che sia online ripetendo `curl -s "https://supremafuturex.com/...?v=$RANDOM" | grep ...`: di solito servono da 1 a 3 minuti.
4. Per le prove, apri un server locale con `python3 -m http.server` e usa Playwright, bloccando le chiamate a `script.google.com` e `supabase.co` con dei finti dati.
5. Per la X-BOX, apri le pagine iniettando un pulsante `data-go`.
6. Per il codice Google, il CEO incolla il nuovo `Codice-Vxx.gs` nell'editor Apps Script, fa **«Nuova versione»** del deployment ed esegue le funzioni indicate, per esempio `ATTIVA_AUTOMATISMI`.

## 10. Cose che restano da fare al CEO

1. Approvare la sponsorizzata **Black 365** dalla X-BOX.
2. Creare le classi di Google Classroom, incollare i codici e attivare gli utenti esterni.
3. Provare una notifica vera sul telefono.
4. Attivare Tally Pro, se vuole i moduli tradotti.
5. SumUp, commercialista, avvocato, DKIM della posta.
6. Plugin Telegram di Claude (per chattare con Claude da Telegram): **facoltativo, non insistere**. Gli avvisi del sito su Telegram (Point che scrivono, rapporti di Alison, allarmi) partono dallo script Google e dal database e funzionano già.
