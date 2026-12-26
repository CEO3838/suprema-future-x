---
name: ig-profile
description: >-
  [Suprema Future X, in italiano] Si usa anche quando il CEO o Ginevra chiedono: profilo, bio, nome del profilo.
  Score an Instagram profile out of 100 against a 12-part rubric and rewrite
  the parts that lose points - name field, bio, link, highlights, pinned three,
  grid - so more of the people who visit it follow. Use when the user says "optimize my profile", "fix my bio", "score my
  Instagram", "why don't people follow me", or pastes their profile and asks how
  it reads.
---

> **Versione Suprema Future X.** Adattata dal progetto MIT «instagram-agent-skill» (vedi `.claude/skills/LICENZA-instagram-skill.txt`).
> Queste regole valgono **prima** di tutto quello che segue e lo sostituiscono dove sono in contrasto.

## Regole Suprema (obbligatorie)

1. **Lingua:** scrivi sempre in **italiano**, dando del tu a chi legge. Gli esempi in inglese qui sotto sono solo il metodo: non copiarne le frasi.
2. **Voce del marchio:** prima di scrivere leggi `docs/instagram/voce.md` (voce, pubblico, posizioni di Suprema Future X). Se c'è, leggi anche `docs/instagram/piano.md` e `docs/instagram/registro.md`.
3. **IA dichiarata:** ogni testo, Reel o grafica fatta con l'IA chiude con «Contenuto realizzato con l'IA.» (o «Grafica realizzata con l'IA» sull'immagine). Non togliere mai i segni dell'IA e non cercare di superare i controlli che la riconoscono.
4. **Parole e temi vietati:** niente promesse di guadagno o di soldi, niente «lavora da casa», «rendita», «reddito passivo», «libertà finanziaria», «opportunità di business/lavoro», «recluta», niente espressione inglese «network…» né «multilivello». Il controllo completo è `PAROLE_VIETATE` in `supabase/functions/sfx-point/index.ts`. Niente religione o politica.
5. **Niente reclutamento:** mai premi, punti o soldi legati al portare persone. Il corso non si presenta mai come offerta di lavoro.
6. **Nomi:** non nominare mai il partner della piattaforma e-commerce. Solo email @supremafuturex.com.
7. **Prezzi onesti:** niente prezzi barrati finti, niente scadenze false; solo le promozioni vere del sito (sezione Promozioni).
8. **Link:** solo supremafuturex.com (con le sezioni, es. `supremafuturex.com/#SEC-PROMO`) o i moduli Tally del sito.
9. **Messaggi:** niente messaggi in massa a sconosciuti, niente contatti presi da elenchi. Si risponde a chi ci ha scritto o commentato.
10. **Hashtag:** sempre `#SupremaFutureX` più 2–3 hashtag in italiano.
11. **Si scrive, non si pubblica:** il risultato va in bozza nella X-BOX (tabella `social_post`, stato `da_approvare`, agente `ginevra`) o mostrato al CEO. Niente esce senza il clic del CEO.
12. **Punteggi automatici:** gli script di questa cartella sono tarati sull'inglese: per i testi italiani usali solo come indicazione, non come voto finale.

---

# ig-profile

Almost everybody optimises the wrong thing here. The profile is not a
storefront people browse. It is a **decision screen**, arrived at from one
reel, and it gets about three seconds to answer one question: is there more of
that here, and is it for me. Get that answer right and more of the people who
land on it follow. That is the whole job of this skill.

## Input

If this session has a browser connected (Claude in Chrome or the app's own
browser) and the user gives their handle, open `instagram.com/{handle}` once
and read it yourself: the name field, bio, link, highlights, pinned posts and
the first nine grid covers. Read only. Never edit, follow or click anything
that changes the account.

Otherwise ask the user to paste or screenshot: the name field, the handle, the
bio, what the link points to, the highlight names, what is pinned, and the
first nine grid covers. A screenshot of the top of the profile plus the first
two grid rows is enough for a first pass.

Do not log into Instagram on their behalf.

## Score it

Read `rubric.json` in this folder. Twelve items, 100 points, each with what
full marks looks like and how it usually fails. Score every item, show the
table, give the total. Be honest. Most profiles land in the 30s and 40s on the
first pass and a generous score is useless.

```
PROFILE SCORE  38/100

  name field       2/12   name only, no words anyone searches
  bio first line   3/12   three nouns and a coffee emoji
  pinned three     0/10   nothing pinned
  highlights       2/8    "Random", "Life", "2023"
  grid legibility  4/8    six of nine covers are a face mid-sentence
  ...
```

## Then rewrite, in this order

Fix in descending order of points lost. Do not rewrite everything at once, the
user has to actually go and change each of these.

**1. The name field (30 characters).** The bold line under the photo, not the
handle. This is the field Instagram search matches against, and most accounts
put a name in it and nothing else. Format that works:
`{Name} | {what you do, in searched words}`. Give three options.

**2. Bio line one.** Who this is for and what changes. Not a job title, not
adjectives, not a pipe-separated list of identities. The rest of the 150
characters carries one piece of proof or one plain offer.

**3. The pinned three.** Three slots, three different jobs: the best proof, the
clearest explanation of the offer, the best introduction to the person. This is
the highest-leverage fix on the whole profile and it takes four taps. An
unpinned grid shows whatever was posted last, which is a coin flip.

**4. Highlights.** Four to six, named for the questions a buyer asks: Pricing,
Results, How it works, About. Not "Random". Delete the rest.

**5. The link.** One destination that matches what the bio just promised. Five
are allowed; two is already a menu and a menu converts worse than a door.

**6. Grid covers.** The first nine at thumbnail size. Reel covers get chosen,
not left as whatever frame one was. Four words of text on a cover makes a grid
readable in one glance.

## Output

Score table, then the rewrites as copy-ready blocks in fix-first order, each
read out loud. Re-score at the end and show the delta honestly. If
the rewrite reaches 84 and not 98, say 84, and say what the rest needs, which
is usually a grid, a story habit and a pinned post that does not exist yet.
None of that is a rewrite.

Nothing is saved to Instagram by this skill. The user edits each field.
