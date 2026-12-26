---
name: ig-repurpose
description: >-
  [Suprema Future X, in italiano] Si usa anche quando il CEO o Ginevra chiedono: da un video lungo a tanti Reel.
  Turn one long asset - a YouTube video, podcast, livestream, newsletter, blog
  post or client call - into a week of reels and carousels. Use when the user
  says "repurpose this", "turn this into reels", "I have a video/podcast/
  transcript", "cut this up", or pastes something long and wants it on
  Instagram.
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

# ig-repurpose

One good long asset contains four to six posts. Most people extract one and
throw the rest away.

## Input

A transcript, an article, a newsletter, a script, a call summary, a livestream.
If the user gives a URL and this session has a transcript tool, use it;
otherwise ask them to paste. Read the whole thing before extracting anything.

If the source is a video the user owns, ask for the file too. A Reel built on
their own footage beats one built on their own words read again.

## Extract, do not summarise

A summary of a video is not a Reel. Nobody wants the summary. Go through the
asset and pull out the things that stand alone:

| pull | what it is |
| --- | --- |
| **Claims** | every sentence that would start an argument |
| **Numbers** | every figure, cost, duration, percentage |
| **Stories** | every moment with a person, a scene and a cost |
| **Mechanisms** | every "the way this actually works is..." |
| **Mistakes** | every admission of something that went wrong |
| **Lines** | every sentence already quotable as-is |

List what you found, with counts, before writing anything. If the asset yields
fewer than four items, it is thin, and four posts squeezed out of it will be
thin too. Say that.

## Then pick the format per extract

Not everything is a Reel.

- **Claim, mistake, story** to a Reel. They need a voice and a face.
- **Mechanism, numbered list** to a carousel. They need to be re-read.
- **A quotable line** to a story frame, not a post.

## Then build the week

Each extract becomes one post and each post stands completely on its own. The
viewer has not seen the source and never will. Never write "as I said in my
latest video". The post is the thing.

Assign a hook formula from `ig-reel/hooks.json` to each and vary them. Five
posts from one source with the same hook shape reads as a content mill, because
it is one.

If the source is the user's own video, **use the actual footage**. The clip
where they said the thing, with the real reaction in it, beats a re-record
every time. Cut on the sentence, not on the breath.

Order across the week so the strongest claim goes first, the story lands
midweek, and the mechanism goes last, when the people who liked the earlier
ones are watching for it.

## Output

```
SOURCE: "Why we killed discovery calls" (42 min podcast, 8,900 words)

FOUND  5 claims, 9 numbers, 3 stories, 4 mechanisms, 2 mistakes, 7 quotable lines

WEEK
TUE  REEL      #2  Negative Command  Stop running discovery calls
                                     use the 14:20 clip, he laughs at the end
WED  CAROUSEL  Job B caption         The 4-question form that replaced the call
FRI  REEL      #21 Mid-Sentence      "...and he asked for a refund nine days later"
SUN  REEL      #5  Time Collapse     Six hours a week back, one deleted link

Say "write Tuesday" and I will draft it.
```

Then draft on request, one at a time, each through `/ig-reel`.
Do not dump four finished scripts at once. They will all sound the same and the
user will shoot none of them.
