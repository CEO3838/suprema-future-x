---
name: ig-caption
description: >-
  [Suprema Future X, in italiano] Si usa anche quando il CEO o Ginevra chiedono: descrizione, didascalia, testo del post.
  Write the Instagram caption - the line that survives the "... more" cut, the
  body, the single ask, the search terms and the three hashtags - and lint it
  before it goes out. Use when the user says "write the caption", "caption this",
  "what do I put in the description", has a reel or a carousel ready and needs
  the text, or asks about hashtags.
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

# ig-caption

One tool lives in this folder and it runs:

```bash
python3 "${CLAUDE_SKILL_DIR}/caption.py" caption.txt
python3 "${CLAUDE_SKILL_DIR}/caption.py" caption.txt --keywords "client proposals,agency pricing"
```

The scripts sit in this skill's folder, normally
`~/.claude/skills/ig-caption/`. Input and output files stay in the user's
working folder.

It prints the caption the way the feed prints it: the first 125 characters in a
box, everything else behind the tap. Read that box before you read anything
else you wrote.

## First, decide which job this caption has

This is the decision that ruins captions when it is skipped.

**Job A: the video already hooked them.** A Reel carries its own hook in the
first two seconds, spoken and on screen. The caption is not a second hook and
competing with the video is how you lose both. Its job is the ask, the context
that makes the ask make sense, and the words people search.

**Job B: the caption is the content.** A photo, a single image, a carousel
cover that opens a loop. Here line one is the hook and it works exactly like a
Reel hook: concrete, short, and cut off at a cliff rather than mid-clause.

Ask which one you are writing. If the user has a Reel with a strong hook,
write A and say why.

## The shape

```
Line 1      125 characters of visible space. Job A: the ask, plainly.
            Job B: the hook.
            Never a greeting, never a hashtag, never an emoji as the first
            character.
Body        short paragraphs, one line of white space between each. Two to six
            of them. This is where the search terms live.
The ask     one. Comment a keyword, save it, or DM. One.
Hashtags    up to five, on their own line at the bottom, or none.
```

Limit is 2,200 characters and almost nothing needs 2,200. A caption that earns
the tap and then delivers 600 characters beats one that delivers 1,800.

## Hashtags, honestly

Hashtags are not a reach lever any more, and the platform has now said so with
a product change. **Instagram capped hashtags at five per post on 18 December
2025**, down from thirty, telling creators that "using fewer (up to 5) more
targeted hashtags, rather than many generic ones" performs better. Adam Mosseri
had already said in February 2025 that hashtags do not work to increase reach
and are a label, not a distribution lever.

So: up to five, specific, as topic labels. If the user has a block of twenty
saved in their notes app, that block is now dead weight and the linter will
fail it.

`#viral`, `#fyp`, `#explorepage`, `#foryou` describe nothing. Cut them.

## Search terms matter more than hashtags now

Instagram search reads the caption text. So the phrase the user wants to be
found for goes in the caption as a phrase a human would type, in a sentence
that reads normally. "Client proposals" as words in line three, not
"#clientproposals" in a block at the bottom.

Ask for two or three of those terms, then pass them to the linter:

```bash
python3 "${CLAUDE_SKILL_DIR}/caption.py" draft.txt --keywords "client proposals,agency pricing"
```

## Rules

- **No link in the caption.** Captions are not clickable. A URL in the body is
  dead text that says "I do not use this platform". Bio or DM.
- **One ask.** Two asks is the same as none. `caption.py` counts them.
- **The keyword ask needs a keyword people can type.** One word, no spaces, no
  emoji, and say it out loud in the video too. `Comment CONTRACT` works.
  `Comment "the contract guide"` does not.
- **Write the first comment separately** if there is a link. Say so in the
  receipt.
- **Emoji as punctuation, not decoration.** The linter flags anything over
  4 per 100 characters.
- **Alt text is worth 20 seconds.** For carousels and photos, write it. It is
  read by screen readers and by Instagram.

## The loop

1. Decide Job A or Job B and say which.
2. Draft it.
3. Rileggilo a voce alta e semplifica (non usare strumenti che nascondono l'IA). Captions are short, so slop is louder here than
   anywhere else in the pack.
4. Run `caption.py` with the user's search terms. Fix every FAIL. Decide on
   every WARN out loud rather than silently.
5. Print the copy-ready block, then the receipt:

```
CAPTION READY
job:        A - the reel carries the hook
visible:    118 of 125 characters used before the cut
ask:        one, comment CONTRACT
hashtags:   3
search:     "client proposals" in line 3, "agency pricing" in line 5
linter:     READY
```

Nothing is posted. The user pastes it.
