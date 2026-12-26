---
name: ig-plan
description: >-
  [Suprema Future X, in italiano] Si usa anche quando il CEO o Ginevra chiedono: piano della settimana, calendario editoriale, cosa pubblico.
  Plan the user's whole week on Instagram - what to post, which format, when
  to post it, who each post is for, and who to engage with. Use when the user
  says "plan my week", "what should I post", "content calendar", "I have
  nothing to post about", or wants a posting schedule and an engagement list.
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

# ig-plan

The control room. Everything else in this pack executes; this decides what gets
executed. Run it once a week, on the same day.

## Input

If `docs/instagram/voce.md`, `swipe.md` and `log.md` exist, read them.
The swipe file (written by hand, if present) is the user's own evidence about which formulas
are landing in their niche right now, and it outranks anything in this file.
The log stops the plan repeating a theme from the last fortnight.

If any of them is missing, or they do not answer the four things below, ask
for what is missing in one batched question (if the user points you to their
own notes, read those instead of asking) and write the answers at the top of
`plan.md` (see Output), so next week starts from them:

1. What the user sells, and to whom. Get the "to whom" specific enough to
   picture one person: "freelance designers who undercharge", not "creatives".
2. The three or four themes they want to be known for.
3. What actually happened this week: a client call, a number, a mistake, a
   thing they built, an argument they had. This is where posts come from.
4. Ten accounts worth being visible to.

## What to post

Four to five posts a week, and at least three of them Reels. Posts that
already have a date (a brand deal, a launch) go in first, and the rest of the
week is built around them. Reels are the only
format on Instagram that reliably reaches people who do not follow the account.
Carousels go deep with the people who already do. Stories are daily and are
planned separately.

Mix across the week, never two of the same type back to back:

| type | share | job |
| --- | --- | --- |
| **Proof** | 1 per week | something that happened, with a number. Reel. |
| **Teach** | 1 to 2 per week | one thing the viewer can do today. Reel or carousel. |
| **Opinion** | 1 per week | a position that could lose you followers. Reel. |
| **Story** | 1 per fortnight | a scene with a cost. Reel. |
| **Offer** | 1 per fortnight | what you sell (or the free thing you want them to take, like a guide or a newsletter), said plainly, no apology. Carousel or stories. |

For each slot give: the theme, the specific angle from what actually happened
this week, **who it is for** (which slice of the audience, and what they are
stuck on), the format, and the hook formula number from `ig-reel/hooks.json`.
If the hook is a proven format of the user's own that no formula covers, say
"own format" rather than forcing a number. Not a topic, an angle.

**Who it is for** is the line most plans skip and it is the one that decides
whether the post lands. A Reel made for everybody is made for nobody. Name the
person: "new freelancers scared to raise prices", not "my followers". Vary it
across the week so the plan reaches buyers, peers and new people, not just the
ones who already agree. "AI" is not a plan. "The proposal we lost because the
draft had an em dash in it" is a Reel.

## When to post

Post when the user's audience is awake and not at work. If the user has their
own numbers (Instagram insights, a past analysis), use those: they beat any
default. Otherwise, for most consumer audiences that is early evening local
time; for a business audience, early morning.

But say this plainly: **the hour matters far less than the first two seconds.**
Instagram will keep showing a Reel for days if it performs, and will bury a
well-timed one that does not. If the user is optimising posting times before
their hooks work, they are polishing the wrong thing, and you should say so.

Anchor times to the audience's timezone, not the user's, if those differ.

## The engagement round, which is not optional

20 minutes a day, before posting, not after. Build a list of 10:

- **5 reach** - accounts with an audience the user wants, where a good comment
  gets seen. Comment early, before the thread is 200 deep.
- **3 peers** - same size, same field. This is the group that reciprocates.
- **2 buyers** - people who could actually buy. Comment for weeks before any
  DM, and never pitch in a comment.

I commenti sui post altrui si scrivono a mano, uno per uno, solo se c'è qualcosa di vero da dire.

## Output

```
WEEK OF SEP 15  ·  audience: freelancers who undercharge and hate sales calls

MON  engage only  (20 min, list below)
TUE  7:30pm  REEL      PROOF    #5  Time Collapse   - 5hr proposal to 20 min
             for: freelancers who lose evenings to proposals
WED  stories only + engage
THU  7:00pm  CAROUSEL  TEACH    Job B caption       - the 4-slide clause breakdown
             for: existing followers who just landed a bigger client
FRI  7:30pm  REEL      OPINION  #2  Negative Command - stop doing discovery calls
             for: new people who think more calls means more sales
SAT  -
SUN  6:00pm  REEL      STORY    #21 Mid-Sentence    - the refund email
             for: anyone who has had a client go quiet on an invoice

STORIES  every day, 3 to 5 frames, question box on Thursday.

ENGAGE  (5 reach / 3 peers / 2 buyers)
  ...

Say "write Tuesday" and I will draft it.
```

Write the plan to `docs/instagram/piano.md` so the other skills can read
it. Nothing is scheduled or posted anywhere. This is a plan and the user runs
it.
